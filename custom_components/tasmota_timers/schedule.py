"""Turn the raw timers of a Tasmota device into bands and single actions.

The result does not contain anything specific to Tasmota, so that the card only
deals with "what happens on which days".
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
import hashlib
import json
from typing import Any

MODES = {0: "time", 1: "sunrise", 2: "sunset"}
ACTIONS = {0: "off", 1: "on", 2: "toggle", 3: "rule"}
DAY_MINUTES = 24 * 60
# Tasmota accepts offsets from sunrise and sunset up to 11:59.
MAX_OFFSET = 12 * 60 - 1
MODE_NUMBERS = {name: number for number, name in MODES.items()}
ACTION_NUMBERS = {name: number for number, name in ACTIONS.items()}


class PlanError(Exception):
    """The items cannot be written; the message is a code for the card."""


@dataclass(frozen=True)
class Timer:
    """One enabled timer."""

    slot: int
    output: int
    mode: str
    start: int
    days: tuple[bool, ...]
    action: str
    once: bool
    window: int


@dataclass(frozen=True)
class Item:
    """A band (on, then off after a while) or a single action."""

    kind: str
    output: int
    mode: str
    start: int
    duration: int | None
    action: str | None
    days: tuple[bool, ...]
    once: bool
    window: int
    slots: tuple[int, ...]


def parse_time(value: str) -> int:
    """Minutes of "HH:MM" or "-HH:MM"."""
    text = value.strip()
    sign = -1 if text.startswith("-") else 1
    hours, minutes = text.lstrip("+-").split(":")
    return sign * (int(hours) * 60 + int(minutes))


def parse_days(value: str) -> tuple[bool, ...]:
    """Tasmota days start on Sunday; the result starts on Monday."""
    days = [char not in "0-" for char in value.ljust(7, "0")[:7]]
    return tuple(days[1:] + days[:1])


def parse_timer(slot: int, raw: dict[str, Any]) -> Timer | None:
    """Read one timer; disabled or unreadable ones give None."""
    try:
        if not int(raw["Enable"]):
            return None
        return Timer(
            slot=slot,
            output=int(raw.get("Output", 1)),
            mode=MODES[int(raw.get("Mode", 0))],
            start=parse_time(raw["Time"]),
            days=parse_days(str(raw["Days"])),
            action=ACTIONS[int(raw["Action"])],
            once=not int(raw.get("Repeat", 1)),
            window=int(raw.get("Window", 0)),
        )
    except KeyError, TypeError, ValueError:
        return None


def _duration(on: Timer, off: Timer) -> int | None:
    """Length of the band made by two timers, or None if they are not a pair."""
    if (on.output, on.mode, on.once) != (off.output, off.mode, off.once):
        return None
    length = off.start - on.start
    off_days = on.days
    if on.mode == "time" and length < 0:
        # Past midnight: the switch off happens on the following day.
        length += DAY_MINUTES
        off_days = on.days[-1:] + on.days[:-1]
    if length <= 0 or off.days != off_days:
        return None
    return length


def build_items(timers: list[Timer]) -> list[Item]:
    """Pair each switch on with the nearest matching switch off."""
    candidates = sorted(
        (length, on.slot, off.slot)
        for on in timers
        if on.action == "on"
        for off in timers
        if off.action == "off" and (length := _duration(on, off)) is not None
    )
    by_slot = {timer.slot: timer for timer in timers}
    used: set[int] = set()
    items: list[Item] = []
    for length, on_slot, off_slot in candidates:
        if on_slot in used or off_slot in used:
            continue
        used |= {on_slot, off_slot}
        on = by_slot[on_slot]
        items.append(
            Item(
                "band",
                on.output,
                on.mode,
                on.start,
                length,
                None,
                on.days,
                on.once,
                on.window,
                (on_slot, off_slot),
            )
        )
    items.extend(
        Item(
            "action",
            timer.output,
            timer.mode,
            timer.start,
            None,
            timer.action,
            timer.days,
            timer.once,
            timer.window,
            (timer.slot,),
        )
        for timer in timers
        if timer.slot not in used
    )
    return sorted(items, key=lambda item: (item.output, item.mode, item.start))


def parse_schedule(slots: dict[int, dict[str, Any]]) -> list[dict[str, Any]]:
    """Items of the raw timers, keyed by their number."""
    timers = [
        timer
        for slot, raw in sorted(slots.items())
        if (timer := parse_timer(slot, raw))
    ]
    return [asdict(item) for item in build_items(timers)]


def revision(enabled: bool, slots: dict[int, dict[str, Any]]) -> str:
    """Fingerprint of what is in the device, to notice changes made elsewhere."""
    text = json.dumps([enabled, sorted(slots.items())], sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:16]


def format_time(minutes: int) -> str:
    """Tasmota "HH:MM", with a leading minus for negative offsets."""
    hours, rest = divmod(abs(minutes), 60)
    return f"{'-' if minutes < 0 else ''}{hours:02d}:{rest:02d}"


def format_days(days: list[bool]) -> str:
    """Days from Monday first to the Sunday first string of Tasmota."""
    return "".join("1" if day else "0" for day in [days[6], *days[:6]])


def _timers_of(item: dict[str, Any], output: int) -> list[dict[str, Any]]:
    """One or two Tasmota timers that make an item."""
    mode = item["mode"]
    days = list(item["days"])
    start = item["start"]

    def timer(time: int, when: list[bool], action: str) -> dict[str, Any]:
        if mode == "time":
            if not 0 <= time < DAY_MINUTES:
                raise PlanError("invalid")
        elif abs(time) > MAX_OFFSET:
            raise PlanError("offset_range")
        return {
            "Enable": 1,
            "Mode": MODE_NUMBERS[mode],
            "Time": format_time(time),
            "Window": item["window"],
            "Days": format_days(when),
            "Repeat": 0 if item["once"] else 1,
            "Output": output,
            "Action": ACTION_NUMBERS[action],
        }

    if item["kind"] == "action":
        if item["action"] is None:
            raise PlanError("invalid")
        return [timer(start, days, item["action"])]
    duration = item["duration"]
    if duration is None or not 0 < duration < DAY_MINUTES:
        raise PlanError("invalid")
    end = start + duration
    off_days = days
    if mode == "time" and end >= DAY_MINUTES:
        end -= DAY_MINUTES
        off_days = days[-1:] + days[:-1]
    return [timer(start, days, "on"), timer(end, off_days, "off")]


def _same(raw: dict[str, Any], wanted: dict[str, Any]) -> bool:
    """Whether the device already holds these values."""
    current = parse_timer(0, raw)
    return current is not None and current == parse_timer(0, wanted)


def _blank(raw: dict[str, Any]) -> bool:
    return raw.get("Time") == "00:00" and not any(parse_days(str(raw.get("Days", ""))))


def plan_writes(
    slots: dict[int, dict[str, Any]], output: int, items: list[dict[str, Any]]
) -> list[tuple[int, dict[str, Any]]]:
    """Timers to write so that an output has exactly these items.

    Timers of the other outputs are never touched. Switch offs and removals come
    first, so that an interrupted saving cannot leave an output on for ever.
    """
    own = {
        slot
        for slot, raw in slots.items()
        if int(raw.get("Enable", 0)) and int(raw.get("Output", 1)) == output
    }
    disabled = {slot for slot, raw in slots.items() if not int(raw.get("Enable", 0))}
    targets = [(item, _timers_of(item, output)) for item in items]
    claimed: set[int] = set()
    assigned: list[list[int | None]] = []
    # Items keep the slots they were read from, so unchanged ones are not written.
    for item, timers in targets:
        previous = list(item.get("slots") or [])
        row: list[int | None] = []
        for index in range(len(timers)):
            slot = previous[index] if index < len(previous) else None
            if slot in own | disabled and slot not in claimed:
                claimed.add(slot)
                row.append(slot)
            else:
                row.append(None)
        assigned.append(row)
    free = sorted(own - claimed) + sorted(
        disabled - claimed, key=lambda slot: (not _blank(slots[slot]), slot)
    )
    writes: list[tuple[int, dict[str, Any]]] = []
    for (_, timers), row in zip(targets, assigned, strict=True):
        for timer, kept in zip(timers, row, strict=True):
            slot = kept
            if slot is None:
                if not free:
                    raise PlanError("no_space")
                slot = free.pop(0)
                claimed.add(slot)
            if not _same(slots[slot], timer):
                writes.append((slot, timer))
    writes.extend((slot, {"Enable": 0}) for slot in sorted(own - claimed))
    return sorted(writes, key=lambda write: (write[1].get("Action") == 1, write[0]))
