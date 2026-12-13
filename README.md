# Tasmota Timers for Home Assistant

[Italiano](README.it.md)

See on your phone what the **timers inside your Tasmota relays** will do, by day and by week.
The timers stay in the relay: they keep working even when Home Assistant is off.

Tap a relay to change its timers: bands and single actions, time or sunrise/sunset with offset, days,
suspend and resume. Nothing is written until you press **Save**, and the relay is read back to check.
"Copy to…" copies a schedule to other relays of the same card, with the same times or one after the other.
**Programs**: save the timers of one relay, or of all the relays of a card, in Home Assistant and load them back later.
Changing is allowed only to administrators, and only for relays where you turn it on in the card editor.

## Features
- A card for any group of relays (also single outputs of multi-channel devices): add as many cards as you like.
- **Day** view (00–24 bar per relay, current time) and **Week** view, where identical days share one row. The eye button hides relays with nothing scheduled (its default is set in the card).
- On/off pairs are shown as bands, also across midnight; sunrise and sunset with offset.
- Everything is set in the card editor: title, first view, legend, and name, type, icon and colour of each relay.
- Warns about timers without days, suspended timers and a device position far from home.
- Italian and English, light and dark theme.

## Requirements
- Home Assistant 2026.3 or newer, with the MQTT integration.
- Tasmota devices with MQTT discovery (`SetOption19 0`, the discovery used by the Tasmota integration).

## Installation
1. HACS → ⋮ → *Custom repositories* → add `https://github.com/giannisigalotti/ha-tasmota-timers` as *Integration*, then download it.
2. Restart Home Assistant.
3. *Settings → Devices & services → Add integration → Tasmota Timers*.
4. Add the **Tasmota Timers** card to a dashboard and choose the relays.

Without HACS: copy `custom_components/tasmota_timers` into the `custom_components` folder, then follow steps 2–4.

## How it reads the devices
To read, it sends `Timers` (and `Latitude`/`Longitude` for sunrise and sunset) with an empty message,
which in Tasmota is a query. Readings happen when a card is opened or refreshed.

## License
MIT
