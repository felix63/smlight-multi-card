# SMLIGHT Multi-Device Card

A configurable Lovelace card for SMLIGHT coordinators in Home Assistant.

**Supported device families:** SLZB-06, SLZB-MR1 and SLZB-Ultima3  
**Languages:** English and Dutch (automatically selected from Home Assistant)  
**Current version:** 0.13.1

| SLZB-06 | SLZB-MR1 | SLZB-Ultima3 |
|---|---|---|
| ![SLZB-06](https://raw.githubusercontent.com/felix63/smlight-multi-card/main/dist/images/slzb-06.png) | ![SLZB-MR1](https://raw.githubusercontent.com/felix63/smlight-multi-card/main/dist/images/slzb-mr1.png) | ![SLZB-Ultima3](https://raw.githubusercontent.com/felix63/smlight-multi-card/main/dist/images/slzb-ultima3.png) |


This is an independent community project and is not affiliated with SMLIGHT or Home Assistant. SMLIGHT and product names are trademarks of their respective owners.

## Features

- Model-specific bundled PNG device artwork and responsive product header with the device area name
- Active connection type and status (Ethernet, Wi-Fi or USB), firmware channel and elapsed Core uptime since the reported start timestamp on one information line
- Optional display controls for RAM, LED controls, Ambilight and IR activity
- **Firmware** section with a Core block and up to three configurable radio blocks
- Radio modes: Zigbee Coordinator, Zigbee Router, Zigbee Hub, Thread Only, Thread + OTBR and Z-Wave
- Firmware details show the installed version and chip temperature, with an update notice only when a newer version is available; each radio has its own restart action, including Z-Wave
- LED on/off and LED night-mode controls
- Graphical RAM-usage meter with model-specific internal-memory capacity, percentage and used/total display
- Optional 12-hour temperature history graph for Core and up to two configured radio temperature sensors, with concise `core`, `radio 1` and `radio 2` legend labels
- Optional Ultima3 Ambilight controls (power and effect selection), configurable only for the Ultima3 profile
- Compact visual editor with labeled display and radio options; option groups remain open while toggling settings; model-specific radio slots (1 for SLZB-06, 2 for MR1, 3 for Ultima3); Z-Wave hides non-applicable firmware fields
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

This repository is installable through HACS as a custom repository. In HACS, open the three-dot menu, choose **Custom repositories**, add `felix63/smlight-multi-card`, and select category **Dashboard**. HACS installs the card JavaScript and its bundled local device images from `dist/`.

## Lovelace configuration

The model profile supplies the entity IDs listed below automatically. Use the `entities:` section only to override a default or to use different entity IDs.

```yaml
type: custom:smlight-multi-card
title: Zigbee Coordinator
model: SLZB-06 # SLZB-06, SLZB-MR1, SLZB-Ultima3 or auto
confirm_actions: true
show_image: true
show_firmware: true # Core firmware details
show_radio: true    # Radio firmware blocks
show_ram: true
show_leds: true
show_ambilight: true # Ultima3 only
show_ir: true       # Ultima3 only
show_temperature_history: true # optional 12-hour graph; default: true
# image_url: https://example.com/my-device-image.png
entities:
  connection: binary_sensor.your_slzb_ethernet
  mode: sensor.your_slzb_connection_mode
  channel: sensor.your_slzb_firmware_channel
  core_uptime: sensor.your_slzb_core_uptime # optional; displayed when available
  temperature: sensor.your_slzb_temperature
  ram: sensor.your_slzb_ram_usage
  ambilight: light.slzb_ultima3_ambilight # optional, Ultima3 only
  ir_receiver: infrared.living_room_slzb_ultima3_infrared_receiver
  ir_emitter: infrared.slzb_ultima3_ir_emitter
  leds: switch.your_slzb_disable_leds
  night: switch.your_slzb_led_night_mode
  core_update: update.your_slzb_core_firmware
  core_restart: button.your_slzb_core_restart
  core_temperature: sensor.your_slzb_core_temperature
ram_capacity_kb: 520 # optional override; model defaults: 520 / 520 / 320 kB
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

All entity IDs in the example are placeholders. Check the actual IDs under **Settings → Devices & services → Entities**. Rows are omitted when their configured entity is missing or unavailable; action buttons (such as restart buttons) can still be shown when Home Assistant reports their state as `unknown`, which is normal for button entities. 

## Model-specific defaults

The defaults below are based on the entity IDs supplied for this installation. They are starting profiles, not universal IDs guaranteed by every integration version. The connection row displays only the currently selected connection type and its status; the Core uptime field is optional.

- **SLZB-06:** Ethernet connection, firmware channel, core and Zigbee firmware, core/Zigbee chip temperatures, LED controls, RAM and restart actions.
- **SLZB-MR1:** Ethernet connection, firmware channel, core firmware, Zigbee Router and Coordinator firmware slots with their respective temperature sensors, LED controls and RAM.
- **SLZB-Ultima3:** Ethernet/Wi-Fi/USB connection status, firmware channel, core, OTBR and Zigbee firmware; core and radio chip temperatures; separate core, OTBR, Zigbee and Z-Wave restart actions; LED controls. The RAM sensor is shown as a percentage bar against the model's internal RAM capacity. The Ultima3 Ambilight section is available when its light entity exists. The card also shows the last receiver and emitter timestamps when the infrared entities are available.

### Radio's 

Each radio slot can be configured independently under `radios:`. Up to three radio slots are supported. For non-Z-Wave radios, the configured update entity supplies the installed and available firmware versions through its `installed_version` and `available_version` attributes when present. A separate `version:` entity is retained as a compatibility override/fallback. The card displays the installed version and temperature, and adds an update notice only when a newer version is detected. Temperature and restart entities are configured per radio. Z-Wave intentionally displays only its restart action. 
This section is optional can be shown or hidden using `show_radio`. 

### RAM meter

RAM usage is displayed as a bar and percentage using the model's nominal internal RAM capacity (SLZB-06: 520 kB; SLZB-MR1: 520 kB; SLZB-Ultima3: 520 kB). Override this with `ram_capacity_kb` if your hardware revision differs. The Ultima3's separate PSRAM is not included in this internal-RAM percentage.
The meter converts the sensor's kB reading into a percentage of the model's nominal internal RAM capacity. The capacity can be overridden with `ram_capacity_kb` in YAML or the visual editor. The percentage excludes external PSRAM.
This section is optional can be shown or hidden using `show_ram`.

### LED controls

The integration exposes the LED control as a `disable_leds` switch. The card intentionally inverts its displayed state: **LEDs On** means `disable_leds: off`, and **LEDs Off** means `disable_leds: on`. LED night mode uses the switch state directly. Both controls call Home Assistant's `switch.toggle` service.
This section is optional can be shown or hidden using `show_leds`.

### Temperature 
Core temperature is discovered automatically where a matching entity is exposed; set `entities.core_temperature` to override it. 
The optional 12-hour temperature graph can be controlled with `show_temperature_history` (default: enabled) and is shown below RAM usage when valid temperature sensors are available. The optional `core_uptime` entity is shown beside the connection and firmware-channel fields when available. When its device class is `timestamp`, the card calculates and displays the elapsed time since that timestamp.
This section is optional can be shown or hidden using `show_leds`.

### Ambilight (SLZB-Ultima3)

The Ultima3 profile uses `sensor.slzb_ultima3_core_bedrijfstijd` for elapsed Core uptime and a nominal RAM capacity of 520 kB. It includes `light.slzb_ultima3_ambilight`, `binary_sensor.slzb_ultima3_ethernet`, `binary_sensor.slzb_ultima3_internet`, `infrared.living_room_slzb_ultima3_infrared_receiver` and `infrared.slzb_ultima3_ir_emitter`. The information row shows only the active Ethernet, Wi-Fi or USB connection and its connected/disconnected status. When the entity is available, the optional Ambilight section provides an on/off control and a selector for the effects exposed by Home Assistant. Set `show_ambilight: false` to hide it. IR activity can be hidden with `show_ir: false`.

### IR (SLZB-Ultima3)

An optional section that can be shown or hidden using 'show_ir'.

### Images

The repository bundles PNG illustrations for the SLZB-06, SLZB-MR1 and SLZB-Ultima3 in `images/`. They are embedded in the JavaScript module as local PNG data, so HACS installs the complete card without needing separate image files or an external image host. You can hide the illustration with `show_image: false` or override it with `image_url:`.

## Development

The card is a standalone JavaScript module and requires no build step.

- Main file: `dist/smlight-multi-card.js`
- Version: `0.13.1`
- License: GNU Affero General Public License v3.0 only (AGPL-3.0-only); see [LICENSE](LICENSE).

This project was developed with reference to the feature set and configuration approach of [BeGiBue/home-assistant-slzb-card](https://github.com/BeGiBue/home-assistant-slzb-card), which targets the SLZB-MRW10U. This repository is a separate implementation intended to support the SLZB-06, SLZB-MR1 and SLZB-Ultima3. The upstream project is also licensed under AGPL-3.0-only.
