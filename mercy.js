// ===== Model tema (Klasik / Elegance metalik), ikon berwarna, tombol footer berkas =====
const IKON=b=>`<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">${b}</svg>`;
const GAMBAR={
  rumah:'<path d="M6 23 24 9l18 14z" fill="#c8102e" stroke="#7a0a1c" stroke-width="1.5" stroke-linejoin="round"/><rect x="11" y="22" width="26" height="18" rx="1.5" fill="#f6ead0" stroke="#8c6d3f" stroke-width="1.5"/><rect x="20" y="30" width="8" height="10" rx="1" fill="#8b5a2b"/><rect x="14" y="25" width="5" height="5" fill="#8fd3f4"/><rect x="29" y="25" width="5" height="5" fill="#8fd3f4"/>',
  map:'<path d="M6 13a3 3 0 0 1 3-3h10l4 4h16a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#f2b233" stroke="#b37a0b" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 21h36v15a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#ffd66b"/>',
  rp:'<circle cx="24" cy="24" r="17" fill="#f5c542" stroke="#a7760a" stroke-width="2"/><circle cx="24" cy="24" r="12.5" fill="none" stroke="#b98a14" stroke-width="1.2" stroke-dasharray="2 2"/><text x="24" y="30" font-size="13" font-weight="700" text-anchor="middle" font-family="Arial,sans-serif" fill="#6b4a00">Rp</text>',
  hati:'<path d="M24 39S7 29 7 17.5A9 9 0 0 1 24 13a9 9 0 0 1 17 4.5C41 29 24 39 24 39z" fill="#e74c3c" stroke="#a52a20" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 18a5 5 0 0 1 4-4" fill="none" stroke="#ffb3a8" stroke-width="2" stroke-linecap="round"/>',
  kelompok:'<circle cx="24" cy="14" r="5.5" fill="#3b82f6"/><path d="M15 32c0-5 4-8 9-8s9 3 9 8z" fill="#3b82f6"/><circle cx="11" cy="20" r="4.5" fill="#22c55e"/><path d="M3 36c0-4 3-6.5 8-6.5 2 0 3.5.3 4.5 1l-1 5z" fill="#22c55e"/><circle cx="37" cy="20" r="4.5" fill="#f59e0b"/><path d="M45 36c0-4-3-6.5-8-6.5-2 0-3.5.3-4.5 1l1 5z" fill="#f59e0b"/>',
  ronda:'<rect x="5" y="11" width="15" height="27" rx="7" fill="#9b6a3a" stroke="#5a3a1a" stroke-width="1.5"/><rect x="11" y="19" width="3" height="12" rx="1.5" fill="#2a1708"/><path d="M12.5 8v4" stroke="#5a3a1a" stroke-width="2" stroke-linecap="round"/><rect x="24" y="16" width="20" height="13" rx="2" fill="#bfe8cf" stroke="#2e8b57" stroke-width="1.5"/><circle cx="34" cy="22.5" r="3.5" fill="#2e8b57"/><path d="M27 19h2M39 26h2" stroke="#2e8b57" stroke-width="1.5"/>',
  palu:'<path d="M10 30a14 14 0 0 1 28 0z" fill="#f4c20d" stroke="#9a7a00" stroke-width="1.5"/><rect x="7" y="29" width="34" height="4" rx="2" fill="#e8b000" stroke="#9a7a00" stroke-width="1"/><g transform="rotate(-35 24 40)"><rect x="22.5" y="34" width="3" height="13" rx="1.5" fill="#a0672d"/><rect x="16" y="29" width="16" height="7" rx="1.5" fill="#6b7380"/></g>',
  tenda:'<path d="M4 42 24 10l20 32z" fill="#e0475b" stroke="#8a1f2e" stroke-width="1.5" stroke-linejoin="round"/><path d="M24 10l10 32H24z" fill="#ffffff" opacity=".85"/><path d="M2 42h44" stroke="#8a1f2e" stroke-width="2"/><path d="M19 42v-9h10v9" fill="#8a1f2e"/>',
  gir:'<circle cx="24" cy="24" r="16" fill="#5b6b7c"/><circle cx="24" cy="24" r="16" fill="none" stroke="#8595a6" stroke-width="5" stroke-dasharray="3.2 3.6"/><circle cx="24" cy="24" r="6.5" fill="#dfe6ee"/>',
  geser:'<path d="M8 14h32M8 24h32M8 34h32" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/><circle cx="17" cy="14" r="4.5" fill="#7c3aed"/><circle cx="31" cy="24" r="4.5" fill="#0ea5e9"/><circle cx="21" cy="34" r="4.5" fill="#f97316"/>',
  kaca:'<circle cx="21" cy="21" r="12" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><path d="M30 30l11 11" stroke="#1e293b" stroke-width="4.5" stroke-linecap="round"/>',
  amplop:'<rect x="6" y="11" width="36" height="26" rx="3" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><path d="M7 13l17 13 17-13" fill="none" stroke="#2563eb" stroke-width="2" stroke-linejoin="round"/>',
  chat:'<path d="M8 12h32a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H22l-9 7v-7H8a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2z" fill="#22c55e" stroke="#15803d" stroke-width="1.5" stroke-linejoin="round"/><circle cx="16" cy="22" r="2" fill="#fff"/><circle cx="24" cy="22" r="2" fill="#fff"/><circle cx="32" cy="22" r="2" fill="#fff"/>',
  grafik:'<path d="M8 41h34" stroke="#475569" stroke-width="2"/><rect x="11" y="26" width="6" height="15" rx="1" fill="#22c55e"/><rect x="21" y="18" width="6" height="23" rx="1" fill="#3b82f6"/><rect x="31" y="10" width="6" height="31" rx="1" fill="#f59e0b"/>',
  dokumen:'<path d="M12 6h18l7 7v29H12z" fill="#ffffff" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 6v7h7" fill="#e2e8f0" stroke="#475569" stroke-width="1.8"/><path d="M18 24h12M18 31h12M18 38h8" stroke="#3b82f6" stroke-width="2.2" stroke-linecap="round"/>',
  orang:'<circle cx="18" cy="16" r="6" fill="#0ea5e9"/><path d="M6 40c0-7 5-11 12-11s12 4 12 11z" fill="#0ea5e9"/><circle cx="33" cy="18" r="5" fill="#a855f7"/><path d="M26 40c0-5 3-8 7-8 5 0 9 3 9 8z" fill="#a855f7"/>'
};
const PETA=[[/Tampilan Akses/,'rumah'],[/Administrasi/,'map'],[/Bendahara/,'rp'],[/Sosial/,'hati'],[/Arisan/,'kelompok'],[/Ronda|Jimpitan/,'ronda'],[/Kegiatan/,'palu'],[/UMKM/,'tenda'],[/Sistem/,'gir'],[/Pengaturan/,'geser'],[/Cek Tagihan/,'kaca'],[/Layanan Surat/,'amplop'],[/Saran/,'chat'],[/Keuangan/,'grafik'],[/Notulen/,'dokumen'],[/Data Warga/,'orang']];
function pasangIkon(){
  if(document.documentElement.dataset.model!=='elegance')return; // Klasik memakai ikon lamanya
  document.querySelectorAll('#menu>button, #menu .grup>summary, .ubin h2').forEach(el=>{
    const slot=el.querySelector('.ikon');if(!slot)return;
    const label=(el.querySelector('b')||el).textContent.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'').trim();
    const hit=PETA.find(([re])=>re.test(label));
    if(hit&&slot.dataset.ikon!==hit[1]){slot.innerHTML=IKON(GAMBAR[hit[1]]);slot.dataset.ikon=hit[1]}
  });
}

