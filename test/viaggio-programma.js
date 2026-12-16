/* Il viaggio delle prove del Programma a linea del tempo (dicembre 2026):
   come il Giappone 26 da cui sono venute le richieste. Quindici giorni a
   Tokyo, Kyoto e Osaka, sei persone, tre alloggi (un hotel, un ryokan, una
   casa), e un giorno 2 vero: nove tappe coi loro tipi (un tempio, un
   pranzo, un museo, un parco, un panorama, una cena), un treno, un pranzo
   dentro la giornata al parco, i biglietti, una tappa da prenotare, un
   pezzo di giornata in cui il gruppo si divide, e una tappa senza orario.
   `da`: il primo giorno, in giorni da oggi (negativo: gia' passato).
   `stato`: 'open' o 'closed'. */
const giornoA = g => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + g); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const TUTTI = [1, 2, 3, 4, 5, 6];
const att = (id, name, time, timeEnd, lat, lng, extra = {}) => Object.assign({ id, name, time, timeEnd, lat, lng, who: TUTTI.slice(), completed: false, type: 'outdoor', booking: { needed: false, done: false }, notes: '' }, extra);
function viaggioProgramma(da = 3, opz = {}) {
  const N = 15, D = Array.from({ length: N }, (x, i) => iso(giornoA(da + i)));
  const hotels = [
    { id: 501, name: 'Hotel Gracery', tipo: 'hotel', lat: 35.6950, lng: 139.7020, address: 'Kabukicho 1-19-1, Shinjuku, Tokyo', checkIn: D[0], checkOut: D[5] },
    { id: 502, name: 'Ryokan Yachiyo', tipo: 'hotel', lat: 35.0116, lng: 135.7681, address: 'Nanzenji, Sakyo, Kyoto', checkIn: D[5], checkOut: D[10] },
    { id: 503, name: '', tipo: 'casa', via: 'Namba 2-3', lat: 34.6650, lng: 135.5010, address: 'Namba 2-3, Chuo, Osaka', checkIn: D[10], checkOut: D[14] }];
  const giorno2 = [
    att(2001, 'Tempio Senso-ji', '09:00', '10:15', 35.7148, 139.7967, { priority: 'essential', notes: 'Asakusa' }),
    att(2002, 'Mercato di Nakamise', '10:30', '11:15', 35.7116, 139.7964),
    att(2003, 'Pranzo a Asakusa', '12:00', '13:00', 35.7101, 139.7945, { type: 'indoor' }),
    att(2004, 'Museo Nazionale di Tokyo', '13:45', '15:30', 35.7188, 139.7765, { type: 'indoor', booking: { needed: true, done: false } }),
    att(2005, 'Parco di Ueno', '15:45', '17:30', 35.7156, 139.7745),
    att(2006, 'Tè nel giardino', '16:15', '16:45', 35.7150, 139.7740, { parentId: 2005 }),
    att(2007, 'Treno per Shibuya', '17:45', '18:15', 35.7138, 139.7770, { route: true, flyFrom: 'Ueno', flyTo: 'Shibuya' }),
    att(2008, 'Shibuya Sky', '18:30', '19:30', 35.6585, 139.7023, { who: [1, 2, 3, 4] }),
    att(2009, 'Cena da Gonpachi', '20:00', '21:30', 35.6567, 139.7139, { type: 'indoor', booking: { needed: true, done: true } }),
    att(2010, 'Karaoke', '18:30', '20:00', 35.6938, 139.7034, { who: [5, 6], type: 'indoor' }),
    att(2011, 'Rientro all\'alloggio · Hotel Gracery', '22:15', '', 35.6950, 139.7020, { hotelId: 501, alloggio: 'rientro', type: 'any' }),
    att(2099, 'Libreria Daikanyama T-Site', '', '', 35.6489, 139.6998)];
  const v = {
    id: 1, name: 'Giappone 26', destination: 'Tokyo, Kyoto, Osaka', currency: 'JPY', status: opz.stato || 'open', start: D[0], end: D[N - 1],
    participants: ['Zelda', 'Yuri', 'Ximena', 'Wanda', 'Fra', 'Marti'].map((n, i) => Object.assign({ id: i + 1, name: n }, i ? {} : { isMe: true })),
    guests: [], pois: [], expenses: [], hotels, weather: {}, createdAt: 1, suggested: [],
    tickets: [1, 2, 3, 4, 5, 6].map(k => ({ id: 7000 + k, actId: 2008, name: 'Shibuya Sky', code: 'SKY-' + k, who: [k] })),
    days: D.map((d, i) => ({ id: 'd' + i, date: d, title: '', activities: [] }))
  };
  v.days[1].activities = giorno2;
  v.weather[D[1]] = { code: 1, tempMax: 14, tempMin: 6, precipitation: 0 };
  v.days.forEach((g, i) => {
    if (i === 1) return;
    g.activities = Array.from({ length: 9 }, (x, k) => att(1000 * (i + 1) + k, `Tappa ${i + 1}.${k + 1}`, `${String(9 + k).padStart(2, '0')}:00`, `${String(9 + k).padStart(2, '0')}:45`, 35.68 + k * 0.004, 139.70 + k * 0.006));
  });
  hotels.forEach(h => {
    const di = D.indexOf(h.checkIn), du = D.indexOf(h.checkOut);
    const nome = h.name || 'Casa · ' + h.via;
    if (di >= 0) v.days[di].activities.push(att(h.id * 10 + 1, 'Check-in · ' + nome, '15:00', '', h.lat, h.lng, { hotelId: h.id, alloggio: 'in', type: 'any' }));
    if (du >= 0) v.days[du].activities.push(att(h.id * 10 + 2, 'Check-out · ' + nome, '10:00', '', h.lat, h.lng, { hotelId: h.id, alloggio: 'out', type: 'any' }));
  });
  return v;
}
module.exports = { viaggioProgramma, giornoA, iso };
