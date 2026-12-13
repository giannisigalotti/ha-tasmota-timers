"""Shared fixtures."""

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Allow the integration under test."""
    return


@pytest.fixture
def expected_lingering_timers() -> bool:
    """The mocked MQTT client keeps its periodic timer until the loop closes."""
    return True
