# SMLIGHT Multi-Device Card

A configurable Lovelace card for SMLIGHT coordinators in Home Assistant.

**Supported device families:** SLZB-06, SLZB-MR1 and SLZB-Ultima3  
**Languages:** English and Dutch (automatically selected from the Home Assistant language)  
**Status:** early development (0.1.0)

This is an independent community project and is not affiliated with SMLIGHT or Home Assistant. SMLIGHT and product names are trademarks of their respective owners.

## Features

- One card intended for several SMLIGHT device families
- English and Dutch interface
- Connection, connection mode, firmware channel and radio information
- Optional firmware status and update/restart actions
- Configurable entity IDs, so entity naming differences between integrations and models can be handled
- Home Assistant theme variables and responsive layout

The card does not communicate with the coordinator directly. It displays entities exposed by your Home Assistant integrations.

## Installation

### Manual

1. Copy `smlight-multi-card.js` to `/config/www/smlight-multi-card.js`.
2. In Home Assistant, open **Settings → Dashboards → Resources**.
3. Add `/local/smlight-multi-card.js` as a JavaScript module.
4. Add a **Manual** card to a dashboard and use the YAML below.

### HACS

This repository includes HACS metadata. Add it to HACS as a custom repository with category **Dashboard**. Once the project is ready for regular use, releases will be published for versioned installation.

## Lovelace configuration

Start with the entities that exist in your installation. Omit unsupported entities.

```yaml
type: custom:smlight-multi-card
title: Zigbee Coordinator
model: SLZB-06 # SLZB-06, SLZB-MR1, SLZB-Ultima3 or auto
subtitle: SMLIGHT coordinator
confirm_actions: true
show_firmware: true
show_radio: true
entities:
  connection: binary_sensor.your_slzb_connection
  mode: sensor.your_slzb_connection_mode
  channel: sensor.your_slzb_firmware_channel
  radio: sensor.your_slzb_radio_protocol
  core_update: update.your_slzb_core_firmware
  core_restart: button.your_slzb_core_restart
  zigbee_update: update.your_slzb_zigbee_firmware
  zigbee_restart: button.your_slzb_zigbee_restart
  zwave_update: update.your_slzb_zwave_firmware
  zwave_restart: button.your_slzb_zwave_restart
```

All entity IDs above are examples. They must be replaced with the actual IDs from **Settings → Devices & services → Entities**. Firmware update and restart rows appear only when their entities are configured and available.

## Model-specific entity mapping

The three device families do not necessarily expose identical sensors, update entities or controls. The card therefore uses explicit entity mapping rather than assuming that every model has the same capabilities. Unsupported features should be left out of the configuration.

The initial release is a foundation, not a claim that every model's complete entity set has already been validated. In particular, the SLZB-MR1 and Ultima3 mappings need to be checked against real Home Assistant entity registries before being documented as defaults.

## Development

The card is a standalone JavaScript module and requires no build step.

- Main file: `smlight-multi-card.js`
- Version: `0.1.0`
- License: GNU Affero General Public License v3.0 only (AGPL-3.0-only); see [LICENSE](LICENSE).

This project was developed with reference to the feature set and configuration approach of [BeGiBue/home-assistant-slzb-card](https://github.com/BeGiBue/home-assistant-slzb-card), which targets the SLZB-MRW10U. This repository is a separate implementation intended to support the SLZB-06, SLZB-MR1 and SLZB-Ultima3. The upstream project is also licensed under AGPL-3.0-only.
