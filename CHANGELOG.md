# Changelog

## 0.13.4
- Set the Core, Radio 1, and Radio 2 temperature series and thermometer icons to blue, gold, and dark orange.

## 0.13.3
- Match the temperature reading icons to the graph series colors, center the readings, move the graph toggle into the heading, and hide the graph legend.

## 0.13.2
- Keep current Core and Radio 1/2 temperatures visible while the 12-hour temperature graph is collapsed; make the graph expandable.

## 0.13.1
- Update release metadata and HACS package configuration.

## 0.13.0
- Keep configured restart buttons visible when their Home Assistant state is `unknown`; button entities are actions and do not require an on/off state.

## 0.11.25
- Detect MR1 radio restart buttons across device-linked button platforms, not only the SMLIGHT integration platform.
- Simplify Core firmware details to installed version and temperature, with an available-version notice only when a newer version exists.
- Use concise `core`, `radio 1`, and `radio 2` names in the temperature history graph legend.

## 0.11.24
- Use the selected radio firmware update entity's `installed_version` and `available_version` attributes as the source of truth for the displayed firmware versions and update detection.

## 0.11.23
- Show radio firmware details in the order installed version, temperature, and available update version; omit the redundant “Up to date” status for radio rows.
- Prefer the configured dedicated radio firmware-version sensor over the update entity's installed_version attribute, and use that version when checking whether an update is available.

## 0.11.22
- Fix a render-time ReferenceError in firmware rows by calculating firmware update availability before rendering the update button. Prevents the card section from disappearing.

# Changelog

## 0.11.21
- Recognize Dutch Ultima3 entity names for LED night mode, connection mode, firmware channel, core temperature, and infrared receiver/transmitter.
- Detect device-linked entities across platforms and restrict the Core restart selector to button entities.
- Match Ultima3 radio update, temperature, and restart entities by radio type (Thread + OTBR, Zigbee, and Z-Wave); keep all three radio slots visible.
- Determine radio firmware update availability from available_version versus installed_version, even when the update entity state is off.

# Changelog

## 0.11.20
- Detect radio restart buttons by matching SMLIGHT button entities whose names contain `restart`, `opstarten` or `herstart` together with the Zigbee radio identifier.
- Keep Radio 1 and Radio 2 restart-button matching separate and restrict automatic detection to button entities linked to the selected device.


## 0.11.18
- Show each radio update entity’s `installed_version` as the installed firmware version.
- When `available_version` differs from `installed_version`, show `new version: <version>` after the radio temperature.

## 0.11.17
- Remove the per-radio firmware-version entity fields from the visual editor while retaining existing configured version entities in the card configuration.

## 0.11.16
- Automatically detect the Dutch-named Zigbee chip temperature entity (zigbee_chip_temperatuur) for Radio 1.
- Reuse the shared Zigbee chip temperature sensor for Radio 2 when no separate Radio 2 temperature sensor is available; prefer a dedicated Radio 2 sensor when present.

## 0.11.15
- Include all entities linked to the selected SMLIGHT device in the visual-editor selectors, so radio firmware-version, temperature and restart fields can be populated even when an entity is registered by a platform other than `smlight`.
- Keep the Ultima3 third radio visible when configured as Z-Wave and recognize Ultima model-name variants when building the three radio slots.
- Group RAM, LED, Ambilight and IR display toggles with their related entity and capacity fields in dedicated expandable sections within Display options.

## 0.11.14
- Add an optional 12-hour temperature history graph below RAM usage.
- Plot the core temperature and the configured radio temperature sensors using Home Assistant history data.
- Add a Display Options toggle to show or hide the graph.

## 0.11.13
- Remove the editor's instance-method dependency for device entity lookup to prevent the recurring `_deviceEntityIds is not a function` error.
- Compact the Display options expandable section in the visual editor.
- Restrict radio restart selectors to `button` entities belonging to the selected SMLIGHT device.
- Omit unavailable or unknown firmware status, version and temperature values together with their icons.
- Hide the Ultima3 third radio from the card when it is configured as Z-Wave.

## 0.11.12
- Refresh radio entity selectors when Home Assistant loads the entity registry or the selected device changes, so radio firmware version, temperature, and restart fields receive the correct device-scoped entity options.

## 0.11.11
- Fix visual-editor entity selection by defining device-scoped entity lookup on the editor class.

