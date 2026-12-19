<img src="https://upload.wikimedia.org/wikipedia/commons/f/f9/Logo_of_Dreame.svg" alt="Dreame official corporate wordmark" width="320">

# Dreame Wet & Dry Vacuum — Home Assistant integration

Unofficial Home Assistant integration for Dreame wet & dry stick vacuums (H14 and experimental H15 support). The [Dreame Wet & Dry Dashboard](https://github.com/matanmesika/dreame-device-card) is bundled with the integration from version 0.2.4. After configuring a device, select **Dreame Device Card** in the dashboard card picker. Remove any previously added standalone Dreame card resource to avoid loading two versions.

## Dashboard screenshots

These screenshots show the [Dreame Device Card](https://github.com/matanmesika/dreame-device-card) running on this integration, with the entity states of a real H15 Pro Heat in Home Assistant. The tabs follow the Dreamehome app, in the same order and with the same names.

### H15 Pro Heat tabs

| Mopping Mode | Washing and Drying Settings |
| :---: | :---: |
| ![Mopping Mode tab](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/mopping-mode.png) | ![Washing and Drying Settings tab](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/washing-drying-settings.png) |

| Device Settings | Maintenance |
| :---: | :---: |
| ![Device Settings tab](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/device-settings.png) | ![Maintenance tab](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/maintenance.png) |

### Pages inside the tabs

| Customize Settings | Set Wash & Dry Mode | Advanced Settings |
| :---: | :---: | :---: |
| ![Customize Settings](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/customize-settings.png) | ![Set Wash & Dry Mode](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/wash-dry-mode.png) | ![Advanced Settings](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/advanced-settings.png) |

### Hebrew interface

| מצב ניגוב | הגדרות שטיפה וייבוש | תחזוקה |
| :---: | :---: | :---: |
| ![Mopping Mode in Hebrew](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/mopping-mode-he.png) | ![Washing and Drying Settings in Hebrew](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/washing-drying-settings-he.png) | ![Maintenance in Hebrew](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/maintenance-he.png) |

### Light theme and H14

| Light theme | H14 |
| :---: | :---: |
| ![Light theme](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/mopping-mode-light.png) | ![H14 dashboard](https://raw.githubusercontent.com/matanmesika/dreame-device-card/main/docs/screenshots/mopping-mode-h14.png) |

The light-theme and H14 images use sample values. What the card shows always depends on the entities your device provides.

## Brand and integration information

**Official visual identity:** Dreame introduced this black uppercase wordmark with a gold smile curve in the A at IFA 2023. [Dreame's announcement](https://www.prnewswire.com/news-releases/dreame-unveils-upgraded-brand-identity-at-ifa-2023-reflective-of-enriched-customer-experience-301911151.html) · [SVG and attribution (Wikimedia Commons)](https://commons.wikimedia.org/wiki/File:Logo_of_Dreame.svg) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), as listed there). Dreame owns its brand and trademarks. This community integration is unofficial.

The logo at the top documents the **current company logo**, not the older local Home Assistant integration icon. This documentation change does not change the installed integration's icon/logo image files or device functionality.

## Integration icon troubleshooting (Home Assistant / HACS)

The integration **ships its own icon** in `custom_components/dreame_wet_dry_vacuum/brand/icon.png` and `icon@2x.png`, alongside `logo.png`. These files must remain in the installed integration folder; do not copy them into the Lovelace card or use the card's icon as a substitute. Home Assistant **2026.3 or newer** supports local integration brand images without a separate brands-repository submission.

After installing/updating this repository through HACS, **restart Home Assistant** and check **Settings → Devices & services** for the integration icon. To troubleshoot a missing icon, confirm that `/config/custom_components/dreame_wet_dry_vacuum/brand/icon.png` exists. In Home Assistant 2026.3+, the authenticated brand image endpoint is `/api/brands/integration/dreame_wet_dry_vacuum/icon.png` (requires authentication; `?placeholder=no` avoids a misleading placeholder). A missing icon **only in the HACS download listing** may be the [known HACS frontend issue](https://github.com/hacs/integration/issues/5402), even when Home Assistant displays the integration icon correctly. Do not interpret the HACS placeholder as proof that the integration's icon was deleted.

## Install through HACS

First, search HACS for **Dreame Wet & Dry Vacuum**. This integration is not yet in the default catalog; until it is included, use the custom repository fallback below. The dashboard card is bundled automatically from v0.2.4, so a separate card installation is not required.

[![Add Dreame Wet & Dry Vacuum to HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=matanmesika&repository=dreame-wet-dry-vacuum-home-assistant&category=integration)

**[Open HACS custom repository shortcut](https://my.home-assistant.io/redirect/hacs_repository/?owner=matanmesika&repository=dreame-wet-dry-vacuum-home-assistant&category=integration)** · [GitHub repository](https://github.com/matanmesika/dreame-wet-dry-vacuum-home-assistant)

If the shortcut does not open: open **HACS → ⋮ → Custom repositories**, enter `https://github.com/matanmesika/dreame-wet-dry-vacuum-home-assistant`, choose **Integration**, then **Add** and **Download**. Restart Home Assistant, then open **Settings → Devices & services → Add integration → Dreame Wet & Dry Vacuum**. This is a custom repository, not a default HACS catalog listing.

**Fork notice:** This repository is a fork of [morcus/dreame-wet-dry-vacuum-home-assistant](https://github.com/morcus/dreame-wet-dry-vacuum-home-assistant). Select only one source of the integration in HACS to avoid duplicate installations. H14 is the originally tested device; H15 functionality requires hardware validation.


A custom [Home Assistant](https://www.home-assistant.io/) integration for **Dreame wet & dry stick vacuums**, developed and tested against the **Dreame H14 Pro** (`dreame.hold.w2306e`).

It connects to the Dreame cloud, authenticates with your Dreame account, and exposes the device's status, statistics, consumables, alerts and settings as Home Assistant entities. Live state updates are delivered through the cloud **MQTT push** feed, with a periodic web poll as a fallback.

> ⚠️ This is an **unofficial** integration. It is not affiliated with, endorsed by, or supported by Dreame. Use at your own risk. The cloud API is undocumented and may change at any time.

---

## Integration branding (Home Assistant 2026.3+)

The integration installs its **own Dreame icon and wordmark** in
`custom_components/dreame_wet_dry_vacuum/brand/`: `icon.png` (256×256),
`icon@2x.png` (512×512), `logo.png` and `logo@2x.png`.
These are **integration assets**, not part of the Lovelace dashboard.
For provenance and reproducibility see [branding source](assets/branding/README.md).

After installing/reloading the integration in Home Assistant 2026.3+,
the icon is supplied locally through Home Assistant's brand image API.
A separate issue in the HACS frontend may still display
“Icon not available” on the **HACS download listing** even while the
integration's icon appears correctly in Devices & Services:
[hacs/integration#5402](https://github.com/hacs/integration/issues/5402).

## Features

This is a *wet & dry stick* vacuum (not a robot), so there is **no `vacuum` entity**. Instead the integration exposes the device through standard entity platforms:

### Sensors
- **State** — current activity (mopping, drying, self-cleaning, charging, …)
- **Battery** level (%)
- **Washing / drying progress** levels (real-time, MQTT only)
- **Totals & history** — total run time, total clean count, last clean time and duration, self-clean / self-dry totals (diagnostic)
- **Consumables** — front/back roller brushes and filter: hours remaining, with % and minutes as attributes
- **Water level** and **suction mode**

### Binary sensors (alerts)
- Clean-water tank empty
- Detergent empty
- Dirty-water tank full / missing / needs cleaning
- Self-cleaning recommended (dirty brush/tube)
- Auto-detergent state

### Switches
- Light, auto detergent mixing, automatic rinse, automatic drying, timed dry after cleaning, custom mode

### Numbers
- Voice volume, timed-dry duration, and custom-mode settings (suction power, water flow, brush speed)

### Selects
- Traction force (light / balanced / strong)

### Buttons
- Start self-cleaning
- Start self-drying

> Some controls are *optimistic*: the device does not report their current value back, so the entity reflects the last command you sent.

Entity names are translated (English and French) and follow your Home Assistant UI language.

---

## Requirements

- Home Assistant **2025.1.0** or newer
- A **Dreame** account (the same one you use in the Dreamehome app) with your vacuum already added
- Network access from Home Assistant to the Dreame cloud (`eu`/`cn` regions supported)

Python dependencies (`pycryptodome`, `paho-mqtt`) are installed automatically by Home Assistant from the integration's `manifest.json`.

---

## Installation

### Option A — HACS (recommended)

1. Make sure [HACS](https://hacs.xyz/) is installed.
2. Search HACS for **Dreame Wet & Dry Vacuum**. The default catalog does not yet include this integration; if it is not listed, open **HACS → ⋮ → Custom repositories** and add `https://github.com/matanmesika/dreame-wet-dry-vacuum-home-assistant` as an **Integration**.
3. Select **Dreame Wet & Dry Vacuum**, confirm that the repository is this integration, and download it.
4. **Restart Home Assistant**, configure the integration, and add **Dreame Device Card** from the dashboard card picker. No separate card download or resource registration is needed.
5. If migrating from a standalone installation, remove its old dashboard resource before using the bundled card.

### Option B — Manual

1. Copy the folder `custom_components/dreame_wet_dry_vacuum/` into your Home Assistant `config/custom_components/` directory.
2. **Restart Home Assistant.**

---

## Configuration

1. Go to **Settings → Devices & Services → Add Integration**.
2. Search for **Dreame Wet & Dry Vacuum**.
3. Enter your **Dreame account email**, **password**, and **region** (`auto` by default; the account country comes from Home Assistant, and you are asked for it only when HA has none).
4. If your account has more than one device, pick the vacuum you want to add.

The integration creates one device with all of its entities. State is updated in real time via MQTT, with a web poll every 5 minutes as a safety net.

## Configuration and data handling

- The login flow asks for the Dreame account credentials. Country selection is taken from Home Assistant when available; there is no hard-coded Israel/account-country fallback.
- Automatic server discovery prefers authoritative region/domain data returned during login. Bounded regional discovery is used only if needed; the integration does not continuously submit the password to every region.
- Account credentials and cloud tokens are held by Home Assistant's config-entry storage and are not written to diagnostic exports.
- Diagnostics redact identifiers and credentials before export. Review an export before sharing it publicly because device state and model/firmware metadata may still be present.
- Cloud/MQTT delivery is used when available, with periodic HTTP polling as a fallback.

## H15 mapping status

H15 mappings and evidence are recorded in [H15_MAPPING.md](H15_MAPPING.md). The integration distinguishes confirmed, plugin-derived, candidate, and unmapped values. English names and enum labels are used in the mapping profile. Unverified meanings are not inferred from H14. The profile is incomplete pending vendor information and controlled device tests.

In particular, water-tank status and alert readback are exposed only where the observed value has a verified interpretation. Do not treat an absent warning, `-1`, an empty response, or an unknown enum as proof that a tank is installed, empty, or full. Maintenance percentages are shown only when a valid device maximum is available; no guessed service interval is substituted for unknown H15 data.

The supported H15 commands are limited to settings and maintenance actions present in the integration. Every command should be checked in the Home Assistant state and on the physical device. The integration reports failed or unconfirmed writes rather than claiming the device accepted them.


---

## HACS compatibility — what's required & what's done

For reference, here is the checklist HACS uses to validate a custom **integration** repository, and how this project meets it.

| Requirement | Status | Notes |
|---|---|---|
| Integration lives in `custom_components/<domain>/` | ✅ | `custom_components/dreame_wet_dry_vacuum/` |
| `manifest.json` with `domain`, `name`, `version` | ✅ | required for custom integrations |
| `manifest.json` `documentation` URL | ✅ | points to this repository |
| `manifest.json` `issue_tracker` URL | ✅ | points to the GitHub issues page |
| `manifest.json` `codeowners` | ✅ | `["@morcus"]` |
| `hacs.json` in repository root | ✅ | `name`, `content_in_root: false`, `render_readme`, `homeassistant` |
| `README.md` in repository root | ✅ | this file (`render_readme: true`) |
| `LICENSE` in repository root | ✅ | MIT |
| CI validation (HACS Action + hassfest) | ✅ | `.github/workflows/validate.yml` |
| Brand assets (`brand/icon.png`) | ✅ | local legacy Dreame D artwork — see note below |
| Repository is **public** on GitHub | ✅ | set to *Public* |
| GitHub repository **description** is set | ✅ | set in the repo's *About* section |
| GitHub repository **topics** | ✅ | `home-assistant`, `hacs`, `dreame`, `vacuum`, … |
| At least one **release / tag** | ✅ | [`v0.1.0`](https://github.com/morcus/dreame-wet-dry-vacuum-home-assistant/releases/tag/v0.1.0) |

> **Brand icon note:** The currently bundled icon and logo were generated from an older purple **Dreame** vector wordmark, as documented in [`assets/branding/README.md`](assets/branding/README.md). They are not the newer 2023 black-and-gold corporate logo shown at the top of this README. The local files are intentionally unchanged by this documentation update. Replacing them should be a separate branding-asset change with license review and Home Assistant verification.

### Optional: getting into the default HACS store

To make the integration installable without adding it as a custom repository, submit it to the [HACS default repositories](https://hacs.xyz/docs/publish/include):

1. Ensure all ✅/⬜ items above are satisfied (public repo, description, topics, a release, and a passing structure).
2. Run the [HACS Action](https://github.com/hacs/action) and the [hassfest](https://developers.home-assistant.io/blog/2020/04/16/hassfest/) checks in CI (recommended — see below).
3. Open a PR against [`hacs/default`](https://github.com/hacs/default) adding your repository.

### Recommended: validation workflows

Add GitHub Actions so HACS and Home Assistant structure are validated on every push. Create `.github/workflows/validate.yml`:

```yaml
name: Validate

on:
  push:
  pull_request:
  schedule:
    - cron: "0 0 * * *"

jobs:
  hacs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hacs/action@main
        with:
          category: integration

  hassfest:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: home-assistant/actions/hassfest@master
```

---

## Development

Unit tests (no Home Assistant install required) and linting:

```bash
pip install pytest ruff aiohttp pycryptodome "paho-mqtt>=2.0"
pytest
ruff check custom_components tests
```

Both run in CI on every push, alongside the HACS and hassfest validations.

---

## Bundled dashboard release synchronization

A stable GitHub release of [Dreame Device Card](https://github.com/matanmesika/dreame-device-card/releases) is the source for the bundled dashboard. The [Sync stable Dreame card release workflow](.github/workflows/sync-card-release.yml) checks the latest stable release every 30 minutes (GitHub may delay scheduled runs). It ignores drafts and prereleases, embeds the H15 image, updates the resource cache version, increments the integration patch version, and publishes only after card and integration tests, HACS and hassfest pass. The process does not require a personal access token. Users of the bundled card only need to update the integration through HACS.

To test on demand, use **Actions → Sync stable Dreame card release → Run workflow**. Dry run is enabled by default and does not publish or change main. Disable dry run on main to request an immediate verified sync. An unchanged card version does not create another release. If the integration has unrelated unreleased version changes or the card layout has changed unexpectedly, the sync fails safely for manual review.

## Versioning

The integration version lives in `custom_components/dreame_wet_dry_vacuum/manifest.json`. When you publish a new GitHub release, bump that version to match the release tag so HACS can track updates.

---

## Troubleshooting

- **`invalid_auth`** — wrong email/password, or wrong region. Make sure you can sign in to the Dreamehome app with the same credentials.
- **`cannot_connect`** — Home Assistant cannot reach the Dreame cloud; check connectivity and the selected region.
- **`no_devices`** — the account has no compatible device. Confirm the vacuum is added to that Dreame account.
- Enable debug logging to investigate:

  ```yaml
  logger:
    default: warning
    logs:
      custom_components.dreame_wet_dry_vacuum: debug
  ```

---

## Disclaimer

This project is provided "as is", without warranty of any kind. It uses an unofficial, reverse-engineered cloud API and may break at any time if Dreame changes their service. Credentials are stored by Home Assistant and used only to talk to the Dreame cloud.

---

## License

[MIT](LICENSE) © 2026 Matan Mesika. Based on [morcus/dreame-wet-dry-vacuum-home-assistant](https://github.com/morcus/dreame-wet-dry-vacuum-home-assistant), which its author released into the public domain under The Unlicense.
