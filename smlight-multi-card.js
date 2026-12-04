/*
 * SMLIGHT Multi-Device Card for Home Assistant
 * Supports SLZB-06, SLZB-MR1 and SLZB-Ultima3.
 * Independent community project; see README for attribution and license.
 */
const VERSION = "0.4.0";
const MODELS = ["SLZB-06", "SLZB-MR1", "SLZB-Ultima3"];
const TEXT = {
  en: {
    connected:"Connected", connection:"Connection", mode:"Mode", channel:"Firmware channel", radio:"Radio", radios:"Radios", temperature:"Temperature",
    firmware:"Firmware", core:"Core", zigbee:"Zigbee", zwave:"Z-Wave", otbr:"OpenThread Border Router", disconnected:"Disconnected",
    update:"Update available", current:"Up to date", installing:"Installing", memory:"RAM usage", leds:"LEDs", night:"LED night mode", on:"On", off:"Off", updateAction:"Update",
    unavailable:"Unavailable", notConfigured:"Not configured", restart:"Restart",
    confirm:"Tap again to confirm", sent:"Command sent", noEntities:"No matching entities found",
    settings:"Configure entity IDs in the visual editor or card YAML to show additional details."
  },
  nl: {
    connected:"Verbonden", connection:"Verbinding", mode:"Modus", channel:"Firmwarekanaal", radio:"Radio", radios:"Radios", temperature:"Temperatuur",
    firmware:"Firmware", core:"Core", zigbee:"Zigbee", zwave:"Z-Wave", otbr:"OpenThread Border Router", disconnected:"Niet verbonden",
    update:"Update beschikbaar", current:"Actueel", installing:"Installeren", memory:"RAM-gebruik", leds:"LEDs", night:"LED-nachtmodus", on:"Aan", off:"Uit", updateAction:"Bijwerken",
    unavailable:"Niet beschikbaar", notConfigured:"Niet ingesteld", restart:"Herstarten",
    confirm:"Tik nogmaals om te bevestigen", sent:"Opdracht verzonden", noEntities:"Geen passende entiteiten gevonden",
    settings:"Configureer entiteit-ID's in de visual editor of YAML van de kaart voor extra informatie."
  }
};
const PROFILES = {
  "SLZB-06": {
    image:"https://www.domoticalia.es/8334-thickbox_default/smlight-slzb-06-adaptador-zigbee-ethernet-poe-usb-lan-wifi-CC2652P.jpg",
    ram:"sensor.slzb_06_ram_gebruik", leds:"switch.slzb_06_disable_leds", night:"switch.slzb_06_led_night_mode",
    connection:"binary_sensor.slzb_06_internet", mode:"sensor.slzb_06_connection_mode",
    channel:"sensor.slzb_06_firmware_channel", radios:[["Zigbee","sensor.slzb_06_zigbee_type"]],
    core_update:"update.slzb_06_core_firmware", core_restart:"button.slzb_06_core_restart",
    zigbee_update:"update.slzb_06_zigbee_firmware", zigbee_restart:"button.slzb_06_zigbee_opnieuw_opstarten"
  },
  "SLZB-MR1": {
    image:"https://mediarath.de/cdn/shop/files/500010547-1-www-mediarath-de-smarthome-shop-smlight-slzb-mr1-zigbee-thread-multiradio-cc2652p7-efr32mg21-lan-poe-usb-wi-fi-2jpg-103168.jpg?v=1763023167",
    ram:"sensor.slzb_mr1_ram_gebruik", leds:"switch.slzb_mr1_disable_leds", night:"switch.slzb_mr1_led_night_mode",
    connection:"binary_sensor.slzb_mr1_internet", mode:"sensor.slzb_mr1_connection_mode",
    channel:"sensor.slzb_mr1_firmware_channel",
    radios:[["Zigbee router","sensor.slzb_mr1_zigbee_type"],["Zigbee coordinator","sensor.slzb_mr1_zigbee_type_2"]],
    core_update:"update.slzb_mr1_core_firmware", core_restart:"button.slzb_mr1_core_restart",
    zigbee_update:"update.slzb_mr1_zigbee_firmware_2", zigbee_restart:"button.slzb_mr1_zigbee_opnieuw_opstarten"
  },
  "SLZB-Ultima3": {
    image:"https://www.swiss-domotique.ch/14314-large_default/smlight-slzb-ultima-3-multi-radio-zigbee-thread-wlan-ethernet-adapter.jpg",
    ram:"sensor.slzb_ultima3_ram_gebruik", leds:"switch.slzb_ultima3_disable_leds", night:"switch.slzb_ultima3_led_night_mode",
    connection:"binary_sensor.slzb_ultima3_internet", mode:"sensor.slzb_ultima3_connection_mode",
    channel:"sensor.slzb_ultima3_firmware_channel",
    radios:[["Zigbee coordinator","sensor.slzb_ultima3_zigbee_type_2"]],
    core_update:"update.slzb_ultima3_core_firmware", core_restart:"button.slzb_ultima3_core_restart",
    otbr_update:"update.slzb_ultima3_zigbee_firmware", otbr_restart:"button.slzb_ultima3_zigbee_opnieuw_opstarten",
    zigbee_update:"update.slzb_ultima3_zigbee_firmware_2", zigbee_restart:"button.slzb_ultima3_zigbee_opnieuw_opstarten_2",
    zwave_restart:"button.slzb_ultima3_zigbee_opnieuw_opstarten_3"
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

  _firmwareRow(label, updateId, restartId, t) {
    const st = this._state(updateId);
    if (!st && !restartId) return "";
    let status = t.notConfigured;
    let version = "";
    if (st) {
      const state = String(st.state).toLowerCase();
      status = state === "on" ? t.update : state === "off" ? t.current : state === "installing" ? t.installing : st.state;
      version = st.attributes?.installed_version ? ` · ${st.attributes.installed_version}` : "";
      if (state === "on" && st.attributes?.latest_version && st.attributes.latest_version !== st.attributes?.installed_version) {
        version += ` → ${st.attributes.latest_version}`;
      }
    }
    const updateButton = st && String(st.state).toLowerCase() === "on"
      ? `<button data-action="update" data-entity="${esc(updateId)}">${esc(t.update)}</button>` : "";
    const restartButton = restartId && this._state(restartId)
      ? `<button class="secondary" data-action="restart" data-entity="${esc(restartId)}" data-label="${esc(label)}">${esc(t.restart)}</button>` : "";
    const icon = label===t.core ? "cpu-64-bit" : label===t.otbr ? "access-point-network" : label===t.zigbee ? "zigbee" : "access-point";
    return `<div class="firmware-row"><ha-icon class="radio-symbol" icon="mdi:${icon}"></ha-icon><div class="radio-copy"><strong>${esc(label)}</strong><small>${esc(status + version)}</small></div><div class="actions">${updateButton}${restartButton}</div></div>`;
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
    const connection = e.connection || this._findEntity(["connection"],["internet","connection","online"]);
    const mode = e.mode || this._findEntity(["mode"],["connection mode","mode"]);
    const channel = e.channel || this._findEntity(["channel"],["firmware channel","channel"]);
    const temperature = e.temperature || this._findEntity(["temperature"],["temperature","temp"]);
    const radios = (profile.radios || []).map(([label,id]) => [
      label, this._config.entities?.[slug(label)] || id
    ]).filter(([,id]) => this._state(id));
    const model = MODELS.includes(this._config.model) ? this._config.model : (this._config.model === "auto" ? "SMLIGHT coordinator" : this._config.model);
    const rows = [
      this._entityRow(t.connection, connection, "connection"),
      this._entityRow(t.mode, mode),
      this._entityRow(t.channel, channel),
      this._entityRow(t.temperature, temperature),
      this._config.show_radio ? radios.map(([label,id]) => this._entityRow(label,id)).join("") : ""
    ].join("");
    const firmware = this._config.show_firmware ? [
      this._firmwareRow(t.core,e.core_update,e.core_restart,t),
      this._firmwareRow(t.otbr,e.otbr_update,e.otbr_restart,t),
      this._firmwareRow(t.zigbee,e.zigbee_update,e.zigbee_restart,t),
      this._firmwareRow(t.zwave,e.zwave_update,e.zwave_restart,t)
    ].join("") : "";
    const memory = this._entityRow(t.memory,e.ram);
    const toggles = [this._toggleControl(e.leds,t.leds,"led-on",true),this._toggleControl(e.night,t.night,"weather-night",false)].join("");
    const hasContent = rows || firmware || memory || toggles;
    const html = `
      <style>
        :host{display:block;color:var(--primary-text-color)}
        ha-card{overflow:hidden;padding:16px;background:var(--ha-card-background,var(--card-background-color))}
        .hero{display:flex;align-items:center;gap:14px;padding:12px;border-radius:10px;background:var(--secondary-background-color);margin-bottom:12px}.product-image{width:105px;height:92px;object-fit:contain;flex:0 0 105px;filter:drop-shadow(0 4px 7px rgba(0,0,0,.12))}.heading{min-width:0;flex:1}
        h2{font-size:18px;font-weight:600;line-height:1.3;margin:0}
        .model{font-size:12px;color:var(--secondary-text-color);margin-top:3px}
        .chip{font-size:11px;padding:4px 8px;border-radius:20px;background:var(--secondary-background-color);white-space:nowrap}
        .rows{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px}
        .row{display:flex;align-items:center;gap:8px;min-width:0}.row ha-icon{--mdc-icon-size:20px;color:var(--primary-color);flex:0 0 auto}.row>div{display:flex;flex-direction:column;gap:3px;min-width:0}
        .label,small{font-size:12px;color:var(--secondary-text-color)}
        .value{font-size:14px;overflow-wrap:anywhere}
        h3{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;margin:16px 0 7px}h3 ha-icon{--mdc-icon-size:17px;color:var(--primary-color)}.toggle-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.toggle-control{display:flex;align-items:center;gap:8px;width:100%;padding:10px;border:1px solid var(--divider-color);border-radius:10px;background:var(--ha-card-background,var(--card-background-color));color:var(--primary-text-color);text-align:left;cursor:pointer}.toggle-control>ha-icon{--mdc-icon-size:21px;color:var(--secondary-text-color)}.toggle-control.active{border-color:var(--primary-color);background:var(--secondary-background-color)}.toggle-control.active>ha-icon{color:var(--primary-color)}.toggle-control>span{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.toggle-control strong{font-size:12px}.toggle-control small{font-size:11px;color:var(--secondary-text-color)}.switch-track{width:28px;height:16px;border-radius:20px;background:var(--disabled-text-color);padding:2px;box-sizing:border-box;flex:0 0 auto}.switch-track i{display:block;width:12px;height:12px;border-radius:50%;background:white;transition:transform .15s}.toggle-control.active .switch-track{background:var(--primary-color)}.toggle-control.active .switch-track i{transform:translateX(12px)}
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
        <div class="hero">${this._config.show_image!==false && (e.image || this._config.image_url || profile.image) ? `<img class="product-image" src="${esc(e.image || this._config.image_url || profile.image)}" alt="${esc(model)}">` : ""}<div class="heading"><h2>${esc(this._config.title || this._config.name)}</h2><div class="model">${esc(this._config.subtitle || model)}</div><span class="chip">${esc(model)}</span></div></div>
        ${rows ? `<div class="rows">${rows}</div>` : ""}
        ${memory ? `<h3><ha-icon icon="mdi:memory"></ha-icon>${esc(t.memory)}</h3><div class="rows">${memory}</div>` : ""}
        ${toggles ? `<h3><ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>${esc(t.leds)}</h3><div class="toggle-grid">${toggles}</div>` : ""}
        ${firmware ? `<h3><ha-icon icon="mdi:radio-tower"></ha-icon>${esc(t.firmware)}</h3>${firmware}` : ""}
        ${!hasContent ? `<div class="empty">${esc(t.noEntities)}<br>${esc(t.settings)}</div>` : ""}
      </ha-card>`;
    if (html !== this._lastHtml) {
      this.shadowRoot.innerHTML = html;
      this._lastHtml = html;
      this.shadowRoot.querySelectorAll("button[data-action]").forEach(button => {
        button.addEventListener("click", () => this._action(button.dataset.action, button.dataset.entity, button.dataset.label || button.dataset.entity));
      });
      const image = this.shadowRoot.querySelector(".product-image");
      if (image) image.addEventListener("error", () => { image.style.display = "none"; });
    }
  }

  _action(action, entityId, label) {
    if (!entityId || !this._hass) return;
    if (action === "toggle") { this._hass.callService("switch","toggle",{entity_id:entityId}); return; }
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
    this._config = {...config, ...config.entities};
    this._render();
  }
  _schema() {
    return [
      {name:"title",label:"Card title",selector:{text:{}}},
      {name:"subtitle",label:"Subtitle",selector:{text:{}}},
      {name:"model",label:"Device model",selector:{select:{mode:"dropdown",options:[
        {label:"Automatic",value:"auto"},{label:"SLZB-06",value:"SLZB-06"},
        {label:"SLZB-MR1",value:"SLZB-MR1"},{label:"SLZB-Ultima3",value:"SLZB-Ultima3"}
      ]}}},
      {name:"show_image",label:"Show product image",selector:{boolean:{}}},
      {name:"show_firmware",label:"Show firmware section",selector:{boolean:{}}},
      {name:"show_radio",label:"Show radio information",selector:{boolean:{}}},
      {name:"confirm_actions",label:"Confirm restart actions",selector:{boolean:{}}},
      ...["connection","mode","channel","temperature","ram","leds","night","core_update","core_restart","zigbee_update","zigbee_restart","otbr_update","otbr_restart","zwave_restart"].map(name=>({
        name,label:name.replaceAll("_"," ").replace(/\\b\\w/g,c=>c.toUpperCase()),
        selector:{entity:{}}
      }))
    ];
  }
  _render() {
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = '<style>:host{display:block} ha-form{display:block}</style><ha-form></ha-form>';
    const form=this.shadowRoot.querySelector("ha-form");
    form.hass=this._hass;
    form.data={
      title:this._config.title ?? this._config.name ?? "SMLIGHT",
      subtitle:this._config.subtitle ?? "",
      model:this._config.model ?? "auto",
      show_image:this._config.show_image !== false,
      show_firmware:this._config.show_firmware !== false,
      show_radio:this._config.show_radio !== false,
      confirm_actions:this._config.confirm_actions !== false,
      ...this._config.entities
    };
    form.schema=this._schema();
    form.addEventListener("value-changed",ev=>{
      ev.stopPropagation();
      const value=ev.detail.value || {};
      const {connection,mode,channel,temperature,ram,leds,night,core_update,core_restart,zigbee_update,zigbee_restart,otbr_update,otbr_restart,zwave_restart,...base}=value;
      const entities={connection,mode,channel,temperature,ram,leds,night,core_update,core_restart,zigbee_update,zigbee_restart,otbr_update,otbr_restart,zwave_restart};
      Object.keys(entities).forEach(key=>{if(!entities[key]) delete entities[key];});
      const config={...this._config,...base,entities};
      this._config=config;
      this.dispatchEvent(new CustomEvent("config-changed",{detail:{config},bubbles:true,composed:true}));
    });
  }
}
if (!customElements.get("smlight-multi-card-editor")) customElements.define("smlight-multi-card-editor",SmlightMultiCardEditor);

if (!customElements.get("smlight-multi-card")) customElements.define("smlight-multi-card",SmlightMultiCard);
window.customCards = window.customCards || [];
window.customCards.push({type:"smlight-multi-card",name:"SMLIGHT Multi-Device Card",description:"A configurable Home Assistant card for SMLIGHT SLZB coordinators.",preview:true});
