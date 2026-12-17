// Faits de snstore.ch (relevés des 13 et 16.12.2026), reformulés : horaires de fête, questions fréquentes, tailles.
export const HOLIDAYS = [['So 20.12.', '11 bis 19 Uhr'], ['Do 24.12.', 'bis 16 Uhr'], ['25. und 26.12.', 'geschlossen'], ['28. bis 30.12.', '11 bis 19 Uhr'], ['31.12. bis 2.1.', 'geschlossen']];
export const Q = {
  versand: [
    ['Versand', [
      ['Was kostet der Versand?', 'Schweiz und Liechtenstein CHF 8.90, gratis ab CHF 100. Europa CHF 19.50, gratis ab CHF 300. Übrige Länder CHF 29.50, gratis ab CHF 400. Gerechnet wird an der Kasse nach Lieferadresse und Warenwert.'],
      ['Wohin wird geliefert?', 'Mit der Schweizerischen Post ab Store in die Schweiz, nach Liechtenstein, in ganz Europa und in die übrigen Länder. Ausgenommen: Russland, Belarus, Iran, Nordkorea, Syrien, Kuba, Afghanistan, Jemen, Sudan, Südsudan, Libyen und Somalia.'],
      ['Wie lange dauert es?', 'Bestellungen bis 14:00 Uhr an Werktagen gehen am selben Tag raus. Richtwerte der Post, ohne Garantie: Schweiz und Liechtenstein 2 bis 3 Werktage, Europa 4 bis 8, übrige Länder 5 bis 15.'],
      ['Kann ich das Paket verfolgen?', 'Ja. Mit dem Versand kommt eine E-Mail mit der Sendungsnummer, auch bei Lieferungen ins Ausland.'],
      ['Abholung im Store?', 'Gratis. An der Kasse «Abholung Münstergasse 24» wählen: Die Bestellung liegt innert 1 Stunde während der Öffnungszeiten bereit. Bestellnummer und Ausweis mitbringen.'],
      ['Zoll und Einfuhrabgaben?', 'Preise in CHF. Ausserhalb der Schweiz und Liechtensteins können Einfuhrumsatzsteuer, Zoll und Gebühren des Zustellers anfallen. Sie sind nicht im Preis enthalten.'],
    ]],
    ['Rückgabe', [
      ['Zurückgeben oder umtauschen?', 'Zurückgeben ja, umtauschen nein. Online-Bestellungen mit Lieferung in die Schweiz: 15 Tage ab Erhalt, ungetragen, vollständig, mit Etiketten und im Originalkarton. Rückgabe vorher per E-Mail mit Bestellnummer anmelden.'],
      ['Wer zahlt die Rücksendung?', 'Du. Eine Rücknahmegebühr gibt es nicht. Nach Prüfung wird der Kaufpreis innert 14 Tagen über das ursprüngliche Zahlungsmittel erstattet, ohne die ursprünglichen Versandkosten.'],
      ['Die Grösse passt nicht?', 'Artikel innert 15 Tagen ungetragen zurückschicken und die passende Grösse neu bestellen.'],
      ['Defekt oder falsch geliefert?', 'Spätestens 5 Tage nach Erhalt mit Bestellnummer und Fotos melden. Die gesetzlichen Gewährleistungsrechte bleiben bestehen.'],
      ['EU, EWR oder Vereinigtes Königreich?', 'Widerruf binnen 14 Tagen ab Erhalt, ohne Angabe von Gründen. Die Rücksendekosten trägst du. Details stehen unter Rechtliches, Rückerstattung.'],
    ]],
  ],
  faq: [
    ['Bestellen', [
      ['Brauche ich ein Kundenkonto?', 'Nein, bestellen geht auch als Gast. Mit Konto siehst du Bestellungen und Sendungsverfolgung an einem Ort.'],
      ['Bestellung ändern oder stornieren?', 'Solange das Paket nicht unterwegs ist: sofort mit Bestellnummer schreiben. Bestellungen bis 14:00 Uhr an Werktagen gehen am selben Tag raus.'],
      ['Keine Bestellbestätigung erhalten?', 'Erst im Spam-Ordner nachsehen, dann mit Name und Bestelldatum schreiben.'],
      ['Kann ich reservieren?', 'Ohne Bestellung nicht. Online bestellen und «Abholung Münstergasse 24» wählen: innert 1 Stunde bereit.'],
    ]],
    ['Zahlung', [
      ['Welche Zahlungsarten gibt es?', 'TWINT und Kreditkarte, alle Preise in CHF.'],
      ['Ist die Zahlung sicher?', 'Ja, sie läuft verschlüsselt über den Zahlungsanbieter. Der Store sieht die Kartendaten nicht.'],
    ]],
    ['Produkte und Grössen', [
      ['Ist alles original?', 'Ja. Die Ware kommt direkt von den Brands und ihren offiziellen Vertriebspartnern.'],
      ['Welche Marken führt ihr?', 'Unter anderem New Balance, Asics, Mizuno, Timberland, Clarks, BAPE und Thug Club. Alle Marken stehen unter Brands.'],
      ['Welche Grösse soll ich bestellen?', 'Bei den meisten Marken hilft die Grössentabelle des Herstellers. Unsicher? Modell und übliche Grösse per E-Mail oder auf dem Profil @snstore.ch schicken.'],
      ['Meine Grösse ist ausverkauft?', 'Bei limitierten Releases kommt sie meist nicht wieder. Auf der Produktseite kannst du dich benachrichtigen lassen.'],
      ['Gibt es alles auch im Store?', 'Ja. Im Store gibt es zusätzlich Brands, die nur dort verkauft werden.'],
    ]],
    ['Store und Events', [
      ['Wo und wann?', 'Münstergasse 24, 8001 Zürich. Montag bis Freitag 11 bis 19 Uhr, Samstag 11 bis 18 Uhr, Sonntag geschlossen.'],
      ['Wie erfahre ich von Releases?', 'Am schnellsten im Newsletter und auf dem Profil @snstore.ch.'],
      ['Gibt es Events?', 'Ja, immer wieder. Anmelden kannst du dich auf der Startseite, dann kommt die Einladung per E-Mail.'],
    ]],
  ],
};
export const ASICS = { Herren: [[36, 4, 3, 22.5], [37, 4.5, 3.5, 23], [37.5, 5, 4, 23.5], [38, 5.5, 4.5, 24], [39, 6, 5, 24.5], [39.5, 6.5, 5.5, 25], [40, 7, 6, 25.25], [40.5, 7.5, 6.5, 25.5], [41.5, 8, 7, 26], [42, 8.5, 7.5, 26], [42.5, 9, 8, 27], [43.5, 9.5, 8.5, 27.5], [44, 10, 9, 28], [44.5, 10.5, 9.5, 28.25], [45, 11, 10, 28.5], [46, 11.5, 10.5, 29], [46.5, 12, 11, 29.5]],
  Damen: [[34.5, 4, 2, 21.5], [35, 4.5, 2.5, 22], [35.5, 5, 3, 22.5], [36, 5.5, 3.5, 22.75], [37, 6, 4, 23], [37.5, 6.5, 4.5, 23.5], [38, 7, 5, 24], [39, 7.5, 5.5, 24.5], [39.5, 8, 6, 25], [40, 8.5, 6.5, 25.5], [40.5, 9, 7, 25.75], [41.5, 9.5, 7.5, 26], [42, 10, 8, 26.5], [42.5, 10.5, 8.5, 27], [43.5, 11, 9, 27.5], [44, 11.5, 9.5, 28], [44.5, 12, 10, 28.5], [45, 12.5, 10.5, 28.75]] };
