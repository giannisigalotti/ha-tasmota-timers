"""Setup, reading over MQTT and WebSocket commands (all data is made up)."""

import json

from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
import pytest
from pytest_homeassistant_custom_component.common import async_fire_mqtt_message

from custom_components.tasmota_timers import devices as devices_module
from custom_components.tasmota_timers.const import DOMAIN

MAC = "AABBCCDDEEFF"
DISCOVERY = {
    "mac": MAC,
    "dn": "Test relay",
    "fn": ["Valve", None],
    "t": "testrelay",
    "ft": "%prefix%/%topic%/",
    "tp": ["cmnd", "stat", "tele"],
    "rl": [1, 0],
    "md": "Basic",
}


def timers(mode=0):
    """All the answers of a device with one band."""
    off = {
        "Enable": 0,
        "Mode": 0,
        "Time": "00:00",
        "Window": 0,
        "Days": "0000000",
        "Repeat": 0,
        "Output": 1,
        "Action": 0,
    }
    data = {"Timers": "ON", **{f"Timer{n}": off for n in range(1, 17)}}
    on = {**off, "Enable": 1, "Mode": mode, "Days": "1111111", "Repeat": 1}
    data["Timer1"] = {**on, "Time": "10:00" if not mode else "00:00", "Action": 1}
    data["Timer2"] = {**on, "Time": "10:30" if not mode else "01:00"}
    return data


