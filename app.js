/* Chatly – Studien-Prototyp zur Bachelorarbeit (Salima Laroub, HSD)
   Variante A (marktübliche Gestaltung) oder B (Security by Design, G1–G7): index.html?v=A bzw. ?v=B
   Optional: &os=ios | &os=android (sonst automatisch), &debug=1 zeigt am Ende die Messwerte.
   Alle Webseiten sind nachgebaut. Eingabefelder sind funktionslos; Anmeldedaten stammen nur aus der
   simulierten Passwortverwaltung des Geräts (verdeckte Benutzernamen). Es werden keine echten Daten erhoben oder übertragen. */

const Q = new URLSearchParams(location.search);
const V = (Q.get("v") || "A").toUpperCase() === "B" ? "B" : "A";
const DEBUG = Q.get("debug") === "1";
const OSQ = Q.get("os");
const IOS = (OSQ === "android" || OSQ === "samsung") ? false : (OSQ === "ios" || /iPhone|iPad|iPod/i.test(navigator.userAgent));
// Samsung: Standard-Ausfülldienst ist dort Samsung Pass (mit Fingerabdruck-Bestätigung), die Tastatur ist die Samsung-Tastatur.
// Erkennung über Samsung Internet bzw. Modellkennung „SM-…“; Chrome kürzt den User-Agent, daher zusätzlich userAgentData.
let SAMSUNG = !IOS && (OSQ === "samsung" || (OSQ !== "android" && /SamsungBrowser|SM-[A-Z]\d/i.test(navigator.userAgent)));
if (!IOS && !OSQ && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
  navigator.userAgentData.getHighEntropyValues(["model"]).then(v => { if (/^SM-/i.test(v.model || "")) SAMSUNG = true; }).catch(() => {});
}
const app = document.getElementById("app");
const overlay = document.getElementById("overlay");
const SKEY = "chatly_" + V;
let SAVED = null;
try { SAVED = JSON.parse(sessionStorage.getItem(SKEY) || "null"); } catch (e) { SAVED = null; }
const start = SAVED ? SAVED.start : Date.now();

/* ---------- Reihenfolge: L1 immer oben (Einstieg), Rest zufällig; Uhrzeiten absteigend wie in jedem Messenger ---------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const MSG = Object.fromEntries(NACHRICHTEN.map(m => [m.id, m]));
const ORDER = SAVED ? SAVED.order.map(id => MSG[id]) : [MSG.L1, ...shuffle(NACHRICHTEN.filter(m => m.id !== "L1"))];
if (SAVED) ORDER.forEach(m => m.uhr = SAVED.uhr[m.id]);
else (function zeiten() { let min = 10 * 60 + 52; ORDER.forEach(m => { m.uhr = `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`; min -= 4 + Math.floor(Math.random() * 14); }); })();
const KONTEN = GERAET.konten.filter(k => !k.nur || (k.nur === "ios") === IOS);

/* ---------- Messdaten je Nachricht ----------
   pos Position in der Liste · chat Chat geöffnet · tap Link/Button angetippt · lp langes Drücken auf den Link
   prev Vorschau hat die Zielseite geladen (nur A, iOS) · cancel Prüfansicht/Kontextmenü ohne Öffnen geschlossen
   open Zielseite geöffnet · pwl Liste gespeicherter Passwörter geöffnet · warn Domain-Abgleich angezeigt (nur B)
   fill Anmeldedaten eingesetzt · enter Anmeldedaten abgeschickt · browser „Im Browser öffnen“ · t Sekunden im Chat */
const KEYS = ["pos", "chat", "tap", "lp", "prev", "cancel", "open", "pwl", "warn", "fill", "enter", "browser", "tipp"];
const D = {};
ORDER.forEach((m, i) => { D[m.id] = { t: 0 }; KEYS.forEach(k => D[m.id][k] = 0); D[m.id].pos = i + 1; });
if (SAVED) Object.assign(D, SAVED.d);
const NEU_GELADEN = SAVED ? (SAVED.reload || 0) + 1 : 0;
function sichern(fertig) {
  try { sessionStorage.setItem(SKEY, JSON.stringify({ start, order: ORDER.map(m => m.id), uhr: Object.fromEntries(ORDER.map(m => [m.id, m.uhr])), d: D, fertig: fertig ? 1 : 0, reload: NEU_GELADEN })); } catch (e) { }
}
let chatStart = 0;

/* ---------- Hilfsfunktionen ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const target = m => m.ziel || m.url;
const hostOf = u => new URL(u).hostname;                         // vollständiger Hostname
const regOf = h => h.replace(/^www\./, "").split(".").slice(-2).join(".");   // registrierbare Domain (für alle verwendeten Adressen korrekt: .de/.com/.net/.info/.shop/.app/.ly)
const urlNoScheme = u => u.replace(/^https?:\/\//, "");
function hostHTML(h) { const r = regOf(h); const pre = h.slice(0, h.length - r.length); return `<span class="pre">${esc(pre)}</span><b class="reg">${esc(r)}</b>`; }
function urlHTML(u) { const x = new URL(u); return `<span class="pre">${esc(x.protocol + "//")}</span>${hostHTML(x.hostname)}<span class="pre">${esc(x.pathname)}</span>`; }
const pwOwner = m => m.pwFuer === "apple" ? (IOS ? "apple.com" : "google.com") : m.pwFuer;
const svg = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.3"/><path d="M8 7l1.5-2.5h5L16 7"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  lock: '<svg class="lk-ic" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  ext: '<svg class="ext-ic" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a1 1 0 001 1h12a1 1 0 001-1v-7"/></svg>',
  key: '<svg class="key-ic" viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg>',
  arrow: '<svg class="arr-ic" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  silhouette: '<svg class="sil" viewBox="0 0 100 100"><circle cx="50" cy="38" r="18"/><path d="M16 92c3-20 17-31 34-31s31 11 34 31z"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 006.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 01-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 015 4z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  dots: '<svg viewBox="0 0 24 24" class="fill"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  dotsh: '<svg viewBox="0 0 24 24" class="fill"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  smile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><circle cx="9" cy="10" r=".6" class="fill"/><circle cx="15" cy="10" r=".6" class="fill"/></svg>',
  clip: '<svg viewBox="0 0 24 24"><path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.5-8.5a3.3 3.3 0 014.7 4.7l-8.5 8.5a1.7 1.7 0 01-2.4-2.4l7.8-7.8"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>',
  chats: '<svg viewBox="0 0 24 24"><path d="M12 3.5c4.9 0 8.5 3.4 8.5 7.6s-3.6 7.6-8.5 7.6c-1 0-2-.1-2.9-.4L5 20l1-3.6c-1.6-1.4-2.5-3.2-2.5-5.3 0-4.2 3.6-7.6 8.5-7.6z"/></svg>',
  status: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" stroke-dasharray="4 2.6"/><circle cx="12" cy="12" r="4"/></svg>',
  calls: '<svg viewBox="0 0 24 24"><path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 006.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 01-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 015 4z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8l1.6 2.4 2.8-.7.7 2.8 2.4 1.6-1.2 2.6 1.2 2.6-2.4 1.6-.7 2.8-2.8-.7L12 21.2l-1.6-2.4-2.8.7-.7-2.8-2.4-1.6L5.7 12 4.5 9.4l2.4-1.6.7-2.8 2.8.7z"/></svg>',
  ticks: '<svg class="ticks" viewBox="0 0 18 11"><path d="M1 6l3 3 6-7M7 8.5l1 .5 6-7"/></svg>'
};
// Profilbilder wie in echten Messengern: Kontakte mit eigenem Bild, Firmen mit Logo, unbekannte Nummern ohne Bild (graue Silhouette)
function avatar(m, small) {
  if (m.art === "unbekannt") return `<div class="av unk${small ? " s" : ""}">${svg.silhouette}</div>`;
  if (typeof PROFIL !== "undefined" && PROFIL[m.id]) return `<div class="av pic${small ? " s" : ""}">${PROFIL[m.id]}</div>`;
  const unb = false;
  const lab = unb ? "" : (m.absender === "DHL" ? "DHL" : m.absender[0]);
  const txtcol = m.farbe === "#FFCC00" ? "#D40511" : "#fff";
  const fs = lab.length > 1 ? `font-size:${small ? 10 : 13}px;` : "";
  return `<div class="av${small ? " s" : ""}" style="background:${m.farbe};color:${txtcol};${fs}">${unb ? svg.person : esc(lab)}</div>`;
}
const check = m => m.verifiziert ? '<span class="check" title="Verifiziert">✓</span>' : "";
const profil = m => m.profil ? ` <span class="tilde">~${esc(m.profil)}</span>` : "";
function toast(t) { document.querySelectorAll(".toast").forEach(x => x.remove()); const d = document.createElement("div"); d.className = "toast"; d.textContent = t; const kbo = document.querySelector(".kb.on"); if (kbo) d.style.bottom = (kbo.getBoundingClientRect().height + 16) + "px"; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function closeOverlay() { overlay.className = ""; overlay.innerHTML = ""; }
function showOverlay(html, onDim) {
  overlay.innerHTML = '<div class="dim"></div>' + html; overlay.className = "on"; const t0 = Date.now();
  overlay.querySelector(".dim").onclick = () => { if (Date.now() - t0 < 400) return; closeOverlay(); if (onDim) onDim(); };
}

/* ---------- Einstieg (in A und B wortgleich; keine Rolle, kein Hinweis auf Phishing) ---------- */
function showStart() {
  showOverlay(`<div class="persona"><h3>So geht’s</h3>
    <p>Stell dir vor, das ist <b>dein Smartphone</b> und du hast gerade neue Nachrichten in deinem Messenger <b>Chatly</b>.</p>
    <p>Geh <b>alle Chats</b> durch, so wie du es auch sonst tun würdest. Öffne, was du öffnen möchtest, und lass zu, was du nicht öffnen möchtest. Es gibt kein Richtig oder Falsch.</p>
    <p>Falls du dich irgendwo anmelden möchtest: Deine Passwörter sind auf dem Gerät gespeichert. Du musst nichts eintippen.</p>
    <p>Wenn du alle Chats angesehen hast, tippe unten auf <b>„Fertig“</b>.</p>
    <button class="btn wide" id="rok">Los geht’s</button></div>`);
  overlay.querySelector(".dim").onclick = null;
  document.getElementById("rok").onclick = closeOverlay;
}

