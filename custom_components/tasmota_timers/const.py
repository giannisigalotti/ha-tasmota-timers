"""Constants of the Tasmota Timers integration."""

DOMAIN = "tasmota_timers"

FRONTEND_FILE = "tasmota-timers-card.js"
FRONTEND_URL = f"/{DOMAIN}/{FRONTEND_FILE}"

TASMOTA_DOMAIN = "tasmota"
CONF_DISCOVERY_PREFIX = "discovery_prefix"
DEFAULT_DISCOVERY_PREFIX = "tasmota/discovery"

TIMER_COUNT = 16
READ_TIMEOUT = 5.0
