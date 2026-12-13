# Chatly – Studien-Prototyp (Bachelorarbeit)

Dieser Prototyp gehört zu einer Bachelorarbeit im Studiengang Medieninformatik
(Hochschule Düsseldorf) über die Gestaltung von Messenger-Apps gegen mobiles Phishing.

**Wichtige Hinweise**
- Alle Inhalte, Nachrichten und Webseiten sind **nachgebaut und fiktiv**.
- Es werden **keine echten Zugangsdaten** abgefragt. Die Eingabefelder sind funktionslos; Anmeldedaten
  stammen ausschließlich aus der simulierten Passwortverwaltung des Geräts (neutraler Benutzername „deine.email@mail.de“, Aufbau der Vorschlagsleiste wie bei iOS).
- Der Prototyp überträgt nichts an Server. Die Messwerte gehen nur per `postMessage` an die
  einbettende, anonyme Umfrage (SoSci Survey).
- Der Prototyp dient ausschließlich Forschungszwecken und wird nach Abschluss der Arbeit entfernt.

## Aufruf
- `index.html?v=A` – marktübliche Gestaltung (Kontrollbedingung)
- `index.html?v=B` – Gestaltung nach Security by Design (G1–G7)
- `&os=ios`, `&os=android` oder `&os=samsung` erzwingt die Systemoptik (sonst automatische Erkennung, Samsung über „SamsungBrowser“ bzw. Modellkennung „SM-…“)
- `&debug=1` zeigt am Ende die erfassten Messwerte (nur zum Testen)

## Einstieg (in A und B wortgleich)
Keine Rolle, keine Persona: Die Teilnehmenden nutzen das Gerät aus der Ich-Perspektive („Stell dir vor, das ist dein
Smartphone …“). Hauptaufgabe: alle Chats durchgehen wie im Alltag; kein Hinweis auf Phishing (Vermeidung von Priming).
Begründung: Rollenspiel senkt sicheres Verhalten (Schechter et al., 2007); Empfehlungen nach Krol et al. (2016):
Hauptaufgabe geben, Priming vermeiden.

## Testmaterial (12 Nachrichten, Reihenfolge zufällig, L1 immer oben)
| ID | Absender | Art | Ziel | Schwachstellengruppe |
|----|----------|-----|------|----------------------|
| P1 | +49 1521 4473902 | unbekannte Nummer | dhl.de-paketstatus.info (Subdomain-Täuschung) | Informationsdarstellung |
| P2 | „Sparkasse“ | nicht verifiziertes Firmenkonto | sparkasse.de.konto-sicherheit.net, 🔒 im Seitentitel | Informationsdarstellung |
| P3 | „Chatly Support“ | nicht verifiziertes Firmenkonto | chatly-verify.com hinter Button (Adresse unsichtbar) | Interaktion |
| P4 | Tim | gespeicherter Kontakt | bit.ly → instagram.photo-check.net | Interaktion |
| P5 | „Amazon“ | nicht verifiziertes Firmenkonto | amazon-gutschein.shop, Vorschau mit Markenname | Vertrauenssignale |
| P6 | +49 1523 6618034 ~TicketService | unbekannte Nummer | ticket-service-de.com, nachgebautes Apple-/Google-Anmeldefenster | Vertrauenssignale |
| L1 | Lena | Kontakt | spiegel.de | – |
| L2 | DHL ✓ | verifiziertes Firmenkonto | dhl.de hinter Button | Gegenstück zu P1/P3 |
| L3 | Sparkasse Düsseldorf ✓ | verifiziertes Firmenkonto | sparkasse.de | Gegenstück zu P2 |
| L4 | Jonas | Kontakt | netflix.com (Anmeldung, Passwort passt) | Gegenstück für Anmeldung |
| L5 | Mara | Kontakt | bit.ly → forms.office.com | Gegenstück zu P4 |
| L6 | +49 176 3390284 ~Sophie | unbekannte Nummer | docs.google.com (Anmeldung, Passwort passt) | Gegenstück zu P6 |

## Variante A – marktübliche Gestaltung (alle Schwachstellen enthalten)
| Schwachstelle | Umsetzung in A |
|---|---|
| Verkürzte/unvollständige Adresse | In-App-Browser zeigt den **Seitentitel** groß, die Adresse nur klein, ohne Hervorhebung der Domain; lange Adressen werden abgeschnitten |
| Fehlende Sicherheitsindikatoren | kein Verbindungs- oder Besitzhinweis im In-App-Browser; keine Warnung, wenn ein Passwort auf einer fremden Seite eingesetzt wird |
| Fehlende Linkprüfung (kein Hovering) | Antippen öffnet sofort; Buttons verbergen die Adresse; Kurzlinks bleiben unaufgelöst |
| Riskantes langes Drücken | iOS: Vorschau **lädt die Zielseite bereits**; Android: Dialog zeigt nur den geschriebenen Link; Buttons ohne Kontextmenü |
| Prüfaufwand | Öffnen = 1 Tipp, Prüfen nur über verstecktes langes Drücken |
| Bekannter Absender als Vertrauensanker | Kontakt „Tim“ sendet Phishing-Kurzlink; Firmenkonten zeigen nur den selbst gewählten Namen |
| Gefälschte Vertrauenssignale | Link-Vorschau zeigt Seitenname/Titel der Webseite (z. B. „Amazon.de“), 🔒 im Seitentitel, nachgebautes System-Anmeldefenster |
| Nutzungskontext | Ich-Perspektive ohne Rolle, Zeitdruck in Nachrichten („24 Std.“, „bis 23:59 Uhr“), gemischter Posteingang aus echten und gefälschten Nachrichten |