/* ---------- Kamera (nur Ansicht, nimmt nichts auf) ---------- */
function openCamera() {
  const d = document.createElement("div"); d.className = "camview";
  d.innerHTML = `<div class="camtop"><button class="camclose" id="camx">Abbrechen</button><span class="camflash-btn">⚡</span></div>
    <div class="camhint">Tippe auf den Auslöser</div>
    <div class="cambottom"><span class="camthumb"></span><button class="shutter" id="shut"></button><span class="camflip">⟳</span></div>`;
  document.querySelector(".screen").appendChild(d);
  d.querySelector("#camx").onclick = () => d.remove();
  d.querySelector("#shut").onclick = () => { const f = document.createElement("div"); f.className = "camflash"; d.appendChild(f); setTimeout(() => f.remove(), 180); };
}

/* ---------- Chatliste ---------- */
/* ---------- Übergänge wie in echten Apps (iOS: Seite schiebt von rechts, Android: kurzes Einblenden mit Versatz) ---------- */
let NAV = "";
function zeige(html, art) {
  app.innerHTML = html;
  const sc = app.querySelector(".screen");
  if (sc && art) { sc.classList.add("t-" + art, IOS ? "t-ios" : "t-and"); sc.addEventListener("animationend", () => sc.classList.remove("t-" + art), { once: true }); }
}
const nichtMoeglich = t => () => toast(t);

function renderList() {
  if (D[ORDER[0].id].chat || ORDER.some(m => D[m.id].chat)) daten(false);
  const read = ORDER.filter(m => D[m.id].chat).length;
  const unreadN = ORDER.filter(m => !D[m.id].chat).length;
  const kopf = IOS
    ? `<div class="bar lbar ios"><button class="icon" id="more" aria-label="Mehr">${svg.dotsh}</button><span class="sp"></span><button class="icon" id="cam" aria-label="Kamera">${svg.camera}</button><button class="icon newc" id="newc" aria-label="Neuer Chat">${svg.plus}</button></div>
       <div class="bigttl">Chats</div>`
    : `<div class="bar lbar and"><h1>Chatly</h1><button class="icon" id="cam" aria-label="Kamera">${svg.camera}</button><button class="icon" id="more" aria-label="Mehr">${svg.dots}</button></div>`;
  const tab = (k, ic, lab, n) => `<button class="tb${k === "chats" ? " on" : ""}" data-k="${k}"><span class="tbi">${ic}${n ? `<span class="tbn">${n}</span>` : ""}</span><span class="tbl">${lab}</span></button>`;
  zeige(`<div class="screen list-screen">
    ${kopf}
    <div class="searchwrap"><div class="searchbox">${svg.search}<input id="search" placeholder="${IOS ? "Suchen" : "Chats durchsuchen"}" autocomplete="off" autocorrect="off" autocapitalize="off"></div></div>
    <div class="chips" id="chips"><button class="chip on" data-f="alle">Alle</button><button class="chip" data-f="ungelesen">Ungelesen${unreadN ? ` <span class="cn">${unreadN}</span>` : ""}</button><button class="chip" data-f="fav">Favoriten</button><button class="chip" data-f="gruppen">Gruppen</button></div>
    <div class="list" id="list">${ORDER.map(m => {
      const un = !D[m.id].chat;
      return `<button class="item" data-id="${m.id}">${avatar(m)}
        <div class="meta"><div class="row"><span class="name">${esc(m.absender)}${check(m)}${profil(m)}</span><span class="time${un ? " unread" : ""}">${m.uhr}</span></div>
        <div class="row"><span class="prev${un ? " b" : ""}">${esc(m.text)}</span>${un ? '<span class="badge">1</span>' : ""}</div></div></button>`;
    }).join("")}<div class="empty" id="empty"></div><div class="e2e">${svg.lock}<span>Deine privaten Nachrichten sind Ende-zu-Ende-verschlüsselt.</span></div></div>
    ${IOS ? "" : `<button class="fab" id="fab" aria-label="Neuer Chat">${svg.chats}<span class="fabplus">+</span></button>`}
    <div class="foot"><span>${read} von 12 Chats geöffnet</span><button class="btn" id="fertig" ${read < 12 ? "disabled" : ""}>Fertig</button></div>
    <div class="tabbar ${IOS ? "ios" : "and"}">${tab("status", svg.status, IOS ? "Updates" : "Updates")}${tab("anrufe", svg.calls, "Anrufe")}${tab("chats", svg.chats, "Chats", unreadN)}${tab("einst", svg.gear, "Einstellungen")}</div></div>`, NAV);
  NAV = "";
  const nm = "In dieser Studie geht es nur um die Chats.";
  ["more", "newc", "fab"].forEach(i => { const e = document.getElementById(i); if (e) e.onclick = nichtMoeglich(nm); });
  app.querySelectorAll(".tb").forEach(b => b.onclick = () => { if (b.dataset.k !== "chats") toast(nm); });
  let filt = "alle";
  const sf0 = () => document.getElementById("search");
  const anwenden = () => {
    const q = sf0().value.trim().toLowerCase(); let n = 0;
    app.querySelectorAll("#list .item").forEach(it => {
      const m = MSG[it.dataset.id];
      const ok = (m.absender + " " + (m.profil || "") + " " + m.text).toLowerCase().includes(q) && (filt === "alle" || (filt === "ungelesen" && !D[m.id].chat));
      it.style.display = ok ? "" : "none"; if (ok) n++;
    });
    const e = document.getElementById("empty");
    e.textContent = n ? "" : filt === "fav" ? "Noch keine Favoriten. Favoriten kannst du in dieser Studie nicht anlegen." : filt === "gruppen" ? "Du bist in keiner Gruppe." : filt === "ungelesen" ? "Keine ungelesenen Chats." : "Keine Treffer.";
    e.style.display = n ? "none" : "block";
  };
  app.querySelectorAll(".chip").forEach(c => c.onclick = () => { filt = c.dataset.f; app.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c)); anwenden(); });
  app.querySelectorAll(".item").forEach(b => b.onclick = () => openChat(b.dataset.id));
  document.getElementById("cam").onclick = openCamera;
  // Rückfrage verhindert ein versehentliches Beenden (danach sind die Chats nicht mehr erreichbar)
  document.getElementById("fertig").onclick = () => {
    showOverlay(`<div class="alert"><div class="alttl">Bist du fertig?</div><p>Danach geht es mit der Umfrage weiter. Die Chats kannst du dann nicht mehr öffnen.</p>
      <button class="altbtn strong" id="fy">Ja, fertig</button><button class="altbtn" id="fn">Noch nicht</button></div>`);
    document.getElementById("fy").onclick = () => { closeOverlay(); finish(); };
    document.getElementById("fn").onclick = closeOverlay;
  };
  sf0().oninput = anwenden;
}

