// Cloudflare Worker: API promo untuk aplikasi Rapor Program Sekolah Mengaji.
// GET  /api/promo  -> konfigurasi promo (publik)
// POST /api/login  -> cek kata sandi admin
// PUT  /api/promo  -> simpan konfigurasi (butuh kata sandi admin)
// Kata sandi disimpan sebagai Secret bernama ADMIN_PASSWORD. Data promo disimpan di KV (binding PROMO).
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json; charset=utf-8',...h}});
const cl=(s,n)=>String(s??'').trim().slice(0,n);
const httpUrl=s=>{try{const u=new URL(String(s||'').trim());return /^https?:$/.test(u.protocol)&&u.href.length<=500?u.href:''}catch(e){return ''}};
const dt=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''))?s:'';
export function sanitize(b){
 const ps=Array.isArray(b&&b.promos)?b.promos.slice(0,10):[];
 return{v:1,tampil:!(b&&b.tampil===false),utm:!(b&&b.utm===false),promos:ps.map(p=>({
  id:cl(p.id,40)||crypto.randomUUID().slice(0,8),aktif:p.aktif!==false,slot:p.slot==='bawah'?'bawah':'atas',
  judul:cl(p.judul,80),teks:cl(p.teks,200),tombol:cl(p.tombol,30)||'Lihat',
  url:httpUrl(p.url),gambar:httpUrl(p.gambar),mulai:dt(p.mulai),selesai:dt(p.selesai)})).filter(p=>p.url&&p.judul)};
}
async function auth(req,env){
 const h=req.headers.get('Authorization')||'',tok=h.startsWith('Bearer ')?h.slice(7):'';
 if(!env.ADMIN_PASSWORD||!tok)return false;
 const e=new TextEncoder();
 const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',e.encode(tok)),crypto.subtle.digest('SHA-256',e.encode(env.ADMIN_PASSWORD))]);
 return crypto.subtle.timingSafeEqual(a,b);
}
export default{
 async fetch(req,env){
  const {pathname}=new URL(req.url);
  if(pathname==='/api/promo'&&req.method==='GET'){
   const v=await env.PROMO.get('config');
   return J(v?JSON.parse(v):{v:1,tampil:true,utm:true,promos:[]},200,{'Cache-Control':'public, max-age=60'});
  }
  if(pathname==='/api/login'&&req.method==='POST'){
   if(await auth(req,env))return J({ok:true});
   await new Promise(r=>setTimeout(r,500));return J({error:'Kata sandi salah'},401);
  }
  if(pathname==='/api/promo'&&req.method==='PUT'){
   if(!(await auth(req,env))){await new Promise(r=>setTimeout(r,500));return J({error:'Tidak diizinkan'},401)}
   const t=await req.text();if(t.length>30000)return J({error:'Data terlalu besar'},413);
   let b;try{b=JSON.parse(t)}catch(e){return J({error:'Format salah'},400)}
   const c=sanitize(b);await env.PROMO.put('config',JSON.stringify(c));return J({ok:true,config:c});
  }
  if(pathname.startsWith('/api/'))return J({error:'Tidak ditemukan'},404);
  return env.ASSETS.fetch(req);
 }
};
