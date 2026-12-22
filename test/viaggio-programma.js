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
/* Le giornate in cui il gruppo si divide (22 dicembre 2026), nello stesso
   viaggio, concluso come quello da cui e' venuta la richiesta:
   giorno 2: Fujiyoshida 07:00-21:00 in quattro e Disneysea 09:30-21:00 in
             due, poi la cena tutti insieme;
   giorno 3: una gita lunga, e accanto quattro tappe brevi in fila;
   giorno 4: tre tappe insieme, il pranzo di tutti, quattro tappe insieme, e
             un karaoke che passa la mezzanotte;
   giorno 5: il karaoke che continua, con un ramen accanto; una tappa senza
             posizione; due tappe di tutti che si accavallano;
   giorno 7: vuoto.
   I mezzi sono veri (il treno per Fujiyoshida): se no l'app conta ore a
   piedi, e la partenza dall'alloggio finisce in piena notte. */
function viaggioAffiancate(da = -40, opz = {}) {
  const v = viaggioProgramma(da, Object.assign({ stato: 'closed' }, opz)), D = v.days, dentro = { type: 'indoor' };
  D[1].hotelSegTravelMode = 'rail';
  D[1].activities = [
    att(1, 'Fujiyoshida', '07:00', '21:00', 35.4873, 138.8077, { who: [1, 2, 3, 4], notes: 'Il Fuji dalla pagoda Chureito' }),
    att(2, 'Disneysea', '09:30', '21:00', 35.6267, 139.8851, { who: [5, 6] }),
    att(3, 'Cena a Shinjuku', '23:00', '23:45', 35.6938, 139.7034, Object.assign({ segTravelMode: 'rail' }, dentro))];
  D[2].hotelSegTravelMode = 'rail';
  D[2].activities = [
    att(11, 'Monte Takao e il tempio Yakuo-in', '08:00', '18:00', 35.6251, 139.2437, { who: [1, 2, 3] }),
    att(12, 'Colazione da Bills', '08:30', '09:30', 35.6580, 139.7016, Object.assign({ who: [4, 5, 6] }, dentro)),
    att(13, 'Museo Mori', '10:00', '12:00', 35.6604, 139.7292, Object.assign({ who: [4, 5, 6], segTravelMode: 'rail' }, dentro)),
    att(14, 'Pranzo a Roppongi', '12:00', '13:00', 35.6620, 139.7310, Object.assign({ who: [4, 5, 6] }, dentro)),
    att(15, 'Shopping a Ginza', '14:30', '17:00', 35.6717, 139.7650, { who: [4, 5, 6], segTravelMode: 'rail' }),
    att(16, 'Izakaya di Omoide Yokocho', '19:00', '21:00', 35.6929, 139.6996, Object.assign({ segTravelMode: 'rail' }, dentro))];
  D[3].activities = [
    att(21, 'Santuario Meiji', '10:00', '12:00', 35.6764, 139.6993, { who: [1, 2] }),
    att(22, 'Akihabara', '10:30', '12:30', 35.6984, 139.7731, { who: [3, 4] }),
    att(23, 'Mercato di Tsukiji', '11:00', '13:00', 35.6654, 139.7707, { who: [5, 6] }),
    att(24, 'Pranzo tutti insieme', '13:30', '14:30', 35.6700, 139.7600, dentro),
    att(25, 'Bagni termali di Oedo', '15:30', '18:00', 35.6300, 139.7900, { who: [1] }),
    att(26, 'Teatro Kabuki-za', '15:30', '17:30', 35.6695, 139.7680, { who: [2, 3] }),
    att(27, 'Giardini di Hamarikyu', '16:00', '17:00', 35.6597, 139.7634, { who: [4, 5] }),
    att(28, 'Tokyo Tower', '16:15', '18:15', 35.6586, 139.7454, { who: [6] }),
    att(29, 'Karaoke a Shibuya', '22:30', '01:30', 35.6595, 139.7005, Object.assign({ nextDay: true }, dentro))];
  D[4].activities = [
    att(41, 'Ramen di mezzanotte', '00:30', '01:15', 35.6590, 139.7010, Object.assign({ who: [5, 6] }, dentro)),
    att(42, 'Colazione', '09:00', '09:45', null, null, dentro),
    att(43, 'Uniqlo Ginza', '11:00', '12:15', 35.6720, 139.7640),
    att(44, 'Itoya Hontren', '12:00', '13:00', 35.6732, 139.7660)];
  D[6].activities = [];
  return v;
}
module.exports = { viaggioProgramma, viaggioAffiancate, giornoA, iso };
