# Tasmota Timers for Home Assistant

[Italiano](README.it.md)

[![Validate](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/validate.yml/badge.svg)](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/validate.yml)
[![Tests](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/tests.yml/badge.svg)](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/tests.yml)

See and change, from your phone, the **timers kept inside your Tasmota relays**: watering, lights, pumps, anything
a Tasmota device switches. The timers stay in the relay, so they keep working when Home Assistant is off.

<p>
  <img src="https://raw.githubusercontent.com/giannisigalotti/ha-tasmota-timers/main/docs/images/day-en.png" width="260" alt="Day view">
  <img src="https://raw.githubusercontent.com/giannisigalotti/ha-tasmota-timers/main/docs/images/week-en.png" width="260" alt="Week view">
  <img src="https://raw.githubusercontent.com/giannisigalotti/ha-tasmota-timers/main/docs/images/edit-en.png" width="260" alt="Editing a relay">
</p>

*Screenshots with example data.*

## Features
- **One card per group of relays**, also single outputs of multi-channel devices. Add as many cards as you like.
- **Day** view (one 00–24 bar per relay, with the current time) and **Week** view, where identical days share a row.
- On/off timer pairs are shown as time bands, also across midnight; sunrise and sunset with offset.
- **Editing**: bands and single actions, days, suspend and resume. Nothing is written until you press **Save**,
  then the relay is read back to check.
- **Copy** a schedule to other relays of the card, with the same times or one relay after the other.
- **Programs**: save the timers of one relay, or of a whole card, in Home Assistant and load them back later.
- Hide the relays that have nothing scheduled.
- Warns about timers without days, suspended timers and a device position far from home.
- Italian and English, light and dark theme.

## Requirements
- Home Assistant 2026.3 or newer, with the MQTT integration.
- Tasmota devices announced over MQTT discovery (`SetOption19 0`, the discovery used by the Tasmota integration).
  Tried with Tasmota 11.1.0 and 13.2.0.

## Installation
[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=giannisigalotti&repository=ha-tasmota-timers&category=integration)

1. Download it: with the button above, or search for **Tasmota Timers** in the Marketplace
   (Home Assistant 2026.11 or later) or in HACS (2026.10 or earlier).
2. Restart Home Assistant.
3. **Settings → Devices & services → Add integration → Tasmota Timers**. There is nothing to configure.
4. Edit a dashboard, add the **Tasmota Timers** card and choose the relays.

The card is registered by the integration: no dashboard resource to add.
Without HACS, copy `custom_components/tasmota_timers` into your `custom_components` folder and follow steps 2–4.

## Card options
Everything is set in the visual editor of the card. The editor can take a few seconds to show its fields.

| Option | Meaning | Default |
|:--|:--|:--|
| `title` | Heading of the card | none |
| `view` | First view: `day` or `week` | `day` |
| `show_view_switch` | Day / Week selector | on |
| `show_legend` | Legend under the bars | on |
| `hide_idle` | Start with idle relays hidden (suspended, or no timer with a day) | off |
| `outputs` | Relays of the card, in order | |

For each relay: `name`, `type` (`water`, `light`, `pump`, `other`), `icon`, `color` and `editable`.

```yaml
type: custom:tasmota-timers-card
title: Garden
view: week
outputs:
  - device: AABBCCDDEEFF   # MAC of the Tasmota device
    output: 1
    name: Lawn
    type: water
    editable: true
```

## Using the card
- Tap a relay to open it, tap a timer to change it. **Save** and **Cancel** appear only when something changed.
- **⋯** holds the rest: copy to other relays, load or save a program, read the relays again.
- The eye button shows or hides the idle relays.
- Changing timers needs an administrator, and the relay must have **Allow changing the timers** turned on in the card.

## Good to know
- **A timer with days selected really switches the relay.** Check times and days before saving.
- A Tasmota device has 16 timers **shared by all its outputs**; a time band uses two of them.
- *Timers active / suspended* is a single switch for the whole device.
- Sunrise and sunset use the `Latitude` and `Longitude` of the device; the factory values are those of Paris.
  Offsets go up to 11:59.
- Programs are stored in Home Assistant, not in the relay, and are removed with the integration.
- Loading a card program empties the timers of a relay for which the program has none; the summary shown before
  applying says so.

## How it talks to the devices
Only over MQTT, on your broker. To read, it sends `Timers` (and `Latitude` / `Longitude`) with an empty message,
which in Tasmota is a query, when a card is opened or refreshed. It writes only when you save, copy or apply a program.

## Removing
Remove the card from your dashboards, then the integration from **Devices & services**, then uninstall it from HACS.
The timers already in the relays stay where they are.

## Day Bands, or timers in the relay?
These cards keep the schedule **inside the Tasmota relay**: it runs even when Home Assistant is off, but only for
Tasmota devices. For anything else (valves, lights, pumps, scripts and scenes of any integration) there is
[Day Bands](https://github.com/giannisigalotti/ha-daybands), where **Home Assistant does the switching**, so it has to
be on.

## Problems and ideas
Open an [issue](https://github.com/giannisigalotti/ha-tasmota-timers/issues).

## More integrations
Other Home Assistant integrations by the same author are listed on the [GitHub profile](https://github.com/giannisigalotti).

## License
MIT
