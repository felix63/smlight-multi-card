/*
 * SMLIGHT Multi-Device Card for Home Assistant
 * Supports SLZB-06, SLZB-MR1 and SLZB-Ultima3.
 * Independent community project; see README for attribution and license.
 */
const VERSION = "0.11.0";
const MODELS = ["SLZB-06", "SLZB-MR1", "SLZB-Ultima3"];
const TEXT = {
  en: {
    connected:"Connected", disconnected:"Disconnected", unavailable:"Unavailable", connection:"Connection", mode:"Mode", channel:"Firmware channel", uptime:"Core uptime", irReceiver:"IR receiver", irEmitter:"IR transmitter", radio:"Radio", radios:"Radios", temperature:"Temperature",
    firmware:"Firmware", core:"Core", coreTemperature:"Core temperature", radioModes:"Radio configuration", radio:"Radio", modeCoordinator:"Zigbee Coordinator", modeRouter:"Zigbee Router", modeHub:"Zigbee Hub", modeThread:"Thread Only", modeThreadOtbr:"Thread + OTBR", modeZwave:"Z-Wave", firmwareVersion:"Firmware version", zigbee:"Zigbee", zwave:"Z-Wave", otbr:"OpenThread Border Router",
    update:"Update available", current:"Up to date", installing:"Installing", memory:"RAM usage", ramCapacity:"RAM capacity (kB)", ambilight:"Ambilight", effect:"Effect", leds:"LEDs", night:"LED night mode", on:"On", off:"Off", updateAction:"Update",
    notConfigured:"Not configured", restart:"Restart",
    confirm:"Tap again to confirm", sent:"Command sent", noEntities:"No matching entities found",
    settings:"Configure entity IDs in the visual editor or card YAML to show additional details."
  },
  nl: {
    connected:"Verbonden", disconnected:"Niet verbonden", unavailable:"Niet beschikbaar", connection:"Verbinding", mode:"Modus", channel:"Firmwarekanaal", uptime:"Core-uptime", irReceiver:"IR-ontvanger", irEmitter:"IR-zender", radio:"Radio", radios:"Radios", temperature:"Temperatuur",
    firmware:"Firmware", core:"Core", coreTemperature:"Coretemperatuur", radioModes:"Radio-configuratie", radio:"Radio", modeCoordinator:"Zigbee Coordinator", modeRouter:"Zigbee Router", modeHub:"Zigbee Hub", modeThread:"Thread Only", modeThreadOtbr:"Thread + OTBR", modeZwave:"Z-Wave", firmwareVersion:"Firmwareversie", zigbee:"Zigbee", zwave:"Z-Wave", otbr:"OpenThread Border Router",
    update:"Update beschikbaar", current:"Actueel", installing:"Installeren", memory:"RAM-gebruik", ramCapacity:"RAM-capaciteit (kB)", ambilight:"Ambilight", effect:"Effect", leds:"LEDs", night:"LED-nachtmodus", on:"Aan", off:"Uit", updateAction:"Bijwerken",
    notConfigured:"Niet ingesteld", restart:"Herstarten",
    confirm:"Tik nogmaals om te bevestigen", sent:"Opdracht verzonden", noEntities:"Geen passende entiteiten gevonden",
    settings:"Configureer entiteit-ID's in de visual editor of YAML van de kaart voor extra informatie."
  }
};
const RADIO_MODES = ["Zigbee Coordinator","Zigbee Router","Zigbee Hub","Thread Only","Thread + OTBR","Z-Wave"];
const IMAGE_BASE = new URL("./images/", import.meta.url);
const PROFILES = {
  "SLZB-06": {
    image:"slzb-06.png",
    connection:"binary_sensor.slzb_06_ethernet", mode:"sensor.slzb_06_connection_mode",
    channel:"sensor.slzb_06_firmware_channel", core_temperature:"sensor.slzb_06_core_chip_temp",
    ram:"sensor.slzb_06_ram_gebruik", ram_capacity_kb:520, leds:"switch.slzb_06_disable_leds", night:"switch.slzb_06_led_night_mode",
    core_update:"update.slzb_06_core_firmware", core_restart:"button.slzb_06_core_restart",
    zigbee_update:"update.slzb_06_zigbee_firmware", zigbee_restart:"button.slzb_06_zigbee_restart", zwave_restart:"button.slzb_06_zwave_restart",
    radios:[
      {mode:"Zigbee Coordinator",update:"update.slzb_06_zigbee_firmware",temperature:"sensor.slzb_06_zigbee_chip_temperatuur",restart:"button.slzb_06_zigbee_opnieuw_opstarten"}
    ]
  },
  "SLZB-MR1": {
    image:"slzb-mr1.png",
    connection:"binary_sensor.slzb_mr1_ethernet", mode:"sensor.slzb_mr1_connection_mode",
    channel:"sensor.slzb_mr1_firmware_channel", core_temperature:"sensor.slzb_mr1_core_chip_temp",
    ram:"sensor.slzb_mr1_ram_gebruik", ram_capacity_kb:520, leds:"switch.slzb_mr1_disable_leds", night:"switch.slzb_mr1_led_night_mode",
    core_update:"update.slzb_mr1_core_firmware", core_restart:"button.slzb_mr1_core_restart",
    zigbee_update:"update.slzb_mr1_zigbee_firmware", zigbee_restart:"button.slzb_mr1_zigbee_restart", zwave_restart:"button.slzb_mr1_zwave_restart",
    radios:[
      {mode:"Zigbee Router",update:"update.slzb_mr1_zigbee_firmware",version:"",restart:"",temperature:"sensor.slzb_mr1_zigbee_chip_temperatuur"},
      {mode:"Zigbee Coordinator",update:"update.slzb_mr1_zigbee_firmware_2",version:"",restart:"button.slzb_mr1_zigbee_opnieuw_opstarten",temperature:"sensor.slzb_mr1_zigbee_chip_temperatuur_2"}
    ]
  },
  "SLZB-Ultima3": {
    image:"slzb-ultima3.png",
    ram:"sensor.slzb_ultima3_ram_gebruik", ram_capacity_kb:520, ambilight:"light.slzb_ultima3_ambilight", ir_receiver:"infrared.living_room_slzb_ultima3_infrared_receiver", ir_emitter:"infrared.slzb_ultima3_ir_emitter", leds:"switch.slzb_ultima3_disable_leds", night:"switch.slzb_ultima3_led_night_mode",
    connection:"binary_sensor.slzb_ultima3_ethernet", connection_wifi:"binary_sensor.slzb_ultima3_internet", mode:"sensor.slzb_ultima3_connection_mode",
    channel:"sensor.slzb_ultima3_firmware_channel", core_uptime:"sensor.slzb_ultima3_core_bedrijfstijd",
    core_update:"update.slzb_ultima3_core_firmware", core_restart:"button.slzb_ultima3_core_restart", core_temperature:"sensor.slzb_ultima3_core_chip_temp",
    zigbee_update:"update.slzb_ultima3_zigbee_firmware", zigbee_restart:"button.slzb_ultima3_zigbee_restart",
    radios:[
      {mode:"Zigbee Coordinator",sensor:"sensor.slzb_ultima3_zigbee_type_2",update:"update.slzb_ultima3_zigbee_firmware_2",temperature:"sensor.slzb_ultima3_zigbee_chip_temperatuur",restart:"button.slzb_ultima3_zigbee_opnieuw_opstarten_2"},
      {mode:"Thread + OTBR",update:"update.slzb_ultima3_zigbee_firmware",temperature:"sensor.slzb_ultima3_zigbee_chip_temperatuur_2",restart:"button.slzb_ultima3_zigbee_opnieuw_opstarten"},
      {mode:"Z-Wave",restart:"button.slzb_ultima3_zigbee_opnieuw_opstarten_3"}
    ]
  }
};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug = value => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
const langFor = hass => String(hass?.locale?.language || hass?.language || "en").toLowerCase().startsWith("nl") ? "nl" : "en";

class SmlightMultiCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:"open"});
    this._config = {};
    this._hass = null;
    this._pending = {};
    this._lastHtml = "";
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid card configuration");
    this._config = {
      name: config.name || "SMLIGHT",
      model: config.model || "auto",
      entities: config.entities || {},
      confirm_actions: config.confirm_actions !== false,
      show_firmware: config.show_firmware !== false,
      show_radio: config.show_radio !== false,
      ...config
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() { return 4; }

  _state(entityId) {
    return entityId && this._hass?.states?.[entityId] ? this._hass.states[entityId] : null;
  }

  _findEntity(keys, hints=[]) {
    const configured = keys.map(k => this._config.entities?.[k]).find(Boolean);
    if (configured) return configured;
    // Best-effort discovery only. Explicit entity mapping in YAML always takes priority.
    const states = Object.entries(this._hass?.states || {});
    const wanted = hints.map(x => x.toLowerCase());
    const modelPrefixes = {"SLZB-06":"slzb_06","SLZB-MR1":"slzb_mr1","SLZB-Ultima3":"slzb_ultima3"};
    const prefix = String(this._config.entity_prefix || modelPrefixes[this._config.model] || "").toLowerCase();
    const candidates = states.filter(([id, st]) => {
      const hay = (id + " " + (st.attributes?.friendly_name || "")).toLowerCase();
      return (!prefix || hay.includes(prefix)) && wanted.some(h => hay.includes(h));
    });
    return candidates[0]?.[0] || null;
  }

  _entityRow(label, entityId, kind="text") {
    const st = this._state(entityId);
    if (!st) return "";
    const raw = st.state;
    if (["unknown","unavailable","none"].includes(String(raw).toLowerCase())) return "";
    const unit = st.attributes?.unit_of_measurement || "";
    const value = kind === "connection"
      ? (["on","connected","online"].includes(String(raw).toLowerCase()) ? TEXT[langFor(this._hass)].connected : TEXT[langFor(this._hass)].disconnected)
      : String(raw) + (unit ? " " + unit : "");
    const display = st.attributes?.friendly_name || label;
    const icons = {Temperature:"thermometer",Temperatuur:"thermometer",Connection:"lan-connect",Verbinding:"lan-connect",Mode:"swap-horizontal",Modus:"swap-horizontal","Firmware channel":"update",Firmwarekanaal:"update",Radio:"radio-tower",Memory:"memory","RAM usage":"memory","RAM-gebruik":"memory","Zigbee router":"zigbee","Zigbee coordinator":"zigbee"};
    return `<div class="row"><ha-icon icon="mdi:${esc(icons[label] || "information-outline")}"></ha-icon><div><span class="label">${esc(label || display)}</span><span class="value">${esc(value)}</span></div></div>`;
  }

  _firmwareRow(label, updateId, restartId, t, temperatureId=null, isCore=false, versionId=null) {
    const st = this._state(updateId);
    const temp = this._state(temperatureId);
    if (!st && !restartId && !temp && !isCore) return "";
    let status = t.notConfigured;
    let version = "";
    if (st) {
      const state = String(st.state).toLowerCase();
      status = state === "on" ? t.update : state === "off" ? t.current : state === "installing" ? t.installing : st.state;
      version = st.attributes?.installed_version ? st.attributes.installed_version : "";
      if (state === "on" && st.attributes?.latest_version && st.attributes.latest_version !== st.attributes?.installed_version) {
        version += (version ? " → " : "") + st.attributes.latest_version;
      }
    }
    const updateButton = st && String(st.state).toLowerCase() === "on"
      ? `<button data-action="update" data-entity="${esc(updateId)}">${esc(t.update)}</button>` : "";
    const restartButton = restartId && this._state(restartId)
      ? `<button class="secondary" data-action="restart" data-entity="${esc(restartId)}" data-label="${esc(label)}">${esc(t.restart)}</button>` : "";
    const validTemp = temp && !["unknown","unavailable","none"].includes(String(temp.state).toLowerCase());
    const tempHtml = validTemp
      ? `<span class="detail"><ha-icon icon="mdi:thermometer"></ha-icon>${esc(temp.state)} ${esc(temp.attributes?.unit_of_measurement || "°C")}</span>`
      : (!isCore ? `<span class="detail"><ha-icon icon="mdi:thermometer"></ha-icon>${esc(t.unavailable)}</span>` : "");
    const versionEntity = this._state(versionId);
    const externalVersion = versionEntity && !["unknown","unavailable","none"].includes(String(versionEntity.state).toLowerCase()) ? versionEntity.state : "";
    const versionHtml = version || externalVersion || !isCore ? `<span class="detail"><ha-icon icon="mdi:tag-outline"></ha-icon>${esc(version || externalVersion || t.unavailable)}</span>` : "";
    const statusHtml = st || !isCore ? `<span class="detail"><ha-icon icon="mdi:progress-check"></ha-icon>${esc(st ? status : t.unavailable)}</span>` : "";
    const icon = isCore ? "chip" : label === "Z-Wave" ? "z-wave" : label.startsWith("Thread") ? "matter" : "zigbee";
    return `<section class="firmware-card ${isCore?"core-card":"radio-card"}"><div class="section-title"><ha-icon class="radio-symbol" icon="mdi:${icon}"></ha-icon><strong>${esc(label)}</strong></div><div class="details">${statusHtml}${versionHtml}${tempHtml}</div><div class="actions">${updateButton}${restartButton}</div></section>`;
  }

  _radioSection(radio,index,t) {
    if (!radio || !radio.mode) return "";
    const label = radio.mode;
    const isZwave = label === "Z-Wave";
    const update = radio.update || null;
    const restart = radio.restart || null;
    const temperature = radio.temperature || null;
    const version = radio.version || null;
    // Z-Wave firmware management is not exposed by the current SMLIGHT integration profile.
    if (isZwave) {
      const restartButton = restart && this._state(restart)
        ? `<button class="secondary" data-action="restart" data-entity="${esc(restart)}" data-label="${esc(label)}">${esc(t.restart)}</button>` : "";
      return `<section class="firmware-card radio-card"><div class="section-title"><ha-icon class="radio-symbol" icon="mdi:z-wave"></ha-icon><strong>${esc(label)}</strong></div><div class="actions">${restartButton}</div></section>`;
    }
    return this._firmwareRow(label,update,restart,t,temperature,false,version);
  }


  _ramSection(entityId, capacityKb, t) {
    const st = this._state(entityId);
    if (!st || ["unknown","unavailable","none"].includes(String(st.state).toLowerCase())) return "";
    const raw = Number(st.state);
    if (!Number.isFinite(raw)) return "";
    const unit = String(st.attributes?.unit_of_measurement || "kB").toLowerCase();
    const usedKb = unit === "mb" ? raw * 1024 : unit === "b" ? raw / 1024 : raw;
    const capacity = Number(capacityKb || st.attributes?.max || 0);
    const validCapacity = Number.isFinite(capacity) && capacity > 0;
    const pct = validCapacity ? Math.min(100, Math.max(0, usedKb / capacity * 100)) : null;
    const usedText = Number.isInteger(usedKb) ? String(usedKb) : usedKb.toFixed(1);
    const pctText = pct === null ? "" : Math.round(pct) + "%";
    const scaleText = validCapacity ? `${usedText} / ${capacity} kB · ${pctText}` : `${usedText} kB`;
    return `<section class="ram-section"><div class="ram-heading"><span><ha-icon icon="mdi:memory"></ha-icon>${esc(t.memory)}</span><strong>${esc(pctText)}</strong></div><div class="ram-track"><div class="ram-fill" style="width:${pct === null ? 0 : pct}%"></div></div><div class="ram-caption">${esc(scaleText)}${validCapacity ? "" : " · " + esc(t.ramCapacity) + " not set"}</div></section>`;
  }
  _ambilightSection(entityId, t) {
    const st = this._state(entityId);
    if (!st) return "";
    const isOn = String(st.state).toLowerCase() === "on";
    const effects = Array.isArray(st.attributes?.effect_list) ? st.attributes.effect_list : [];
    const currentEffect = st.attributes?.effect || "";
    const options = effects.map(effect => `<option value="${esc(effect)}" ${effect === currentEffect ? "selected" : ""}>${esc(effect)}</option>`).join("");
    return `<section class="ambilight-section"><div class="ambilight-heading"><div><ha-icon icon="mdi:led-strip"></ha-icon><strong>${esc(t.ambilight)}</strong></div>${effects.length ? `<label class="effect-picker"><span>${esc(t.effect)}</span><select data-action="ambilight-effect" data-entity="${esc(entityId)}"><option value="">—</option>${options}</select></label>` : ""}<button class="secondary" data-action="ambilight-toggle" data-entity="${esc(entityId)}">${isOn ? esc(t.off) : esc(t.on)}</button></div></section>`;
  }

  _connectionRow(modeId, ethernetId, wifiId, t) {
    const modeState=String(this._state(modeId)?.state || "").toLowerCase();
    let label="", icon="", state=null;
    if (["eth","ethernet"].includes(modeState)) { label="Ethernet"; icon="network-outline"; state=this._state(ethernetId)?.state; }
    else if (["wifi","wi-fi","wlan"].includes(modeState)) { label="Wi-Fi"; icon="wifi"; state=this._state(wifiId)?.state; }
    else if (modeState==="usb") { label="USB"; icon="usb"; state="on"; }
    else return "";
    const status=state==null ? t.unavailable : (["on","connected","online"].includes(String(state).toLowerCase()) ? t.connected : t.disconnected);
    return `<div class="row"><ha-icon icon="mdi:${icon}"></ha-icon><div><span class="label">${esc(label)}</span><span class="value">${esc(status)}</span></div></div>`;
  }
  _uptimeRow(entityId,t) {
    const st=this._state(entityId);
    if(!st || ["unknown","unavailable","none"].includes(String(st.state).toLowerCase())) return "";
    const raw=String(st.state);
    const unit=String(st.attributes?.unit_of_measurement || "").toLowerCase();
    let value=raw;
    const timestamp=Date.parse(raw);
    const numeric=Number(raw);
    let seconds=null;
    if(st.attributes?.device_class==="timestamp" && Number.isFinite(timestamp)) seconds=Math.max(0,(Date.now()-timestamp)/1000);
    else if(Number.isFinite(numeric) && raw.trim()!=="") {
      seconds=numeric;
      if(["ms","millisecond","milliseconds"].includes(unit)) seconds=numeric/1000;
      else if(["min","minute","minutes"].includes(unit)) seconds=numeric*60;
      else if(["h","hr","hour","hours"].includes(unit)) seconds=numeric*3600;
      else if(["d","day","days"].includes(unit)) seconds=numeric*86400;
    }
    if(seconds!==null) {
      const days=Math.floor(seconds/86400), hours=Math.floor((seconds%86400)/3600), minutes=Math.floor((seconds%3600)/60);
      value=[days?days+"d":"",hours?hours+"h":"",minutes?minutes+"m":""].filter(Boolean).join(" ") || "<1m";
    } else if(unit && !/\b(d|h|m|s)\b/i.test(raw)) value += " "+unit;
    return `<div class="row"><ha-icon icon="mdi:clock-outline"></ha-icon><div><span class="label">${esc(t.uptime)}</span><span class="value">${esc(value)}</span></div></div>`;
  }
  _deviceAreaName(entityIds=[]) {
    const entities=this._hass?.entities || {};
    const devices=this._hass?.devices || {};
    const areas=this._hass?.areas || {};
    for(const entityId of entityIds.filter(Boolean)) {
      const entity=entities[entityId];
      const device=entity?.device_id ? devices[entity.device_id] : null;
      const areaId=entity?.area_id || device?.area_id;
      const area=areaId ? areas[areaId] : null;
      if(area?.name) return area.name;
    }
    return "";
  }
  _irRow(entityId,label,icon) {
    const st=this._state(entityId);
    if(!st || ["unknown","unavailable","none"].includes(String(st.state).toLowerCase())) return "";
    const date=new Date(String(st.state));
    const value=Number.isNaN(date.getTime()) ? String(st.state) : date.toLocaleString(langFor(this._hass)==="nl"?"nl-NL":"en-GB",{dateStyle:"short",timeStyle:"short"});
    return `<div class="row"><ha-icon icon="${icon}"></ha-icon><div><span class="label">${esc(label)}</span><span class="value">${esc(value)}</span></div></div>`;
  }
  _toggleControl(entityId,label,icon,invert=false) {
    const st=this._state(entityId);
    if(!st || ["unknown","unavailable"].includes(String(st.state).toLowerCase())) return "";
    const enabled=String(st.state).toLowerCase()==="on";
    const active=invert?!enabled:enabled;
    const t=TEXT[langFor(this._hass)];
    return `<button class="toggle-control ${active?"active":""}" data-action="toggle" data-entity="${esc(entityId)}"><ha-icon icon="mdi:${icon}"></ha-icon><span><strong>${esc(label)}</strong><small>${active?t.on:t.off}</small></span><i class="switch-track"><i></i></i></button>`;
  }
  _render() {
    if (!this.shadowRoot || !this._hass || !this._config) return;
    const t = TEXT[langFor(this._hass)];
    const profile = PROFILES[this._config.model] || {};
    const e = {...profile, ...(this._config.entities || {})};
    const mode = e.mode || this._findEntity(["mode"],["connection mode","mode"]);
    const channel = e.channel || this._findEntity(["channel"],["firmware channel","channel"]);
    const coreTemperature = e.core_temperature || this._findEntity(["core_temperature"],["core temperature","temperature core","cpu temperature","core temp"]);
    const coreUptime = e.core_uptime || this._findEntity(["core_uptime"],["core uptime","uptime"]);
    const configuredRadios = Array.isArray(this._config.radios) ? this._config.radios : [];
    const radioConfigs = [0,1,2].map(index => {
      const defaults = profile.radios?.[index] || {};
      const custom = configuredRadios[index] || {};
      return {mode:custom.mode || defaults.mode,update:custom.update || defaults.update,version:custom.version || defaults.version,restart:custom.restart || defaults.restart,temperature:custom.temperature || defaults.temperature,sensor:custom.sensor || defaults.sensor};
    }).filter(radio => radio.mode && RADIO_MODES.includes(radio.mode));
    const model = MODELS.includes(this._config.model) ? this._config.model : (this._config.model === "auto" ? "SMLIGHT coordinator" : this._config.model);
    const areaName=this._deviceAreaName([e.core_update,e.connection,e.mode,e.channel,e.ram,e.leds,e.ambilight,e.ir_receiver,...radioConfigs.map(r=>r.update)]);
    const rows = [this._connectionRow(mode,e.connection,e.connection_wifi,t),this._entityRow(t.channel,channel),this._uptimeRow(coreUptime,t)].filter(Boolean).join("");
    const infrared = this._config.show_ir === false ? "" : [this._irRow(e.ir_receiver,t.irReceiver,"mdi:remote"),this._irRow(e.ir_emitter,t.irEmitter,"mdi:remote-tv")].join("");
    const coreFirmware = this._config.show_firmware ? this._firmwareRow(t.core,e.core_update,e.core_restart,t,coreTemperature,true) : "";
    const radioFirmware = this._config.show_radio === false ? "" : radioConfigs.map((radio,index) => this._radioSection(radio,index,t)).join("");
    const firmware = [coreFirmware,radioFirmware].filter(Boolean).join("");
    const memory = this._config.show_ram === false ? "" : this._ramSection(e.ram,this._config.ram_capacity_kb ?? e.ram_capacity_kb,t);
    const ambilightId = e.ambilight;
    const ambilight = this._config.show_ambilight === false ? "" : this._ambilightSection(ambilightId,t);
    const toggles = this._config.show_leds === false ? "" : [this._toggleControl(e.leds,t.leds,"led-on",true),this._toggleControl(e.night,t.night,"weather-night",false)].join("");
    const hasContent = rows || infrared || firmware || memory || toggles || ambilight;
    const html = `
      <style>
        :host{display:block;color:var(--primary-text-color)}
        ha-card{overflow:hidden;padding:16px;background:var(--ha-card-background,var(--card-background-color))}
        .hero{display:flex;align-items:center;gap:14px;padding:12px;border-radius:10px;background:var(--secondary-background-color);margin-bottom:12px}.product-image{width:105px;height:92px;object-fit:contain;flex:0 0 105px;filter:drop-shadow(0 4px 7px rgba(0,0,0,.12))}.heading{min-width:0;flex:1}
        h2{font-size:18px;font-weight:600;line-height:1.3;margin:0}
        .model{font-size:12px;color:var(--secondary-text-color);margin-top:3px}
        .chip{font-size:11px;padding:4px 8px;border-radius:20px;background:var(--secondary-background-color);white-space:nowrap}
.rows{display:flex;align-items:center;gap:8px 22px;flex-wrap:wrap;margin:2px 0 10px}.rows>.row{flex:0 1 auto}.infrared-row{display:flex;align-items:center;gap:10px 24px;flex-wrap:wrap;padding:5px 0 10px}.infrared-row>.row{flex:1 1 0;min-width:150px}
        .row{display:flex;align-items:center;gap:8px;min-width:0}.row ha-icon{--mdc-icon-size:20px;color:var(--primary-color);flex:0 0 auto}.row>div{display:flex;flex-direction:column;gap:3px;min-width:0}
        .label,small{font-size:12px;color:var(--secondary-text-color)}
        .value{font-size:14px;overflow-wrap:anywhere}
        .ram-section{padding:10px 0 12px;border-top:0}.ram-heading{display:flex;align-items:center;justify-content:space-between;font-size:13px;margin-bottom:8px}.ram-heading span{display:flex;align-items:center;gap:7px}.ram-heading ha-icon{--mdc-icon-size:18px;color:var(--primary-color)}.ram-heading strong{font-size:13px}.ram-track{height:9px;border-radius:20px;background:var(--divider-color);overflow:hidden}.ram-fill{height:100%;border-radius:20px;background:var(--primary-color);transition:width .2s}.ram-caption{font-size:11px;color:var(--secondary-text-color);margin-top:5px}.ambilight-section{border-top:0;padding:11px 0}.ambilight-heading{display:flex;align-items:center;justify-content:space-between;gap:10px}.ambilight-heading>div{display:flex;align-items:center;gap:8px;min-width:0}.ambilight-heading ha-icon{--mdc-icon-size:19px;color:var(--primary-color)}.ambilight-heading strong{font-size:13px}.ambilight-heading small{font-size:11px;color:var(--secondary-text-color)}.effect-picker{display:flex;align-items:center;gap:6px;margin:0 0 0 auto;font-size:12px;color:var(--secondary-text-color);min-width:0}.effect-picker span{display:none}.effect-picker select{max-width:140px;min-width:90px;padding:6px 8px;border:1px solid var(--divider-color);border-radius:7px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}
        .firmware-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;padding:11px 0;border-top:1px solid var(--divider-color)}.section-title{display:flex;align-items:center;gap:8px;min-width:0}.section-title strong{font-size:13px}.details{display:flex;flex-wrap:wrap;gap:6px 12px;grid-column:1/-1}.detail{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--secondary-text-color)}.detail ha-icon{--mdc-icon-size:15px}.firmware-card .actions{grid-column:2;grid-row:1;align-self:center}h3{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;margin:16px 0 7px}h3 ha-icon{--mdc-icon-size:17px;color:var(--primary-color)}.toggle-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.toggle-control{display:flex;align-items:center;gap:8px;width:100%;padding:10px;border:1px solid var(--divider-color);border-radius:10px;background:var(--ha-card-background,var(--card-background-color));color:var(--primary-text-color);text-align:left;cursor:pointer}.toggle-control>ha-icon{--mdc-icon-size:21px;color:var(--secondary-text-color)}.toggle-control.active{border-color:var(--primary-color);background:var(--secondary-background-color)}.toggle-control.active>ha-icon{color:var(--primary-color)}.toggle-control>span{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.toggle-control strong{font-size:12px}.toggle-control small{font-size:11px;color:var(--secondary-text-color)}.switch-track{width:28px;height:16px;border-radius:20px;background:var(--disabled-text-color);padding:2px;box-sizing:border-box;flex:0 0 auto}.switch-track i{display:block;width:12px;height:12px;border-radius:50%;background:white;transition:transform .15s}.toggle-control.active .switch-track{background:var(--primary-color)}.toggle-control.active .switch-track i{transform:translateX(12px)}
        .firmware-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--divider-color)}
        .firmware-row .radio-copy{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.radio-symbol{--mdc-icon-size:20px;color:var(--primary-color);flex:0 0 auto}
        .firmware-row strong{font-size:13px}.firmware-row small{overflow-wrap:anywhere}
        .actions{display:flex;gap:6px;flex-shrink:0}
        button{border:0;border-radius:8px;padding:7px 10px;background:var(--primary-color);color:var(--text-primary-color);font:inherit;font-size:12px;cursor:pointer}
        button.secondary{background:var(--secondary-background-color);color:var(--primary-text-color)}
        .empty{font-size:13px;color:var(--secondary-text-color);padding:8px 0}
        @media(max-width:420px){.rows{grid-template-columns:1fr 1fr}.firmware-row{align-items:flex-start}.actions{flex-direction:column}}
      </style>
      <ha-card>
        <div class="hero">${this._config.show_image!==false && (this._config.image_url || profile.image) ? `<img class="product-image" src="${esc(this._config.image_url || new URL(profile.image, IMAGE_BASE).href)}" alt="${esc(model)}">` : ""}<div class="heading"><h2>${esc(this._config.title || this._config.name)}</h2><span class="chip">${esc(model)}</span>${areaName ? `<div class="model">${esc(areaName)}</div>` : ""}</div></div>
${rows ? `<div class="rows">${rows}</div>` : ""}
        ${memory}
        ${toggles ? `<h3><ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>${esc(t.leds)}</h3><div class="toggle-grid">${toggles}</div>` : ""}
        ${ambilight}
        ${infrared ? `<div class="infrared-row">${infrared}</div>` : ""}
        ${firmware ? `<h3><ha-icon icon="mdi:radio-tower"></ha-icon>${esc(t.firmware)}</h3>${firmware}` : ""}
        ${!hasContent ? `<div class="empty">${esc(t.noEntities)}<br>${esc(t.settings)}</div>` : ""}
      </ha-card>`;
    if (html !== this._lastHtml) {
      this.shadowRoot.innerHTML = html;
      this._lastHtml = html;
      this.shadowRoot.querySelectorAll("button[data-action]").forEach(button => {
        button.addEventListener("click", () => this._action(button.dataset.action, button.dataset.entity, button.dataset.label || button.dataset.entity));
      });
      this.shadowRoot.querySelectorAll('select[data-action="ambilight-effect"]').forEach(select => {
        select.addEventListener("change", () => {
          const effect = select.value;
          if (!effect || !this._hass) return;
          if (effect.toLowerCase() === "off") this._hass.callService("light","turn_off",{entity_id:select.dataset.entity});
          else this._hass.callService("light","turn_on",{entity_id:select.dataset.entity,effect});
        });
      });
      const image = this.shadowRoot.querySelector(".product-image");
      if (image) image.addEventListener("error", () => { image.style.display = "none"; });
    }
  }

  _action(action, entityId, label) {
    if (!entityId || !this._hass) return;
    if (action === "toggle") { this._hass.callService("switch","toggle",{entity_id:entityId}); return; }
    if (action === "ambilight-toggle") { this._hass.callService("light","toggle",{entity_id:entityId}); return; }
    if (action === "restart" && this._config.confirm_actions) {
      if (!this._pending[entityId]) {
        this._pending[entityId] = true;
        const button = [...this.shadowRoot.querySelectorAll("button[data-entity]")].find(b => b.dataset.entity === entityId);
        if (button) {
          button.textContent = TEXT[langFor(this._hass)].confirm;
          setTimeout(() => { this._pending[entityId] = false; this._render(); }, 4000);
        }
        return;
      }
      this._pending[entityId] = false;
    }
    const domain = action === "update" ? "update" : "button";
    const service = action === "update" ? "install" : "press";
    this._hass.callService(domain,service,{entity_id:entityId});
  }

  static getConfigElement() { return document.createElement("smlight-multi-card-editor"); }
  static getStubConfig() { return {name:"SMLIGHT",model:"auto",entities:{}}; }
}


class SmlightMultiCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:"open"});
    this._config = {};
    this._hass = null;
  }
  set hass(hass) {
    this._hass = hass;
    const form = this.shadowRoot?.querySelector("ha-form");
    if (form) form.hass = hass;
  }
  setConfig(config) {
    const existingForm=this.shadowRoot?.querySelector("ha-form");
    if(existingForm && JSON.stringify(config)===JSON.stringify(this._config)) return;
    const modelProfile=PROFILES[config.model] || {};
    const radios = Array.from({length:3},(_,index)=>({...((modelProfile.radios || [])[index] || {}),...((config.radios || [])[index] || {})}));
    this._config = {...config, ...config.entities, type: "custom:smlight-multi-card"};
    radios.forEach((radio,index)=>{
      const n=index+1;
      this._config[`radio${n}_mode`]=radio.mode || "";
      this._config[`radio${n}_update`]=radio.update || "";
      this._config[`radio${n}_restart`]=radio.restart || "";
      this._config[`radio${n}_temperature`]=radio.temperature || "";
      this._config[`radio${n}_version`]=radio.version || "";
    });
    this._render();
  }
  _schema(model=this._config.model) {
    const fields=[
      {name:"title",label:"Card title",selector:{text:{}}},
      {name:"model",label:"Device model",selector:{select:{mode:"dropdown",options:[
        {label:"Automatic",value:"auto"},{label:"SLZB-06",value:"SLZB-06"},
        {label:"SLZB-MR1",value:"SLZB-MR1"},{label:"SLZB-Ultima3",value:"SLZB-Ultima3"}
      ]}}},
      {type:"expandable",name:"display_options",title:"Display options",icon:"mdi:eye-settings",flatten:true,schema:[
        {name:"show_image",label:"Show device image",selector:{boolean:{}}},
        {name:"show_firmware",label:"Show firmware",selector:{boolean:{}}},
        {name:"show_radio",label:"Show radio",selector:{boolean:{}}},
        {name:"show_ram",label:"Show RAM",selector:{boolean:{}}},
        {name:"show_leds",label:"Show LED controls",selector:{boolean:{}}},
        {name:"show_ambilight",label:"Show Ambilight",selector:{boolean:{}},visible:{field:"model",value:"SLZB-Ultima3"}},
        {name:"show_ir",label:"Show IR activity",selector:{boolean:{}},visible:{field:"model",value:"SLZB-Ultima3"}}
      ]},
      {name:"confirm_actions",label:"Confirm restart actions",selector:{boolean:{}}},
      ...["connection","connection_wifi","mode","channel","core_uptime","core_temperature","ram","leds","night","core_update","core_restart","ambilight","ir_receiver","ir_emitter"].map(name=>({
        name,label:name.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase()),selector:{entity:{}},
        ...(["connection_wifi","ambilight","ir_receiver","ir_emitter"].includes(name)?{visible:{field:"model",value:"SLZB-Ultima3"}}:{})
      })),
      {name:"ram_capacity_kb",label:"RAM capacity (kB)",selector:{number:{min:1,max:8192,step:1,mode:"box",unit_of_measurement:"kB"}}}
    ];
    const radioCount=model==="SLZB-Ultima3"?3:model==="SLZB-MR1"?2:1;
    for(let i=1;i<=radioCount;i++){
      fields.push({type:"expandable",name:`radio${i}`,title:`Radio ${i}`,icon:"mdi:radio-tower",schema:[
        {name:`radio${i}_mode`,label:"Radio mode",selector:{select:{mode:"dropdown",options:RADIO_MODES.map(value=>({label:value,value}))}}},
        ...["update","version","temperature"].map(field=>({name:`radio${i}_${field}`,label:({update:"Firmware update entity",version:"Firmware version entity",temperature:"Temperature sensor"})[field],selector:{entity:{}},visible:{field:`radio${i}_mode`,value:"Z-Wave",operator:"not_eq"}})),
        {name:`radio${i}_restart`,label:"Restart button",selector:{entity:{}}}
      ]});
    }
    return fields;
  }
  _render() {
    if (!this.shadowRoot) return;
    let form=this.shadowRoot.querySelector("ha-form");
    if(!form) {
      this.shadowRoot.innerHTML = '<style>:host{display:block} ha-form{display:block;--form-grid-min-width:150px} ha-form::part(root){gap:6px}</style><ha-form></ha-form>';
      form=this.shadowRoot.querySelector("ha-form");
      form.addEventListener("value-changed",ev=>{
        ev.stopPropagation();
        const value=ev.detail.value || {};
        const entityKeys=["connection","connection_wifi","mode","channel","core_uptime","core_temperature","ram","leds","night","core_update","core_restart","ambilight","ir_receiver","ir_emitter"];
        const entities=Object.fromEntries(entityKeys.filter(key=>value[key]).map(key=>[key,value[key]]));
        const radios=Array.from({length:3},(_,i)=>{
          const n=i+1;
          return {mode:value[`radio${n}_mode`] || "",update:value[`radio${n}_update`] || "",version:value[`radio${n}_version`] || "",restart:value[`radio${n}_restart`] || "",temperature:value[`radio${n}_temperature`] || ""};
        }).filter(radio=>radio.mode);
        const base={...value};
        entityKeys.forEach(key=>delete base[key]);
        base.ram_capacity_kb = value.ram_capacity_kb === "" ? undefined : value.ram_capacity_kb;
        for(let i=1;i<=3;i++) for(const key of ["mode","update","version","restart","temperature"]) delete base[`radio${i}_${key}`];
        const preserved={...this._config};
        delete preserved.subtitle;
        entityKeys.forEach(key=>delete preserved[key]);
        for(let i=1;i<=3;i++) for(const key of ["mode","update","version","restart","temperature"]) delete preserved[`radio${i}_${key}`];
        const modelChanged=Boolean(value.model && value.model!==this._config.model);
        const config={...preserved,...base,type:"custom:smlight-multi-card",entities,radios};
        this._config=config;
        if(modelChanged) {
          form.schema=this._schema(value.model);
          this._schemaModel=value.model;
        }
        this.dispatchEvent(new CustomEvent("config-changed",{detail:{config},bubbles:true,composed:true}));
      });
    }
    form.hass=this._hass;
    form.data={
      title:this._config.title ?? this._config.name ?? "SMLIGHT",
      model:this._config.model ?? "auto",
      show_image:this._config.show_image !== false,
      show_firmware:this._config.show_firmware !== false,
      show_radio:this._config.show_radio !== false,
      show_ram:this._config.show_ram !== false,
      show_leds:this._config.show_leds !== false,
      show_ambilight:this._config.show_ambilight !== false,
      show_ir:this._config.show_ir !== false,
      confirm_actions:this._config.confirm_actions !== false,
      ...this._config.entities,
      ...Object.fromEntries(["connection","connection_wifi","mode","channel","core_uptime","core_temperature","ram","leds","night","core_update","core_restart","ambilight","ir_receiver","ir_emitter"].map(key=>[key,this._config[key] || this._config.entities?.[key] || ""])),
      ram_capacity_kb:this._config.ram_capacity_kb ?? PROFILES[this._config.model]?.ram_capacity_kb ?? "",
      ...Object.fromEntries(Array.from({length:3},(_,i)=>{const n=i+1;return [[`radio${n}_mode`,this._config[`radio${n}_mode`] || ""],[`radio${n}_update`,this._config[`radio${n}_update`] || ""],[`radio${n}_restart`,this._config[`radio${n}_restart`] || ""],[`radio${n}_temperature`,this._config[`radio${n}_temperature`] || ""],[`radio${n}_version`,this._config[`radio${n}_version`] || ""]]}).flat())
    };
    if(this._schemaModel !== (this._config.model ?? "auto") || !form.schema) {
      form.schema=this._schema(this._config.model);
      this._schemaModel=this._config.model ?? "auto";
    }
    form.computeLabel=(schema)=>{
      const labels={
        show_image:"Show device image",show_firmware:"Show firmware",show_radio:"Show radio firmware",
        show_ram:"Show RAM usage",show_leds:"Show LED controls",show_ambilight:"Show Ambilight",
        show_ir:"Show IR activity",radio1_mode:"Radio 1 mode",radio1_update:"Radio 1 firmware update entity",
        radio1_version:"Radio 1 firmware version entity",radio1_temperature:"Radio 1 temperature sensor",
        radio1_restart:"Radio 1 restart button",radio2_mode:"Radio 2 mode",radio2_update:"Radio 2 firmware update entity",
        radio2_version:"Radio 2 firmware version entity",radio2_temperature:"Radio 2 temperature sensor",
        radio2_restart:"Radio 2 restart button",radio3_mode:"Radio 3 mode",radio3_update:"Radio 3 firmware update entity",
        radio3_version:"Radio 3 firmware version entity",radio3_temperature:"Radio 3 temperature sensor",
        radio3_restart:"Radio 3 restart button",confirm_actions:"Confirm restart actions",ram_capacity_kb:"RAM capacity (kB)"
      };
      if(labels[schema.name]) return labels[schema.name];
      if(schema.name?.startsWith("radio")) return schema.name.replaceAll("_"," ").replace(/\b\w/g,ch=>ch.toUpperCase());
      const entityLabels={connection:"Ethernet connection entity",connection_wifi:"Wi-Fi connection entity",mode:"Connection mode entity",channel:"Firmware channel entity",core_uptime:"Core uptime entity",core_temperature:"Core temperature entity",ram:"RAM usage entity",leds:"LED disable switch",night:"LED night mode switch",core_update:"Core firmware update entity",core_restart:"Core restart button",ambilight:"Ambilight light entity",ir_receiver:"IR receiver entity",ir_emitter:"IR transmitter entity",title:"Card title",model:"Device model"};
      return entityLabels[schema.name] || schema.name;
    };
  }}
if (!customElements.get("smlight-multi-card-editor")) customElements.define("smlight-multi-card-editor",SmlightMultiCardEditor);

if (!customElements.get("smlight-multi-card")) customElements.define("smlight-multi-card",SmlightMultiCard);
window.customCards = window.customCards || [];
window.customCards.push({type:"smlight-multi-card",name:"SMLIGHT Multi-Device Card",description:"A configurable Home Assistant card for SMLIGHT SLZB coordinators.",preview:true});
