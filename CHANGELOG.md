# Changelog

## 0.6.0

- Replaced remotely hosted device photos with bundled local SVG illustrations for all three models.
- Added protocol-specific icons: `mdi:chip` for Core, `mdi:zigbee` for Zigbee, `mdi:matter` for Thread/OTBR and `mdi:z-wave` for Z-Wave.
- Fixed the visual editor dropping the required Lovelace `type` property when emitting an updated configuration.

## 0.5.0

- Kept the Core firmware block and added configurable core-temperature display.
- Replaced the fixed firmware rows with up to three configurable radio sections.
- Added six selectable radio modes: Zigbee Coordinator, Zigbee Router, Zigbee Hub, Thread Only, Thread + OTBR and Z-Wave.
- Added per-radio update status, firmware version, temperature and restart configuration; Z-Wave shows restart only.
- Added the detected core and radio chip-temperature entities to the SLZB-06, MR1 and Ultima3 model profiles.
- Extended the visual editor with radio mode and entity selectors.


## 0.4.0

- Renamed the **Radios** section back to **Firmware**.
- Added automatic temperature sensor discovery and a temperature information row.
- Added a Home Assistant visual editor for model selection, display options and entity overrides.


## 0.3.0

- Reworked the card layout with a model-specific product image and icon-led information rows.
- Renamed the firmware section heading to **Radios**.
- Added LED on/off and LED night-mode switch controls.
- Added RAM usage when a valid sensor reading is available.
- Added responsive styling and image-load fallback.
- Documented entity overrides and the inverted LED-disable switch semantics.

## 0.2.0

- Added explicit default entity profiles for SLZB-06, SLZB-MR1 and SLZB-Ultima3.
- Added separate MR1 router and coordinator radio rows.
- Added Ultima3 OTBR firmware/restart and Z-Wave restart support.
- Localized connected/disconnected status.
- Avoided showing a misleading firmware-version arrow when no update is offered.

## 0.1.0

- Initial repository and standalone Lovelace card.
- Initial support framework for SLZB-06, SLZB-MR1 and SLZB-Ultima3.
- English and Dutch translations.
- Configurable entity mapping for connection, radio and firmware controls.
- Firmware update and restart actions with optional confirmation.
