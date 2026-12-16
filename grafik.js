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
  L1: `<img src="bilder/profil_lena.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,   // Lena
  L4: `<img src="bilder/profil_jonas.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,  // Jonas
  P4: `<img src="bilder/profil_tim.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,    // Tim
  L5: `<img src="bilder/profil_mara.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,   // Mara
  // Firmen: Logos (vereinfachte, eigene Zeichnungen)
  L2: _svg(100, 100, `<rect width="100" height="100" fill="#FFCC00"/><text x="50" y="60" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="30" fill="#D40511">DHL</text>`),
  L3: _svg(100, 100, `<rect width="100" height="100" fill="#E30613"/><text x="50" y="73" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="66" fill="#fff">S</text>`),
  P2: _svg(100, 100, `<rect width="100" height="100" fill="#E30613"/><text x="50" y="73" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="66" fill="#fff">S</text>`),
  P3: _svg(100, 100, `<rect width="100" height="100" fill="#1E88E5"/><path d="M50 24c-16 0-28 10-28 24 0 8 4 14 10 18l-3 11 12-7c3 1 6 1 9 1 16 0 28-10 28-23S66 24 50 24z" fill="#fff"/>`),
  P5: _svg(100, 100, `<rect width="100" height="100" fill="#232F3E"/><text x="50" y="56" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="40" fill="#fff">a</text><path d="M30 66c12 8 28 8 40 0" fill="none" stroke="#FF9900" stroke-width="4" stroke-linecap="round"/><path d="M66 62l5 4-6 2" fill="none" stroke="#FF9900" stroke-width="3" stroke-linecap="round"/>`)
};

const VORSCHAU = {
  spiegel: `<img src="bilder/vorschau_spiegel.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,
  dhl: `<img src="bilder/vorschau_dhl.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,
  sparkasse: `<img src="bilder/vorschau_sparkasse.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,
  netflix: `<img src="bilder/vorschau_netflix.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,
  amazon: `<img src="bilder/vorschau_amazon.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,
  google: `<img src="bilder/vorschau_google.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`,
  ticket: `<img src="bilder/vorschau_ticket.jpg" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`
};
