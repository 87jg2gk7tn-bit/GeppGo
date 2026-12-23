/* IL CLOUD FINTO, uno per tutte le pagine di una prova (23 dicembre 2026).

   Stava dentro prova-cloud-personale; lo usa anche prova-piu-giorni (due
   telefoni con lo stesso viaggio), e due copie dello stesso cloud avrebbero
   preso strade diverse. Due pezzi:
   - `Nuvola`: le tabelle in memoria, con le regole di lettura e di scrittura
     dello schema, e il tempo reale (chi puo' leggere un viaggio riceve la
     riga nuova, `avvisa`);
   - `SUPA_FINTO`: il finto supabase-js da mettere nella pagina prima
     dell'app: ogni richiesta va a Nuvola con `window.__nuvolaRpc`, che la
     prova collega con `page.exposeBinding`. `window.__sessione` e' chi ha
     fatto l'accesso, `window.__offline` il telefono senza rete. */
const copia = x => x == null ? x : JSON.parse(JSON.stringify(x));
class Nuvola {
  constructor() { this.pagine = new Map(); this.azzera(); }
  azzera() {
    this.t = { trips: [], trip_members: [], foto: [], raccolte: [], dati_personali: [] };
    this.file = {}; this.chiamate = []; this.assente = false; this.n = 0;
  }
  membro(u, trip) { return this.t.trip_members.some(m => m.trip_id === trip && m.user_id === u); }
  vede(tab, u, r) {
    if (tab === 'trips') return r.owner === u || this.membro(u, r.id);
    if (tab === 'trip_members') return r.user_id === u || this.membro(u, r.trip_id);
    if (tab === 'dati_personali') return r.user_id === u;
    if (tab === 'foto') return this.membro(u, r.trip_id);
    return true;
  }
  /* Le regole di scrittura, come nello schema. */
  scrive(tab, u, r) {
    if (tab === 'trips') return r.owner === u || this.membro(u, r.id);
    if (tab === 'trip_members') return r.user_id === u;
    if (tab === 'dati_personali') return r.user_id === u && (!r.trip_id || this.membro(u, r.trip_id))
      && (r.chiave === 'impostazioni' ? !r.trip_id : r.chiave === 'valigia:' + r.trip_id);
    if (tab === 'foto') return this.membro(u, r.trip_id) && r.caricata_da === u;
    return true;
  }
  esegui(q, page) {
    const u = q.utente;
    if (page) this.pagine.set(page, u);
    this.chiamate.push({ tab: q.tab, op: q.op, utente: u });
    const rifiuto = m => ({ data: null, error: { message: m } });
    if (q.tab === '__storage') { if (!u) return rifiuto('no'); this.file[q.path] = q.byte; return { data: { path: q.path }, error: null }; }
    if (q.tab === '__rpc') {
      if (q.op === 'join_trip') { const t = this.t.trips.find(x => x.id === q.arg.p_trip && x.invite_code === q.arg.p_code); if (!t) return rifiuto('codice'); if (!this.membro(u, t.id)) this.t.trip_members.push({ trip_id: t.id, user_id: u, ruolo: 'compagno' }); }
      return { data: null, error: null };
    }
    if (q.tab === 'dati_personali' && this.assente)
      return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.dati_personali' in the schema cache" }, status: 404 };
    if (!u) return rifiuto('permission denied');
    const T = this.t[q.tab] = this.t[q.tab] || [];
    const passa = x => q.filtri.every(f => f.tipo === 'in' ? f.v.map(String).includes(String(x[f.c])) : String(x[f.c]) === String(f.v));
    if (q.op === 'select') {
      const d = T.filter(x => this.vede(q.tab, u, x) && passa(x)).map(copia);
      return { data: q.single ? (d[0] || null) : d, error: null };
    }
    if (q.op === 'insert' || q.op === 'upsert') {
      const righe = (Array.isArray(q.riga) ? q.riga : [q.riga]).map(copia);
      for (const x of righe) {
        if (q.tab === 'trips') { this.n++; x.id = x.id || 'cid-n' + this.n; x.invite_code = x.invite_code || 'inv-n' + this.n; }
        if (!this.scrive(q.tab, u, x)) return rifiuto('new row violates row-level security policy');
      }
      const toccate = [];
      for (const x of righe) {
        const gia = q.op === 'upsert' && q.tab === 'dati_personali' ? T.find(y => y.user_id === x.user_id && y.chiave === x.chiave) : null;
        if (gia) { if (!this.vede(q.tab, u, gia)) return rifiuto('rls'); Object.assign(gia, x); toccate.push(gia); }
        else { T.push(x); toccate.push(x); }
      }
      this.avvisa(q.tab, 'INSERT', toccate);
      return { data: q.single ? copia(toccate[0]) : copia(toccate), error: null };
    }
    if (q.op === 'update') {
      const d = T.filter(x => this.vede(q.tab, u, x) && passa(x));
      for (const x of d) if (!this.scrive(q.tab, u, Object.assign({}, x, q.patch))) return rifiuto('rls');
      d.forEach(x => Object.assign(x, copia(q.patch)));
      this.avvisa(q.tab, 'UPDATE', d);
      return { data: q.single ? copia(d[0] || null) : copia(d), error: null };
    }
    if (q.op === 'delete') {
      const d = T.filter(x => this.vede(q.tab, u, x) && passa(x));
      this.t[q.tab] = T.filter(x => !d.includes(x));
      return { data: copia(d), error: null };
    }
    return rifiuto('operazione sconosciuta');
  }
  /* Il tempo reale: chi puo' leggere il viaggio riceve la riga nuova. */
  avvisa(tab, evento, righe) {
    if (tab !== 'trips') return;
    for (const [page, u] of this.pagine) {
      if (page.isClosed()) { this.pagine.delete(page); continue; }
      righe.forEach(x => {
        if (!(x.owner === u || this.membro(u, x.id))) return;
        page.evaluate(([t, p]) => window.__rt && window.__rt(t, p), [tab, { eventType: evento, new: copia(x), old: { id: x.id } }]).catch(() => {});
      });
    }
  }
}