// ===== Model & mode tema =====
function pasangModel(m){
  m=m==='klasik'?'klasik':'elegance';
  document.documentElement.dataset.model=m;
  const l=$('#tema-elegance');if(l)l.disabled=m!=='elegance';
  try{localStorage.setItem('model',m)}catch{}
  render();
}
function bukaTema(){
  const d=$('#dialog'),m=document.documentElement.dataset.model||'elegance',t=document.documentElement.dataset.tema||'gelap';d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Pengaturan tema</h2><fieldset><legend>Model</legend>
  <label class="pilih"><input type="radio" name="model" value="klasik" ${m==='klasik'?'checked':''}><span>Klasik</span></label>
  <label class="pilih"><input type="radio" name="model" value="elegance" ${m==='elegance'?'checked':''}><span>Elegance (metalik)</span></label></fieldset>
  <fieldset><legend>Tampilan</legend>
  <label class="pilih"><input type="radio" name="mode" value="terang" ${t==='terang'?'checked':''}><span>Terang</span></label>
  <label class="pilih"><input type="radio" name="mode" value="gelap" ${t==='gelap'?'checked':''}><span>Gelap</span></label></fieldset>
  <div class="aksi"><button value="ok">💾 Terapkan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=()=>{if(d.returnValue!=='ok')return;const f=new FormData(d.querySelector('form'));tema(f.get('mode'));pasangModel(f.get('model'))};
  d.showModal();
}
$('#tema-btn').onclick=bukaTema;

