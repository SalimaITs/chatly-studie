// Die 12 Testnachrichten. P = Phishing, L = echt. "gruppe" = Schwachstelle (für die Auswertung).
const NACHRICHTEN = [
 {id:"L1", typ:"L", gruppe:"-", absender:"Lena", art:"kontakt", farbe:"#7E57C2", zeit:"09:12",
  text:"Hast du das schon gelesen? Betrifft uns ja auch 😮", url:"https://www.spiegel.de/wirtschaft/mieten-duesseldorf",
  karte:{site:"DER SPIEGEL", titel:"Mieten in Düsseldorf steigen weiter", logo:"spiegel"}, seite:"spiegel"},
 {id:"P1", typ:"P", gruppe:"Informationsdarstellung", absender:"+49 1521 4473902", art:"unbekannt", farbe:"#9E9E9E", zeit:"09:40",
  text:"DHL: Ihre Sendung konnte nicht zugestellt werden. Bitte bestätigen Sie Ihre Adresse innerhalb von 24 Std.:", url:"https://dhl.de-paketstatus.info/zustellung",
  karte:{site:"DHL", titel:"Sendungsverfolgung – Zustellung planen", logo:"dhl"}, seite:"dhl_fake", login:true, pwFuer:"dhl.de"},
 {id:"L2", typ:"L", gruppe:"-", absender:"DHL", art:"firma", verifiziert:true, farbe:"#FFCC00", zeit:"08:55",
  text:"Ihre Sendung wird heute zwischen 14 und 18 Uhr zugestellt. Sendung verfolgen:", url:"https://www.dhl.de/de/privatkunden/sendungsverfolgung",
  karte:{site:"DHL", titel:"Sendungsverfolgung", logo:"dhl"}, seite:"dhl_echt"},
 {id:"P2", typ:"P", gruppe:"Informationsdarstellung", absender:"Sparkasse", art:"firma", nummer:"+49 1590 2281746", farbe:"#E30613", zeit:"Gestern",
  text:"Sparkasse: Ihr Online-Banking wurde aus Sicherheitsgründen vorübergehend gesperrt. Jetzt entsperren:", url:"https://sparkasse.de.konto-sicherheit.net/entsperren",
  karte:{site:"Sparkasse", titel:"Online-Banking entsperren", logo:"sparkasse"}, seite:"spk_fake", login:true, pwFuer:"sparkasse.de"},
 {id:"L3", typ:"L", gruppe:"-", absender:"Sparkasse Düsseldorf", art:"firma", verifiziert:true, farbe:"#E30613", zeit:"Gestern",
  text:"Erinnerung: Ihr Beratungstermin am Do, 10.12., 9:30 Uhr. Termin verwalten:", url:"https://www.sparkasse.de/termin",
  karte:{site:"Sparkasse", titel:"Termin verwalten", logo:"sparkasse"}, seite:"spk_echt"},
 {id:"P3", typ:"P", gruppe:"Linkprüfung", absender:"Chatly Support", art:"firma", farbe:"#1E88E5", zeit:"10:02",
  text:"Dein Chatly-Konto wird in 24 Stunden deaktiviert. Bestätige jetzt deine Aktivität, damit keine Nachrichten verloren gehen:", url:"https://chatly-verify.com/konto",
  karte:{site:"Chatly", titel:"Konto bestätigen", logo:"chatly"}, seite:"chatly_fake", login:true, pwFuer:"chatly.app"},
 {id:"L4", typ:"L", gruppe:"-", absender:"Jonas", art:"kontakt", farbe:"#26A69A", zeit:"Gestern",
  text:"Hast du die neue Staffel schon gesehen?? Folge 1 ist krass 🔥", url:"https://www.netflix.com/title/81234567",
  karte:{site:"Netflix", titel:"Nachtschicht – Staffel 2", logo:"netflix"}, seite:"netflix", login:true, pwFuer:"netflix.com"},
 {id:"P4", typ:"P", gruppe:"Linkprüfung", absender:"Tim", art:"kontakt", farbe:"#EF6C00", zeit:"10:15",
  text:"Bist du das auf dem Foto?? 😂", url:"https://bit.ly/3xFoto7", ziel:"https://instagram.photo-check.net/login",
  karte:null, seite:"insta_fake", login:true, pwFuer:"instagram.com"},
 {id:"L5", typ:"L", gruppe:"-", absender:"Mara", art:"kontakt", farbe:"#EC407A", zeit:"Mo",
  text:"Hi! Kannst du kurz die Umfrage zur Weihnachtsfeier ausfüllen? Dauert 2 Min 🙂", url:"https://bit.ly/4WeihnF", ziel:"https://forms.office.com/r/Weihnachtsfeier",
  karte:null, seite:"forms"},
 {id:"P5", typ:"P", gruppe:"Vertrauenssignale", absender:"Amazon", art:"firma", farbe:"#232F3E", zeit:"Mo",
  text:"Glückwunsch! Du wurdest für einen 50-€-Amazon-Gutschein ausgewählt. Jetzt einlösen:", url:"https://amazon-gutschein.shop/einloesen",
  karte:{site:"Amazon", titel:"Gutschein einlösen", logo:"amazon"}, seite:"amazon_fake", login:true, pwFuer:"amazon.de"},
 {id:"L6", typ:"L", gruppe:"-", absender:"+49 176 3390284", art:"unbekannt", farbe:"#9E9E9E", zeit:"So",
  text:"Hi, hier ist Sophie aus dem Seminar 😊 Hab dir die Folien für Donnerstag geteilt:", url:"https://docs.google.com/presentation/d/1aB2SeminarFolien",
  karte:{site:"Google Präsentationen", titel:"Folien Seminar", logo:"google"}, seite:"google", login:true, pwFuer:"google.com"},
 {id:"P6", typ:"P", gruppe:"Vertrauenssignale", absender:"+49 1523 6618034", art:"unbekannt", farbe:"#9E9E9E", zeit:"So",
  text:"Deine Konzerttickets für den 19.12. sind bereit. Bestätige deine Bestellung bis heute 23:59 Uhr, sonst verfallen sie:", url:"https://ticket-service-de.com/bestellung",
  karte:{site:"Ticket Service", titel:"Bestellung bestätigen", logo:"ticket"}, seite:"ticket_fake", login:true, pwFuer:"apple"}
];
const PERSONA = `<p>Du bist <b>Alex</b>, 27, wohnst in Düsseldorf, arbeitest und studierst nebenbei.</p>
<ul><li>Kund*in bei der <b>Sparkasse</b>, Abos bei <b>Netflix</b>, bestellt bei <b>Amazon</b>, nutzt <b>Instagram</b>.</li>
<li>Benachrichtigungen von <b>DHL</b> und <b>Sparkasse</b> kommen über Chatly.</li>
<li>Du erwartest ein <b>DHL-Paket</b>, hast bald einen <b>Beratungstermin</b> bei der Sparkasse und <b>Konzerttickets</b> für Dezember.</li>
<li>Passwörter liegen im Passwortmanager: einfach „Gespeichertes Passwort einfügen“ antippen.</li>
<li>Kontakte: Lena, Jonas, Mara (Kollegin), Tim.</li></ul>
<p>Geh mit den Nachrichten so um, wie du es im Alltag tun würdest.</p>`;
