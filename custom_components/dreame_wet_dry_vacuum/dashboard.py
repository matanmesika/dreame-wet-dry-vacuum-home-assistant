"""Serve and register the bundled Dreame dashboard card."""
from __future__ import annotations

import asyncio
from pathlib import Path
from typing import TYPE_CHECKING
from urllib.parse import urlsplit

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

RESOURCE_PATH = "/dreame_wet_dry_vacuum/dreame-device-card.js"
RESOURCE_URL = f"{RESOURCE_PATH}?v=1.3.0"
_YAML_EXTRA_KEY = "dreame_wet_dry_vacuum_dashboard_extra"
_LOCK_KEY = "dreame_wet_dry_vacuum_dashboard_lock"
_STATIC_KEY = "dreame_wet_dry_vacuum_dashboard_static"


def _is_ours(item: dict) -> bool:
    """Match only the integration's own resource, including older versions."""
    return urlsplit(item.get("url", "")).path == RESOURCE_PATH


async def async_setup_dashboard(hass: HomeAssistant) -> None:
    """Serve the packaged card from the integration directory."""
    from homeassistant.components.http import StaticPathConfig

    async with hass.data.setdefault(_LOCK_KEY, asyncio.Lock()):
        if hass.data.get(_STATIC_KEY):
            return
        await hass.http.async_register_static_paths([
            StaticPathConfig(
                "/dreame_wet_dry_vacuum", str(Path(__file__).parent / "www"), True
            )
        ])
        hass.data[_STATIC_KEY] = True


async def async_register_dashboard(hass: HomeAssistant) -> None:
    """Register once for storage dashboards and support YAML dashboards."""
    async with hass.data.setdefault(_LOCK_KEY, asyncio.Lock()):
        await _async_register_dashboard(hass)


async def _async_register_dashboard(hass: HomeAssistant) -> None:
    from homeassistant.components.frontend import add_extra_js_url
    from homeassistant.components.lovelace.const import LOVELACE_DATA

    lovelace = hass.data[LOVELACE_DATA]
    resources = lovelace.resources
    if lovelace.resource_mode == "yaml":
        if not any(_is_ours(item) for item in resources.async_items()) and not hass.data.get(_YAML_EXTRA_KEY):
            add_extra_js_url(hass, RESOURCE_URL)
            hass.data[_YAML_EXTRA_KEY] = True
        return

    await resources.async_get_info()  # Load storage before inspecting its items.
    for item in resources.async_items():
        if _is_ours(item):
            if item["url"] != RESOURCE_URL or item.get("type") != "module":
                await resources.async_update_item(item["id"], {"res_type": "module", "url": RESOURCE_URL})
            return
    await resources.async_create_item({"res_type": "module", "url": RESOURCE_URL})


async def async_remove_dashboard(hass: HomeAssistant) -> None:
    """Remove only resources served by this integration."""
    async with hass.data.setdefault(_LOCK_KEY, asyncio.Lock()):
        await _async_remove_dashboard(hass)


async def _async_remove_dashboard(hass: HomeAssistant) -> None:
    from homeassistant.components.frontend import remove_extra_js_url
    from homeassistant.components.lovelace.const import LOVELACE_DATA

    if hass.data.pop(_YAML_EXTRA_KEY, False):
        remove_extra_js_url(hass, RESOURCE_URL)
    lovelace = hass.data[LOVELACE_DATA]
    if lovelace.resource_mode == "yaml":
        return
    resources = lovelace.resources
    await resources.async_get_info()
    for item in resources.async_items():
        if _is_ours(item):
            await resources.async_delete_item(item["id"])