// ===== Tombol footer: file (PDF/gambar/Word) atau tautan https =====
// Tombol footer (4): AD/ART dan PANDUAN punya berkas bawaan; TATIB dan RONDA menunggu file dari pengurus.
const DEF_TOMBOL=['AD/ART|docs/AD-ART-RT13.pdf','TATIB|','RONDA|','PANDUAN|docs/Buku-Manual-Warga.pdf'];
function tombolEfektif(){const t=S.publik?.tombol||[];return [0,1,2,3].map(i=>t[i]||DEF_TOMBOL[i])}
function footerPublik(){
  const kotak=tombolEfektif().map((v,i)=>{const[a='',b='',c='']=String(v).split('|');return{i,nama:a||DEF_TOMBOL[i].split('|')[0],url:b,berkas:c}});
  return `<footer class="aksi foot">${kotak.map(x=>tombol(esc(x.nama),()=>x.berkas?bukaBerkas(x.i+1,x.nama):/^https:\/\//.test(x.url)?bukaTaut(x.nama,x.url):x.url?bukaLokal(x.nama,x.url):tampilBelumAda(x.nama))).join('')}</footer>`;
}
function tampilBelumAda(judul){
  const k=document.createElement('div');k.id='taut';
  k.innerHTML=`<div class="alat"><button type="button">← Kembali</button><strong>${esc(judul)}</strong></div>
  <div class="konstruksi">
    <svg viewBox="0 0 120 120" width="130" height="130" aria-hidden="true"><path d="M60 8 L100 100 H20 Z" fill="#ff7a00" stroke="#5a2a00" stroke-width="3" stroke-linejoin="round"/><path d="M41 58 H79 L84 72 H36 Z" fill="#fff"/><path d="M33 84 H87 L92 98 H28 Z" fill="#fff"/><rect x="12" y="100" width="96" height="9" rx="3" fill="#333"/></svg>
    <div class="papan"><b>UNDER CONSTRUCTION</b><span>Sedang dalam pengerjaan</span></div>
    <p>${esc(judul)} belum diunggah. Akan tersedia setelah pengurus menambahkan file.</p>
  </div>`;
  k.querySelector('button').onclick=()=>k.remove();document.body.append(k);
}
const _pubMercy=publik;
publik=function(){return _pubMercy().replace(/<footer[\s\S]*?<\/footer>/,'')+footerPublik()};
async function bukaBerkas(n,judul){
  try{
    const x=await api({action:'berkas',kunci:'tombol_'+n});
    const blob=await(await fetch(`data:${x.mime};base64,${x.isi}`)).blob(),u=URL.createObjectURL(blob),k=document.createElement('div');
    k.id='taut';
    const gambar=/^image\//.test(x.mime),pdf=x.mime==='application/pdf';
    k.innerHTML=`<div class="alat"><button type="button">← Kembali</button><strong>${esc(judul)}</strong><a href="${u}" download="${esc(x.nama)}">⬇️ Unduh</a></div>`+
      (gambar?`<img src="${u}" alt="${esc(judul)}" style="max-width:100%;margin:auto;object-fit:contain">`:pdf?`<iframe src="${u}" title="${esc(judul)}"></iframe>`:'<p style="padding:16px">Berkas ini tidak bisa ditampilkan di layar. Tekan Unduh untuk membukanya.</p>');
    k.querySelector('button').onclick=()=>{URL.revokeObjectURL(u);k.remove()};document.body.append(k);
  }catch(e){pesan(e.message||'Berkas belum tersedia')}
}
const _tampMercy=halamanTampilan;
halamanTampilan=function(){
  const base=_tampMercy().replace(/<h2>Tombol tautan footer<\/h2>[\s\S]*$/,''),t=tombolEfektif();
  return `<div class="alat">${tombol('📡 Tes koneksi server',tesKoneksi)}</div>`+base+`<h2>Tombol footer (4)</h2><p>Setiap tombol bisa membuka file (PDF, gambar, atau Word) atau tautan https. Contoh: AD/ART, Jadwal Ronda, Tatib Warga.</p><div class="kisi">${[0,1,2,3].map(i=>{
    const[a='',b='',c='',d='']=(t[i]||'').split('|');
    return `<article class="kartu"><h2>Tombol ${i+1}</h2><label>Nama tombol<input id="tn${i}" maxlength="24" value="${esc(a)}"></label>
    <label>Tautan https (opsional)<input id="tl${i}" value="${esc(b)}"></label>
    <p><small>${c?'File: '+esc(d||'tersimpan'):'Belum ada file'}</small></p>
    <label>Unggah file (PDF, gambar, atau Word, maks. 3 MB)<input type="file" data-berkas="${i}" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"></label>
    <div class="aksi">${tombol('💾 Simpan nama & tautan',()=>simpanFooter(i))}${c?tombol('🗑️ Lepas file',()=>simpanFooterRaw(i,a,b,'','')):''}</div></article>`}).join('')}</div>`;
};
async function simpanFooter(i){const[,,c='',d='']=((S.publik?.tombol||[])[i]||'').split('|');return simpanFooterRaw(i,$('#tn'+i).value.trim(),$('#tl'+i).value.trim(),c,d)}
async function simpanFooterRaw(i,nama,url,c,d){
  if((nama||url)&&!(nama&&(!url||/^https:\/\//.test(url))))return pesan('Isi nama, dan tautan harus diawali https://');
  const nilai=nama?[nama,url,c,d].map(x=>String(x).replace(/\|/g,' ')).join('|').replace(/\|+$/,''):'';
  await ubahTampilan('tombol_'+(i+1),nilai);
}
document.addEventListener('change',async e=>{
  const i=e.target.dataset?.berkas,f=e.target.files?.[0];if(i===undefined||!f)return;
  if(f.size>3e6)return pesan('Berkas terlalu besar, maksimal 3 MB');
  const tipe={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}[f.name.split('.').pop().toLowerCase()];
  if(!tipe)return pesan('Pilih file PDF, gambar, atau Word');
  const isi=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(new Blob([f],{type:tipe}))});
  const[a='',b='']=((S.publik?.tombol||[])[i]||'').split('|');
  try{pesan('Mengunggah...');
    await api({action:'tombolberkas',token:S.sesi.token,kunci:'tombol_'+(Number(i)+1),nama:$('#tn'+i)?.value.trim()||a||f.name.replace(/\.[^.]+$/,''),url:$('#tl'+i)?.value.trim()||b,namaFile:f.name,berkas:isi});
    S.publik=await api({action:'publik'});await simpan('publik');render();pesan('File tersimpan')}
  catch(x){pesan(x.message)}
});

// ===== Jalankan =====
const _render15=render;
render=function(){_render15();pasangIkon()};
pasangModel(localStorage.getItem('model')||'elegance');

// Header terkunci: ukuran ruang isi menyesuaikan tinggi header
const _hdr=$('header');
if(_hdr&&'ResizeObserver' in window)new ResizeObserver(()=>{if(_hdr.offsetHeight)document.body.style.paddingTop=(_hdr.offsetHeight+10)+'px'}).observe(_hdr);

// ===== Profil saya: ubah nama tampil (tanpa kata sandi) =====
function bukaProfil(){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Profil saya</h2><p>Nama ini tampil di layar dan di tanda tangan laporan yang Anda cetak.</p>
  <label>Nama lengkap<input name="nama" maxlength="60" required value="${esc(S.sesi?.nama||'')}"></label>
  <label>Nama pengguna<input value="${esc(S.sesi?.username||'')}" disabled></label>
  <div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    const nama=new FormData(d.querySelector('form')).get('nama').trim();
    if(!navigator.onLine)return pesan('Ubah profil perlu koneksi internet');
    try{const r=await api({action:'profil',token:S.sesi.token,nama});S.sesi.nama=r.nama;await simpan('sesi');render();pesan('Profil tersimpan')}
    catch(e){pesan(e.message)}};
  d.showModal();
}
document.addEventListener('click',e=>{if(S.sesi&&e.target.closest('#pengguna')&&!e.target.closest('button'))bukaProfil()});