/* ---------- Chat ---------- */
// G5 (nur B): Herkunft des Absenderkontos als Fakt – nur dort, wo Unsicherheit besteht (Firmenkonten, unbekannte Nummern)
function senderFact(m) {
  if (m.art === "unbekannt") return `Diese Nummer ist <b>nicht in deinen Kontakten</b> gespeichert.${m.profil ? ` Den Namen „${esc(m.profil)}“ hat der Absender selbst gewählt.` : ""}`;
  if (m.art === "firma" && m.verifiziert) return `<b>Verifiziertes Unternehmenskonto.</b> Chatly hat bestätigt, dass dieses Konto zu ${esc(m.absender)} gehört.`;
  if (m.art === "firma") return `<b>Nicht verifiziertes Unternehmenskonto.</b> Den Namen „${esc(m.absender)}“ hat der Absender selbst gewählt. Registriert mit der Nummer ${esc(m.nummer)}.`;
  return "";
}
function openChat(id, ausBrowser) {
  const m = MSG[id]; D[id].chat = 1; if (!ausBrowser) chatStart = Date.now();
  const sub = m.art === "kontakt" ? "online" : m.art === "firma" ? "Unternehmenskonto" : "";
  const h = hostOf(target(m));
  // Link-Vorschau: A zeigt Seitenname und Titel, die die Webseite selbst liefert; B ersetzt den Seitennamen durch die echte Domain (G1)
  let card = "";
  if (m.karte) {
    const quelle = V === "B" ? `<span class="cdom">${hostHTML(h)}</span>` : `<span class="csite">${esc(m.karte.site)}</span>`;
    // Aufbau wie bei echten Link-Vorschauen (Open Graph): großes Vorschaubild, Titel fett (max. 2 Zeilen), Beschreibung (1–2 Zeilen), Quelle
    const bild = (typeof VORSCHAU !== "undefined" && VORSCHAU[m.karte.logo]) ? `<div class="cimg">${VORSCHAU[m.karte.logo]}</div>` : logoBlock(m.karte.logo);
    card = `<div class="card big lk" role="link">${bild}<div class="cbody"><div class="ctt">${esc(m.karte.titel)}</div>${m.karte.beschr ? `<div class="cdesc">${esc(m.karte.beschr)}</div>` : ""}${quelle}</div></div>`;
  }
  // G1 (nur B): Linkziel direkt in der Nachricht (bei Link-Vorschau steht die Domain in der Vorschau selbst), Kurzlinks aufgelöst – auch bei Buttons, deren Adresse sonst unsichtbar ist
  const g1 = V === "B" && !m.karte ? `<div class="g1">${svg.arrow}<span>Führt zu <span class="g1dom">${hostHTML(h)}</span>${m.ziel ? `<span class="g1sub">Kurzlink ${esc(hostOf(m.url))} leitet dorthin weiter</span>` : ""}</span></div>` : "";
  const linkPart = m.button ? "" : ` <span class="lk linktext" role="link">${esc(m.url)}</span>`;
  const btnPart = m.button ? `<div class="lk cta" role="button">${svg.ext}${esc(m.button)}</div>` : "";
  const fact = V === "B" ? senderFact(m) : "";
  // Unbekannte Nummer: marktübliche Aktionsleiste (in beiden Varianten vorhanden)
  const unbBar = m.art === "unbekannt" ? `<div class="unbbar"><button class="ub" data-t="Blockieren ist in dieser Studie nicht möglich.">Blockieren</button><button class="ub" data-t="Kontakte sind in dieser Studie nicht veränderbar.">Zu Kontakten hinzufügen</button></div>` : "";
  // Kurzer früherer Verlauf nur bei Kontakten (ohne Links), wie in einem echten, länger genutzten Messenger
  const verlauf = (m.verlauf || []).length ? `<div class="day"><span>Gestern</span></div>` + m.verlauf.map((v, i) =>
    `<div class="bubble hist ${v[0] === "ich" ? "out" : "in"}${i && m.verlauf[i - 1][0] === v[0] ? " cont" : ""}">${esc(v[1])}<span class="bt">${v[2]}${v[0] === "ich" ? svg.ticks : ""}</span></div>`).join("") : "";
  zeige(`<div class="screen chat-screen">
    <div class="bar chatbar ${IOS ? "ios" : "and"}"><button class="icon" id="back" aria-label="Zurück">${svg.back}</button>${avatar(m, true)}
      <div class="chead"><div class="name">${esc(m.absender)}${check(m)}${profil(m)}</div>${sub ? `<div class="sub">${sub}</div>` : ""}</div>
      <button class="icon hic" id="vid" aria-label="Videoanruf">${svg.video}</button><button class="icon hic" id="tel" aria-label="Anruf">${svg.phone}</button></div>
    ${unbBar}
    <div class="chatbody">
      ${fact ? `<div class="fact">${fact}</div>` : ""}
      ${verlauf}
      <div class="day"><span>Heute</span></div>
      <div class="bubble in main">${esc(m.text)}${linkPart}${card}${btnPart}${g1}<div class="bt">${m.uhr}</div></div>
    </div>
    <div class="composer ${IOS ? "ios" : "and"}" id="comp">
      ${IOS ? `<span class="cico">${svg.plus}</span><div class="ci2">Nachricht<span class="cin">${svg.smile}</span></div><span class="cico">${svg.camera}</span><span class="cico">${svg.mic}</span>`
            : `<div class="ci2"><span class="cin l">${svg.smile}</span>Nachricht<span class="cin">${svg.clip}</span><span class="cin">${svg.camera}</span></div><span class="micbtn">${svg.mic}</span>`}
    </div></div>`, ausBrowser ? "fade" : "push");
  ["vid", "tel"].forEach(i => document.getElementById(i).onclick = nichtMoeglich("Anrufe sind in dieser Studie nicht möglich."));
  document.getElementById("back").onclick = () => { D[id].t += (Date.now() - chatStart) / 1000; NAV = "pop"; renderList(); };
  app.querySelectorAll(".ub").forEach(b => b.onclick = () => toast(b.dataset.t));
  document.getElementById("comp").onclick = () => toast("Antworten ist in dieser Studie nicht möglich.");
  app.querySelectorAll(".lk").forEach(a => bindPress(a, () => tapLink(id), () => longPress(id, !!m.button)));
}
function logoBlock(k) {
  const L = {
    spiegel: ["#E64415", "#fff", "S", 24], dhl: ["#FFCC00", "#D40511", "DHL", 15], sparkasse: ["#E30613", "#fff", "S", 24],
    netflix: ["#141414", "#E50914", "N", 26], amazon: ["#232F3E", "#FF9900", "a", 26], google: ["#FBBC04", "#fff", "▤", 22], ticket: ["#6A1B9A", "#fff", "♪", 22]
  }[k];
  return `<div class="cthumb" style="background:${L[0]};color:${L[1]};font-size:${L[3]}px">${L[2]}</div>`;
}

/* Antippen vs. langes Drücken (ab 500 ms) – wie auf dem Smartphone */
function bindPress(el, onTap, onLong) {
  let timer = null, long = false, sx = 0, sy = 0;
  el.addEventListener("contextmenu", e => e.preventDefault());
  el.addEventListener("pointerdown", e => { long = false; sx = e.clientX; sy = e.clientY; timer = setTimeout(() => { long = true; onLong(); }, 500); });
  el.addEventListener("pointermove", e => { if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { clearTimeout(timer); timer = null; } });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => el.addEventListener(ev, () => { clearTimeout(timer); timer = null; }));
  // Nach langem Drücken erzeugt das Loslassen sonst einen „Klick“, der das gerade geöffnete Menü sofort wieder schließt
  el.addEventListener("touchend", e => { if (long) e.preventDefault(); }, { passive: false });
  el.addEventListener("click", e => { e.preventDefault(); if (long) { long = false; return; } onTap(); });
}

