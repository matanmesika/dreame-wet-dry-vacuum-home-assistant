"""Test the bundled dashboard resource lifecycle with a Lovelace-like store."""
import asyncio
import importlib.util
import sys
import types
from pathlib import Path

import pytest


@pytest.fixture
def dashboard(monkeypatch):
    """Load dashboard code with minimal Home Assistant interfaces."""
    modules = {name: types.ModuleType(name) for name in (
        "homeassistant", "homeassistant.components", "homeassistant.components.frontend",
        "homeassistant.components.http", "homeassistant.components.lovelace",
        "homeassistant.components.lovelace.const", "homeassistant.core",
    )}
    modules["homeassistant.components.frontend"].add_extra_js_url = lambda hass, url: hass.extra.add(url)
    modules["homeassistant.components.frontend"].remove_extra_js_url = lambda hass, url: hass.extra.remove(url)
    modules["homeassistant.components.http"].StaticPathConfig = lambda *args: args
    modules["homeassistant.components.lovelace.const"].LOVELACE_DATA = "lovelace"
    modules["homeassistant.core"].HomeAssistant = object
    for name, module in modules.items():
        monkeypatch.setitem(sys.modules, name, module)
    path = Path(__file__).parents[1] / "custom_components/dreame_wet_dry_vacuum/dashboard.py"
    spec = importlib.util.spec_from_file_location("test_dreame_dashboard", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Resources:
    def __init__(self, items=()):
        self.items = list(items)

    async def async_get_info(self):
        return {}

    def async_items(self):
        return list(self.items)

    async def async_create_item(self, data):
        self.items.append({"id": "new", "type": data["res_type"], "url": data["url"]})

    async def async_update_item(self, item_id, data):
        item = next(i for i in self.items if i["id"] == item_id)
        item.update(type=data["res_type"], url=data["url"])

    async def async_delete_item(self, item_id):
        self.items = [i for i in self.items if i["id"] != item_id]


def make_hass(resources, mode="storage"):
    return types.SimpleNamespace(
        data={"lovelace": types.SimpleNamespace(resources=resources, resource_mode=mode)},
        extra=set(),
    )


def test_storage_registration_is_idempotent_and_preserves_other_resources(dashboard):
    resources = Resources([{"id": "other", "type": "module", "url": "/other.js"}])
    hass = make_hass(resources)
    asyncio.run(dashboard.async_register_dashboard(hass))
    asyncio.run(dashboard.async_register_dashboard(hass))
    assert len(resources.items) == 2
    resources.items[1]["url"] = dashboard.RESOURCE_PATH + "?v=old"
    asyncio.run(dashboard.async_register_dashboard(hass))
    assert resources.items[1]["url"] == dashboard.RESOURCE_URL
    asyncio.run(dashboard.async_remove_dashboard(hass))
    assert [i["id"] for i in resources.items] == ["other"]


def test_yaml_mode_uses_extra_module_once(dashboard):
    hass = make_hass(Resources(), "yaml")
    asyncio.run(dashboard.async_register_dashboard(hass))
    asyncio.run(dashboard.async_register_dashboard(hass))
    assert hass.extra == {dashboard.RESOURCE_URL}
    asyncio.run(dashboard.async_remove_dashboard(hass))
    assert not hass.extra


def test_yaml_existing_resource_is_preserved(dashboard):
    hass = make_hass(Resources([{"url": dashboard.RESOURCE_URL, "type": "module"}]), "yaml")
    asyncio.run(dashboard.async_register_dashboard(hass))
    assert not hass.extra
    asyncio.run(dashboard.async_remove_dashboard(hass))
    assert len(hass.data["lovelace"].resources.items) == 1
