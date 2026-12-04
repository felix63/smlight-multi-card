# SMLIGHT Multi-Device Card

A configurable Lovelace card for SMLIGHT coordinators in Home Assistant.

**Supported device families:** SLZB-06, SLZB-MR1 and SLZB-Ultima3  
**Languages:** English and Dutch (automatically selected from Home Assistant)  
**Status:** early development (0.6.0; local device artwork and editor fix)

This is an independent community project and is not affiliated with SMLIGHT or Home Assistant. SMLIGHT and product names are trademarks of their respective owners.

## Features

- Model-specific bundled SVG device artwork and responsive product header
- Icon-based connection, mode, firmware channel and radio information
- **Firmware** section with a Core block and up to three configurable radio blocks
- Radio modes: Zigbee Coordinator, Zigbee Router, Zigbee Hub, Thread Only, Thread + OTBR and Z-Wave
- Update status, installed firmware version, temperature and restart action for non-Z-Wave radios; Z-Wave shows its restart action
- LED on/off and LED night-mode controls
- RAM usage and device temperature when the corresponding sensors report valid values
- Home Assistant visual editor for model, display options and entity overrides
- English and Dutch interface
- Model-specific entity profiles with optional YAML overrides
- Home Assistant theme variables and responsive layout

The card does not communicate with the coordinator directly. It displays and controls entities exposed by your Home Assistant integration.

## Installation

### Manual

1. Copy `smlight-multi-card.js` to `/config/www/smlight-multi-card.js`.
2. Copy the complete repository `images/` folder to `/config/www/images/` (keep the folder name `images`).
3. In Home Assistant, open **Settings → Dashboards → Resources**.
4. Add `/local/smlight-multi-card.js` as a JavaScript module.
5. Add a **Manual** card to a dashboard and use the visual editor or the YAML below.

### HACS

This repository includes HACS metadata. Add it to HACS as a custom repository with category **Dashboard**. Once the project is ready for regular use, releases will be published for versioned installation.

## Lovelace configuration

The model profile supplies the entity IDs listed below automatically. Use the `entities:` section only to override a default or to use different entity IDs.

```yaml
type: custom:smlight-multi-card
title: Zigbee Coordinator
model: SLZB-06 # SLZB-06, SLZB-MR1, SLZB-Ultima3 or auto
subtitle: SMLIGHT coordinator
confirm_actions: true
show_image: true
show_firmware: true # controls the Firmware section
show_radio: true    # shows the radio mode/type sensor
# image_url: https://example.com/my-device-image.png
entities:
  connection: binary_sensor.your_slzb_connection
  mode: sensor.your_slzb_connection_mode
  channel: sensor.your_slzb_firmware_channel
  temperature: sensor.your_slzb_temperature
  ram: sensor.your_slzb_ram_usage
  leds: switch.your_slzb_disable_leds
  night: switch.your_slzb_led_night_mode
  core_update: update.your_slzb_core_firmware
  core_restart: button.your_slzb_core_restart
  core_temperature: sensor.your_slzb_core_temperature
radios:
  - mode: Zigbee Coordinator
    update: update.your_slzb_zigbee_firmware
    version: sensor.your_slzb_zigbee_firmware_version # optional; installed_version is read from update entity when available
    temperature: sensor.your_slzb_zigbee_temperature
    restart: button.your_slzb_zigbee_restart
  - mode: Thread + OTBR
    update: update.your_slzb_otbr_firmware
    temperature: sensor.your_slzb_otbr_temperature
    restart: button.your_slzb_otbr_restart
  - mode: Z-Wave
    restart: button.your_slzb_zwave_restart
```

All entity IDs in the example are placeholders. Check the actual IDs under **Settings → Devices & services → Entities**. A row is hidden when its entity is missing, unavailable or unknown. Core temperature is discovered automatically where a matching entity is exposed; set `entities.core_temperature` to override it. Each radio slot can be configured independently under `radios:`. Up to three radio slots are supported. For non-Z-Wave radios, the update entity provides update status and, when available, the installed firmware version through its `installed_version` attribute. A separate `version:` entity can override/supply the version. Temperature and restart entities are configured per radio. Z-Wave intentionally displays only its restart action. The Ultima3 RAM entity in the installation used to develop this profile currently reports `unknown`, so its RAM value is omitted until Home Assistant provides a valid reading.

## Model-specific defaults

The defaults below are based on entities found in one Home Assistant installation. They are starting profiles, not universal IDs guaranteed by every integration version.

- **SLZB-06:** core and Zigbee firmware, core/Zigbee chip temperatures, LED controls, RAM and restart actions.
- **SLZB-MR1:** core and active Zigbee firmware, separate router/coordinator radio-type and chip-temperature sensors, LED controls and RAM.
- **SLZB-Ultima3:** core, OTBR and Zigbee firmware; core and radio chip temperatures; separate core, OTBR, Zigbee and Z-Wave restart actions; LED controls. The RAM sensor is included but hidden while its state is unknown.

### LED controls

The integration exposes the LED control as a `disable_leds` switch. The card intentionally inverts its displayed state: **LEDs On** means `disable_leds: off`, and **LEDs Off** means `disable_leds: on`. LED night mode uses the switch state directly. Both controls call Home Assistant's `switch.toggle` service.

### Images

The repository bundles original SVG illustrations for the SLZB-06, SLZB-MR1 and SLZB-Ultima3 in `images/`. They are loaded relative to the card JavaScript module, so they work with both HACS and manual installation without an external image host. You can hide the illustration with `show_image: false` or override it with `image_url:`.

## Development

The card is a standalone JavaScript module and requires no build step.

- Main file: `smlight-multi-card.js`
- Version: `0.6.0`
- License: GNU Affero General Public License v3.0 only (AGPL-3.0-only); see [LICENSE](LICENSE).

This project was developed with reference to the feature set and configuration approach of [BeGiBue/home-assistant-slzb-card](https://github.com/BeGiBue/home-assistant-slzb-card), which targets the SLZB-MRW10U. This repository is a separate implementation intended to support the SLZB-06, SLZB-MR1 and SLZB-Ultima3. The upstream project is also licensed under AGPL-3.0-only.
