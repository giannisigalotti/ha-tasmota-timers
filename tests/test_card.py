"""The pure functions of the card, run with node."""

import json
from pathlib import Path
import shutil
import subprocess

import pytest

CARD = (
    Path(__file__).parents[1]
    / "custom_components/tasmota_timers/frontend/tasmota-timers-card.js"
)
HARNESS = """
const registry = {};
globalThis.HTMLElement = class {};
globalThis.window = globalThis;
globalThis.customElements = { define: (name, cls) => (registry[name] = cls) };
require(process.argv[1]);
const { marksOf, describe, nowIn, cssColor, stepDuration, copyItems, overlapping, weekRows, daysText, summary, TEXTS } = registry["tasmota-timers-card"].logic;
const day = (...on) => [0, 1, 2, 3, 4, 5, 6].map((d) => on.includes(d));
const band = { kind: "band", mode: "time", start: 1380, duration: 120, days: day(4), window: 0, once: false };
const sunset = { kind: "action", mode: "sunset", start: -20, action: "off", days: day(0), window: 0, once: false };
const sun = Array(7).fill({ sunrise: 360, sunset: 1080 });
const text = (items, d) => marksOf(items, d, sun).map((m) => describe(m, TEXTS.it));
const retro = [{ ...band, start: 620, duration: 5, days: day(0), slots: [1, 2] }];
const second = copyItems(retro, 1, 1, true);
const late = copyItems([band], 1, 0, true)[0];
const week = (items, times) => weekRows(items, times, 6, TEXTS.it).map((r) => [r.label, r.today]);
const moving = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ sunrise: 360, sunset: 1080 + d }));
const at = (days) => ({ ...band, start: 540, duration: 60, days });
console.log(JSON.stringify({
  words: [daysText(day(0, 2, 4), TEXTS.it), daysText(day(0, 1, 2, 3, 4, 5, 6), TEXTS.it), summary(at(day(0)), TEXTS.it), summary(sunset, TEXTS.it)],
  rows: [
    week([at(day(0, 2, 4))], sun),
    week([at(day(0, 1, 2, 3, 6))], sun),
    week([{ ...sunset, days: day(0, 1, 2, 3, 4, 5, 6) }], moving),
  ],
  copy: [copyItems(retro, 2, 0, false)[0].start, second[0].start, "slots" in second[0], late.start, late.days.indexOf(true)],
  overlap: [overlapping([retro, copyItems(retro, 1, 0, false)]), overlapping([retro, copyItems(retro, 1, 0, true), second])],
  friday: marksOf([band], 4).map((m) => [m.from, m.to]),
  saturday: marksOf([band], 5).map((m) => [m.from, m.to]),
  texts: [text([band], 4), text([band], 5), text([sunset], 0)],
  now: nowIn("Europe/Rome", new Date("2026-12-13T06:30:00Z")),
  steps: [stepDuration(60, true), stepDuration(75, false), stepDuration(3, false), stepDuration(10, false)],
  colors: [cssColor("blue", "#000"), cssColor('red" onload="x', "#000")],
}));
"""


@pytest.mark.skipif(shutil.which("node") is None, reason="node is not installed")
def test_logic():
    out = json.loads(
        subprocess.run(
            ["node", "-e", HARNESS, str(CARD)],
            check=True,
            capture_output=True,
            text=True,
        ).stdout
    )
    assert out["friday"] == [[1380, 1440]]
    assert out["saturday"] == [[0, 60]]
    assert out["texts"] == [
        ["23:00 per 2h"],
        ["fino alle 01:00"],
        ["spegne tramonto −20′ (17:40)"],
    ]
    assert out["rows"] == [
        [["L M V", False], ["M G S D", True]],
        [["L–G D", True], ["V S", False]],  # noqa: RUF001
        [["tutti", True]],
    ]
    assert out["words"] == [
        "lun mer ven",
        "tutti i giorni",
        "09:00 · 1h",
        "spegne tramonto −20′",
    ]
    # Friday 23:00 for two hours: the next relay starts on Saturday at 01:00.
    assert out["copy"] == [620, 630, False, 60, 5]
    assert out["overlap"] == [True, False]
    assert out["steps"] == [75, 60, 3, 5]
    assert out["now"] == {"day": 6, "minutes": 450}
    assert out["colors"] == ["var(--blue-color, #000)", "#000"]
