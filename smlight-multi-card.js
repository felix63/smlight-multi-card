/*
 * SMLIGHT Multi-Device Card for Home Assistant
 * Supports SLZB-06, SLZB-MR1 and SLZB-Ultima3.
 * Independent community project; see README for attribution and license.
 */
const VERSION = "0.3.0";
const MODELS = ["SLZB-06", "SLZB-MR1", "SLZB-Ultima3"];
const TEXT = {
  en: {
    connected:"Connected", connection:"Connection", mode:"Mode", channel:"Firmware channel", radio:"Radio",
    firmware:"Firmware", core:"Core", zigbee:"Zigbee", zwave:"Z-Wave", otbr:"OpenThread Border Router", disconnected:"Disconnected",
    update:"Update available", current:"Up to date", installing:"Installing", memory:"RAM usage", leds:"LEDs", night:"LED night mode", on:"On", off:"Off", updateAction:"Update",
    unavailable:"Unavailable", notConfigured:"Not configured", restart:"Restart",
    confirm:"Tap again to confirm", sent:"Command sent", noEntities:"No matching entities found",
    settings:"Configure entity IDs in the card YAML to show additional details."
  },
  nl: {
    connected:"Verbonden", connection:"Verbinding", mode:"Modus", channel:"Firmwarekanaal", radio:"Radio",
    firmware:"Firmware", core:"Core", zigbee:"Zigbee", zwave:"Z-Wave", otbr:"OpenThread Border Router", disconnected:"Niet verbonden",
    update:"Update beschikbaar", current:"Actueel", installing:"Installeren", memory:"RAM-gebruik", leds:"LEDs", night:"LED-nachtmodus", on:"Aan", off:"Uit", updateAction:"Bijwerken",
    unavailable:"Niet beschikbaar", notConfigured:"Niet ingesteld", restart:"Herstarten",
    confirm:"Tik nogmaals om te bevestigen", sent:"Opdracht verzonden", noEntities:"Geen passende entiteiten gevonden",
    settings:"Configureer entiteit-ID's in de YAML van de kaart voor extra informatie."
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
    const prefix = String(this._config.entity_prefix || "").toLowerCase();
    const candidates = states.filter(([id, st]) => {
      const hay = (id + " " + (st.attributes?.friendly_name || "")).toLowerCase();
      return (!prefix || hay.includes(prefix)) && wanted.some(h => hay.includes(h));
    });
    return candidates[0]?.[0] || null;
  }

  _entityRow(label, entityId, kind="text") {
    const st = this._state(entityId);
    if (!st) return "";
    const value = kind === "connection"
      ? (["on","connected","online"].includes(String(st.state).toLowerCase()) ? TEXT[langFor(this._hass)].connected : st.state)
      : st.state;
    const display = st.attributes?.friendly_name || label;
    const icons = {Connection:"lan-connect",Verbinding:"lan-connect",Mode:"swap-horizontal",Modus:"swap-horizontal","Firmware channel":"update",Firmwarekanaal:"update",Radio:"radio-tower"};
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
    return `<div class="firmware-row"><div><strong>${esc(label)}</strong><small>${esc(status + version)}</small></div><div class="actions">${updateButton}${restartButton}</div></div>`;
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
    const radios = (profile.radios || []).map(([label,id]) => [
      label, this._config.entities?.[slug(label)] || id
    ]).filter(([,id]) => this._state(id));
    const model = MODELS.includes(this._config.model) ? this._config.model : (this._config.model === "auto" ? "SMLIGHT coordinator" : this._config.model);
    const rows = [
      this._entityRow(t.connection, connection, "connection"),
      this._entityRow(t.mode, mode),
      this._entityRow(t.channel, channel),
      this._config.show_radio ? radios.map(([label,id]) => this._entityRow(label,id)).join("") : ""
    ].join("");
    const firmware = this._config.show_firmware ? [
      this._firmwareRow(t.core,e.core_update,e.core_restart,t),
      this._firmwareRow(t.otbr,e.otbr_update,e.otbr_restart,t),
      this._firmwareRow(t.zigbee,e.zigbee_update,e.zigbee_restart,t),
      this._firmwareRow(t.zwave,e.zwave_update,e.zwave_restart,t)
    ].join("") : "";
    const hasContent = rows || firmware;
    const html = `
      <style>
        :host{display:block;color:var(--primary-text-color)}
        ha-card{overflow:hidden;padding:16px;background:var(--ha-card-background,var(--card-background-color))}
        .header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
        h2{font-size:18px;font-weight:600;line-height:1.3;margin:0}
        .model{font-size:12px;color:var(--secondary-text-color);margin-top:3px}
        .chip{font-size:11px;padding:4px 8px;border-radius:20px;background:var(--secondary-background-color);white-space:nowrap}
        .rows{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px}
        .row{display:flex;flex-direction:column;gap:3px;min-width:0}
        .label,small{font-size:12px;color:var(--secondary-text-color)}
        .value{font-size:14px;overflow-wrap:anywhere}
        h3{font-size:13px;font-weight:600;margin:16px 0 7px}
        .firmware-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--divider-color)}
        .firmware-row>div:first-child{display:flex;flex-direction:column;gap:3px;min-width:0}
        .firmware-row strong{font-size:13px}.firmware-row small{overflow-wrap:anywhere}
        .actions{display:flex;gap:6px;flex-shrink:0}
        button{border:0;border-radius:8px;padding:7px 10px;background:var(--primary-color);color:var(--text-primary-color);font:inherit;font-size:12px;cursor:pointer}
        button.secondary{background:var(--secondary-background-color);color:var(--primary-text-color)}
        .empty{font-size:13px;color:var(--secondary-text-color);padding:8px 0}
        @media(max-width:420px){.rows{grid-template-columns:1fr 1fr}.firmware-row{align-items:flex-start}.actions{flex-direction:column}}
      </style>
      <ha-card>
        <div class="header"><div><h2>${esc(this._config.title || this._config.name)}</h2><div class="model">${esc(this._config.subtitle || model)}</div></div><span class="chip">${esc(model)}</span></div>
        ${rows ? `<div class="rows">${rows}</div>` : ""}
        ${firmware ? `<h3>${esc(t.firmware)}</h3>${firmware}` : ""}
        ${!hasContent ? `<div class="empty">${esc(t.noEntities)}<br>${esc(t.settings)}</div>` : ""}
      </ha-card>`;
    if (html !== this._lastHtml) {
      this.shadowRoot.innerHTML = html;
      this._lastHtml = html;
      this.shadowRoot.querySelectorAll("button[data-action]").forEach(button => {
        button.addEventListener("click", () => this._action(button.dataset.action, button.dataset.entity, button.dataset.label || button.dataset.entity));
      });
    }
  }

  _action(action, entityId, label) {
    if (!entityId || !this._hass) return;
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

if (!customElements.get("smlight-multi-card")) customElements.define("smlight-multi-card",SmlightMultiCard);
window.customCards = window.customCards || [];
window.customCards.push({type:"smlight-multi-card",name:"SMLIGHT Multi-Device Card",description:"A configurable Home Assistant card for SMLIGHT SLZB coordinators.",preview:true});
