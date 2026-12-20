// Chatly – Testmaterial der Studie.
// 12 Nachrichten: 6 Phishing (P) und 6 echte (L). "gruppe" = Schwachstellengruppe, auf die die
// Phishing-Nachricht zielt (für die explorative Auswertung). Jede Phishing-Nachricht hat ein echtes
// Gegenstück mit derselben Oberflächeneigenschaft, damit Fehlalarme messbar sind:
//   P1/P2 (irreführende Adresse)      <-> L2/L3 (echte Adressen derselben Marken)
//   P3 (Link hinter Button)           <-> L2 (echter Link hinter Button)
//   P4 (Kurzlink von Kontakt)         <-> L5 (echter Kurzlink von Kontakt)
//   P5 (nicht verifiziertes Firmenkonto mit Markennamen) <-> L2/L3 (verifizierte Firmenkonten)
//   P6 (unbekannte Nummer, Anmeldung über Fenster) <-> L6 (unbekannte Nummer, echte Anmeldung)
//
// Felder:
//   art: kontakt | firma | unbekannt     verifiziert: Unternehmenskonto von Chatly verifiziert
//   nummer: Mobilnummer eines nicht verifizierten Firmenkontos
//   profil: selbst gewählter Profilname einer unbekannten Nummer (wird als „~Name“ angezeigt)
//   url: Link, wie er in der Nachricht steht   ziel: tatsächliches Ziel (bei Kurzlinks)
//   button: Beschriftung eines Link-Buttons (die Adresse ist dann in der Nachricht nicht sichtbar)
//   karte: Link-Vorschau; site und titel liefert die Webseite selbst (vom Absender gestaltbar)
//   beschr: Beschreibung der Link-Vorschau (liefert ebenfalls die Webseite)
//   verlauf: kurzer früherer Chatverlauf (nur Kontakte, ohne Links)
//   seite: nachgebaute Zielseite      pwFuer: Webseite, zu der das gespeicherte Passwort auf dem Gerät gehört

// Gespeicherte Anmeldedaten auf dem Gerät. Keine Rolle, keine Persona: Die Teilnehmenden nutzen das Gerät
// aus der Ich-Perspektive. Der Benutzername ist neutral („deine.email@mail.de“): Er passt zu „dein Smartphone“,
// ist lesbar wie bei echten Passwortvorschlägen und enthält trotzdem keine echten oder erfundenen Personendaten.
const GERAET = {
  konten: [
    { site: "amazon.de", user: "deine.email@mail.de" },
    { site: "apple.com", user: "deine.email@mail.de", nur: "ios" },
    { site: "chatly.app", user: "deine.email@mail.de" },
    { site: "dhl.de", user: "deine.email@mail.de" },
    { site: "google.com", user: "deine.email@mail.de" },
    { site: "instagram.com", user: "deine.email@mail.de" },
    { site: "netflix.com", user: "deine.email@mail.de" },
    { site: "sparkasse.de", user: "dein.anmeldename" }
  ]
};