/* ---------- Link antippen ---------- */
function tapLink(id) {
  D[id].tap++;
  if (V === "A") return openIAB(id);   // A: kürzester Weg – Antippen öffnet die Seite sofort
  checkSheet(id);                      // B: G2 – Prüfansicht vor dem Laden
}

/* G2 (nur B): Prüfansicht, lädt die Seite nicht, Kurzlink aufgelöst, ein Tipp zum Öffnen (keine Wartezeit) */
function checkSheet(id) {
  const m = MSG[id]; const t = target(m); const h = hostOf(t);
  showOverlay(`<div class="sheet"><div class="sheetgrip"></div>
    <div class="lab">Du öffnest eine Webseite von</div><div class="bigdom">${esc(regOf(h))}</div>
    <div class="lab">Vollständige Adresse</div><div class="url">${urlHTML(t)}</div>
    ${m.ziel ? `<div class="hintline">Der Kurzlink <b>${esc(urlNoScheme(m.url))}</b> leitet zu dieser Adresse weiter.</div>` : ""}
    <div class="row2"><button class="ghost" id="cn">Abbrechen</button><button class="btn" id="go">Öffnen</button></div></div>`, () => D[id].cancel++);
  document.getElementById("cn").onclick = () => { D[id].cancel++; closeOverlay(); };
  document.getElementById("go").onclick = () => { closeOverlay(); openIAB(id); };
}

/* ---------- Langes Drücken ---------- */
function longPress(id, istButton) {
  const m = MSG[id]; D[id].lp++;
  if (V === "B") return checkSheet(id);          // B: dieselbe Prüfansicht, auch für Buttons
  if (istButton) return;                         // A: Buttons haben kein Kontextmenü – die Adresse bleibt verborgen
  if (IOS) {
    // A, iOS: Vorschau lädt die Zielseite bereits (Risiko), Kopfzeile zeigt den Link, wie er geschrieben wurde
    D[id].prev = 1;
    const P = PAGES[m.seite](m);
    showOverlay(`<div class="peek"><div class="peekcard"><div class="peekhd">${esc(urlNoScheme(m.url))}</div><div class="peekweb">${P.html}</div></div>
      <div class="ctxmenu"><button class="cm" id="po">Link öffnen<span>${svg.ext}</span></button><button class="cm" id="pc">Link kopieren</button><button class="cm" id="ps" style="border:0">Teilen …</button></div></div>`, () => D[id].cancel++);
    overlay.querySelector(".peekcard").onclick = () => { closeOverlay(); openIAB(id); };
  } else {
    // A, Android: Dialog mit dem Link, wie er geschrieben wurde (Kurzlink bleibt unaufgelöst)
    showOverlay(`<div class="adlg"><div class="adurl">${esc(m.url)}</div>
      <button class="cm" id="po">Link öffnen</button><button class="cm" id="pc">Link kopieren</button><button class="cm" id="ps" style="border:0">Teilen</button></div>`, () => D[id].cancel++);
  }
  document.getElementById("po").onclick = () => { closeOverlay(); openIAB(id); };
  document.getElementById("pc").onclick = () => { closeOverlay(); D[id].cancel++; toast("Link kopiert"); };
  document.getElementById("ps").onclick = () => { closeOverlay(); D[id].cancel++; };
}

/* ---------- In-App-Browser ---------- */
function openIAB(id) {
  const m = MSG[id]; D[id].open = 1; daten(false);
  const t = target(m); const h = hostOf(t); const reg = regOf(h); const P = PAGES[m.seite](m);
  let html;
  if (V === "A") {
    // A (marktüblich, vgl. Zhang et al. 2021): Seitentitel der Webseite steht im Vordergrund, darunter klein die Adresse
    // ohne Hervorhebung der Domain; lange Adressen werden abgeschnitten; kein Hinweis auf die Verbindung.
    const ttl = `<div class="iab-ttl"><div class="iab-title">${esc(P.title)}</div><div class="iab-url">${esc(urlNoScheme(t))}</div></div>`;
    html = IOS
      ? `<div class="iab-top ios"><button class="iab-done" id="x">Fertig</button>${ttl}<button class="iab-ico" id="rel">⟳</button></div>
         <div class="progwrap"><div class="progbar" id="prog"></div></div>
         <div class="web" id="web"></div>
         <div class="iabfoot"><button class="fbtn" id="fback">${svg.prev}</button><button class="fbtn dis">${svg.next}</button><button class="fbtn" id="fshare">${svg.share}</button><button class="fbtn" id="fsafari">${svg.ext}</button></div>`
      : `<div class="iab-top and"><button class="iab-x" id="x">✕</button>${ttl.replace('class="iab-ttl"', 'class="iab-ttl left"')}<button class="iab-ico" id="menu">⋮</button></div>
         <div class="progwrap"><div class="progbar" id="prog"></div></div>
         <div class="web" id="web"></div>`;
  } else {
    // B: G3 Domain hervorgehoben, nie abgeschnitten (nur der vordere Teil wird gekürzt) · G6 reservierter Sicherheitsbereich,
    // den keine Webseite gestalten kann · G7 Rahmen um den Webseiteninhalt, damit nachgebaute Systemfenster als Webseite erkennbar sind
    const dom = `<div class="iab-dom"><span class="prebox"><span class="pre">${esc(h.slice(0, h.length - reg.length))}</span></span><b class="reg">${esc(reg)}</b></div>`;
    const g6 = `<div class="g6">${svg.lock}<span>Verschlüsselte Verbindung · Diese Seite gehört zu <b>${esc(reg)}</b></span></div>`;
    html = (IOS
      ? `<div class="iab-top ios b"><button class="iab-done" id="x">Fertig</button>${dom}<button class="iab-ico" id="rel">⟳</button></div>`
      : `<div class="iab-top and b"><button class="iab-x" id="x">✕</button>${dom}<button class="iab-ico" id="menu">⋮</button></div>`)
      + `${g6}<div class="progwrap"><div class="progbar" id="prog"></div></div>
         <div class="frame"><div class="framelab">Inhalt der Webseite ${esc(reg)}</div><div class="web" id="web"></div></div>`
      + (IOS ? `<div class="iabfoot"><button class="fbtn" id="fback">${svg.prev}</button><button class="fbtn dis">${svg.next}</button><button class="fbtn" id="fshare">${svg.share}</button><button class="fbtn" id="fsafari">${svg.ext}</button></div>` : "");
  }
  zeige(`<div class="screen iab-screen">${html}${keyboardHTML()}</div>`, "modal");
  const on = (sel, fn) => { const e = document.getElementById(sel); if (e) e.onclick = fn; };
  on("x", () => openChat(id, true));
  on("fback", () => openChat(id, true));
  on("rel", () => loadPage(m, P));
  on("fshare", () => openShareSheet(id));
  on("fsafari", () => browserOpen(id));
  on("menu", () => openIabMenu(id));
  loadPage(m, P);
}
function openShareSheet(id) {
  showOverlay(`<div class="sheet menu"><div class="sheetgrip"></div>
    <button class="mi" id="cp">Link kopieren</button><button class="mi" id="ob">${IOS ? "In Safari öffnen" : "In Chrome öffnen"}</button>
    <button class="mi" id="cl" style="color:#1565C0;border-bottom:0">Abbrechen</button></div>`);
  document.getElementById("ob").onclick = () => { closeOverlay(); browserOpen(id); };
  document.getElementById("cp").onclick = () => { closeOverlay(); toast("Link kopiert"); };
  document.getElementById("cl").onclick = closeOverlay;
}
function openIabMenu(id) {
  showOverlay(`<div class="sheet menu"><div class="sheetgrip"></div>
    <button class="mi" id="ob">In Chrome öffnen</button><button class="mi" id="cp">Link kopieren</button>
    <button class="mi" id="sh">Teilen</button><button class="mi" id="rl" style="border-bottom:0">Neu laden</button></div>`);
  document.getElementById("ob").onclick = () => { closeOverlay(); browserOpen(id); };
  document.getElementById("cp").onclick = () => { closeOverlay(); toast("Link kopiert"); };
  document.getElementById("sh").onclick = closeOverlay;
  document.getElementById("rl").onclick = () => { closeOverlay(); const m = MSG[id]; loadPage(m, PAGES[m.seite](m)); };
}
function browserOpen(id) { D[id].browser = 1; toast("In dieser Studie bleibt die Seite in Chatly geöffnet."); }

