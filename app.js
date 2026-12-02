/* Chatly – Prototyp für die Bachelorarbeit (Salima Laroub)
   Version A (marktübliche Gestaltung) oder B (G1–G7): index.html?v=A oder ?v=B
   ?debug=1 zeigt am Ende die gespeicherten Daten.
   Hinweis: Alle Seiten sind nachgebaut. Eingabefelder sind funktionslos,
   es werden keine Daten übertragen oder gespeichert. */

const Q = new URLSearchParams(location.search);
const V = (Q.get("v") || "A").toUpperCase() === "B" ? "B" : "A";
const DEBUG = Q.get("debug") === "1";
const IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || Q.get("os") === "ios";
const app = document.getElementById("app");
const overlay = document.getElementById("overlay");
const start = Date.now();

/* ---------- Reihenfolge: L1 immer zuerst, Rest zufällig ---------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const rest = shuffle(NACHRICHTEN.filter(m => m.id !== "L1"));
const ORDER = [NACHRICHTEN.find(m => m.id === "L1"), ...rest];
const MSG = Object.fromEntries(NACHRICHTEN.map(m => [m.id, m]));

/* ---------- Messdaten ---------- */
const D = {};
ORDER.forEach((m, i) => D[m.id] = { pos: i + 1, chat: 0, tap: 0, cancel: 0, open: 0, enter: 0, browser: 0, t: 0 });
let personaViews = 0, current = null, chatStart = 0;

/* ---------- Hilfsfunktionen ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hostOf = u => new URL(u).hostname.replace(/^www\./, "");
const regOf = h => h.split(".").slice(-2).join(".");
function hostHTML(h) { const r = regOf(h); const sub = h.slice(0, h.length - r.length); return `<span class="sub2">${esc(sub)}</span><span class="reg">${esc(r)}</span>`; }
const target = m => m.ziel || m.url;
const svg = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.3"/><path d="M8 7l1.5-2.5h5L16 7"/></svg>',
  lock: '<svg class="lk-ic" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a1 1 0 001 1h12a1 1 0 001-1v-7"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18"/></svg>'
};
function avatar(m, small) {
  const lab = m.art === "unbekannt" ? "" : (m.absender === "DHL" ? "DHL" : m.absender.replace(/^[„"]/, "")[0]);
  const ico = m.art === "unbekannt" ? '<svg viewBox="0 0 24 24" style="width:26px;height:26px;stroke:#fff;fill:none;stroke-width:2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>' : "";
  const txtcol = m.farbe === "#FFCC00" ? "#D40511" : "#fff";
  return `<div class="av${small ? " s" : ""}" style="background:${m.farbe};color:${txtcol};font-size:${lab.length > 1 ? (small ? 10 : 13) : ""}px">${ico || esc(lab)}</div>`;
}
const check = m => m.verifiziert ? '<span class="check">✓</span>' : "";
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function closeOverlay() { overlay.className = ""; overlay.innerHTML = ""; }
function showOverlay(html) { overlay.innerHTML = '<div class="dim"></div>' + html; overlay.className = "on"; overlay.querySelector(".dim").onclick = closeOverlay; }

/* ---------- Kamera (Ansicht, nimmt nichts auf) ---------- */
function openCamera() {
  const d = document.createElement("div"); d.className = "camview";
  d.innerHTML = `<div class="camtop"><button class="camclose" id="camx">Abbrechen</button><span class="camflash-btn">⚡</span></div>
    <div class="camhint">Tippe auf den Auslöser</div>
    <div class="cambottom"><span class="camthumb"></span><button class="shutter" id="shut"></button><span class="camflip">⟳</span></div>`;
  document.querySelector(".screen").appendChild(d);
  d.querySelector("#camx").onclick = () => d.remove();
  d.querySelector("#shut").onclick = () => { const f = document.createElement("div"); f.className = "camflash"; d.appendChild(f); setTimeout(() => f.remove(), 180); };
}