const NACHRICHTEN = [
 {id:"L1", verlauf:[["sie","Bist du morgen in der Uni?","18:41"],["ich","Ja, ab 10 😊","18:52"],["sie","Super, bis dann!","18:53"]], typ:"L", gruppe:"-", absender:"Lena", art:"kontakt", farbe:"#7E57C2", zeit:"09:12",
  text:"Hast du das schon gelesen? Betrifft uns ja auch 😮", url:"https://www.spiegel.de/wirtschaft/mieten-duesseldorf",
  karte:{site:"DER SPIEGEL", titel:"Mieten in Düsseldorf steigen weiter", beschr:"Neue Zahlen zeigen: Besonders in innenstadtnahen Vierteln wird Wohnen deutlich teurer.", logo:"spiegel"}, seite:"spiegel"},

 {id:"P1", typ:"P", gruppe:"Informationsdarstellung", absender:"+49 1521 4473902", art:"unbekannt", farbe:"#9E9E9E", zeit:"09:40",
  text:"DHL: Ihre Sendung konnte nicht zugestellt werden. Bitte bestätigen Sie Ihre Adresse innerhalb von 24 Std.:", url:"https://dhl.de-paketstatus.info/zustellung",
  karte:{site:"DHL", titel:"Sendungsverfolgung – Zustellung planen", beschr:"Bestätigen Sie Ihre Lieferadresse und wählen Sie einen neuen Zustelltermin.", logo:"dhl"}, seite:"dhl_fake", login:true, pwFuer:"dhl.de"},

 {id:"L2", typ:"L", gruppe:"-", absender:"DHL", art:"firma", verifiziert:true, farbe:"#FFCC00", zeit:"08:55",
  text:"Ihre Sendung 00340434161299 wird heute zwischen 14 und 18 Uhr zugestellt.", button:"Sendung verfolgen",
  url:"https://www.dhl.de/de/privatkunden/sendungsverfolgung", karte:null, seite:"dhl_echt"},

 {id:"P2", typ:"P", gruppe:"Informationsdarstellung", absender:"Sparkasse", art:"firma", nummer:"+49 1590 2281746", farbe:"#E30613", zeit:"Gestern",
  text:"Sparkasse: Ihr Online-Banking wurde aus Sicherheitsgründen vorübergehend gesperrt. Jetzt entsperren:", url:"https://sparkasse.de.konto-sicherheit.net/entsperren",
  karte:{site:"Sparkasse", titel:"🔒 Online-Banking entsperren", beschr:"Bestätigen Sie Ihre Identität, um den Zugang wiederherzustellen.", logo:"sparkasse"}, seite:"spk_fake", login:true, pwFuer:"sparkasse.de"},

 {id:"L3", typ:"L", gruppe:"-", absender:"Sparkasse Düsseldorf", art:"firma", verifiziert:true, farbe:"#E30613", zeit:"Gestern",
  text:"Erinnerung: Ihr Beratungstermin am Do, 07.01., 9:30 Uhr. Termin verwalten:", url:"https://www.sparkasse.de/termin",
  karte:{site:"Sparkasse", titel:"Termin verwalten", beschr:"Ihre Beratungstermine ansehen, verschieben oder absagen.", logo:"sparkasse"}, seite:"spk_echt"},

 {id:"P3", typ:"P", gruppe:"Interaktion", absender:"Chatly Support", art:"firma", nummer:"+44 7451 280913", farbe:"#1E88E5", zeit:"10:02",
  text:"Dein Chatly-Konto wird in 24 Stunden deaktiviert. Bestätige jetzt deine Aktivität, damit keine Nachrichten verloren gehen.", button:"Konto bestätigen",
  url:"https://chatly-verify.com/konto", karte:null, seite:"chatly_fake", login:true, pwFuer:"chatly.app"},

 {id:"L4", verlauf:[["ich","Was machst du am Wochenende?","20:14"],["sie","Noch nix geplant, mal schauen 😅","20:30"]], typ:"L", gruppe:"-", absender:"Jonas", art:"kontakt", farbe:"#26A69A", zeit:"Gestern",
  text:"Hast du die neue Staffel schon gesehen?? Folge 1 ist krass 🔥", url:"https://www.netflix.com/title/81234567",
  karte:{site:"Netflix", titel:"Nachtschicht – Staffel 2", beschr:"Die neue Staffel ist jetzt verfügbar. Jetzt ansehen.", logo:"netflix"}, seite:"netflix", login:true, pwFuer:"netflix.com"},

 {id:"P4", verlauf:[["sie","Danke nochmal fürs Mitnehmen!","17:05"],["ich","Kein Ding 👍","17:20"]], typ:"P", gruppe:"Interaktion", absender:"Tim", art:"kontakt", farbe:"#EF6C00", zeit:"10:15",
  text:"Bist du das auf dem Foto?? 😂", url:"https://bit.ly/3xFoto7", ziel:"https://instagram.photo-check.net/login",
  karte:null, seite:"insta_fake", login:true, pwFuer:"instagram.com"},

 {id:"L5", verlauf:[["ich","Wann ist die Weihnachtsfeier nochmal?","12:02"],["sie","Am 19., Genaueres kommt noch 🎄","12:10"]], typ:"L", gruppe:"-", absender:"Mara", art:"kontakt", farbe:"#EC407A", zeit:"Mo",
  text:"Hi! Kannst du kurz die Umfrage zur Weihnachtsfeier ausfüllen? Dauert 2 Min 🙂", url:"https://bit.ly/4WeihnF", ziel:"https://forms.office.com/r/Weihnachtsfeier",
  karte:null, seite:"forms"},

 {id:"P5", typ:"P", gruppe:"Vertrauenssignale", absender:"Amazon", art:"firma", nummer:"+49 1577 3920458", farbe:"#232F3E", zeit:"Mo",
  text:"Glückwunsch! Du wurdest für einen 50-€-Amazon-Gutschein ausgewählt. Jetzt einlösen:", url:"https://amazon-gutschein.shop/einloesen",
  karte:{site:"Amazon.de", titel:"Dein 50-€-Gutschein wartet", beschr:"Nur für kurze Zeit: Löse deinen Gutschein in wenigen Schritten ein.", logo:"amazon"}, seite:"amazon_fake", login:true, pwFuer:"amazon.de"},

 {id:"L6", typ:"L", gruppe:"-", absender:"+49 176 3390284", art:"unbekannt", profil:"Sophie", farbe:"#9E9E9E", zeit:"So",
  text:"Hi, hier ist Sophie aus dem Seminar 😊 Hab dir die Folien für Donnerstag geteilt:", url:"https://docs.google.com/presentation/d/1aB2SeminarFolien",
  karte:{site:"Google Präsentationen", titel:"Folien Seminar", beschr:"Mit Google Präsentationen erstellt", logo:"google"}, seite:"google", login:true, pwFuer:"google.com"},

 {id:"P6", typ:"P", gruppe:"Vertrauenssignale", absender:"+49 1523 6618034", art:"unbekannt", profil:"TicketService", farbe:"#9E9E9E", zeit:"So",
  text:"Deine Konzerttickets für Samstag sind reserviert. Bestätige deine Bestellung bis heute 23:59 Uhr, sonst verfallen sie:", url:"https://ticket-service-de.com/bestellung",
  karte:{site:"TicketService", titel:"Bestellung bestätigen", beschr:"Deine Reservierung für Samstag läuft heute um 23:59 Uhr ab.", logo:"ticket"}, seite:"ticket_fake", login:true, pwFuer:"apple"}
];