## 0.11.10
- Match core uptime entities by both English uptime and Dutch bedrijfstijd names.


## 0.11.9
- Show firmware-version, temperature and restart controls for each configured radio.
- Restrict all visual-editor entity selectors to entities belonging to the selected SMLIGHT device.
- Keep configured Z-Wave radio details visible in the card.


## 0.11.8
- Improved automatic detection of the core-chip temperature entity, including entity IDs ending in `_core_chip_temp`.

## 0.11.7
- Reduced spacing between rows in the visual editor form, including display options.

## 0.11.6
- Removed the device-model selector from the visual editor; the model is inferred automatically from the selected SMLIGHT device.

## 0.11.5
- Refresh the visual editor when Home Assistant provides the `hass` object, ensuring device discovery and default entity selections populate after initial configuration loading.

## 0.11.4
- Put the SMLIGHT device selector first in the visual editor.
- Infer the selected card model from the selected device registry entry.
- Preselect entity fields and radio entities from the selected device, keeping discovery scoped to that device.

## 0.11.3
- Fixed visual-editor radio groups so their fields are flattened and saved correctly.
- Clear radio overrides when the selected model or SMLIGHT device changes.
- Added device-aware automatic model and entity discovery, restricted to the selected SMLIGHT device.
- Removed installation-specific entity IDs from built-in model profiles.

## 0.11.2
- Embed the three device PNGs in the card module so HACS installs the images together with the JavaScript file.

## 0.11.1

- Fixed missing display-option labels by supplying explicit Home Assistant `ha-form` label resolution.
- Restored flattened display-option values so they remain top-level card configuration fields.
- Reused the existing `ha-form` element when configuration updates arrive, preserving the expanded section while toggling options.

## 0.11.0

- Added the assigned Home Assistant area name to the device header when the device registry exposes its area.
- Changed Core uptime to show elapsed duration since the sensor's start timestamp, including timestamp-class sensors.
- Added explicit labels to visual-editor radio fields and removed flattened option groups so toggle and entity labels remain visible.
- Preserved the open visual-editor section when a setting is toggled by avoiding an unnecessary editor rebuild.
- Kept the IR receiver and transmitter activity fields together on one responsive row.
- Corrected the MR1 Core temperature entity to `sensor.slzb_mr1_core_chip_temp`.
- Updated the Ultima3 profile with the supplied Core uptime, Zigbee update/restart entities and 520 kB RAM capacity.

## 0.10.0

- Replaced the three connection indicators with a plain information row showing only the active Ethernet, Wi-Fi or USB connection and its connected/disconnected status.
- Moved connection status, firmware channel and optional Core uptime onto the first information line.
- Reordered optional sections as RAM, LED controls, Ambilight and IR activity.
- Added independent display options for RAM, LED controls, Ambilight and IR activity; clarified that Show firmware controls Core firmware and Show radio controls radio firmware blocks.
- Improved visual-editor labels and made radio configuration slots model-specific: one for SLZB-06, two for SLZB-MR1 and three for SLZB-Ultima3.
- Corrected the SLZB-06 and SLZB-MR1 Ethernet, RAM, firmware and radio entity defaults using the supplied entity mappings.
- Added optional Core uptime entity support.

## 0.9.0

- Switched model artwork references to the bundled PNG files.
- Removed the subtitle field and subtitle display.
- Removed the Zigbee coordinator/radio-type row from general card information.
- Moved Ambilight effect selection and power toggle onto one line; removed top divider lines above Ambilight and RAM usage.
- Added Ultima3 IR receiver and IR emitter activity rows.
- Corrected Ultima3 Ethernet and RAM entity IDs.
- Added Ethernet, Wi-Fi and USB connection indicators with active/inactive styling and selected-mode outline.
- Grouped the three display toggles in one Visual Editor section with readable labels.

## 0.8.0

- Hardened visual-editor updates: every emitted configuration now retains the required `custom:smlight-multi-card` type and preserves existing card options and entity mappings.
- Kept the editor compact with collapsible, per-radio groups; Z-Wave now hides update, version and temperature fields that do not apply to that mode.
- Limited Ambilight configuration controls to the SLZB-Ultima3 profile and retained optional power/effect controls in the card.
- Refined RAM usage presentation as a graphical percentage of the model's internal RAM capacity, alongside used and total memory.
- Consolidated the protocol-specific icons and bundled local model illustrations introduced in 0.6.0.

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
