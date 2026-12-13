"""Tests of the pairing of the timers."""

import pytest

from custom_components.tasmota_timers.schedule import (
    PlanError,
    parse_days,
    parse_schedule,
    plan_writes,
)


def raw(time, action, days="1111111", enable=1, mode=0, output=1, repeat=1, window=0):
    """One timer as Tasmota sends it."""
    return {
        "Enable": enable,
        "Mode": mode,
        "Time": time,
        "Window": window,
        "Days": days,
        "Repeat": repeat,
        "Output": output,
        "Action": action,
    }


def test_days_start_on_monday():
    # Tasmota: Sunday and Monday.
    assert parse_days("SM-----") == (True, False, False, False, False, False, True)


def test_two_bands_without_days():
    items = parse_schedule(
        {
            1: raw("10:20", 1, "0000000"),
            2: raw("10:25", 0, "0000000"),
            3: raw("16:30", 1, "0000000"),
            4: raw("16:40", 0, "0000000"),
            5: raw("00:00", 0, "0000000", enable=0),
        }
    )
    assert [(i["kind"], i["start"], i["duration"], i["slots"]) for i in items] == [
        ("band", 620, 5, (1, 2)),
        ("band", 990, 10, (3, 4)),
    ]


def test_band_past_midnight_needs_shifted_days():
    on = raw("23:00", 1, "0000010")  # Friday
    off = raw("01:00", 0, "0000001")  # Saturday
    (band,) = parse_schedule({1: on, 2: off})
    assert (band["kind"], band["duration"]) == ("band", 120)

    same_day = parse_schedule({1: on, 2: raw("01:00", 0, "0000010")})
    assert [i["kind"] for i in same_day] == ["action", "action"]


def test_sunset_band_with_negative_offset():
    (band,) = parse_schedule({1: raw("-00:20", 1, mode=2), 2: raw("05:40", 0, mode=2)})
    assert (band["mode"], band["start"], band["duration"]) == ("sunset", -20, 360)


def test_unpaired_timers_stay_single():
    items = parse_schedule(
        {
            1: raw("19:00", 1, output=1),
            2: raw("20:00", 0, output=2),
            3: raw("21:00", 2),
            4: raw("22:00", 1, mode=1),
            5: {"Enable": 1},
        }
    )
    assert [i["kind"] for i in items] == ["action"] * 4
    assert sorted(i["action"] for i in items) == ["off", "on", "on", "toggle"]


def test_nearest_switch_off_wins():
    items = parse_schedule({1: raw("08:00", 1), 2: raw("09:00", 1), 3: raw("09:30", 0)})
    assert [(i["kind"], i["slots"]) for i in items] == [
        ("action", (1,)),
        ("band", (2, 3)),
    ]


def empty(*filled):
    """Sixteen disabled timers, with some replaced."""
    slots = {n: raw("00:00", 0, "0000000", enable=0) for n in range(1, 17)}
    slots.update(dict(filled))
    return slots


def apply(slots, writes):
    """What the device holds after the writes."""
    return {n: {**slot, **dict(writes).get(n, {})} for n, slot in slots.items()}


def items_of(slots, output=1):
    return [i for i in parse_schedule(slots) if i["output"] == output]


def test_saving_what_was_read_writes_nothing():
    slots = empty((1, raw("23:00", 1, "0000010")), (2, raw("01:00", 0, "0000001")))
    assert plan_writes(slots, 1, items_of(slots)) == []


def test_new_band_round_trip():
    band = {
        "kind": "band",
        "mode": "time",
        "start": 1430,
        "duration": 20,
        "action": None,
        "days": [False] * 6 + [True],
        "once": False,
        "window": 0,
        "slots": [],
    }
    slots = empty()
    writes = plan_writes(slots, 1, [band])
    # The switch off is written first and falls on Monday.
    assert [(n, w["Time"], w["Action"], w["Days"]) for n, w in writes] == [
        (2, "00:10", 0, "0100000"),
        (1, "23:50", 1, "1000000"),
    ]
    (read,) = items_of(apply(slots, writes))
    assert (read["start"], read["duration"], read["slots"]) == (1430, 20, (1, 2))


def test_removal_leaves_other_outputs_alone():
    slots = empty(
        (1, raw("08:00", 1)),
        (2, raw("09:00", 0)),
        (3, raw("08:00", 1, output=2)),
    )
    assert plan_writes(slots, 1, []) == [(1, {"Enable": 0}), (2, {"Enable": 0})]


def test_limits():
    action = {
        "kind": "action",
        "mode": "time",
        "start": 60,
        "duration": None,
        "action": "on",
        "days": [False] * 7,
        "once": False,
        "window": 0,
    }
    full = {n: raw("08:00", 1, output=2) for n in range(1, 17)}
    with pytest.raises(PlanError, match="no_space"):
        plan_writes(full, 1, [action])
    band = {
        **action,
        "kind": "band",
        "mode": "sunset",
        "start": 600,
        "duration": 200,
    }
    with pytest.raises(PlanError, match="offset_range"):
        plan_writes(empty(), 1, [band])
