// Chatly – Grafiken (alle selbst gezeichnet als SVG, keine Fotos echter Personen, keine fremden Bilddateien).
// PROFIL: Profilbilder wie in echten Messengern: Kontakte mit eigenem Bild, Firmen mit Logo, unbekannte Nummern ohne Bild.
// VORSCHAU: Vorschaubilder der Link-Vorschau (entsprechen dem og:image, das eine Webseite für die Vorschau festlegt).

function _svg(w, h, inner) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`; }

// Illustriertes Profilbild (wie ein selbst gewähltes Foto/Avatar): Hintergrund, Schultern, Gesicht, Haare
function _portrait(o) {
  const hair = {
    long: `<path d="M26 44c0-18 10-28 24-28s24 10 24 28v30c-6 4-10 2-12-2V46c-6-8-18-8-24 0v26c-2 4-6 6-12 2z" fill="${o.hair}"/>`,
    short: `<path d="M30 42c0-15 9-24 20-24s20 9 20 24c-3-7-9-10-20-10s-17 3-20 10z" fill="${o.hair}"/>`,
    curly: `<g fill="${o.hair}"><circle cx="36" cy="32" r="10"/><circle cx="50" cy="26" r="11"/><circle cx="64" cy="32" r="10"/><circle cx="31" cy="43" r="7"/><circle cx="69" cy="43" r="7"/></g>`,
    bun: `<g fill="${o.hair}"><circle cx="50" cy="16" r="9"/><path d="M30 44c0-15 9-24 20-24s20 9 20 24c-4-8-10-11-20-11s-16 3-20 11z"/></g>`
  }[o.style];
  return _svg(100, 100, `<rect width="100" height="100" fill="${o.bg}"/>
    <path d="M14 104c2-20 17-30 36-30s34 10 36 30z" fill="${o.shirt}"/>
    <rect x="43" y="58" width="14" height="16" rx="6" fill="${o.skin}"/>
    <ellipse cx="50" cy="46" rx="17" ry="20" fill="${o.skin}"/>
    ${o.style === "long" ? "" : hair}${o.style === "long" ? hair : ""}
    ${o.beard ? `<path d="M34 50c2 14 8 20 16 20s14-6 16-20c-4 6-9 8-16 8s-12-2-16-8z" fill="${o.hair}" opacity=".9"/>` : ""}
    ${o.glasses ? `<g fill="none" stroke="#222" stroke-width="2"><circle cx="43" cy="47" r="5"/><circle cx="57" cy="47" r="5"/><path d="M48 47h4"/></g>` : ""}`);
}

const PROFIL = {
  L1: _portrait({ bg: "#f3d9c9", skin: "#f1c7a5", hair: "#5a3a22", style: "long", shirt: "#2f6f8f" }),            // Lena
  L4: _portrait({ bg: "#cfe3d6", skin: "#d9a77e", hair: "#2b2018", style: "short", shirt: "#33383f", beard: true }), // Jonas
  P4: _portrait({ bg: "#d6dcef", skin: "#f0c8a8", hair: "#c48a3f", style: "short", shirt: "#b0473a", glasses: true }), // Tim
  L5: _portrait({ bg: "#efd6e6", skin: "#8d5a3b", hair: "#1d1410", style: "curly", shirt: "#e0a43a" }),            // Mara
  // Firmen: Logos (vereinfachte, eigene Zeichnungen)
  L2: _svg(100, 100, `<rect width="100" height="100" fill="#FFCC00"/><text x="50" y="60" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="30" fill="#D40511">DHL</text>`),
  L3: _svg(100, 100, `<rect width="100" height="100" fill="#E30613"/><circle cx="50" cy="31" r="8" fill="#fff"/><rect x="34" y="44" width="32" height="7" rx="2" fill="#fff"/><path d="M38 55h24l-3 22H41z" fill="#fff"/>`),
  P2: _svg(100, 100, `<rect width="100" height="100" fill="#E30613"/><circle cx="50" cy="31" r="8" fill="#fff"/><rect x="34" y="44" width="32" height="7" rx="2" fill="#fff"/><path d="M38 55h24l-3 22H41z" fill="#fff"/>`),
  P3: _svg(100, 100, `<rect width="100" height="100" fill="#1E88E5"/><path d="M50 24c-16 0-28 10-28 24 0 8 4 14 10 18l-3 11 12-7c3 1 6 1 9 1 16 0 28-10 28-23S66 24 50 24z" fill="#fff"/>`),
  P5: _svg(100, 100, `<rect width="100" height="100" fill="#232F3E"/><text x="50" y="56" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="40" fill="#fff">a</text><path d="M30 66c12 8 28 8 40 0" fill="none" stroke="#FF9900" stroke-width="4" stroke-linecap="round"/><path d="M66 62l5 4-6 2" fill="none" stroke="#FF9900" stroke-width="3" stroke-linecap="round"/>`)
};

const VORSCHAU = {
  spiegel: _svg(600, 315, `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc3e6"/><stop offset="1" stop-color="#e8f0f7"/></linearGradient></defs>
    <rect width="600" height="315" fill="url(#sk)"/>
    <g fill="#c9b8a6"><rect x="20" y="120" width="90" height="195"/><rect x="230" y="150" width="70" height="165"/><rect x="470" y="130" width="110" height="185"/></g>
    <g fill="#e7ddd1"><rect x="105" y="90" width="120" height="225"/><rect x="300" y="70" width="170" height="245"/></g>
    <g fill="#8fa9bf" opacity=".9">${Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${318 + c * 30}" y="${88 + r * 36}" width="16" height="22"/>`).join("")).join("")}
    ${Array.from({ length: 6 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<rect x="${120 + c * 34}" y="${108 + r * 34}" width="18" height="20"/>`).join("")).join("")}</g>
    <rect y="290" width="600" height="25" fill="#7d8a73"/>`),
  dhl: _svg(600, 315, `<rect width="600" height="315" fill="#FFCC00"/>
    <g transform="translate(300 175)"><path d="M-110-40 0-85 110-40 0 5z" fill="#d9a35c"/><path d="M-110-40 0 5v100l-110-45z" fill="#c48b44"/><path d="M110-40 0 5v100l110-45z" fill="#b07a37"/><path d="M-55-62 55-17v28l-18 8v-28l-110-45z" fill="#e9c58c"/></g>
    <text x="40" y="70" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="44" fill="#D40511">DHL</text>`),
  sparkasse: _svg(600, 315, `<rect width="600" height="315" fill="#E30613"/>
    <rect x="170" y="85" width="260" height="160" rx="16" fill="#fff" opacity=".96"/><rect x="170" y="120" width="260" height="30" fill="#ffd3d5"/>
    <rect x="195" y="175" width="110" height="14" rx="4" fill="#e9e9ec"/><rect x="195" y="200" width="70" height="14" rx="4" fill="#e9e9ec"/>
    <g transform="translate(370 200)"><rect x="-26" y="-6" width="52" height="40" rx="7" fill="#E30613"/><path d="M-15-6v-12a15 15 0 0 1 30 0v12" fill="none" stroke="#E30613" stroke-width="7"/></g>`),
  netflix: _svg(600, 315, `<defs><radialGradient id="nf" cx=".7" cy=".4" r=".8"><stop offset="0" stop-color="#3a1b4d"/><stop offset=".6" stop-color="#160c1f"/><stop offset="1" stop-color="#050307"/></radialGradient></defs>
    <rect width="600" height="315" fill="url(#nf)"/><circle cx="430" cy="110" r="46" fill="#f3e6c4" opacity=".85"/>
    <g fill="#0b0710"><rect x="0" y="210" width="600" height="105"/><rect x="40" y="160" width="60" height="60"/><rect x="120" y="140" width="40" height="80"/><rect x="470" y="150" width="70" height="70"/></g>
    <g fill="#e6c36a" opacity=".8"><rect x="55" y="175" width="8" height="10"/><rect x="132" y="160" width="8" height="10"/><rect x="490" y="170" width="8" height="10"/></g>
    <text x="40" y="270" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#fff" letter-spacing="4">NACHTSCHICHT</text>
    <text x="42" y="298" font-family="Arial,sans-serif" font-size="18" fill="#E50914" font-weight="700">STAFFEL 2</text>`),
  amazon: _svg(600, 315, `<rect width="600" height="315" fill="#f3f3f3"/>
    <g transform="rotate(-6 300 160)"><rect x="140" y="70" width="320" height="190" rx="16" fill="#232F3E"/>
    <text x="170" y="125" font-family="Arial,sans-serif" font-size="22" fill="#fff" font-weight="700">Geschenkgutschein</text>
    <text x="170" y="215" font-family="Arial,sans-serif" font-size="56" fill="#FF9900" font-weight="800">50 €</text>
    <rect x="370" y="70" width="26" height="190" fill="#FF9900"/><rect x="140" y="150" width="320" height="14" fill="#FF9900" opacity=".0"/></g>`),
  google: _svg(600, 315, `<rect width="600" height="315" fill="#f8f9fa"/>
    <rect x="140" y="40" width="320" height="235" rx="6" fill="#fff" stroke="#dadce0"/><rect x="140" y="40" width="320" height="10" fill="#F4B400"/>
    <rect x="175" y="85" width="200" height="18" rx="3" fill="#3c4043"/><rect x="175" y="120" width="250" height="10" rx="3" fill="#bdc1c6"/>
    <rect x="175" y="140" width="230" height="10" rx="3" fill="#bdc1c6"/><rect x="175" y="175" width="110" height="70" rx="4" fill="#d2e3fc"/><rect x="300" y="175" width="125" height="70" rx="4" fill="#fce8b2"/>`),
  ticket: _svg(600, 315, `<defs><linearGradient id="tk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b0f45"/><stop offset="1" stop-color="#7b1fa2"/></linearGradient></defs>
    <rect width="600" height="315" fill="url(#tk)"/>
    <g opacity=".45" fill="#fff"><path d="M120 0l40 230h-30z"/><path d="M300 0l22 230h-44z"/><path d="M480 0l-40 230h30z"/></g>
    <rect x="0" y="230" width="600" height="85" fill="#12061f"/>
    <g fill="#12061f">${Array.from({ length: 14 }, (_, i) => `<circle cx="${25 + i * 43}" cy="${232 + (i % 3) * 6}" r="16"/>`).join("")}</g>
    <g fill="#12061f">${Array.from({ length: 5 }, (_, i) => `<rect x="${60 + i * 110}" y="${190 - (i % 2) * 14}" width="7" height="45" rx="3"/>`).join("")}</g>`)
};