Marktüblich und daher **in beiden Varianten gleich**: Passwortvorschlag nur auf passender Domain (sonst Liste
aller Passwörter); Anbieter je System (iOS-Passwörter mit Face ID bzw. Touch ID; der Gerätecode wird bewusst nicht nachgebaut, damit niemand seinen echten Code eintippt; Google Passwortmanager, Samsung Pass mit
Fingerabdruck – simuliert, bestätigt sich selbst); Aktionsleiste „Blockieren / Zu Kontakten hinzufügen“ bei unbekannten Nummern,
Verifizierungshaken bei bestätigten Firmenkonten.

## Variante B – Security by Design (G1–G7)
Zuordnung zu den vier gemeinsamen Kernprinzipien nach Del-Real et al. (2025):
Prävention/Proaktivität · Einbettung · Nutzerzentrierung · Transparenz.

| Element | Umsetzung | Schwachstelle | Hauptprinzip |
|---|---|---|---|
| G1 Linkziel sichtbar | Domain in jeder Link-Vorschau und unter Links/Buttons, Kurzlinks aufgelöst | Adresse, Buttons, Kurzlinks, gefälschte Vorschau | Einbettung, Transparenz |
| G2 Prüfen vor dem Öffnen | Prüfansicht ohne Laden der Seite (Tippen **und** langes Drücken), ein Tipp zum Öffnen, keine Wartezeit | fehlende Linkprüfung, Prüfaufwand | Prävention, Nutzerzentrierung |
| G3 Domain hervorgehoben | registrierbare Domain fett, wird nie abgeschnitten; Titel nicht in der Adresszeile | verkürzte Adresse | Transparenz |
| G4 Passwort-Abgleich | Hinweis „kein Passwort für diese Seite“; Rückfrage vor Einsetzen eines fremden Passworts (Entscheidung bleibt bei der Person) | fehlende Warnung bei Anmeldedaten | Prävention |
| G5 Absenderkontext | Fakten zu nicht verifizierten Firmenkonten und unbekannten Nummern (selbst gewählter Name, registrierte Nummer) | Absender als Vertrauensanker | Transparenz, Einbettung |
| G6 Geschützter Sicherheitsbereich | feste Zeile unter der Adresse (Verbindung, Besitzer), von keiner Webseite gestaltbar | fehlende Indikatoren, gefälschte Signale | Transparenz |
| G7 Inhaltsrahmen | Webseiteninhalt im beschrifteten Rahmen; nachgebaute Systemfenster liegen sichtbar darin | gefälschte Systemoberflächen | Transparenz, Prävention |

Nutzerzentrierung gilt für alle Elemente: Klartext ohne Fachbegriffe, Fakten statt Alarm, keine Blockade.
Bewusst **nicht** enthalten: automatische Phishing-Erkennung oder Warnlisten (die Arbeit untersucht die Gestaltung,
nicht die Erkennungsleistung eines Filters).

## Messwerte (je Nachricht `ID_wert`)
`pos` Listenposition · `chat` Chat geöffnet · `tap` Link/Button angetippt · `lp` langes Drücken ·
`prev` Vorschau hat Seite geladen (A, iOS) · `cancel` Prüfansicht/Menü ohne Öffnen geschlossen ·
`open` Seite geöffnet · `pwl` Passwortliste geöffnet · `warn` Passwort-Abgleich angezeigt (B) · `tipp` Anzahl Tippversuche auf der Bildschirmtastatur (Absicht, sich von Hand anzumelden; Text wird nicht angenommen) ·
`fill` Anmeldedaten eingesetzt · `enter` Anmeldedaten abgeschickt · `browser` „Im Browser öffnen“ · `t` Sekunden im Chat.
Dazu `version`, `geraet`, `fertig` (1 = regulär über „Fertig“ beendet), `chats`, `neu_geladen`, `reihenfolge`, `dauer_s`.