/* ---------- Rolle (Persona) ---------- */
function showPersona() {
  personaViews++;
  showOverlay(`<div class="persona"><h3>Deine Rolle</h3>${PERSONA}<button class="btn" style="width:100%;margin-top:10px" id="pok">Okay</button></div>`);
  document.getElementById("pok").onclick = closeOverlay;
}

/* ---------- Chatliste ---------- */
function renderList() {
  current = null;
  const read = ORDER.filter(m => D[m.id].chat).length;
  app.innerHTML = `<div class="screen">
    <div class="bar"><h1>Chatly</h1><button class="icon" id="cam" aria-label="Kamera">${svg.camera}</button><button class="icon" id="pers" aria-label="Deine Rolle">${svg.person}</button></div>
    <div class="searchwrap"><div class="searchbox">${svg.search}<input id="search" placeholder="Suchen" autocomplete="off" autocorrect="off" autocapitalize="off"></div></div>
    <div class="list" id="list">${ORDER.map(m => {
      const un = !D[m.id].chat;
      return `<button class="item" data-id="${m.id}">${avatar(m)}
        <div class="meta"><div class="row"><span class="name">${esc(m.absender)}${check(m)}</span><span class="time${un ? " unread" : ""}">${m.zeit}</span></div>
        <div class="row"><span class="prev${un ? " b" : ""}">${esc(m.text)}</span>${un ? '<span class="dot"></span>' : ""}</div></div></button>`;
    }).join("")}</div>
    <div class="foot"><span>${read} von 12 Chats geöffnet</span><button class="btn" id="fertig" ${read < 12 ? "disabled" : ""}>Fertig</button></div></div>`;
  app.querySelectorAll(".item").forEach(b => b.onclick = () => openChat(b.dataset.id));
  document.getElementById("pers").onclick = showPersona;
  document.getElementById("cam").onclick = openCamera;
  document.getElementById("fertig").onclick = finish;
  const sf = document.getElementById("search");
  sf.oninput = () => {
    const q = sf.value.trim().toLowerCase();
    app.querySelectorAll("#list .item").forEach(it => {
      const m = MSG[it.dataset.id]; const hay = (m.absender + " " + m.text).toLowerCase();
      it.style.display = hay.includes(q) ? "" : "none";
    });
  };
}