/* Il finto supabase-js dentro la pagina: ogni richiesta va a Nuvola. */
const SUPA_FINTO = `(()=>{
  let sessione=window.__sessione||null,ascolta=null;
  const chiama=q=>{
    if(window.__offline)return Promise.resolve({data:null,error:{message:'Failed to fetch'}});
    q.utente=sessione&&sessione.user?sessione.user.id:null;
    return window.__nuvolaRpc(q);
  };
  function query(tab){
    const st={tab,op:'select',filtri:[],single:false};let px;
    const b={
      select(){return px;},insert(x){st.op='insert';st.riga=x;return px;},upsert(x){st.op='upsert';st.riga=x;return px;},
      update(x){st.op='update';st.patch=x;return px;},delete(){st.op='delete';return px;},
      eq(c,v){st.filtri.push({c,v,tipo:'eq'});return px;},in(c,v){st.filtri.push({c,v,tipo:'in'});return px;},
      single(){st.single=true;return px;},maybeSingle(){st.single=true;return px;},
      then(a,b2){return chiama(JSON.parse(JSON.stringify(st))).then(a,b2);}
    };
    px=new Proxy(b,{get:(o,k)=>k in o?o[k]:(()=>px)});
    return px;
  }
  const entra=(email)=>{sessione={user:{id:window.__utenteNuovo||'u-nuovo',email},access_token:'x',refresh_token:'y'};const s=sessione;setTimeout(()=>ascolta&&ascolta('SIGNED_IN',s),0);return{data:{user:s.user,session:s},error:null};};
  const auth={
    onAuthStateChange(cb){ascolta=cb;return{data:{subscription:{unsubscribe(){}}}};},
    async getSession(){return{data:{session:sessione},error:null};},
    async getUser(){return{data:{user:sessione&&sessione.user},error:null};},
    async signUp(o){return entra(o.email);},async signInWithPassword(o){return entra(o.email);},
    async signOut(){sessione=null;setTimeout(()=>ascolta&&ascolta('SIGNED_OUT',null),0);return{error:null};},
    async setSession(){return{data:{},error:{message:'no'}};},async exchangeCodeForSession(){return{data:{},error:{message:'no'}};},
    async updateUser(){return{data:{},error:null};},async resetPasswordForEmail(){return{data:{},error:null};},async verifyOtp(){return{data:{},error:{message:'no'}};}
  };
  const storage={from:()=>({
    upload:(p,blob)=>chiama({tab:'__storage',op:'upload',path:p,byte:blob.size,filtri:[]}),
    async remove(){return{data:null,error:null};},async createSignedUrl(){return{data:null,error:{message:'no'}};},async list(){return{data:[],error:null};}
  })};
  const canali=new Set();
  window.__rt=(t,p)=>{if(window.__offline)return;canali.forEach(c=>(c.cb[t]||[]).forEach(f=>{try{f(p);}catch(e){}}));};
  const canale=()=>{const c={cb:{},on(ev,f,cb){const t=f&&f.table;(c.cb[t]=c.cb[t]||[]).push(cb);return c;},subscribe(cb){canali.add(c);if(typeof cb==='function')setTimeout(()=>cb('SUBSCRIBED'),0);return c;},unsubscribe(){canali.delete(c);return Promise.resolve();},send(){return Promise.resolve('ok');}};return c;};
  const client={auth,storage,from:query,channel:canale,
    removeChannel(c){canali.delete(c);return Promise.resolve();},removeAllChannels(){canali.clear();return Promise.resolve();},
    rpc(n,a){return chiama({tab:'__rpc',op:n,arg:a,filtri:[]});},functions:{invoke:async()=>({data:null,error:{message:'no'}})}};
  window.supabase={createClient:()=>client};
})();`;

module.exports = { Nuvola, SUPA_FINTO, copia };
