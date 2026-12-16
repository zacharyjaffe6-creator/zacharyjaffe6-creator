// Horaires officiels (snstore.ch/pages/store, relevé du 13.12.2026), calculés à l'heure de Zurich
export const HOURS = [['Montag', 11, 19], ['Dienstag', 11, 19], ['Mittwoch', 11, 19], ['Donnerstag', 11, 19], ['Freitag', 11, 19], ['Samstag', 11, 18], ['Sonntag', 0, 0]];
export const openNow = () => { const z = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Zurich' })), i = (z.getDay() + 6) % 7, h = z.getHours() + z.getMinutes() / 60, [, a, b] = HOURS[i];
  if (b && h >= a && h < b) return ['Jetzt geöffnet', `bis ${b}:00`, true];
  for (let k = h < a && b ? 0 : 1; k < 8; k++) { const [n, a2, b2] = HOURS[(i + k) % 7]; if (b2) return ['Geschlossen', `öffnet ${k === 0 ? 'heute' : k === 1 ? 'morgen' : n} um ${a2}:00`, false]; } return ['Geschlossen', '', false]; };