function tampilDokumen(judul,blob,mime,nama){
  const u=URL.createObjectURL(blob),k=document.createElement('div');k.id='taut';
  const gambar=/^image\//.test(mime||''),pdf=mime==='application/pdf'||/\.pdf$/i.test(nama||'');
  k.innerHTML=`<div class="alat"><button type="button">← Kembali</button><strong>${esc(judul)}</strong><a href="${u}" download="${esc(nama||'dokumen')}">⬇️ Unduh</a></div>`+
    (gambar?`<img src="${u}" alt="${esc(judul)}" style="max-width:100%;margin:auto;object-fit:contain">`:pdf?`<iframe src="${u}" title="${esc(judul)}"></iframe>`:'<p style="padding:16px">Tekan Unduh untuk membuka dokumen ini.</p>');
  k.querySelector('button').onclick=()=>{URL.revokeObjectURL(u);k.remove()};document.body.append(k);
}
async function bukaLokal(judul,url){
  try{const r=await fetch(url);if(!r.ok)throw Error('belum');const blob=await r.blob();tampilDokumen(judul,blob,blob.type||(/\.pdf$/i.test(url)?'application/pdf':''),url.split('/').pop())}
  catch(e){pesan('Dokumen belum bisa dibuka. Coba lagi saat ada internet.')}
}
// Penyimpanan data: layar muncul saat mengirim ke database
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function muatKirim(on,teks){
  let k=$('#kirim');if(!on){k?.remove();return}
  if(!k){k=document.createElement('div');k.id='kirim';k.setAttribute('role','status');document.body.append(k)}
  k.innerHTML=`<img src="${LOGO_KOP}" alt=""><p>${esc(teks)}</p>`;
}
const _antreAsli=antre;
antre=async function(sheet,op,d,base){
  muatKirim(true,'Menyimpan...');
  try{
    await _antreAsli(sheet,op,d,base);
    const id=S.queue.at(-1)?.client_tx_id;
    if(!id||!navigator.onLine){muatKirim(true,'Tersimpan di ponsel. Akan dikirim saat ada internet.');await sleep(900);return}
    muatKirim(true,'Mengirim ke database...');
    let n=0;while(S.queue.some(q=>q.client_tx_id===id)&&n++<150)await sleep(200);
    muatKirim(true,S.queue.some(q=>q.client_tx_id===id)?'Masih antre, akan dikirim otomatis':'Tersimpan di database ✓');
    await sleep(600);
  }finally{muatKirim(false)}
};