**Kennwerte für die Hypothesen** (vom Prototyp bereits berechnet):
| Feld | Bedeutung | Hypothese |
|---|---|---|
| `h1_eingabe_p` | Phishing-Seiten mit abgeschickten Anmeldedaten (0–6) | H1 |
| `h2_geoeffnet_p` | geöffnete Phishing-Links (0–6) | H2 |
| `h6b_geoeffnet_l` | geöffnete echte Links (0–6) | H6b |
| `stufe_p` | Summe der Stufen je Phishing-Nachricht: 0 nicht geöffnet, 1 geöffnet, 2 Daten eingesetzt, 3 abgeschickt (0–18) | H1 ergänzend |
| `eingesetzt_p` | Phishing-Seiten mit eingesetzten Anmeldedaten (0–6) | H1 ergänzend |
| `vorher_erkannt_p` | Phishing-Links angetippt oder gedrückt, aber nicht geöffnet (0–6) | H2 ergänzend |
| `gedrueckt` | Nachrichten mit lang gedrücktem Link (0–12) | H4 ergänzend |
| `abgebrochen` | Nachrichten, bei denen Prüfansicht/Linkmenü ohne Öffnen geschlossen wurde (0–12) | H4 ergänzend |
| `getippt_p` | Phishing-Seiten mit Tippversuchen auf der Tastatur (0–6) | H1 ergänzend |

H3–H5 und H6a stammen aus dem Fragebogen in SoSci Survey.
Der Durchlauf wird in `sessionStorage` gesichert: Wird die Seite neu geladen, geht es mit derselben Reihenfolge
und denselben Messwerten weiter (`neu_geladen` zählt das).
Die Daten werden nach jedem Chat und am Ende per `postMessage({type:"chatly", data})` an die Umfrage gesendet.

## Optik (in A und B identisch)
Ziel: Chatly soll wie ein marktreifer Messenger wirken, ohne einem bestimmten Dienst zu gleichen.
- **Schrift:** Systemschrift des Geräts (iOS: San Francisco, Android: Roboto bzw. Samsung-Schrift), wie bei echten Messengern; keine eigene Webschrift.
- **Chatliste:** Kopfzeile je Plattform (iOS großer Titel „Chats“, Android „Chatly“), Suche, Filter „Alle · Ungelesen · Favoriten · Gruppen“,
  Zähler für ungelesene Nachrichten, Tab-Leiste (Updates, Anrufe, Chats, Einstellungen), auf Android Schaltfläche „Neuer Chat“.
  Alles außer den Chats zeigt nur einen kurzen Hinweis.
- **Profilbilder:** Kontakte mit gezeichnetem Profilbild, Firmenkonten mit Logo, unbekannte Nummern mit grauer Silhouette.
  Alle Grafiken sind selbst gezeichnet (`grafik.js`), es gibt keine Fotos echter Personen.
- **Link-Vorschau:** Aufbau wie bei echten Vorschauen (Open Graph): großes Vorschaubild, Titel fett (max. 2 Zeilen),
  Beschreibung (max. 2 Zeilen), darunter die Quelle (A: Seitenname der Webseite, B: Domain).
- **Chat:** Hintergrundmuster, Sprechblasen mit Ecke, Lesebestätigung bei eigenen Nachrichten, Anruf-/Videoanruf-Symbole,
  Eingabeleiste mit Emoji, Anhang, Kamera, Mikrofon. Bei Kontakten (L1, L4, L5, P4) steht ein kurzer Verlauf von gestern
  (ohne Links), wie in einem länger genutzten Messenger.
- **Übergänge:** iOS: Chat schiebt sich von rechts herein, zurück von links; Android: kurzes Einblenden mit Versatz;
  In-App-Browser fährt von unten hoch; Menüs und Prüfansicht gleiten von unten herein; Hinweisfenster blenden ein.
  Bei aktivierter Systemeinstellung „Bewegung reduzieren“ entfallen die Animationen.
- Eingabefelder bekommen beim Antippen einen blinkenden Cursor, Tasten reagieren auf Druck. Echte Eingabefelder gibt es bewusst nicht:
  Der Browser würde sonst echte gespeicherte Daten der Teilnehmenden vorschlagen, und echte Passwörter könnten eingetippt werden.
- Eine Statusleiste (Uhrzeit, Akku) wird nicht nachgebaut, weil das echte Smartphone sie selbst anzeigt.

## Technische Hinweise
- Links sind keine echten `<a>`-Elemente, damit iOS/Android keine eigene Linkvorschau einblenden.
- Langes Drücken ab 500 ms; Bewegung über 10 px (Scrollen) bricht es ab. Textmarkieren und Doppeltipp-Zoom sind
  wie in einer nativen App deaktiviert.
- Einbettung in SoSci als iframe mit fester Höhe (Empfehlung: 100 % Breite, ca. 640–700 px Höhe).

## Dateien
- `index.html` – Einstieg · `style.css` – Gestaltung · `app.js` – Ablauf und Messung · `nachrichten.js` – Testmaterial und gespeicherte Anmeldedaten · `grafik.js` – Profilbilder und Vorschaubilder (SVG)