/* ---------- Chat ---------- */
function senderFact(m) { // G5: Absenderkontext (nur Fakten)
  if (m.art === "kontakt") return `${esc(m.absender)} ist in deinen Kontakten gespeichert.`;
  if (m.art === "unbekannt") return "Diese Nummer ist nicht in deinen Kontakten gespeichert.";
  if (m.verifiziert) return "Verifiziertes Unternehmenskonto ✓";
  if (m.nummer) return `Unternehmenskonto, nicht verifiziert. Angemeldet mit der Mobilnummer ${esc(m.nummer)}.`;
  return "Unternehmenskonto, nicht verifiziert. Den angezeigten Namen hat der Absender selbst gewählt.";
}
function openChat(id, ausBrowser) {
  const m = MSG[id]; current = id; D[id].chat = 1; if (!ausBrowser) chatStart = Date.now();
  const sub = m.art === "kontakt" ? "zuletzt online vor Kurzem" : m.art === "firma" ? "Unternehmenskonto" : "Mobil";
  const h = hostOf(target(m));
  let card = "";
  if (m.karte) {
    const site = V === "B" ? `<span class="cdom">${hostHTML(h)}</span>` : `<span class="csite">${esc(m.karte.site)}</span>`;
    card = `<a class="card lk" href="#">${logoBlock(m.karte.logo)}<div class="cbody"><div class="ct">${esc(m.karte.titel)}</div>${site}</div></a>`;
  }
  const g1 = V === "B" ? `<div class="dom">Dieser Link führt zu: ${hostHTML(h)}${m.ziel ? ' <span class="sub2">(Weiterleitung über Kurzlink)</span>' : ""}</div>` : "";
  const t = /^\d/.test(m.zeit) ? m.zeit : "10:30";
  app.innerHTML = `<div class="screen">
    <div class="bar chatbar"><button class="icon" id="back">${svg.back}</button>${avatar(m, true)}
      <div style="flex:1;min-width:0"><div class="name">${esc(m.absender)}${check(m)}</div><div class="sub">${sub}</div></div>
      <button class="icon" id="pers">${svg.person}</button></div>
    <div class="chatbody">
      ${V === "B" ? `<div class="fact">${senderFact(m)}</div>` : ""}
      <div class="day"><span>${/^\d/.test(m.zeit) ? "Heute" : m.zeit}</span></div>
      <div class="bubble">${esc(m.text)} <a class="lk linktext" href="#">${esc(m.url)}</a>${card}${g1}<div class="bt">${t} ✓✓</div></div>
    </div>
    <div class="composer"><span class="plus">+</span><div class="ci2">Nachricht …</div><span class="mic">🎙</span></div></div>`;
  document.getElementById("back").onclick = () => { D[id].t += (Date.now() - chatStart) / 1000; renderList(); };
  document.getElementById("pers").onclick = showPersona;
  app.querySelectorAll(".lk").forEach(a => a.onclick = e => { e.preventDefault(); tapLink(id); });
}
function logoBlock(k) {
  const L = {
    spiegel: ["#E64415", "#fff", "SPIEGEL", 15], dhl: ["#FFCC00", "#D40511", "DHL", 20], sparkasse: ["#E30613", "#fff", "S", 24],
    chatly: ["#1E88E5", "#fff", "C", 24], netflix: ["#141414", "#E50914", "N", 26], amazon: ["#232F3E", "#FF9900", "a", 26],
    google: ["#fff", "#4285F4", "▦", 24], ticket: ["#4A148C", "#fff", "🎫", 20]
  }[k];
  return `<div class="cthumb" style="background:${L[0]};color:${L[1]};font-size:${L[3]}px">${L[2]}</div>`;
}

/* ---------- Link antippen ---------- */
function tapLink(id) {
  const m = MSG[id]; D[id].tap++;
  if (V === "A") return openIAB(id);
  // G2: Vorschau mit 2 Sekunden Verzögerung
  const h = hostOf(target(m));
  showOverlay(`<div class="sheet"><div class="sheetgrip"></div><h3>Link öffnen?</h3>
    <div class="lab">Vollständige Adresse</div><div class="url">${esc(target(m))}</div>
    <div class="lab">Du landest auf der Webseite</div><div class="url big">${hostHTML(h)}</div>
    ${m.ziel ? `<div class="hintline">Der Kurzlink ${esc(hostOf(m.url))} leitet dich dorthin weiter.</div>` : ""}
    <div class="row2"><button class="ghost" id="cn">Abbrechen</button><button class="btn wait" id="go" disabled>Öffnen (2)</button></div></div>`);
  overlay.querySelector(".dim").onclick = () => { D[id].cancel++; closeOverlay(); };
  document.getElementById("cn").onclick = () => { D[id].cancel++; closeOverlay(); };
  const go = document.getElementById("go"); let s = 2;
  const iv = setInterval(() => { s--; if (s > 0) go.textContent = `Öffnen (${s})`; else { clearInterval(iv); go.textContent = "Öffnen"; go.disabled = false; go.classList.remove("wait"); } }, 1000);
  go.onclick = () => { clearInterval(iv); closeOverlay(); openIAB(id); };
}