// Font dan mode slogan
const FONT_SLOGAN={tegak:['Tegak bersambung (standar, mudah dibaca)','"Helvetica Neue",Arial,sans-serif'],serif:['Serif berkaki','Georgia,"Times New Roman",serif'],sambung:['Tulisan sambung (kursif)','"Segoe Script","Brush Script MT","Lucida Handwriting",cursive'],tebal:['Tebal dan jelas','"Arial Black",Arial,sans-serif']};
function fontSlogan(){
  const t=S.publik?.tampil||{},f=t.sfont||'tegak',m=t.smode||'diam';
  return `<h2>Font dan mode slogan</h2><div class="kartu"><label>Model font<select id="sfont">${Object.entries(FONT_SLOGAN).map(([k,v])=>`<option value="${k}" ${k===f?'selected':''}>${esc(v[0])}</option>`).join('')}</select></label>
  <label>Mode tampilan<select id="smode"><option value="diam" ${m==='diam'?'selected':''}>Diam</option><option value="berjalan" ${m==='berjalan'?'selected':''}>Teks berjalan</option></select></label>
  <div class="aksi">${tombol('💾 Simpan font dan mode',async()=>{await ubahTampilan('slogan_font',$('#sfont').value);await ubahTampilan('slogan_mode',$('#smode').value)})}</div></div>`;
}
function pasangSlogan(){
  const el=$('#slogan');if(!el)return;
  const t=S.publik?.tampil||{},teks=`“${t.slogan||SLOGAN}”`,f=FONT_SLOGAN[t.sfont]||FONT_SLOGAN.tegak,berjalan=t.smode==='berjalan';
  el.style.fontFamily=f[1];el.classList.toggle('jalan-wrap',berjalan);
  el.innerHTML=berjalan?`<span class="jalan">${esc(teks)}</span>`:esc(teks);
}

