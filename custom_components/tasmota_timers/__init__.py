"""Tasmota Timers: see in Home Assistant the timers kept inside Tasmota devices."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components import mqtt
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from . import websocket
from .const import (
    CONF_DISCOVERY_PREFIX,
    DEFAULT_DISCOVERY_PREFIX,
    DOMAIN,
    FRONTEND_FILE,
    FRONTEND_URL,
    TASMOTA_DOMAIN,
)
from .devices import TasmotaDevices
from .presets import store_of

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type TasmotaTimersConfigEntry = ConfigEntry[TasmotaDevices]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the WebSocket API and the card."""
    websocket.async_register(hass)
    integration = await async_get_integration(hass, DOMAIN)
    path = Path(__file__).parent / "frontend" / FRONTEND_FILE
    await hass.http.async_register_static_paths(
        [StaticPathConfig(FRONTEND_URL, str(path), cache_headers=False)]
    )
    # The file fingerprint makes browsers load a new card after every update.
    digest = await hass.async_add_executor_job(_fingerprint, path)
    add_extra_js_url(hass, f"{FRONTEND_URL}?v={integration.version}-{digest}")
    return True


def _fingerprint(path: Path) -> str:
    """Short hash of a file."""
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]


async def async_setup_entry(
    hass: HomeAssistant, entry: TasmotaTimersConfigEntry
) -> bool:
    """Start following the Tasmota devices."""
    if not await mqtt.async_wait_for_mqtt_client(hass):
        raise ConfigEntryNotReady("MQTT is not available")
    prefix = next(
        (
            tasmota.data[CONF_DISCOVERY_PREFIX]
            for tasmota in hass.config_entries.async_entries(TASMOTA_DOMAIN)
            if CONF_DISCOVERY_PREFIX in tasmota.data
        ),
        DEFAULT_DISCOVERY_PREFIX,
    )
    manager = TasmotaDevices(hass, prefix)
    await manager.async_start()
    entry.runtime_data = manager
    entry.async_on_unload(manager.async_stop)
    return True


async def async_unload_entry(
    hass: HomeAssistant, entry: TasmotaTimersConfigEntry
) -> bool:
    """Unload (the subscriptions are removed by their callback)."""
    return True


async def async_remove_entry(
    hass: HomeAssistant, entry: TasmotaTimersConfigEntry
) -> None:
    """Delete the saved programs of an integration that is removed."""
    await store_of(hass).async_remove()
