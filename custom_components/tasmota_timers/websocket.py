"""WebSocket commands used by the card."""

from __future__ import annotations

import asyncio
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util
from homeassistant.util.location import distance
import voluptuous as vol

from .const import DOMAIN
from .devices import ReadError, TasmotaDevices
from .presets import PresetError
from .schedule import PlanError, parse_schedule, revision
from .sun import week_sun_times

WS_DEVICES = f"{DOMAIN}/devices"
WS_SCHEDULES = f"{DOMAIN}/schedules"
WS_SAVE = f"{DOMAIN}/save"
WS_PRESETS = f"{DOMAIN}/presets"
WS_PRESET_SAVE = f"{DOMAIN}/preset_save"
WS_PRESET_DELETE = f"{DOMAIN}/preset_delete"

ITEM = vol.Schema(
    {
        vol.Required("kind"): vol.In(["band", "action"]),
        vol.Required("mode"): vol.In(["time", "sunrise", "sunset"]),
        vol.Required("start"): vol.All(int, vol.Range(min=-1439, max=1439)),
        vol.Optional("duration", default=None): vol.Any(None, int),
        vol.Optional("action", default=None): vol.Any(
            None, "on", "off", "toggle", "rule"
        ),
        vol.Required("days"): vol.All([bool], vol.Length(min=7, max=7)),
        vol.Optional("once", default=False): bool,
        vol.Optional("window", default=0): vol.All(int, vol.Range(min=0, max=15)),
        vol.Optional("slots", default=list): [int],
    },
    extra=vol.REMOVE_EXTRA,
)
# Beyond this the sun times of the device are not those of the home.
FAR_METERS = 100_000


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, ws_devices)
    websocket_api.async_register_command(hass, ws_schedules)
    websocket_api.async_register_command(hass, ws_save)
    websocket_api.async_register_command(hass, ws_presets)
    websocket_api.async_register_command(hass, ws_preset_save)
    websocket_api.async_register_command(hass, ws_preset_delete)


@callback
def _manager(hass: HomeAssistant) -> TasmotaDevices | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return entry.runtime_data
    return None


@websocket_api.websocket_command({vol.Required("type"): WS_DEVICES})
@callback
def ws_devices(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """List the devices that can be shown in a card."""
    if (manager := _manager(hass)) is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    connection.send_result(msg["id"], manager.async_describe())


async def _async_schedule(
    hass: HomeAssistant, manager: TasmotaDevices, mac: str
) -> dict[str, Any]:
    try:
        data = await manager.async_read(mac)
    except ReadError as err:
        return {"ok": False, "error": str(err)}
    except HomeAssistantError:
        return {"ok": False, "error": "mqtt"}
    return _payload(hass, data)


def _payload(hass: HomeAssistant, data: dict[str, Any]) -> dict[str, Any]:
    """Build what the card needs from a device that has been read."""
    sun = None
    far = False
    latitude, longitude = data["latitude"], data["longitude"]
    if latitude is not None:
        sun = week_sun_times(
            latitude, longitude, dt_util.now().date(), dt_util.get_default_time_zone()
        )
        away = distance(
            hass.config.latitude, hass.config.longitude, latitude, longitude
        )
        far = away is not None and away > FAR_METERS
    return {
        "ok": True,
        "enabled": data["enabled"],
        "items": parse_schedule(data["slots"]),
        "revision": revision(data["enabled"], data["slots"]),
        "sun": sun,
        "sun_far": far,
    }


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SCHEDULES,
        vol.Required("devices"): vol.All([str], vol.Length(max=64)),
    }
)
@websocket_api.async_response
async def ws_schedules(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Read the timers of the devices of a card."""
    if (manager := _manager(hass)) is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    macs = list(dict.fromkeys(mac.upper() for mac in msg["devices"]))
    results = await asyncio.gather(
        *(_async_schedule(hass, manager, mac) for mac in macs)
    )
    connection.send_result(msg["id"], dict(zip(macs, results, strict=True)))


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SAVE,
        vol.Required("device"): str,
        vol.Required("output"): vol.All(int, vol.Range(min=1, max=32)),
        vol.Required("enabled"): bool,
        vol.Required("revision"): str,
        vol.Required("items"): vol.All([ITEM], vol.Length(max=16)),
    }
)
@websocket_api.async_response
async def ws_save(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Write the timers of one output."""
    if (manager := _manager(hass)) is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    try:
        data = await manager.async_save(
            msg["device"].upper(),
            msg["output"],
            msg["enabled"],
            msg["items"],
            msg["revision"],
        )
    except (ReadError, PlanError) as err:
        connection.send_error(msg["id"], str(err), "Timers not saved")
        return
    except HomeAssistantError:
        connection.send_error(msg["id"], "mqtt", "MQTT is not available")
        return
    connection.send_result(msg["id"], _payload(hass, data))


RELAY = vol.Schema(
    {
        vol.Required("device"): str,
        vol.Required("output"): vol.All(int, vol.Range(min=1, max=32)),
        vol.Required("items"): vol.All([ITEM], vol.Length(max=16)),
    }
)


@websocket_api.websocket_command({vol.Required("type"): WS_PRESETS})
@callback
def ws_presets(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """List the saved programs."""
    if (manager := _manager(hass)) is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    connection.send_result(msg["id"], manager.presets.items)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_PRESET_SAVE,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Required("scope"): vol.In(["relay", "card"]),
        vol.Required("relays"): vol.All([RELAY], vol.Length(min=1, max=64)),
    }
)
@websocket_api.async_response
async def ws_preset_save(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Keep a program."""
    if (manager := _manager(hass)) is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    relays = [
        {
            **relay,
            # The position in the device means nothing outside of it.
            "items": [{**item, "slots": []} for item in relay["items"]],
        }
        for relay in msg["relays"]
    ]
    try:
        await manager.presets.async_save(msg["name"], msg["scope"], relays)
    except PresetError as err:
        connection.send_error(msg["id"], str(err), "Program not saved")
        return
    connection.send_result(msg["id"], manager.presets.items)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): WS_PRESET_DELETE, vol.Required("preset_id"): str}
)
@websocket_api.async_response
async def ws_preset_delete(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Forget a program."""
    if (manager := _manager(hass)) is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    await manager.presets.async_delete(msg["preset_id"])
    connection.send_result(msg["id"], manager.presets.items)