// Klik kalender: pengingat agenda terdekat (undangan dan kegiatan)
function agendaTerdekat(){
  const now=Date.now(),c=[];
  (S.publik?.info||[]).forEach(i=>{if(i.jenis==='Undangan'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(i.waktu_acara||'')){c.push({t:Date.parse(i.waktu_acara+':00+07:00'),judul:i.judul,lokasi:i.lokasi,jenis:'Undangan'})}});
  (S.publik?.agenda||[]).forEach(a=>{if(/^\d{4}-\d\d-\d\d$/.test(a.tanggal||'')){c.push({t:Date.parse(a.tanggal+'T00:00:00+07:00'),judul:a.kegiatan,lokasi:a.lokasi,jenis:'Kegiatan',harian:true})}});
  return c.filter(x=>x.t+(x.harian?86400000:0)>now).sort((a,b)=>a.t-b.t)[0]||null;
}
function ketWaktu(x){
  const opsi={timeZone:'Asia/Jakarta',weekday:'long',day:'numeric',month:'long',year:'numeric'};
  if(x.harian)return new Date(x.t).toLocaleDateString('id-ID',opsi);
  return new Date(x.t).toLocaleString('id-ID',{...opsi,hour:'2-digit',minute:'2-digit'})+' WIB';
}
function sisaKata(t){
  const s=Math.floor((t-Date.now())/1000);
  if(s<=0)return 'Sedang berlangsung';
  const hari=Math.floor(s/86400),jam=Math.floor(s%86400/3600),mnt=Math.floor(s%3600/60),det=s%60;
  const dua=n=>String(n).padStart(2,'0');
  return hari>0?`Tinggal ${hari} hari ${jam} jam lagi`:`Tinggal ${jam} jam ${dua(mnt)} menit ${dua(det)} detik lagi`;
}
let pengingatTimer=null;
document.addEventListener('click',e=>{
  if(!e.target.closest('#kalender'))return;
  const x=agendaTerdekat(),d=$('#dialog');d.returnValue='';d.onclose=()=>{clearInterval(pengingatTimer)};
  d.innerHTML=`<form method="dialog"><h2>Jangan lupa ada agenda terdekat</h2>${x?`<p><strong>${esc(x.judul)}</strong></p><p class="hitung" id="hitung">${esc(sisaKata(x.t))}</p><p>${esc(ketWaktu(x))}${x.lokasi?'<br>'+esc(x.lokasi):''}</p><p><small>${x.jenis==='Undangan'?'Undangan':'Kegiatan RT'}</small></p>`:'<p>Belum ada agenda yang akan datang.</p>'}<div class="aksi"><button>Tutup</button></div></form>`;
  d.showModal();
  if(x){clearInterval(pengingatTimer);pengingatTimer=setInterval(()=>{const el=$('#hitung');if(el)el.textContent=sisaKata(x.t)},1000)}
});

// Halaman Pengaturan: font slogan di atas
const _tampMercy2=halamanTampilan;
halamanTampilan=function(){return _tampMercy2().replace('<h2>Tombol footer (4)</h2>',fontSlogan()+'<h2>Tombol footer (4)</h2>')};

// Jalankan
const _render15b=render;
render=function(){_render15b();pasangIkon();pasangSlogan()};
pasangModel(localStorage.getItem('model')||'elegance');
