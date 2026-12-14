const { apriBrowser, APP, RADICE } = require('./browser');
const fs = require('fs');
const oggi = new Date().toISOString().split('T')[0];
const stato = {trips:[{id:1730000000001,name:'Praga',destination:'Praga',currency:'EUR',status:'open',start:oggi,end:oggi,
  participants:[{id:'p1',name:'Gepp',isMe:true}],expenses:[],hotels:[],tickets:[],weather:{},createdAt:1,suggested:[],
  pois:[{id:9001,name:'Ponte Carlo',lat:50.0865,lng:14.4114,priority:'essential',address:'Karluv most, Praha'},
        {id:9002,name:'Castello',lat:50.0900,lng:14.4000,priority:'',address:'Hradcany'},
        {id:9003,name:'Museo Kafka',lat:50.0920,lng:14.4110,priority:'',address:'Cihelna 2'}],
  days:[{id:'d1',date:oggi,title:'',activities:[
    {id:1,name:'Museo Kafka',time:'10:00',timeEnd:'11:00',poiId:9003,lat:50.0920,lng:14.4110,who:['p1'],completed:false,booking:{needed:false,done:false}}
  ]}]}],currentTripId:1730000000001,settings:{proxRadius:200},myName:'Gepp'};
(async () => {
  const b = await apriBrowser();
  const p = await b.newPage({ viewport:{width:390,height:844}, deviceScaleFactor:2 });
  const err=[]; p.on('pageerror', e=>err.push(e.message.split('\n')[0]));
  await p.route('**/tile.openstreetmap.org/**', r=>r.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')}));
  await p.addInitScript(s=>localStorage.setItem('geppgo2',JSON.stringify(s)), stato);
  await p.goto(APP,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof window.openDay==='function',{timeout:15000});
  await p.evaluate(()=>openDay(0));
  await p.waitForTimeout(900);

  const r=[]; const ok=(n,c,e='')=>r.push(`${c?'  OK  ':' FALLITO '} ${n}${e?' — '+e:''}`);

  // i tre tasti non sono più nella riga
  const chip = await p.evaluate(()=>[...document.querySelectorAll('#mDay .tt-az')].filter(x=>x.getClientRects().length).map(x=>x.textContent.trim()));
  ok('"Rientro all\'alloggio" (era "Rientro in hotel") non è più nella riga', !chip.some(x=>/Rientro (in hotel|all'alloggio)/.test(x)), chip.join(' | '));
  ok('"Importa lista" non è più nella riga', !chip.some(x=>/Importa (una )?lista/.test(x)));
  ok('"+ Foto" non è più nella riga', !chip.some(x=>/\+ Foto/.test(x)));
  /* Dal Programma a linea del tempo (dicembre 2026) la riga dei tasti beige
     comincia con «Ordina il giro», «Autopilota» e «Mappa», a un tocco; poi
     quelli da strada, e scorre di lato. Le due da fermi sono state per un po'
     dietro «Costruisci la giornata», e adesso sono tasti con la scritta. */
  ok('la riga dei tasti della giornata comincia con «Ordina il giro», «Autopilota» e «Mappa»',
     /Ordina il giro/.test(chip[0]||'') && /Autopilota/.test(chip[1]||'') && /^Mappa$/.test(chip[2]||''), chip.join(' | '));
  ok('e ha anche «Naviga la giornata» e «Chiedi all\'assistente»',
     chip.some(x=>/Naviga la giornata/.test(x)) && chip.some(x=>/Chiedi all'assistente/.test(x)), chip.join(' | '));

  // «+ Aggiungi» apre il menu
  await p.evaluate(()=>addFromDay());
  await p.waitForTimeout(400);
  let m = await p.evaluate(()=>({aperto:document.getElementById('mAddScelta').classList.contains('active'),
                                testo:document.getElementById('addSceltaBody').innerText,
                                voci:[...document.querySelectorAll('#addSceltaBody .riga b')].map(b=>b.textContent.trim()),
                                titolo:document.getElementById('addSceltaTitle').textContent}));
  ok('«+ Aggiungi» apre «Aggiungi al giorno»', m.aperto && m.titolo==='Aggiungi al giorno', m.titolo);
  /* le sette voci chieste, ognuna con la sua riga di spiegazione, e sotto
     «Altro» quelle di prima: i luoghi salvati, le foto, la lista */
  const SETTE=['Tappa o luogo','Pasto','Spostamento','Alloggio','Rientro all\'alloggio','Attività dentro una tappa','Su misura'];
  ok('le sette voci, nell\'ordine', JSON.stringify(m.voci.slice(0,7))===JSON.stringify(SETTE), m.voci.join(' · '));
  ok('e sotto «Altro» «Da un luogo salvato», «Foto» e «Importa una lista»', JSON.stringify(m.voci.slice(7))===JSON.stringify(['Da un luogo salvato','Foto','Importa una lista']) && /\nAltro\n|^Altro\n|\nALTRO\n/.test(m.testo), m.voci.slice(7).join(' · '));
  ok('e dice quanti luoghi salvati sono liberi', /2 luoghi salvati/.test(m.testo), (m.testo.match(/\d+ luog\w+ salvat\w+[^\n]*/)||[''])[0]);

  // l'elenco dei salvati
  await p.evaluate(()=>addSceltaSalvate());
  await p.waitForTimeout(300);
  m = await p.evaluate(()=>({testo:document.getElementById('addSceltaBody').innerText, titolo:document.getElementById('addSceltaTitle').textContent}));
  ok('si apre l\'elenco dei luoghi salvati', /Luoghi salvati/.test(m.titolo), m.titolo);
  ok('c\'è il Ponte Carlo (non ancora in programma)', /Ponte Carlo/.test(m.testo));
  ok('c\'è il Castello', /Castello/.test(m.testo));
  ok('il Museo Kafka NON c\'è: è già in time-table', !/Kafka/.test(m.testo), m.testo.replace(/\n+/g,' / ').slice(0,110));
  ok('l\'essenziale sta in cima ed è segnato', m.testo.indexOf('Ponte Carlo')<m.testo.indexOf('Castello') && /essenziale/.test(m.testo));

  // aggiungo un salvato alla giornata
  await p.evaluate(()=>aggiungiPoiAlGiorno('9001'));
  await p.waitForTimeout(600);
  const dopo = await p.evaluate(()=>{
    const d=T().days[0];
    return { nomi:d.activities.map(a=>a.name), ultima:d.activities[d.activities.length-1],
             schedaAperta: document.getElementById('mActDetail').classList.contains('active'),
             menuChiuso: !document.getElementById('mAddScelta').classList.contains('active') };
  });
  ok('il luogo salvato entra nella giornata', dopo.nomi.includes('Ponte Carlo'), dopo.nomi.join(', '));
  ok('si porta dietro posizione e collegamento al luogo', dopo.ultima.poiId===9001 && dopo.ultima.lat===50.0865);
  ok('nasce senza orario, da mettere', dopo.ultima.time==='');
  ok('e si apre la sua scheda per metterlo', dopo.schedaAperta);
  ok('il menu si chiude', dopo.menuChiuso);

  // ora non è più fra i liberi
  await p.evaluate(()=>{closeSheet('mActDetail');addFromDay();});
  await p.waitForTimeout(400);
  const dopo2 = await p.evaluate(()=>document.getElementById('addSceltaBody').innerText);
  ok('e sparisce dai luoghi da mettere', /1 luogo salvato/.test(dopo2), (dopo2.match(/\d+ luog\w+ salvat\w+[^\n]*/)||[''])[0]);

  await p.screenshot({ path: __dirname+'/piu-menu.png' });
  await p.evaluate(()=>addSceltaSalvate());
  await p.waitForTimeout(300);
  await p.screenshot({ path: __dirname+'/piu-salvate.png' });

  console.log('\n'+r.join('\n'));
  const f=r.filter(x=>x.includes('FALLITO')).length;
  console.log(`\n${r.length-f}/${r.length} passati`);
  if(err.length) console.log('\nerrori: '+err.slice(0,3).join(' | '));
  await b.close();
  process.exit(f?1:0);
})();