@pytest.fixture
async def relay(hass: HomeAssistant, mqtt_mock):
    """The integration with one discovered device that answers to queries."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": "user"}
    )
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    async_fire_mqtt_message(
        hass, f"tasmota/discovery/{MAC}/config", json.dumps(DISCOVERY)
    )
    await hass.async_block_till_done()

    state = {"answers": {"Timers": timers()}, "published": []}

    async def publish(topic, payload, *args, **kwargs):
        state["published"].append((topic, payload))
        command = topic.rsplit("/", 1)[-1]
        if answer := state["answers"].get(command):
            hass.loop.call_soon(
                async_fire_mqtt_message,
                hass,
                "stat/testrelay/RESULT",
                json.dumps(answer),
            )

    mqtt_mock.async_publish.side_effect = publish
    return state


async def call(client, message):
    """Send a WebSocket command."""
    await client.send_json_auto_id(message)
    return await client.receive_json()


async def test_devices_and_schedules(hass, relay, hass_ws_client):
    client = await hass_ws_client(hass)
    listed = (await call(client, {"type": "tasmota_timers/devices"}))["result"]
    assert listed[0]["outputs"] == [
        {"output": 1, "entity_id": None, "name": "Valve", "area": None}
    ]

    response = await call(
        client, {"type": "tasmota_timers/schedules", "devices": [MAC, "000000000000"]}
    )
    read = response["result"][MAC]
    assert read["ok"] and read["enabled"] and read["sun"] is None
    assert [(i["kind"], i["start"], i["duration"]) for i in read["items"]] == [
        ("band", 600, 30)
    ]
    assert response["result"]["000000000000"] == {
        "ok": False,
        "error": "unknown_device",
    }
    # Only queries: a payload would change the device.
    assert relay["published"] == [("cmnd/testrelay/Timers", "")]


async def test_grouped_answers_and_sun(hass, relay, hass_ws_client):
    await hass.config.async_set_time_zone("Europe/Paris")
    data = timers(mode=2)
    relay["answers"] = {
        "Timers": {
            "Timers": "ON",
            "Timers1": {k: v for k, v in data.items() if k != "Timers"},
        },
        "Latitude": {"Latitude": 48.85836},
        "Longitude": {"Longitude": 2.294442},
    }
    client = await hass_ws_client(hass)
    response = await call(
        client, {"type": "tasmota_timers/schedules", "devices": [MAC]}
    )
    read = response["result"][MAC]
    assert read["items"][0]["mode"] == "sunset"
    assert len(read["sun"]) == 7 and read["sun"][0]["sunset"] > 12 * 60
    assert read["sun_far"]
    assert all(payload == "" for _, payload in relay["published"])


async def test_no_reply(hass, relay, hass_ws_client, monkeypatch):
    monkeypatch.setattr(devices_module, "READ_TIMEOUT", 0.05)
    relay["answers"] = {}
    client = await hass_ws_client(hass)
    response = await call(
        client, {"type": "tasmota_timers/schedules", "devices": [MAC]}
    )
    assert response["result"][MAC] == {"ok": False, "error": "no_reply"}


async def test_removed_device(hass, relay, hass_ws_client):
    async_fire_mqtt_message(hass, f"tasmota/discovery/{MAC}/config", "")
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)
    assert (await call(client, {"type": "tasmota_timers/devices"}))["result"] == []


async def test_needs_mqtt(hass: HomeAssistant):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": "user"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "mqtt_required"


def stateful(mqtt_mock, state):
    """A device that keeps what is written into it."""
    memory = timers()

    async def publish(topic, payload, *args, **kwargs):
        state["published"].append((topic, payload))
        command = topic.rsplit("/", 1)[-1]
        if command == "Timers":
            if payload:
                memory["Timers"] = "ON" if payload == "1" else "OFF"
            answer = memory
        else:
            if payload:
                memory[command] = {**memory[command], **json.loads(payload)}
            answer = {command: memory[command]}
        hass = state["hass"]
        hass.loop.call_soon(
            async_fire_mqtt_message, hass, "stat/testrelay/RESULT", json.dumps(answer)
        )

    mqtt_mock.async_publish.side_effect = publish
    return memory


async def test_save(hass, relay, mqtt_mock, hass_ws_client):
    memory = stateful(mqtt_mock, {**relay, "hass": hass})
    client = await hass_ws_client(hass)
    read = (await call(client, {"type": "tasmota_timers/schedules", "devices": [MAC]}))[
        "result"
    ][MAC]
    (band,) = read["items"]
    save = {
        "type": "tasmota_timers/save",
        "device": MAC,
        "output": 1,
        "enabled": False,
        "revision": read["revision"],
        "items": [{**band, "duration": 45}],
    }
    response = await call(client, save)
    assert response["success"], response
    assert response["result"]["items"][0]["duration"] == 45
    assert not response["result"]["enabled"]
    assert memory["Timer2"]["Time"] == "10:45"

    # The device has changed since that reading: nothing is written.
    relay["published"].clear()
    response = await call(client, save)
    assert response["error"]["code"] == "changed"
    assert all(payload == "" for _, payload in relay["published"])


async def test_save_needs_admin(
    hass, relay, hass_ws_client, hass_read_only_access_token
):
    client = await hass_ws_client(hass, hass_read_only_access_token)
    response = await call(
        client,
        {
            "type": "tasmota_timers/save",
            "device": MAC,
            "output": 1,
            "enabled": True,
            "revision": "",
            "items": [],
        },
    )
    assert response["error"]["code"] == "unauthorized"


async def test_presets(hass, relay, hass_ws_client, hass_storage):
    client = await hass_ws_client(hass)
    item = {
        "kind": "band",
        "mode": "time",
        "start": 600,
        "duration": 30,
        "action": None,
        "days": [True] * 7,
        "slots": [1, 2],
    }
    save = {
        "type": "tasmota_timers/preset_save",
        "name": "Summer",
        "scope": "card",
        "relays": [{"device": MAC, "output": 1, "items": [item]}],
    }
    (first,) = (await call(client, save))["result"]
    assert first["relays"][0]["items"][0]["slots"] == []
    # The same name replaces; another scope does not.
    (again,) = (await call(client, {**save, "name": "summer "}))["result"]
    assert again["id"] == first["id"] and again["name"] == "summer"
    assert len((await call(client, {**save, "scope": "relay"}))["result"]) == 2
    assert len(hass_storage["tasmota_timers.presets"]["data"]["presets"]) == 2
    response = await call(
        client, {"type": "tasmota_timers/preset_delete", "preset_id": first["id"]}
    )
    assert [p["scope"] for p in response["result"]] == ["relay"]
    listed = (await call(client, {"type": "tasmota_timers/presets"}))["result"]
    assert listed == response["result"]


async def test_presets_need_admin(
    hass, relay, hass_ws_client, hass_read_only_access_token
):
    client = await hass_ws_client(hass, hass_read_only_access_token)
    response = await call(
        client, {"type": "tasmota_timers/preset_delete", "preset_id": "x"}
    )
    assert response["error"]["code"] == "unauthorized"
