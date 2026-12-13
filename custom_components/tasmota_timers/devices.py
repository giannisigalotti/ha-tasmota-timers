"""Tasmota devices seen on MQTT and the reading of their timers.

Reading sends only commands with an empty payload: in Tasmota they are queries.
The device is changed only when a user saves from a card.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
import json
import logging
import re
from typing import Any

from homeassistant.components import mqtt
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)

from .const import READ_TIMEOUT, TASMOTA_DOMAIN, TIMER_COUNT
from .presets import Presets
from .schedule import plan_writes, revision

_LOGGER = logging.getLogger(__name__)

# Values of the "rl" list of the discovery message that can be driven by a timer.
RELAY = 1
LIGHT = 2
TIMER_KEY = re.compile(r"Timer(\d+)$")
TIMER_GROUP = re.compile(r"Timers\d+$")


class ReadError(Exception):
    """A device could not be read; the message is a code for the card."""


@dataclass(frozen=True)
class Device:
    """What the discovery message says about a device."""

    mac: str
    name: str
    model: str
    command_topic: str
    result_topic: str
    outputs: tuple[tuple[int, int, str | None], ...]

    @classmethod
    def from_discovery(cls, data: dict[str, Any]) -> Device:
        """Build the device, with the topics of its own FullTopic."""
        mac = str(data["mac"]).upper()

        def topic(prefix: str) -> str:
            return (
                str(data["ft"])
                .replace("%hostname%", str(data.get("hn", "")))
                .replace("%id%", mac[-6:])
                .replace("%prefix%", prefix)
                .replace("%topic%", str(data["t"]))
            )

        names = data.get("fn") or []
        return cls(
            mac=mac,
            name=data.get("dn") or data["t"],
            model=data.get("md") or "",
            command_topic=topic(data["tp"][0]),
            result_topic=f"{topic(data['tp'][1])}RESULT",
            outputs=tuple(
                (index + 1, kind, names[index] if index < len(names) else None)
                for index, kind in enumerate(data.get("rl") or [])
                if kind in (RELAY, LIGHT)
            ),
        )


@dataclass
class _Reading:
    """Answers collected while a device is being read."""

    wanted: Callable[[dict[str, Any]], bool]
    data: dict[str, Any] = field(default_factory=dict)
    done: asyncio.Event = field(default_factory=asyncio.Event)


def _flatten(payload: dict[str, Any]) -> dict[str, Any]:
    """Ungroup the timers that some firmwares send in "Timers1".."Timers4"."""
    flat: dict[str, Any] = {}
    for key, value in payload.items():
        if TIMER_GROUP.match(key) and isinstance(value, dict):
            flat.update(value)
        else:
            flat[key] = value
    return flat


class TasmotaDevices:
    """Follow the discovery messages and read the devices on request."""

    def __init__(self, hass: HomeAssistant, discovery_prefix: str) -> None:
        """Prepare the empty list."""
        self.hass = hass
        self.discovery_prefix = discovery_prefix
        self.presets = Presets(hass)
        self.devices: dict[str, Device] = {}
        self._subscriptions: dict[str, Callable[[], None]] = {}
        self._readings: dict[str, _Reading] = {}
        self._tasks: dict[str, asyncio.Task[dict[str, Any]]] = {}
        self._locks: dict[str, asyncio.Lock] = {}
        self._stop_discovery: Callable[[], None] | None = None

    async def async_start(self) -> None:
        """Listen to the discovery messages (they are retained)."""
        await self.presets.async_load()
        self._stop_discovery = await mqtt.async_subscribe(
            self.hass, f"{self.discovery_prefix}/+/config", self._async_discovered
        )

    @callback
    def async_stop(self) -> None:
        """Remove every subscription."""
        if self._stop_discovery:
            self._stop_discovery()
        for unsubscribe in self._subscriptions.values():
            unsubscribe()
        self._subscriptions.clear()
        for task in self._tasks.values():
            task.cancel()

    async def _async_discovered(self, msg: mqtt.ReceiveMessage) -> None:
        """Add, update or remove a device."""
        mac = msg.topic.split("/")[-2].upper()
        if not msg.payload:
            self.devices.pop(mac, None)
            if unsubscribe := self._subscriptions.pop(mac, None):
                unsubscribe()
            return
        try:
            device = Device.from_discovery(json.loads(msg.payload))
        except KeyError, IndexError, TypeError, ValueError:
            _LOGGER.debug("Unreadable discovery message on %s", msg.topic)
            return
        previous = self.devices.get(device.mac)
        self.devices[device.mac] = device
        if previous and previous.result_topic == device.result_topic:
            return
        if unsubscribe := self._subscriptions.pop(device.mac, None):
            unsubscribe()

        # Subscribed from the start, so that no answer can arrive too early.
        @callback
        def received(message: mqtt.ReceiveMessage, mac: str = device.mac) -> None:
            self._async_result(mac, message)

        self._subscriptions[device.mac] = await mqtt.async_subscribe(
            self.hass, device.result_topic, received
        )

    @callback
    def _async_result(self, mac: str, msg: mqtt.ReceiveMessage) -> None:
        if (reading := self._readings.get(mac)) is None:
            return
        try:
            payload = json.loads(msg.payload)
        except ValueError:
            return
        if not isinstance(payload, dict):
            return
        reading.data.update(_flatten(payload))
        if reading.wanted(reading.data):
            reading.done.set()

    async def _async_query(
        self,
        device: Device,
        commands: tuple[tuple[str, str], ...],
        wanted: Callable[[dict[str, Any]], bool],
    ) -> dict[str, Any]:
        """Send commands and wait for all the values."""
        reading = self._readings[device.mac] = _Reading(wanted)
        try:
            for command, payload in commands:
                await mqtt.async_publish(
                    self.hass, f"{device.command_topic}{command}", payload
                )
            async with asyncio.timeout(READ_TIMEOUT):
                await reading.done.wait()
        except TimeoutError as err:
            raise ReadError("no_reply") from err
        finally:
            self._readings.pop(device.mac, None)
        return reading.data

    async def async_read(self, mac: str) -> dict[str, Any]:
        """Timers of a device; cards asking together share the same reading."""
        if (device := self.devices.get(mac)) is None:
            raise ReadError("unknown_device")
        if (task := self._tasks.get(mac)) is None or task.done():
            task = self._tasks[mac] = self.hass.async_create_task(
                self._async_locked_read(device), eager_start=False
            )
        return await asyncio.shield(task)

    def _lock(self, mac: str) -> asyncio.Lock:
        """One conversation at a time with each device."""
        return self._locks.setdefault(mac, asyncio.Lock())

    async def _async_locked_read(self, device: Device) -> dict[str, Any]:
        async with self._lock(device.mac):
            return await self._async_read(device)

    async def _async_read(self, device: Device) -> dict[str, Any]:
        def complete(data: dict[str, Any]) -> bool:
            return "Timers" in data and all(
                f"Timer{number}" in data for number in range(1, TIMER_COUNT + 1)
            )

        data = await self._async_query(device, (("Timers", ""),), complete)
        slots = {
            int(match[1]): value
            for key, value in data.items()
            if (match := TIMER_KEY.match(key)) and isinstance(value, dict)
        }
        result: dict[str, Any] = {
            "enabled": data["Timers"] == "ON",
            "slots": slots,
            "latitude": None,
            "longitude": None,
        }
        # The position matters only for timers tied to sunrise or sunset.
        if any(slot.get("Enable") and slot.get("Mode") for slot in slots.values()):
            position = await self._async_query(
                device,
                (("Latitude", ""), ("Longitude", "")),
                lambda found: "Latitude" in found and "Longitude" in found,
            )
            result["latitude"] = float(position["Latitude"])
            result["longitude"] = float(position["Longitude"])
        return result

    async def async_save(
        self,
        mac: str,
        output: int,
        enabled: bool,
        items: list[dict[str, Any]],
        base: str,
    ) -> dict[str, Any]:
        """Write the timers of one output, then read the device again."""
        if (device := self.devices.get(mac)) is None:
            raise ReadError("unknown_device")
        async with self._lock(mac):
            data = await self._async_read(device)
            if revision(data["enabled"], data["slots"]) != base:
                raise ReadError("changed")
            writes = plan_writes(data["slots"], output, items)
            commands = [
                (f"Timer{slot}", json.dumps(timer, separators=(",", ":")))
                for slot, timer in writes
            ]
            if enabled != data["enabled"]:
                # Suspend before writing, resume only when everything is written.
                master = ("Timers", "1" if enabled else "0")
                commands.insert(len(commands) if enabled else 0, master)
            try:
                for command, payload in commands:
                    await self._async_query(
                        device,
                        ((command, payload),),
                        lambda found, key=command: key in found,
                    )
                saved = await self._async_read(device)
            except ReadError as err:
                raise ReadError("not_saved") from err
        for slot, timer in writes:
            stored = saved["slots"].get(slot, {})
            if any(str(stored.get(key)) != str(value) for key, value in timer.items()):
                raise ReadError("not_saved")
        if saved["enabled"] != enabled:
            raise ReadError("not_saved")
        return saved

    @callback
    def async_describe(self) -> list[dict[str, Any]]:
        """Devices and outputs, with the names they have in Home Assistant."""
        entities = er.async_get(self.hass)
        registry = dr.async_get(self.hass)
        areas = ar.async_get(self.hass)
        described = []
        for device in self.devices.values():
            entry = registry.async_get_device(
                connections={(dr.CONNECTION_NETWORK_MAC, dr.format_mac(device.mac))}
            )
            outputs = []
            for output, _kind, friendly in device.outputs:
                entity_id = next(
                    (
                        found
                        for platform, key in (("switch", "relay"), ("light", "light"))
                        if (
                            found := entities.async_get_entity_id(
                                platform,
                                TASMOTA_DOMAIN,
                                f"{device.mac}_{platform}_{key}_{output - 1}",
                            )
                        )
                    ),
                    None,
                )
                entity = entities.async_get(entity_id) if entity_id else None
                state = self.hass.states.get(entity_id) if entity_id else None
                area_id = (entity and entity.area_id) or (entry and entry.area_id)
                area = areas.async_get_area(area_id) if area_id else None
                outputs.append(
                    {
                        "output": output,
                        "entity_id": entity_id,
                        "name": (state and state.name)
                        or (entity and (entity.name or entity.original_name))
                        or friendly
                        or device.name,
                        "area": area.name if area else None,
                    }
                )
            if outputs:
                described.append(
                    {
                        "mac": device.mac,
                        "name": (entry and (entry.name_by_user or entry.name))
                        or device.name,
                        "model": device.model,
                        "outputs": outputs,
                    }
                )
        return sorted(described, key=lambda item: item["name"].lower())