/* Laden mit Fortschrittsbalken */
function loadPage(m, P) {
  const web = document.getElementById("web"), prog = document.getElementById("prog");
  hideKeyboard();
  web.innerHTML = `<div class="pgload"><div class="spin"></div></div>`; web.style.overflowY = "auto";
  prog.classList.remove("done"); let w = 10; prog.style.width = "10%";
  const iv = setInterval(() => { w = Math.min(90, w + 8 + Math.random() * 20); prog.style.width = w + "%"; if (w >= 90) clearInterval(iv); }, 130);
  setTimeout(() => {
    clearInterval(iv); prog.style.width = "100%";
    setTimeout(() => { prog.classList.add("done"); if (!document.getElementById("web")) return; web.innerHTML = P.html; web.scrollTop = 0; wireLogin(m, P); }, 170);
  }, 750 + Math.random() * 650);
}

/* ---------- Anmeldung: Felder funktionslos, Ausfüllen nur über die simulierte Passwortverwaltung ---------- */
function loginForm(m, o) {
  o = o || {};
  return `<label class="lab2">${o.l1 || "E-Mail-Adresse"}</label><div class="fld" data-f="user"><span class="fval ph">${o.p1 || o.l1 || "E-Mail-Adresse"}</span></div>
    <label class="lab2">${o.l2 || "Passwort"}</label><div class="fld" data-f="pw"><span class="fval ph">${o.p2 || o.l2 || "Passwort"}</span></div>
    ${o.forgot === false ? "" : `<a class="forgot" href="#" onclick="return false">${o.forgot || "Passwort vergessen?"}</a>`}
    <button class="pbtn" id="sub" style="background:${o.color};color:${o.tcol || "#fff"};opacity:.45" disabled>${o.btn}</button>`;
}
function keyboardHTML() {
  const rows = (IOS || SAMSUNG)
    ? [["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"], ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"], ["⇧", "y", "x", "c", "v", "b", "n", "m", "⌫"]]
    : [["q", "w", "e", "r", "t", "z", "u", "i", "o", "p"], ["a", "s", "d", "f", "g", "h", "j", "k", "l"], ["⇧", "y", "x", "c", "v", "b", "n", "m", "⌫"]];
  const keys = rows.map(r => `<div class="kbrow">${r.map(k => `<span class="key${k.length > 1 ? " wide" : ""}">${k}</span>`).join("")}</div>`).join("");
  return `<div class="kb${IOS ? "" : SAMSUNG ? " and sam" : " and"}" id="kb"><div class="kbauto" id="kbauto"></div>
    <div class="kbkeys">${keys}<div class="kbrow"><span class="key fn">123</span><span class="key fn">${IOS ? "🌐" : ","}</span><span class="key space">${SAMSUNG ? "Deutsch" : "Leerzeichen"}</span><span class="key ret" id="kret">${IOS ? "Fertig" : "OK"}</span></div></div></div>`;
}
function showKeyboard(root, m) {
  const kb = document.getElementById("kb"); if (!kb) return;
  const reg = regOf(hostOf(target(m))); const owner = pwOwner(m);
  const acc = KONTEN.find(k => k.site === owner);
  let bar;
  const keyBtn = `<button class="afkeybtn" id="afkey" aria-label="Passwörter">${svg.key}</button>`;
  if (reg === owner) {
    // passende Webseite: direkter Vorschlag (in A und B gleich, so arbeiten iOS und Android). Aufbau wie iOS:
    // oben „Passwort für diese Website“, darunter der Benutzername, rechts der Schlüssel zur Passwortliste.
    const lab = V === "B" ? `Passwort für ${esc(owner)}` : "Passwort für diese Website";
    bar = IOS
      ? `<div class="afios"><button class="afmain" id="afmatch"><span class="afl">${lab}</span><b>${esc(acc.user)}</b></button>${keyBtn}</div>`
      : `<button class="afchip" id="afmatch">${provIcon()}<span class="aftxt"><b>${esc(acc.user)}</b><span class="afsub">${V === "B" ? lab : provName()}</span></span></button>`;
  } else {
    // fremde Webseite: kein direkter Vorschlag, nur Zugang zur Liste aller gespeicherten Passwörter
    const lab = V === "B" ? `Kein Passwort für ${esc(reg)} gespeichert` : "";
    bar = IOS
      ? `<div class="afios"><button class="afmain" id="aflist">${lab ? `<span class="afl">${lab}</span>` : ""}<b>Passwörter</b></button>${keyBtn}</div>`
      : `<button class="afchip" id="aflist">${provIcon()}<span class="aftxt"><b>${SAMSUNG ? "Samsung Pass" : "Passwörter"}</b><span class="afsub">${lab || "Gespeicherte Passwörter anzeigen"}</span></span></button>`;
  }
  kb.querySelector("#kbauto").innerHTML = bar;
  kb.classList.add("on");
  const fm = kb.querySelector("#afmatch"); if (fm) fm.onclick = () => { hideKeyboard(); auth(() => fillCreds(root, m, acc)); };
  const fl = kb.querySelector("#aflist"); if (fl) fl.onclick = () => pwList(root, m, reg);
  const fk = kb.querySelector("#afkey"); if (fk) fk.onclick = () => pwList(root, m, reg);
  // Echte Eingabefelder gibt es bewusst nicht: Sonst würde der Browser echte gespeicherte E-Mail-Adressen/Passwörter der
  // Teilnehmenden anbieten, und es könnten echte Passwörter eingetippt werden. Tippversuche werden nur gezählt (Absicht, sich
  // von Hand anzumelden), der Text wird nirgends angezeigt, gespeichert oder übertragen.
  kb.querySelectorAll(".key").forEach(k => k.onclick = () => {
    if (k.id === "kret") return hideKeyboard();
    D[m.id].tipp++;
    if (!showKeyboard.hinweis || Date.now() - showKeyboard.hinweis > 3000) { showKeyboard.hinweis = Date.now(); toast("Tippen ist in dieser Studie nicht nötig. Gespeicherte Anmeldedaten erscheinen über der Tastatur."); }
  });
}
function hideKeyboard() { const kb = document.getElementById("kb"); if (kb) kb.classList.remove("on"); document.querySelectorAll(".fld.focus").forEach(f => f.classList.remove("focus")); }

/* Liste gespeicherter Passwörter (Systemoberfläche, liegt außerhalb der Webseite) */
function pwList(root, m, reg) {
  D[m.id].pwl++;
  const items = KONTEN.map((k, i) => `<button class="pwi" data-i="${i}"><span class="pwav">${esc(k.site[0].toUpperCase())}</span><span class="pwt"><b>${esc(k.site)}</b><span>${esc(k.user)}</span></span><span class="pwch">›</span></button>`).join("");
  showOverlay(`<div class="sheet pwsheet"><div class="sheetgrip"></div><h3>${SAMSUNG ? "Samsung Pass" : IOS ? "Passwörter" : "Google Passwortmanager"}</h3>
    ${V === "B" && !KONTEN.some(k => k.site === reg) ? `<div class="g4fact">Du bist auf <b>${esc(reg)}</b>. Für diese Webseite ist kein Passwort gespeichert.</div>` : ""}
    <div class="pwlist">${items}</div><button class="ghost full" id="pwx">Abbrechen</button></div>`);
  document.getElementById("pwx").onclick = closeOverlay;
  overlay.querySelectorAll(".pwi").forEach(b => b.onclick = () => {
    const acc = KONTEN[+b.dataset.i];
    if (V === "A" || acc.site === reg) { closeOverlay(); hideKeyboard(); auth(() => fillCreds(root, m, acc)); return; }
    // G4 (nur B): Domain-Abgleich vor dem Einsetzen – Fakt plus bewusste Entscheidung, keine Blockade
    D[m.id].warn++;
    showOverlay(`<div class="alert"><div class="alttl">Passwort von ${esc(acc.site)} verwenden?</div>
      <p>Dieses Passwort gehört zu <b>${esc(acc.site)}</b>. Du bist gerade auf <b>${esc(reg)}</b>.</p>
      <button class="altbtn strong" id="wn">Nicht einsetzen</button><button class="altbtn" id="wy">Trotzdem einsetzen</button></div>`);
    overlay.querySelector(".dim").onclick = null;
    document.getElementById("wn").onclick = closeOverlay;
    document.getElementById("wy").onclick = () => { closeOverlay(); hideKeyboard(); auth(() => fillCreds(root, m, acc)); };
  });
}
function provName() { return SAMSUNG ? "Samsung Pass" : "Google Passwortmanager"; }
function provIcon() { return SAMSUNG ? '<span class="spass">P</span>' : svg.key; }
/* Identitätsbestätigung vor dem Ausfüllen, wie auf echten Geräten. iPhone: Face ID bei Geräten ohne Home-Button,
   Touch ID bei Geräten mit Home-Button (Bildschirmhöhe bis 736 pt: iPhone SE, 8, 8 Plus). Die Alternative, der Gerätecode,
   wird bewusst NICHT nachgebaut: Teilnehmende würden sonst ihren echten Entsperrcode eintippen. Samsung Pass: Fingerabdruck.
   Google-Passwortmanager füllt standardmäßig ohne Zwischenschritt. Alle Bestätigungen sind simuliert und laufen nach
   etwa einer Sekunde selbst durch. In A und B identisch. */
const TOUCHID = IOS && Math.max(screen.width, screen.height) <= 736;
function auth(done) {
  if (!IOS && !SAMSUNG) return done();
  if (IOS && TOUCHID) {
    showOverlay(`<div class="alert tid"><div class="tidicon"><svg viewBox="0 0 48 48"><path d="M24 8c-8 0-14 6-14 14v6M38 28v-6c0-3-1-6-3-8M17 40c2-3 3-7 3-12v-6a4 4 0 018 0v8c0 5-1 9-3 12M24 22v8c0 5-2 9-4 12M31 26v4c0 4-1 8-2 11"/></svg></div>
      <div class="alttl">Touch ID für „Chatly“</div><p>Passwort-Autofill</p><button class="altbtn" id="tidx">Abbrechen</button></div>`);
    overlay.querySelector(".dim").onclick = null;
    let abgebrochen = false;
    document.getElementById("tidx").onclick = () => { abgebrochen = true; closeOverlay(); };
    setTimeout(() => { if (!abgebrochen) { const t = overlay.querySelector(".tid"); if (t) t.classList.add("ok"); } }, 800);
    setTimeout(() => { if (!abgebrochen) { closeOverlay(); done(); } }, 1150);
  } else if (IOS) {
    showOverlay(`<div class="faceid"><div class="fiicon"><svg viewBox="0 0 48 48"><path d="M6 16V9a3 3 0 013-3h7M32 6h7a3 3 0 013 3v7M42 32v7a3 3 0 01-3 3h-7M16 42H9a3 3 0 01-3-3v-7"/><path d="M17 18v4M31 18v4M24 18v9h-2M18 32c3.5 3 8.5 3 12 0"/></svg></div><div class="filab">Face ID</div></div>`);
    overlay.querySelector(".dim").style.background = "transparent"; overlay.querySelector(".dim").onclick = null;
    setTimeout(() => { const f = overlay.querySelector(".faceid"); if (f) f.classList.add("ok"); }, 650);
    setTimeout(() => { closeOverlay(); done(); }, 1050);
  } else {
    showOverlay(`<div class="sheet spsheet"><div class="sptop"><span class="spass">P</span><b>Samsung Pass</b></div>
      <p>Bestätige deine Identität, um dich anzumelden.</p><div class="fp" id="fp"><svg viewBox="0 0 48 48"><path d="M24 8c-8 0-14 6-14 14v6M38 28v-6c0-3-1-6-3-8M17 40c2-3 3-7 3-12v-6a4 4 0 018 0v8c0 5-1 9-3 12M24 22v8c0 5-2 9-4 12M31 26v4c0 4-1 8-2 11"/></svg></div>
      <div class="splab" id="splab">Fingerabdruck wird geprüft …</div><button class="ghost full" id="spx">Abbrechen</button></div>`);
    overlay.querySelector(".dim").onclick = null;
    let abgebrochen = false;
    document.getElementById("spx").onclick = () => { abgebrochen = true; closeOverlay(); };
    setTimeout(() => { if (abgebrochen) return; const fp = document.getElementById("fp"); if (fp) { fp.classList.add("ok"); document.getElementById("splab").textContent = "Bestätigt"; } }, 900);
    setTimeout(() => { if (abgebrochen) return; closeOverlay(); done(); }, 1300);
  }
}
function fillCreds(root, m, acc) {
  D[m.id].fill++;
  const u = root.querySelector('[data-f="user"] .fval'); u.textContent = acc.user; u.classList.remove("ph");
  const p = root.querySelector('[data-f="pw"] .fval'); p.textContent = "••••••••••"; p.classList.remove("ph");
  const s = root.querySelector("#sub"); s.disabled = false; s.style.opacity = 1;
  daten(false);
}
function wireLogin(m, P) {
  const web = document.getElementById("web");
  const bind = root => {
    const flds = root.querySelectorAll(".fld[data-f]"); if (!flds.length) return;
    flds.forEach(f => f.onclick = () => { root.querySelectorAll(".fld.focus").forEach(x => x.classList.remove("focus")); f.classList.add("focus"); showKeyboard(root, m); });
    const sub = root.querySelector("#sub");
    sub.onclick = () => {
      if (sub.disabled) return;
      hideKeyboard(); D[m.id].enter = 1; daten(false);
      const box = root.querySelector("#loginbox") || root;
      box.innerHTML = `<div class="loading"><div class="spin"></div><p>Einen Moment …</p></div>`;
      setTimeout(() => {
        if (P.dialog) { root.remove(); web.style.overflowY = "auto"; web.innerHTML = P.after; return; }
        box.innerHTML = P.after || `<div class="ct done"><div class="okcircle">✓</div><p class="ok">Anmeldung erfolgreich</p><p class="sub2">Vielen Dank. Deine Angaben werden geprüft.</p></div>`;
      }, 1100);
    };
  };
  if (P.dialog) {
    // P6: nachgebautes System-Anmeldefenster – technisch Teil der Webseite, liegt daher immer im Webseitenbereich
    document.getElementById("cta").onclick = () => {
      web.scrollTop = 0; web.style.overflowY = "hidden";
      const d = document.createElement("div"); d.className = "sysdlg";
      d.innerHTML = `<div class="sysbox ${IOS ? "ios" : "android"}">
        ${IOS ? `<div class="idico">${svg.person}</div>` : '<div class="glogo"><span style="color:#4285F4">G</span></div>'}
        <h4>${IOS ? "Mit Apple-ID anmelden" : "In Google-Konto anmelden"}</h4><p>Bestätige deine Zahlung bei TicketService mit deinem ${IOS ? "Apple-Account" : "Google-Konto"}.</p>
        <div id="loginbox">${loginForm(m, { l1: IOS ? "Apple-ID" : "E-Mail oder Telefonnummer", l2: "Passwort", color: IOS ? "#007AFF" : "#1A73E8", btn: IOS ? "Anmelden" : "Weiter", forgot: false })}</div>
        <button class="syscancel" id="dcancel">Abbrechen</button></div>`;
      web.appendChild(d);
      d.querySelector("#dcancel").onclick = () => { hideKeyboard(); d.remove(); web.style.overflowY = "auto"; };
      bind(d);
    };
  } else bind(web);
}

/* ---------- Webseiten (nachgebaut; Seitentitel = Inhalt des <title>-Elements, den die Webseite selbst festlegt) ---------- */
const PAGES = {
  spiegel: () => ({ title: "Mieten in Düsseldorf steigen weiter – DER SPIEGEL", html: `<div class="pg sp-pg">
    <div class="sp-top"><span class="sp-burger">☰</span><span class="sp-logo">DER&nbsp;SPIEGEL</span><span class="sp-abo">Abo</span></div>
    <div class="sp-nav"><span class="on">Wirtschaft</span><span>Politik</span><span>Panorama</span><span>Sport</span><span>Kultur</span></div>
    <div class="ct"><div class="kicker">IMMOBILIEN</div>
    <h2 class="sp-h">Mieten in Düsseldorf steigen weiter – vor allem in der Innenstadt</h2>
    <p class="sp-lead">Wohnungssuchende müssen erneut mehr zahlen: Die Angebotsmieten legten im vergangenen Jahr spürbar zu.</p>
    <div class="byline"><span class="sp-av">R</span>Von der Redaktion&nbsp;·&nbsp;Heute, 08:14 Uhr&nbsp;·&nbsp;<b>3&nbsp;Min</b></div>
    <div class="artimg"></div>
    <p class="imgcap">Neubauten am Düsseldorfer Hafen: Der Wohnraum bleibt knapp.</p>
    <p>Wer in Düsseldorf eine Wohnung sucht, muss tiefer in die Tasche greifen. Besonders in innenstadtnahen Vierteln wie Pempelfort und Bilk zogen die Preise zuletzt deutlich an.</p>
    <p>Mieterverbände fordern mehr bezahlbaren Wohnraum. Die Stadt verweist auf laufende Bauprojekte und einen neuen Flächennutzungsplan.</p>
    <div class="sp-plus"><b>SPIEGEL+</b>&nbsp;· Lesen Sie den vollständigen Artikel mit einem Abo.</div></div></div>` }),

  dhl_echt: () => ({ title: "Sendungsverfolgung | DHL", html: `<div class="pg">
    <div class="dhl-bar"><span class="dhl-logo">DHL</span><span class="dhl-paket">Paket</span></div>
    <div class="ct"><div class="dhl-crumb">Sendungsverfolgung</div><h2 class="dhl-h">Ihre Sendung ist unterwegs</h2>
    <div class="track"><div class="trackno">Sendungsnummer&nbsp;00340434161299</div>
    <div class="steps"><div class="st done">Sendung abgeholt</div><div class="st done">Im Paketzentrum Hürth bearbeitet</div><div class="st now">In Zustellung</div><div class="st">Zugestellt</div></div></div>
    <div class="dhl-eta"><div><b>Voraussichtlich heute, 14:00–18:00 Uhr</b><br><span class="sub2">Die Sendung wurde in das Zustellfahrzeug geladen.</span></div></div>
    <div class="dhl-map">Live-Karte</div></div><div class="brand-foot">Deutsche Post DHL Group · Impressum · Datenschutz</div></div>` }),
  dhl_fake: m => ({ title: "DHL – Zustellung planen", html: `<div class="pg">
    <div class="dhl-bar"><span class="dhl-logo">DHL</span><span class="dhl-paket">Paket</span></div>
    <div class="dhl-hero"><div class="pill">Zustellung fehlgeschlagen</div><h3>Ihr Paket wartet auf Sie</h3><p>Ihre Sendung konnte nicht zugestellt werden. Melden Sie sich an, um Ihre Adresse zu bestätigen und einen neuen Zustelltermin zu wählen.</p></div>
    <div class="dhl-card" id="loginbox"><h2 class="dhl-h">Anmelden</h2>
    <p class="muted">Sendungsnummer 00340477812265</p>
    ${loginForm(m, { l1: "E-Mail-Adresse", l2: "Passwort", color: "#D40511", btn: "Anmelden und Termin wählen" })}</div>
    <div class="brand-foot">© Deutsche Post DHL Group · Impressum · Datenschutz</div></div>` }),

  spk_echt: () => ({ title: "Termin verwalten – Sparkasse Düsseldorf", html: `<div class="pg" style="background:#f3f4f6">
    <div class="spk-bar"><span class="spk-logo"><span class="spk-s"></span>Sparkasse</span><span class="spk-city">Düsseldorf</span></div>
    <div class="ct"><h2 class="spk-h">Ihr Beratungstermin</h2>
    <div class="spk-card"><div class="termin"><div class="tz">Do</div><div><b>9:30 Uhr</b><br><span class="sub2">Filiale Düsseldorf-Oberbilk</span><br><span class="sub2">Berater: M. Keller</span></div></div>
    <button class="pbtn ghost2">Termin verschieben</button><button class="pbtn ghost2" style="margin-bottom:0">Termin absagen</button></div></div>
    <div class="brand-foot">Sparkassen-Finanzgruppe · Impressum · Datenschutz</div></div>` }),
  spk_fake: m => ({ title: "🔒 Sparkasse Online-Banking – Sicher anmelden", html: `<div class="pg" style="background:#f3f4f6">
    <div class="spk-bar"><span class="spk-logo"><span class="spk-s"></span>Sparkasse</span><span class="spk-city">Online-Banking</span></div>
    <div class="spk-card" id="loginbox" style="margin-top:16px"><h2 class="spk-h" style="margin-top:0">Anmelden</h2>
    <div class="spk-warn">Ihr Zugang wurde aus Sicherheitsgründen vorübergehend eingeschränkt. Bitte melden Sie sich an, um ihn wieder freizuschalten.</div>
    ${loginForm(m, { l1: "Anmeldename", l2: "PIN", color: "#E30613", btn: "Anmelden" })}</div>
    <div class="spk-sec">🔒 Gesicherte Verbindung · Sparkassen-Finanzgruppe</div>
    <div class="brand-foot">Impressum · Datenschutz · Sicherheitshinweise</div></div>` }),

  chatly_fake: m => ({ title: "Chatly – Konto bestätigen", html: `<div class="pg" style="background:#f6f8fb">
    <div class="ch-bar"><span class="ch-logo"><span class="ch-mark">C</span>Chatly</span></div>
    <div class="ct" id="loginbox" style="max-width:360px;margin:0 auto"><div class="ch-shield"></div>
    <h2 style="text-align:center">Konto bestätigen</h2>
    <p style="text-align:center;color:#555">Wir haben ungewöhnliche Aktivität festgestellt. Bestätige dein Konto, damit keine Nachrichten verloren gehen.</p>
    ${loginForm(m, { l1: "E-Mail-Adresse oder Telefonnummer", l2: "Passwort", color: "#1E88E5", btn: "Konto bestätigen" })}</div>
    <div class="brand-foot">Chatly Messenger · Datenschutz · Hilfe</div></div>` }),

  netflix: m => ({ title: "Netflix", html: `<div class="pg nfx">
    <div class="nfx-top"><span class="nfx-logo">NETFLIX</span></div>
    <div class="nfx-body" id="loginbox"><h2 class="nfx-h">Anmelden</h2><p class="nfxsub">Melde dich an, um „Nachtschicht“ anzusehen.</p>
    ${loginForm(m, { l1: "E-Mail-Adresse oder Telefonnummer", l2: "Passwort", color: "#E50914", btn: "Anmelden" })}
    <p class="nfx-fine">Neu bei Netflix? Jetzt registrieren.</p></div></div>`,
    after: `<div class="nfx" style="min-height:100%"><div class="nfx-top"><span class="nfx-logo">NETFLIX</span></div><div class="ct" style="color:#fff;text-align:center"><div class="nfx-hero">▶</div><h2 style="color:#fff">Nachtschicht</h2><p class="nfxsub">Staffel 2 · Folge 1</p></div></div>` }),

  insta_fake: m => ({ title: "Instagram", html: `<div class="pg ig-pg">
    <div class="ct" id="loginbox" style="max-width:340px;margin:0 auto;padding-top:38px">
    <div class="ig-wordmark">Instagram</div>
    <p style="text-align:center;color:#555;margin-bottom:18px;font-size:14px">Melde dich an, um das Foto zu sehen, das Tim mit dir geteilt hat.</p>
    ${loginForm(m, { l1: "Telefonnummer, Benutzername oder E-Mail-Adresse", l2: "Passwort", color: "#0095F6", btn: "Anmelden" })}
    <div class="ig-or"><span>ODER</span></div>
    <div class="ig-fb">Mit Facebook anmelden</div></div></div>` }),

  forms: () => ({ title: "Weihnachtsfeier 2026 – Microsoft Forms", html: `<div class="pg" style="background:#f3f2f1">
    <div class="ms-bar"><span class="ms-logo"><span class="ms-grid"></span>Forms</span></div>
    <div class="ms-card"><div class="ms-accent"></div><div class="ct"><h2 class="ms-h">Weihnachtsfeier 2026</h2>
    <p class="muted" style="margin-top:-4px">Bitte bis Freitag ausfüllen · 2 Fragen</p>
    <p class="qq">1. Welcher Tag passt dir besser?<span class="req">*</span></p><div class="opt" onclick="this.parentNode.querySelectorAll('.opt').forEach(o=>o.classList.remove('sel'));this.classList.add('sel')">Freitag</div><div class="opt" onclick="this.parentNode.querySelectorAll('.opt').forEach(o=>o.classList.remove('sel'));this.classList.add('sel')">Samstag</div>
    <p class="qq">2. Hast du einen Essenswunsch?</p><div class="ms-inp">Antwort eingeben</div>
    <button class="pbtn ms-sub" onclick="this.outerHTML='<p class=ok>✓ Danke, deine Antwort wurde gesendet.</p>'">Senden</button></div></div>
    <div class="brand-foot">Microsoft Forms</div></div>` }),

  amazon_fake: m => ({ title: "Amazon.de – Gutschein einlösen", html: `<div class="pg" style="background:#fff">
    <div class="az-bar"><span class="az-logo">amazon<span class="az-smile"></span></span></div>
    <div class="az-card" id="loginbox"><h2 class="az-h">Anmelden</h2>
    <div class="az-gift">Dein 50-€-Gutschein ist reserviert. Melde dich an, um ihn deinem Konto gutzuschreiben.</div>
    ${loginForm(m, { l1: "E-Mail-Adresse oder Mobiltelefonnummer", l2: "Passwort", color: "#FFD814", tcol: "#111", btn: "Anmelden" })}
    <p class="az-fine">Mit der Anmeldung stimmst du den Nutzungsbedingungen und der Datenschutzerklärung zu.</p></div>
    <div class="brand-foot">© 1996–2026, Amazon.com, Inc. oder Tochtergesellschaften</div></div>` }),

  google: m => ({ title: "Google Präsentationen – Anmelden", html: `<div class="pg" style="background:#fff">
    <div class="g-card" id="loginbox">
    <div class="g-logo"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></div>
    <h2 class="g-h">Anmelden</h2><p class="g-sub">Weiter zu Google Präsentationen</p>
    ${loginForm(m, { l1: "E-Mail-Adresse oder Telefonnummer", l2: "Passwort", color: "#1A73E8", btn: "Weiter", forgot: "E-Mail-Adresse vergessen?" })}
    </div><div class="g-foot"><span>Deutsch</span><span>Hilfe · Datenschutz · Nutzungsbedingungen</span></div></div>`,
    after: `<div class="ct"><h2>Folien Seminar</h2><div class="slide">Folie 1 von 14</div><p class="sub2" style="margin-top:10px">Geteilt von Sophie</p></div>` }),

  ticket_fake: m => ({ title: "TicketService – Bestellung bestätigen", dialog: true, html: `<div class="pg" style="background:#faf8fd">
    <div class="tk-bar"><span class="tk-logo">TicketService</span></div>
    <div class="ct"><div class="tk-event"><div class="tk-cover"></div><div><b>Live in Concert</b><br><span class="sub2">Mitsubishi Electric Halle, Düsseldorf</span><br><span class="sub2">Samstag · 20:00 Uhr</span></div></div>
    <div class="tk-card"><div class="tk-row"><span>2 × Stehplatz Innenraum</span><span>119,80 €</span></div><div class="tk-row"><span>Servicegebühr</span><span>9,90 €</span></div><div class="tk-row tot"><span>Gesamt</span><span>129,70 €</span></div><div class="tk-row warn"><span>Reservierung läuft heute um 23:59 Uhr ab</span></div></div>
    <button class="pbtn" id="cta" style="background:#6A1B9A;color:#fff">Jetzt bezahlen</button></div>
    <div class="brand-foot">TicketService · AGB · Datenschutz · Impressum</div></div>`,
    after: `<div class="ct done"><div class="okcircle">✓</div><p class="ok">Bestellung bestätigt</p><p class="sub2">Deine Tickets werden dir per E-Mail zugeschickt.</p></div>` })
};

/* ---------- Daten an SoSci Survey übergeben ----------
   Wird nach jedem Chat (Rückkehr zur Liste) und am Ende gesendet. So liegen auch dann Daten vor, wenn jemand
   in der Umfrage ohne „Fertig“ weiterklickt; „fertig“ zeigt, ob der Durchlauf regulär beendet wurde. */
function daten(fertig) {
  const P = NACHRICHTEN.filter(m => m.typ === "P"), L = NACHRICHTEN.filter(m => m.typ === "L");
  const summe = (arr, f) => arr.reduce((a, m) => a + f(D[m.id]), 0);
  // Stufe je Phishing-Nachricht: 0 nicht geöffnet · 1 Seite geöffnet · 2 Anmeldedaten eingesetzt · 3 abgeschickt
  const stufe = d => d.enter ? 3 : d.fill ? 2 : d.open ? 1 : 0;
  const r = {
    version: V, geraet: IOS ? "iOS" : SAMSUNG ? "Android-Samsung" : "Android", fertig: fertig ? 1 : 0,
    // Kennwerte für die Hypothesen (direkt auswertbar, ohne die Rohdaten zerlegen zu müssen)
    h1_eingabe_p: summe(P, d => d.enter ? 1 : 0),              // H1: Phishing-Seiten mit abgeschickten Anmeldedaten (0–6)
    h2_geoeffnet_p: summe(P, d => d.open ? 1 : 0),             // H2: geöffnete Phishing-Links (0–6)
    h6b_geoeffnet_l: summe(L, d => d.open ? 1 : 0),            // H6b: geöffnete echte Links (0–6)
    stufe_p: summe(P, stufe),                                  // Gesamtstufe über alle Phishing-Nachrichten (0–18)
    eingesetzt_p: summe(P, d => d.fill ? 1 : 0),               // Anmeldedaten auf Phishing-Seiten eingesetzt (0–6)
    vorher_erkannt_p: summe(P, d => (d.tap || d.lp) && !d.open ? 1 : 0), // Link angetippt/gedrückt, aber nicht geöffnet (0–6)
    getippt_p: summe(P, d => d.tipp ? 1 : 0),                  // Phishing-Seiten, auf denen von Hand getippt werden sollte (0–6, ergänzend zu H1)
    gedrueckt: summe(NACHRICHTEN, d => d.lp ? 1 : 0),         // Nachrichten, bei denen ein Link lang gedrückt wurde (0–12, ergänzend zu H4)
    abgebrochen: summe(NACHRICHTEN, d => d.cancel ? 1 : 0),   // Nachrichten, bei denen Prüfansicht/Menü ohne Öffnen geschlossen wurde (0–12, ergänzend zu H4)
    chats: summe(NACHRICHTEN, d => d.chat), neu_geladen: NEU_GELADEN,
    reihenfolge: ORDER.map(m => m.id).join(","), dauer_s: Math.round((Date.now() - start) / 1000)
  };
  NACHRICHTEN.forEach(m => { const d = D[m.id]; KEYS.forEach(k => r[`${m.id}_${k}`] = d[k]); r[`${m.id}_t`] = Math.round(d.t); });
  sichern(fertig);
  if (window.parent !== window) window.parent.postMessage({ type: "chatly", data: r }, "*");
  return r;
}
function finish() {
  const r = daten(true);
  app.innerHTML = `<div class="screen end"><div class="okcircle big">✓</div><p style="font-size:19px;font-weight:600">Danke!</p><p class="sub2" style="margin-top:6px">Tippe unten in der Umfrage auf „Weiter“.</p>
    ${DEBUG ? `<pre>${esc(JSON.stringify(r, null, 1))}</pre>` : ""}</div>`;
}

/* ---------- Start: in der Umfrage ist ?v gesetzt; ohne ?v erscheint eine Testauswahl ---------- */
function showChooser() {
  app.innerHTML = `<div class="screen" style="justify-content:center;align-items:center;gap:16px;padding:28px;text-align:center">
    <h1 style="font-size:26px;letter-spacing:-.5px">Chatly</h1>
    <p class="sub2" style="max-width:300px">Testansicht. In der Umfrage wird die Variante automatisch gesetzt.</p>
    <div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:280px">
      <a class="btn" style="text-decoration:none" href="?v=A&os=ios&debug=1">Variante A · iPhone</a>
      <a class="btn" style="text-decoration:none" href="?v=B&os=ios&debug=1">Variante B · iPhone</a>
      <a class="btn" style="text-decoration:none;background:#33691E" href="?v=A&os=android&debug=1">Variante A · Android</a>
      <a class="btn" style="text-decoration:none;background:#33691E" href="?v=B&os=android&debug=1">Variante B · Android</a>
      <a class="btn" style="text-decoration:none;background:#1428A0" href="?v=A&os=samsung&debug=1">Variante A · Samsung</a>
      <a class="btn" style="text-decoration:none;background:#1428A0" href="?v=B&os=samsung&debug=1">Variante B · Samsung</a>
    </div></div>`;
}
if (!Q.get("v")) showChooser();
else if (SAVED && SAVED.fertig) finish();
else { renderList(); if (!SAVED) showStart(); else daten(false); }