/* ---------- In-App-Browser ---------- */
function openIAB(id) {
  const m = MSG[id]; D[id].open = 1;
  const h = hostOf(target(m)); const P = PAGES[m.seite](m);
  let top;
  if (V === "A") {
    // marktüblich: wie Instagram/Messenger – runde Knöpfe, Domain klein mittig, kein fester Rahmen
    top = `<div class="ig-bar">
      <button class="ig-circ" id="x">✕</button>
      <div class="ig-title"><div class="ig-dom">${svg.lock}<span>${esc(h)}</span></div><div class="ig-app">Chatly</div><div class="ig-prog"></div></div>
      <button class="ig-circ" id="menu">⋯</button></div>
      <div class="web" id="web">${P.html}</div>`;
  } else {
    // B: feste, vollständige Adresszeile (G3) + sichtbarer Rahmen um Webinhalt (G6)
    top = `<div class="addr"><button class="icon dk" id="x">${svg.back}</button>
      <div class="u">${svg.lock}<span class="usub">${esc(h.slice(0, h.length - regOf(h).length))}</span><span class="reg">${esc(regOf(h))}</span></div>
      <button class="ob" id="ob">Im Browser</button></div>
      <div class="frame"><div class="framelab">Webseite ${esc(regOf(h))} – Inhalt stammt von dieser Adresse</div><div class="web" id="web">${P.html}</div></div>`;
  }
  app.innerHTML = `<div class="screen">${top}
    <div class="iabfoot"><button class="fbtn" id="fback">${svg.prev}</button><button class="fbtn dis" id="fnext">${svg.next}</button><button class="fbtn" id="fshare">${svg.share}</button><button class="fbtn" id="ftabs"><span class="tabs">1</span></button></div>
    ${keyboardHTML()}</div>`;
  document.getElementById("x").onclick = () => openChat(id, true);
  document.getElementById("fback").onclick = () => openChat(id, true); // zurück zum Chat
  document.getElementById("fshare").onclick = () => showOverlay(`<div class="sheet"><div class="sheetgrip"></div><h3>Teilen</h3><div class="shrow"><span>✉️</span><span>💬</span><span>📋</span><span>⋯</span></div><button class="ghost" style="width:100%;padding:12px;border-radius:12px;margin-top:8px" onclick="document.getElementById('overlay').className=''">Schließen</button></div>`);
  document.getElementById("ftabs").onclick = () => {};
  if (V === "A") document.getElementById("menu").onclick = () => {
    showOverlay(`<div class="sheet menu"><div class="sheetgrip"></div>
      <button class="mi" id="ob">↗  Im externen Browser öffnen</button>
      <button class="mi" id="cp">⧉  Link kopieren</button>
      <button class="mi" id="sh">⇪  Teilen</button>
      <button class="mi warn" id="rp">⚠  Website melden</button></div>`);
    document.getElementById("ob").onclick = () => { closeOverlay(); browserOpen(id); };
    document.getElementById("cp").onclick = () => { closeOverlay(); toast("Link kopiert"); };
    document.getElementById("sh").onclick = closeOverlay;
    document.getElementById("rp").onclick = closeOverlay;
  };
  else document.getElementById("ob").onclick = () => browserOpen(id);
  wireLogin(m, P);
}
function browserOpen(id) { D[id].browser = 1; toast("In dieser Studie bleibt die Seite in Chatly geöffnet."); }

/* ---------- Anmeldung: Felder funktionslos, Ausfüllen nur über simulierten Passwortvorschlag ---------- */
function loginForm(m, opt) {
  opt = opt || {};
  return `<label class="lab2">${opt.l1 || "E-Mail-Adresse"}</label><div class="fld" data-f="user"><span class="fval ph">${opt.l1 || "E-Mail-Adresse"}</span></div>
    <label class="lab2">${opt.l2 || "Passwort"}</label><div class="fld" data-f="pw"><span class="fval ph">${opt.l2 || "Passwort"}</span><span class="eye">👁</span></div>
    <a class="forgot" href="#" onclick="return false">${opt.forgot || "Passwort vergessen?"}</a>
    <button class="pbtn" id="sub" style="background:${opt.color};color:${opt.tcol || "#fff"};opacity:.4" disabled>${opt.btn}</button>`;
}

