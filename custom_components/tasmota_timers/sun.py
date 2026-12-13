"""Sunrise and sunset as the device computes them, from its own position."""

from __future__ import annotations

from datetime import date, datetime, timedelta, tzinfo

from astral import Observer
from astral.sun import sunrise, sunset


def week_sun_times(
    latitude: float, longitude: float, today: date, zone: tzinfo
) -> list[dict[str, int | None]]:
    """Minutes of sunrise and sunset for the next seven days, Monday first."""
    observer = Observer(latitude, longitude)
    week: list[dict[str, int | None]] = [{} for _ in range(7)]
    for ahead in range(7):
        day = today + timedelta(days=ahead)
        for name, event in (("sunrise", sunrise), ("sunset", sunset)):
            try:
                moment: datetime = event(observer, date=day, tzinfo=zone)
            except ValueError:
                # No sunrise or sunset that day, near the poles.
                week[day.weekday()][name] = None
            else:
                week[day.weekday()][name] = moment.hour * 60 + moment.minute
    return week