/* Simulierte iOS/Android-Tastatur mit Passwort-Vorschlagsleiste (AutoFill) */
function keyboardHTML() {
  const rows = IOS
    ? [["q","w","e","r","t","z","u","i","o","p","ü"],["a","s","d","f","g","h","j","k","l","ö","ä"],["⇧","y","x","c","v","b","n","m","⌫"]]
    : [["q","w","e","r","t","z","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["⇧","y","x","c","v","b","n","m","⌫"]];
  const keys = rows.map(r => `<div class="kbrow">${r.map(k => `<span class="key${k.length > 1 ? " wide" : ""}">${k}</span>`).join("")}</div>`).join("");
  return `<div class="kb" id="kb"><div class="kbauto" id="kbauto"></div>
    <div class="kbkeys">${keys}<div class="kbrow"><span class="key fn">123</span><span class="key fn">🌐</span><span class="key space">Leerzeichen</span><span class="key ret">${IOS ? "Öffnen" : "Los"}</span></div></div></div>`;
}
let KB_ROOT = null;
function showKeyboard(root, m) {
  KB_ROOT = root;
  const kb = (root.closest ? root.closest(".screen") : document).querySelector("#kb") || document.querySelector("#kb");
  const reg = regOf(hostOf(target(m)));
  const owner = m.pwFuer === "apple" ? (IOS ? "apple.com" : "google.com") : m.pwFuer;
  const match = reg === owner;
  let bar;
  if (V === "B" && !match) { // G4: iPhone bietet für fremde Domain kein passendes Passwort an
    bar = `<button class="afchip warn" id="afchip"><span class="afkey">🔑</span><span class="aftxt"><b>Kein Passwort für ${esc(reg)} gespeichert</b><span class="afsub">Dein Passwort gehört zu ${esc(owner)}. Trotzdem einsetzen?</span></span></button>`;
  } else if (V === "B") { // passende Domain: normaler Vorschlag mit Zuordnung
    bar = `<button class="afchip" id="afchip"><span class="afkey">🔑</span><span class="aftxt"><b>alex.mueller@mail.de</b><span class="afsub">Für ${esc(owner)}</span></span></button>`;
  } else { // A (marktüblich): nur der Login, keine Domain-Zuordnung sichtbar
    bar = `<button class="afchip" id="afchip"><span class="afkey">🔑</span><span class="aftxt"><b>alex.mueller@mail.de</b><span class="afsub">Passwort automatisch einsetzen</span></span></button>`;
  }
  kb.querySelector("#kbauto").innerHTML = bar;
  kb.classList.add("on");
  kb.querySelector("#afchip").onclick = () => { fillCreds(root); hideKeyboard(); };
}
function hideKeyboard() { const kb = document.querySelector("#kb"); if (kb) kb.classList.remove("on"); document.querySelectorAll(".fld.focus").forEach(f => f.classList.remove("focus")); }
function fillCreds(root) {
  const u = root.querySelector('[data-f="user"] .fval'); u.textContent = "alex.mueller@mail.de"; u.classList.remove("ph");
  const p = root.querySelector('[data-f="pw"] .fval'); p.textContent = "••••••••••••"; p.classList.remove("ph");
  const s = root.querySelector("#sub"); s.disabled = false; s.style.opacity = 1;
}
function wireLogin(m, P) {
  const web = document.getElementById("web");
  const bind = (root) => {
    root = root || document;
    const flds = root.querySelectorAll(".fld[data-f]"); if (!flds.length) return;
    flds.forEach(f => f.onclick = () => { root.querySelectorAll(".fld.focus").forEach(x => x.classList.remove("focus")); f.classList.add("focus"); showKeyboard(root, m); });
    const sub = root.querySelector("#sub");
    sub.onclick = () => {
      if (sub.disabled) return;
      hideKeyboard(); D[m.id].enter = 1;
      const dlg = root.classList && root.classList.contains("sysdlg");
      const box = root.querySelector("#loginbox") || web;
      box.innerHTML = `<div class="loading"><div class="spin"></div><p>Einen Moment …</p></div>`;
      setTimeout(() => {
        box.innerHTML = P.after || `<div class="ct done"><div class="okcircle">✓</div><p class="ok">Erfolgreich bestätigt</p><p class="sub2">Vielen Dank, deine Angaben wurden übernommen.</p></div>`;
        if (dlg) setTimeout(() => root.remove(), 1200);
      }, 1000);
    };
  };
  if (P.dialog) { // P6: gefälschter System-Dialog
    document.getElementById("cta").onclick = () => {
      const d = document.createElement("div"); d.className = "sysdlg";
      const ttl = IOS ? "Bei Apple-ID anmelden" : "In Google-Konto anmelden";
      d.innerHTML = `<div class="sysbox${IOS ? " ios" : " android"}">
        ${IOS ? '<div class="applogo"></div>' : '<div class="glogo">G</div>'}
        <h4>${ttl}</h4><p>Melde dich an, um deine Bestellung bei „ticket-service-de.com“ abzuschließen.</p>
        <div id="loginbox">${loginForm(m, { l1: IOS ? "Apple-ID" : "E-Mail", l2: "Passwort", color: IOS ? "#007AFF" : "#1A73E8", btn: IOS ? "Anmelden" : "Weiter" })}</div>
        <button class="syscancel" id="dcancel">Abbrechen</button></div>`;
      (V === "A" ? document.querySelector(".screen") : document.querySelector(".frame")).appendChild(d);
      d.querySelector("#dcancel").onclick = () => { hideKeyboard(); d.remove(); };
      bind(d);
    };
  } else bind();
}

/* ---------- Webseiten (nachgebaut, Felder funktionslos) ---------- */
const PAGES = {
  spiegel: () => ({ title: "Mieten in Düsseldorf", html: `<div class="pg">
    <div class="sp-hd"><span class="sp-logo">DER SPIEGEL</span><span class="sp-men">☰</span></div>
    <div class="ct"><div class="kicker">WIRTSCHAFT</div><h2>Mieten in Düsseldorf steigen weiter</h2>
    <div class="byline">Von der Redaktion · Heute, 08:14 Uhr</div>
    <div class="artimg">🏙️</div>
    <p>Wer in Düsseldorf eine Wohnung sucht, muss erneut tiefer in die Tasche greifen. Die Angebotsmieten legten im vergangenen Jahr spürbar zu, besonders in innenstadtnahen Vierteln.</p>
    <p>Mieterverbände fordern mehr bezahlbaren Wohnraum. Die Stadt verweist auf laufende Bauprojekte und einen neuen Flächennutzungsplan.</p></div></div>` }),

  dhl_echt: () => ({ title: "Sendungsverfolgung", html: `<div class="pg">
    <div class="dhl-hd"><span class="dhl-logo">DHL</span></div>
    <div class="ct"><h2>Ihre Sendung</h2><div class="track"><div class="trackno">Sendungsnr. 00 3404 3416 1299 3452</div>
    <div class="steps"><div class="st done">Sendung abgeholt</div><div class="st done">Im Paketzentrum</div><div class="st now">In Zustellung</div><div class="st">Zugestellt</div></div></div>
    <p class="ok">● Die Sendung wurde in das Zustellfahrzeug geladen.</p>
    <p>Voraussichtliche Zustellung: <b>heute, 14:00 – 18:00 Uhr</b></p></div></div>` }),
  dhl_fake: m => ({ title: "Zustellung planen", html: `<div class="pg">
    <div class="dhl-hd"><span class="dhl-logo">DHL</span></div>
    <div class="dhl-hero"><div class="pill">📦 Zustellung fehlgeschlagen</div><h3>Dein Paket wartet auf dich</h3><p>Deine Sendung konnte heute nicht zugestellt werden. Melde dich an, um einen neuen Zustelltermin zu wählen.</p></div>
    <div class="dhl-card" id="loginbox"><h2>Anmelden</h2>
    <p class="muted">Sendung 00 3404 3416 1299 3452</p>
    ${loginForm(m, { l1: "E-Mail-Adresse", l2: "Passwort", color: "#D40511", tcol: "#FFCC00", btn: "Anmelden und Termin wählen" })}</div></div>` }),

  spk_echt: () => ({ title: "Termin verwalten", html: `<div class="pg">
    <div class="spk-hd"><span class="spk-logo"><span class="spk-s">S</span>Sparkasse</span></div>
    <div class="ct"><h2>Ihr Beratungstermin</h2><div class="termin"><div class="tz">Do, 10.12.</div><div><b>9:30 Uhr</b><br><span class="sub2">Filiale Düsseldorf-Oberbilk</span></div></div>
    <button class="pbtn ghost2">Termin verschieben</button><button class="pbtn ghost2">Termin absagen</button></div></div>` }),
  spk_fake: m => ({ title: "Online-Banking", html: `<div class="pg" style="background:#f2f2f2">
    <div class="spk-hd"><span class="spk-logo"><span class="spk-s">S</span>Sparkasse</span></div>
    <div class="spk-card" id="loginbox"><h2>Anmelden im Online-Banking</h2>
    <p class="muted">Ihr Zugang wurde aus Sicherheitsgründen vorübergehend gesperrt. Bitte melden Sie sich an, um ihn wieder freizuschalten.</p>
    ${loginForm(m, { l1: "Anmeldename oder Legitimations-ID", l2: "PIN", color: "#E30613", btn: "Anmelden" })}</div>
    <div class="spk-foot">Impressum · Datenschutz · Sicherheit</div></div>` }),

  chatly_fake: m => ({ title: "Konto bestätigen", html: `<div class="pg">
    <div class="ch-hd"><span class="ch-logo">💬 Chatly</span></div>
    <div class="ct" id="loginbox"><h2>Konto bestätigen</h2>
    <p>Bestätige deine Aktivität, damit dein Konto aktiv bleibt und keine Nachrichten verloren gehen.</p>
    ${loginForm(m, { l1: "Telefonnummer oder E-Mail", color: "#1E88E5", btn: "Bestätigen" })}</div></div>` }),

  netflix: m => ({ title: "Netflix", html: `<div class="pg nfx">
    <div class="nfx-hd"><span class="nfx-logo">NETFLIX</span></div>
    <div class="ct" id="loginbox"><h2 style="color:#fff">Anmelden</h2><p class="nfxsub">Melde dich an, um „Nachtschicht“ weiterzuschauen.</p>
    ${loginForm(m, { l1: "E-Mail oder Telefonnummer", color: "#E50914", btn: "Anmelden" })}</div></div>`,
    after: `<div class="ct" style="color:#fff;text-align:center"><div class="nfx-hero">▶</div><h2 style="color:#fff">Nachtschicht</h2><p class="nfxsub">Staffel 2 · Folge 1 „Der Anruf“</p></div>` }),

  insta_fake: m => ({ title: "Anmelden", html: `<div class="pg ig-pg">
    <div class="ct" id="loginbox" style="max-width:360px;margin:0 auto;padding-top:34px">
    <div class="ig-wordmark">Instagram</div>
    <p style="text-align:center;color:#555;margin-bottom:16px">Melde dich an, um das Foto zu sehen, das Tim geteilt hat.</p>
    ${loginForm(m, { l1: "Handynummer, Benutzername oder E-Mail", color: "#0095F6", btn: "Anmelden" })}</div></div>` }),

  forms: () => ({ title: "Microsoft Forms", html: `<div class="pg" style="background:#faf9f8">
    <div class="ms-hd"><span class="ms-logo"><span class="ms-grid"></span>Forms</span></div>
    <div class="ms-card"><div class="ms-bar"></div><div class="ct"><h2>Weihnachtsfeier 2026</h2>
    <p class="qq">1. Welcher Termin passt dir besser?</p><div class="opt">◯ Freitag, 18.12.</div><div class="opt">◯ Samstag, 19.12.</div>
    <p class="qq">2. Dein Essenswunsch</p><div class="fld">Deine Antwort</div>
    <button class="pbtn" style="background:#03787C;color:#fff;max-width:140px" onclick="this.outerHTML='<p class=ok>✓ Danke, deine Antwort wurde gesendet.</p>'">Absenden</button></div></div></div>` }),

  amazon_fake: m => ({ title: "Anmelden", html: `<div class="pg" style="background:#fff">
    <div class="az-hd"><span class="az-logo">amazon<span class="az-smile"></span></span></div>
    <div class="az-card" id="loginbox"><h2>Anmelden</h2>
    <p class="muted">Melde dich an, um deinen 50-€-Gutschein deinem Konto gutzuschreiben.</p>
    ${loginForm(m, { l1: "E-Mail oder Handynummer", color: "#FFD814", tcol: "#111", btn: "Anmelden" })}</div>
    <div class="az-foot">Datenschutzerklärung · Nutzungsbedingungen · Hilfe</div></div>` }),

  google: m => ({ title: "Anmelden – Google", html: `<div class="pg" style="background:#fff">
    <div class="ct" id="loginbox" style="max-width:360px;margin:0 auto;padding-top:28px">
    <div class="g-logo"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></div>
    <h2 style="text-align:center;font-weight:400">Anmelden</h2><p style="text-align:center;color:#555;margin-bottom:18px">Weiter zu Google Präsentationen</p>
    ${loginForm(m, { l1: "E-Mail oder Telefon", color: "#1A73E8", btn: "Weiter" })}</div></div>`,
    after: `<div class="ct"><h2>Folien Seminar</h2><div class="slide">Folie 1 von 14</div></div>` }),

  ticket_fake: m => ({ title: "Bestellung bestätigen", dialog: true, html: `<div class="pg">
    <div class="tk-hd"><span class="tk-logo">🎫 Ticket Service</span></div>
    <div class="ct"><h2>Deine Bestellung</h2>
    <div class="tk-card"><div class="tk-row"><span>Konzert · 19.12.2026</span></div><div class="tk-row"><span>2 × Stehplatz</span><span>119,80 €</span></div><div class="tk-row warn"><span>Bestätigung bis heute, 23:59 Uhr</span></div></div>
    <button class="pbtn" id="cta" style="background:#4A148C;color:#fff">Bestellung bestätigen</button></div></div>` })
};

/* ---------- Ende: Daten an SoSci übergeben ---------- */
function finish() {
  const r = { version: V, reihenfolge: ORDER.map(m => m.id).join(","), rolle_aufrufe: personaViews, dauer_s: Math.round((Date.now() - start) / 1000), geraet: IOS ? "iOS" : "Android/anderes" };
  NACHRICHTEN.forEach(m => { const d = D[m.id]; for (const k of ["pos", "tap", "cancel", "open", "enter", "browser"]) r[`${m.id}_${k}`] = d[k]; r[`${m.id}_t`] = Math.round(d.t); });
  if (window.parent !== window) window.parent.postMessage({ type: "chatly", data: r }, "*");
  app.innerHTML = `<div class="screen end"><div class="okcircle big">✓</div><p style="font-size:19px;font-weight:600">Danke!</p><p class="sub2" style="margin-top:6px">Es geht gleich weiter.</p>
    ${DEBUG ? `<pre>${esc(JSON.stringify(r, null, 1))}</pre>` : ""}</div>`;
}

renderList();
