const API_BASE_URL='https://script.google.com/macros/s/AKfycbydMxxvENc-0PEKMV6H8W2PpUZFVsM3XNNYPKeQEkxpSP6VYRkzS3__E58ZTxn0qk9dtA/exec';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
const uid=()=>crypto.randomUUID();
const hari=()=>new Date().toLocaleDateString('sv');
let S={sesi:null,cache:null,queue:[],publik:null},halaman='publik',tabel=false;

// Jika IndexedDB diblokir (mode pratinjau), pakai memori sementara
const mem=new Map();
let db;
try{db=new Promise((ok,no)=>{const r=indexedDB.open('rt13',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=no}).catch(()=>null)}catch{db=Promise.resolve(null)}
const idb=async(k,v)=>{const d=await db;if(!d){if(v!==undefined)mem.set(k,v);return mem.get(k)}
  return new Promise(ok=>{const t=d.transaction('kv','readwrite'),s=t.objectStore('kv'),r=v===undefined?s.get(k):s.put(v,k);t.oncomplete=()=>ok(r.result)})};
const simpan=k=>idb(k,S[k]);
const GALAT_KONEKSI='Tidak bisa terhubung ke server. Periksa: (1) alamat di API_BASE_URL berakhiran /exec, (2) deployment Aplikasi web diatur Siapa saja, (3) internet aktif. Ketuk Tes koneksi di Pengaturan Tampilan.';
const api=async b=>{
  let res;
  try{res=await fetch(API_BASE_URL,{method:'POST',body:JSON.stringify(b)})}
  catch(e){throw Error(GALAT_KONEKSI)}
  let r;
  try{r=await res.json()}
  catch(e){throw Error('Server menjawab dengan halaman yang salah. Periksa deployment: akses harus Siapa saja.')}
  if(r.error)throw Error(r.error);
  return r};
async function tesKoneksi(){
  try{const r=await api({action:'ping'});pesan('Server tersambung ✓ ('+(r.versi||'')+')')}
  catch(e){pesan(e.message)}
}
const pesan=t=>{$('#pesan').textContent=t;clearTimeout(pesan.t);pesan.t=setTimeout(()=>$('#pesan').textContent='',6000)};

function status(){const n=S.queue.length,el=$('#status'),t=!navigator.onLine?`Luring, ${n} antrean`:n?`Menunggu sinkronisasi: ${n} data`:'Daring';
  el.className=navigator.onLine?'hijau':'merah';el.title=t;el.setAttribute('aria-label',t);el.textContent=n||'';$('#sinkron').hidden=!S.sesi||!n}

let sibuk=false;
async function sinkron(){
  if(sibuk||!navigator.onLine||!API_BASE_URL.startsWith('http'))return;sibuk=true;
  const awal=new Set(S.queue.map(q=>q.client_tx_id));let sukses=false,sisa=false,berubah=false;
  try{
    // kiriman publik
    for(const it of S.queue.filter(q=>q.publik)){await api({action:'kirim',...it});S.queue=S.queue.filter(q=>q!==it);await simpan('queue')}
    if(S.sesi&&!S.sesi.wajib){
      const milik=S.queue.filter(q=>!q.publik&&q.username===S.sesi.username),items=milik.slice(0,40);sisa=milik.length>items.length;
      if(items.length){
        const {results}=await api({action:'sync',token:S.sesi.token,items});
        berubah=true;const ids=results.map(r=>r.client_tx_id);S.queue=S.queue.filter(q=>!ids.includes(q.client_tx_id));await simpan('queue');
        const gagal=results.filter(r=>!r.ok);if(gagal.length)pesan('Ditolak: '+gagal.map(g=>g.msg).join('; '));
      }
    }
    // ambil data pengurus dan publik bersamaan
    const [c,p]=await Promise.all([S.sesi&&!S.sesi.wajib?api({action:'pull',token:S.sesi.token}):null,api({action:'publik'})]);
    if(c&&S.sesi){if(JSON.stringify(c)!==JSON.stringify(S.cache))berubah=true;S.cache=c;await simpan('cache')}
    if(JSON.stringify(p)!==JSON.stringify(S.publik))berubah=true;S.publik=p;await simpan('publik');sukses=true;
  }catch(e){if(e.message==='GANTI_SANDI'&&S.sesi)S.sesi.wajib=true;else pesan(e.message==='SESI_HABIS'?'Sesi habis. Ketuk logo 2 kali untuk masuk lagi. Antrean tetap tersimpan.':e.message)}
  sibuk=false;status();if(berubah||!S.cache)render();
  if(sukses&&(sisa||S.queue.some(q=>!awal.has(q.client_tx_id))))sinkron();
}

// data tembolok + antrean luring
function data(n){
  const m=new Map((S.cache?.data[n]||[]).map(r=>[r.id,r]));
  S.queue.filter(q=>q.sheet===n&&!q.publik&&q.op!=='program').forEach(q=>m.set(q.data.id,{...m.get(q.data.id),...q.data,luring:true,...((q.op==='batal'||q.op==='hapus')&&{status_batal:'TRUE'})}));
  return [...m.values()].filter(r=>String(r.status_batal).toUpperCase()!=='TRUE');
}
const kepala=()=>data('Data_Warga').filter(r=>String(r.is_kepala_keluarga).toUpperCase()==='TRUE');
const atur=k=>data('Pengaturan').find(r=>r.kunci===k)?.nilai||(k==='tarif_c1'?1000:k==='tarif_jimpitan'?30000:'');

const GRUP={'Administrasi':'Data_Warga,Pengumuman,Notulen,Pengajuan_Surat,Template_Surat,Aspirasi_Warga',
  'Bendahara':'Kas_Utama,Rekap_Bulanan,Kategori_Kas,Formula_Alokasi_Jimpitan,Riwayat_Alokasi_Jimpitan',
  'Sosial & Santunan':'Kas_Sosial,Peserta_Pangrupiloyo,Kas_Pangrupiloyo,Peserta_Pepadang,Kas_Rukun_Pepadang,Kas_C1_Peduli,Kas_Peduli,Kas_Tali_Asih',
  'Arisan':'Peserta_Arisan,Kas_Arisan',
  'Ronda & Jimpitan':'Wajib_Ronda,Kas_Jimpitan,Setoran_Ronda',
  'Kegiatan & Pembangunan':'Agenda_Acara,Kas_Acara,Kas_Budaya,Kas_Pembangunan',
  'UMKM & Perlengkapan':'Data_UMKM,Inventaris_RT,Peminjaman_Aset',
  'Sistem':'Users,Audit_Log,Pengaturan'};
const PAKET='SUPER_ADMIN,ADMIN_SEKRETARIS,BENDAHARA,DIV_C1_PEDULI,DIV_ARISAN,DIV_SOSIAL,DIV_PANGRUPILOYO,DIV_RUKUN_PEPADANG,DIV_PEMBANGUNAN,DIV_RONDA_JIMPITAN,DIV_AGENDA_ACARA,DIV_UMKM,DIV_BUDAYA,DIV_PERLENGKAPAN';
const PROGRAM={Peserta_Pangrupiloyo:'Pangrupiloyo',Peserta_Pepadang:'Rukun Pepadang',Peserta_C1:'C1 Peduli',Peserta_Arisan:'Arisan',Wajib_Ronda:'Ronda / Jimpitan'};
const nama=n=>namaTampil(n);
function ceklis(nilai){
  const a=String(nilai||'').split(','),box=v=>`<label class="cek"><input type="checkbox" name="peran" value="${v}" ${a.includes(v)?'checked':''}> ${nama(v)}</label>`;
  const grup=(j,l)=>`<details class="grup" ${l.some(v=>a.includes(v))?'open':''}><summary>${j}</summary>${l.map(box).join('')}</details>`;
  return '<fieldset><legend>Menu yang bisa diakses</legend>'+Object.entries(GRUP).map(([j,l])=>[j,l.split(',').filter(v=>v!=='Users'&&v!=='Audit_Log')]).map(x=>grup(...x)).join('')+grup('Paket peran (opsional)',PAKET.split(','))+'</fieldset>';
}
function ikut(h,sheet){
  const q=S.queue.filter(q=>q.op==='program'&&q.data.id===h.id&&q.data.program===sheet).pop();
  return q?q.data.ikut:data(sheet).some(r=>r.no_kk===h.no_kk&&r.status==='Aktif');
}
function programKK(h,bisa){
  return `<fieldset><legend>Kepesertaan program</legend>${Object.entries(PROGRAM).map(([sh,j])=>`<label class="cek"><input type="checkbox" data-prog="${sh}" data-id="${esc(h.id)}" ${ikut(h,sh)?'checked':''} ${bisa&&!h.luring?'':'disabled'}> ${j}</label>`).join('')}</fieldset>`;
}
const PILIH={jenis_kelamin:['Laki-laki','Perempuan'],is_kepala_keluarga:['FALSE','TRUE'],aktif:['TRUE','FALSE'],is_pinned:['FALSE','TRUE'],tampil:['TRUE','FALSE']};
function opsi(n,k){
  if(k==='jenis')return n==='Pengumuman'?['Undangan','Informasi','Berita Duka']:n==='Kategori_Kas'?['MASUK','KELUAR']:n==='Kas_Rukun_Pepadang'?['MASUK','KELUAR','KASUS','TAGIHAN']:n.startsWith('Kas_')?['MASUK','KELUAR']:null;
  if(k==='status')return n==='Pengumuman'?['TAYANG','DRAF']:n.startsWith('Peserta')||n==='Wajib_Ronda'?['Aktif','Nonaktif']:n==='Rekap_Bulanan'?['BUKA','TUTUP']:/Surat|Aspirasi/.test(n)?['Baru','Diproses','Selesai','Ditolak']:null;
  if(k==='kategori'&&n==='Kas_Utama')return ['',...data('Kategori_Kas').map(r=>r.nama)];
  return PILIH[k]||null;
}
function form(n,awal={},op='add'){
  const cols=[...S.cache.meta[n].cols];if(n==='Users')cols.push('password');
  const d=$('#dialog');
  d.innerHTML=`<form method="dialog"><h2>${esc(namaTampil(n))}</h2>${cols.map(k=>{
    const v=awal[k]??(k==='tanggal'?hari():''),o=opsi(n,k);
    const t=k==='waktu_acara'?'datetime-local':/^tanggal/.test(k)?'date':k==='password'?'password':/nominal|jumlah|potongan/.test(k)?'number':'text';
    if(n==='Users'&&k==='peran')return ceklis(v);
    if(k==='nama_kepala')return '';
    if(k==='no_kk'&&n!=='Data_Warga')return `<label>Kepala Keluarga<select name="no_kk"><option value="">-</option>${kepala().map(h=>`<option value="${esc(h.no_kk)}" ${h.no_kk===v?'selected':''}>${esc(h.nama+' '+samar(h.no_kk))}</option>`).join('')}</select></label>`;
    return `<label>${k.replace(/_/g,' ')}${o?`<select name="${k}">${o.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select>`
    :/isi|pesan|keterangan|tanggapan|rincian|keperluan|deskripsi|peran/.test(k)?`<textarea name="${k}">${esc(v)}</textarea>`:`<input type="${t}" name="${k}" value="${esc(v)}">`}</label>`}).join('')}
    <div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>Tutup</button></div></form>`;
  d.returnValue='';
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    const fd=new FormData(d.querySelector('form')),isi=Object.fromEntries(fd);
    if(n==='Users'){isi.peran=fd.getAll('peran').join(',');if(!isi.peran)return pesan('Pilih minimal satu menu')}
    if(n==='Users'&&!navigator.onLine)return pesan('Akun hanya bisa dikelola saat daring');
    await antre(n,op,{...isi,id:awal.id||uid()},awal.diperbarui_pada)};
  d.showModal();
}
async function antre(sheet,op,d,base){
  S.queue.push({client_tx_id:uid(),waktu:new Date().toISOString(),username:S.sesi.username,peran:S.sesi.peran,sheet,op,data:d,base});
  await simpan('queue');pesan(navigator.onLine?'Disimpan, sedang dikirim':'Tersimpan Luring');render();sinkron();
}

function statusKK(n,kk,bln,kasus){
  const k=data(n).filter(r=>r.no_kk===kk),jml=f=>k.filter(f).reduce((s,r)=>s+Number(r.nominal),0);
  let due,paid;
  if(n==='Kas_Rukun_Pepadang'){const f=r=>!kasus||r.kasus_id===kasus;due=jml(r=>r.jenis==='TAGIHAN'&&f(r));paid=jml(r=>r.jenis==='MASUK'&&f(r))}
  else{const sekali=n==='Kas_Pangrupiloyo';paid=jml(r=>r.jenis==='MASUK'&&(sekali||r.periode===bln));
    due=sekali?25000:Number(atur('tarif_'+n.split('_')[1].toLowerCase()));if(!paid)return{s:'Belum Lunas',paid,due,luring:false}}
  return{s:paid>=due?'Lunas':paid?'Kurang Bayar':'Belum Lunas',paid,due,luring:k.some(r=>r.luring)};
}

let F={q:'',s:'Semua',bln:hari().slice(0,7),kasus:''};
const IURAN=['Kas_Pangrupiloyo','Kas_Rukun_Pepadang','Kas_C1_Peduli','Kas_Arisan','Kas_Jimpitan'];
function daftarIuran(n){
  return kepala().filter(h=>n!=='Kas_C1_Peduli'||punyaC1(h)).filter(h=>!/C1_Peduli|Rukun_Pepadang/.test(n)||!data(n==='Kas_C1_Peduli'?'Peserta_C1':'Peserta_Pepadang').some(p=>p.no_kk===h.no_kk&&p.status==='Nonaktif')).map(h=>{const agt=data('Data_Warga').filter(r=>r.no_kk===h.no_kk);return{h,agt,st:statusKK(n,h.no_kk,F.bln,F.kasus)}})
  .filter(x=>(!F.q||x.h.no_kk.slice(-4)===F.q||x.agt.some(a=>a.nama.toLowerCase().includes(F.q.toLowerCase())))
    &&(F.s==='Semua'||(F.s==='Tersimpan Luring'?x.st.luring:x.st.s===F.s)));
}
const samar=k=>String(k).startsWith('9999')?'belum diisi':k.slice(0,6)+'****'+k.slice(-4);
const wa=(no,t)=>window.open(`https://wa.me/${String(no||'').replace(/\D/g,'').replace(/^0/,'62')}?text=${encodeURIComponent(t)}`);
function cetak(html){let c=$('#cetak');if(!c){c=document.createElement('div');c.id='cetak';document.body.append(c)}
  c.innerHTML=`<div class="kop"><h2>RUKUN TETANGGA 13 / RUKUN WARGA 03</h2><p>KELURAHAN KRICAK, KEMANTREN TEGALREJO, KOTA YOGYAKARTA</p></div>${html}`;print()}
function unduh(f){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}
function buatPDF(baris){
  const t=x=>String(x).replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&'),hal=[];
  for(let i=0;i<baris.length;i+=48)hal.push(baris.slice(i,i+48));
  const o=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${hal.length}/Kids[${hal.map((_,i)=>4+i*2+' 0 R').join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Courier>>'];
  hal.forEach((h,i)=>{const c=`BT /F1 9 Tf 15 TL 40 800 Td ${h.map(x=>`(${t(x)}) Tj T*`).join(' ')} ET`;
    o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R>>>>/Contents ${5+i*2} 0 R>>`,`<</Length ${c.length}>>stream\n${c}\nendstream`)});
  let p='%PDF-1.4\n';const off=o.map((x,i)=>{const a=p.length;p+=`${i+1} 0 obj\n${x}\nendobj\n`;return a});
  const xr=p.length;p+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${off.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
  return new File([p],'laporan-rt13.pdf',{type:'application/pdf'});
}
async function kirimPDF(baris,ringkas){
  const f=buatPDF(baris);
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:ringkas})}catch{}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();wa('',ringkas);
}
function surat(r){
  const tpl=data('Template_Surat').filter(t=>t.isi&&(!t.nama||t.nama==='Surat'||!/Undangan|Berita Duka/.test(t.nama))).pop();
  if(tpl){const v={...r,nama_ketua_rw:atur('nama_ketua_rw'),nama_pengurus_rt:(atur('nama_ketua_rt')||atur('nama_pengurus_rt'))};
    return cetak(`<div style="white-space:pre-wrap">${esc(tpl.isi).replace(/\{\{(\w+)\}\}/g,(m,k)=>esc(v[k]))}</div>`)}cetak(`<h3 style="text-align:center">SURAT PENGANTAR / KETERANGAN<br>Nomor: ${esc(r.nomor_surat)}</h3><p>Pengurus RT 13 / RW 03 Kelurahan Kricak menerangkan bahwa:</p>
<p>Nama Lengkap: ${esc(r.nama_pemohon)}<br>Tempat / Tanggal Lahir: ${esc(r.ttl_pemohon)}<br>Jenis Kelamin: ${esc(r.jenis_kelamin)}<br>Nomor KK / NIK: ${esc(r.no_kk_atau_nik)}<br>Alamat Domisili: ${esc(r.alamat_domisili)}</p>
<p>Yang bersangkutan benar berdomisili di lingkungan RT 13 / RW 03. Surat ini diterbitkan untuk keperluan ${esc(r.keperluan_surat)}.</p><p>Yogyakarta, ${esc(r.tanggal_terbit)}</p>
<div class="ttd"><div>Mengetahui,<br>Ketua RT 13<br><br><br>( ${esc(atur('nama_ketua_rt')||atur('nama_pengurus_rt'))} )</div><div><br>Sekretaris<br><br><br>( ${esc(atur('nama_sekretaris'))} )</div></div>`)}

function alokasi(){
  const f=data('Formula_Alokasi_Jimpitan').sort((a,b)=>a.diperbarui_pada?.localeCompare(b.diperbarui_pada)).pop();if(!f)return null;
  const total=data('Kas_Jimpitan').filter(r=>r.jenis==='MASUK'&&r.periode===F.bln).reduce((s,r)=>s+Number(r.nominal),0);
  const pkk=Number(f.potongan_pkk),sisa=Math.max(0,total-pkk);
  return{total,pkk,hasil:f.rincian.split(',').map(x=>{const[a,p]=x.split(':');return[a.trim(),Number(p),Math.round(sisa*p/100)]})};
}

const tombol=(t,f,cls='')=>{const i=aksi.push(f)-1;return`<button class="${cls}" data-a="${i}">${t}</button>`};
let aksi=[];
const isSuper=()=>S.sesi?.peran.split(',').map(x=>x.trim()).includes('SUPER_ADMIN');
const usulan=(n,id)=>{const u=data('Audit_Log').filter(r=>r.aksi==='PERLU_TINJAUAN'&&r.detail.startsWith(n+' ')&&r.detail.includes(id)).pop();return u?'Versi baru: '+u.detail.slice(n.length+1):''};
let rinci=false;
function centang(n){
  const m=S.cache.meta[n],L=daftarIuran(n),sudah=L.filter(x=>x.st.s==='Lunas').length;
  const tarif=n==='Kas_Pangrupiloyo'?25000:n==='Kas_Rukun_Pepadang'?15000:Number(atur('tarif_'+n.split('_')[1].toLowerCase()));
  let h=`<h2>${nama(namaTampil(n).replace('Kas ',''))}: catat pembayaran</h2><div class="alat"><input id="cari" placeholder="Cari nama atau 4 digit KK" value="${esc(F.q)}">`;
  if(n!=='Kas_Rukun_Pepadang')h+=`<input id="bln" type="month" value="${F.bln}" aria-label="Bulan">`;
  h+=tombol('Rincian & laporan',()=>{rinci=true;render()})+`</div><p><strong>Sudah ${sudah} dari ${L.length} KK</strong>${tarif?` · ${rp(tarif)} per ${n==='Kas_Rukun_Pepadang'?'kasus, per KK':'KK'}`:' · isi tarif di menu Pengaturan agar bisa dicentang'}</p><div class="daftar">`;
  h+=L.map(({h:k,st})=>{
    const lunas=st.s==='Lunas',kurang=Math.max(0,(st.due||0)-st.paid),bisa=m.w&&(lunas||kurang>0);
    const i=aksi.push(el=>bayar(n,k,kurang,el))-1;
    return `<label class="baris ${lunas?'sudah':''}"><input type="checkbox" data-bayar="${i}" ${lunas?'checked':''} ${bisa?'':'disabled'}><span>${esc(k.nama)}<small>${samar(k.no_kk)}${n==='Kas_Rukun_Pepadang'&&kurang?' · tagihan '+rp(kurang):''}${st.paid&&!lunas?' · baru '+rp(st.paid):''}${st.luring?' · belum terkirim':''}${n==='Kas_Rukun_Pepadang'&&!st.due?' · tidak ada tagihan':''}</small></span></label>`}).join('');
  return h+(L.length?'</div>':'Belum ada Kepala Keluarga. Tambahkan di Data Warga.</div>');
}
async function bayar(n,k,kurang,el){
  if(el.checked)return antre(n,'add',{id:uid(),tanggal:hari(),periode:F.bln,no_kk:k.no_kk,kasus_id:F.kasus,jenis:'MASUK',nominal:kurang});
  // lepas centang = batalkan pembayaran, perlu konfirmasi
  const baris=el.closest('label');
  if(!baris.dataset.yakin){baris.dataset.yakin=1;el.checked=true;return pesan('Ketuk sekali lagi untuk membatalkan pembayaran '+k.nama)}
  const kena=data(n).filter(r=>r.no_kk===k.no_kk&&r.jenis==='MASUK'&&(n==='Kas_Pangrupiloyo'||(n==='Kas_Rukun_Pepadang'?!F.kasus||r.kasus_id===F.kasus:r.periode===F.bln)));
  if(sibuk&&kena.some(r=>r.luring)){el.checked=true;return pesan('Sedang dikirim, coba lagi sebentar')}
  for(const r of kena){
    const baru=S.queue.find(q=>q.sheet===n&&q.op==='add'&&q.data.id===r.id);
    if(baru){S.queue=S.queue.filter(q=>q.data?.id!==r.id);await simpan('queue');render()}
    else await antre(n,'batal',{id:r.id},r.diperbarui_pada);
  }
}
function wargaKK(){
  const m=S.cache.meta.Data_Warga,q=F.q.toLowerCase(),grup=new Map();
  data('Data_Warga').forEach(r=>grup.set(r.no_kk,[...(grup.get(r.no_kk)||[]),r]));
  const L=[...grup].filter(([kk,a])=>!q||kk.slice(-4)===q||a.some(r=>String(r.nama).toLowerCase().includes(q)));
  return `<h2>Data Warga: ${grup.size} KK, ${data('Data_Warga').length} jiwa</h2><div class="alat"><input id="cari" placeholder="Cari nama atau 4 digit KK" value="${esc(F.q)}">${m.w?tombol('➕ KK Baru',()=>form('Data_Warga',{is_kepala_keluarga:'TRUE',hubungan:'Kepala Keluarga'})):''}</div><div class="kisi">`+
  L.map(([kk,a])=>{const h=a.find(r=>r.is_kepala_keluarga==='TRUE')||a[0];return `<details class="kartu" data-k="kk${esc(kk)}"><summary><b>${esc(h.nama)}</b>KK ${samar(kk)} · ${a.length} jiwa${kk.startsWith('9999')?' · ⚠️ No. KK perlu diisi':''}</summary><p>${esc(h.alamat)}</p>${a.map(r=>`<div class="anggota"><span>${esc(r.nama)}<small> ${esc(r.hubungan)}</small></span>${m.w?tombol('✏️',()=>form('Data_Warga',r,'update'))+tombol('🗑️',e=>{if(e.textContent==='Yakin?')antre('Data_Warga','batal',{id:r.id},r.diperbarui_pada);else e.textContent='Yakin?'}):''}</div>`).join('')}
  ${m.w?tombol('➕ Tambah Anggota',()=>form('Data_Warga',{no_kk:kk,alamat:h.alamat,status_kependudukan:h.status_kependudukan,is_kepala_keluarga:'FALSE'})):''}</details>`}).join('')+'</div>';
}
function lembar(n){
  if(n==='Data_Warga')return wargaKK();
  const m=S.cache.meta[n],iuran=IURAN.includes(n);
  if(iuran&&!rinci)return centang(n);
  let h=`<h2>${namaTampil(n)}</h2><div class="alat"><input id="cari" placeholder="Cari nama atau 4 digit KK" value="${esc(F.q)}">`;
  if(iuran)h+=`<select id="fs">${['Semua','Lunas','Belum Lunas','Kurang Bayar','Tersimpan Luring'].map(x=>`<option ${x===F.s?'selected':''}>${x}</option>`).join('')}</select>`;
  if(iuran||n==='Formula_Alokasi_Jimpitan')h+=`<input id="bln" type="month" value="${F.bln}">`;
  if(n==='Kas_Rukun_Pepadang')h+=`<select id="kasus"><option value="">Semua kasus</option>${data(n).filter(r=>r.jenis==='KASUS').map(r=>`<option value="${esc(r.id)}" ${r.id===F.kasus?'selected':''}>${esc(r.tanggal+' '+r.keterangan)}</option>`).join('')}</select>`;
  const inbox=n==='Pengajuan_Surat'||n==='Aspirasi_Warga';
  if(inbox)h+=`<select id="fs">${['Semua','Baru','Diproses','Selesai','Ditolak'].map(x=>`<option ${x===F.s?'selected':''}>${x}</option>`).join('')}</select>`;
  if(iuran)h+=tombol('Kembali ke centang',()=>{rinci=false;render()},'aktif');
  h+=tombol(tabel?'Mode Kartu':'Mode Tabel',()=>{tabel=!tabel;render()});
  if(m.w)h+=tombol('Tambah data',()=>form(n,n.startsWith('Kas_')?{jenis:'MASUK',periode:F.bln}:{}));
  if(iuran){
    const L=daftarIuran(n),tot=L.reduce((s,x)=>s+x.st.paid,0),judul=`${namaTampil(n)}, periode ${F.bln}, filter ${F.s}`;
    h+=tombol('Buat Laporan PDF',()=>cetak(`<h3>${esc(judul)}</h3><table><tr><th>Nomor KK<th>Kepala Keluarga<th>Status<th>Dibayar</tr>${L.map(x=>`<tr><td>${samar(x.h.no_kk)}<td>${esc(x.h.nama)}<td>${x.st.s}<td>${rp(x.st.paid)}</tr>`).join('')}<tr><th colspan="3">Total<th>${rp(tot)}</tr></table>`));
    h+=tombol('Kirim PDF ke WhatsApp',()=>kirimPDF(['RUKUN TETANGGA 13 / RUKUN WARGA 03','Kricak, Tegalrejo, Yogyakarta','',judul,'',...L.map(x=>`${samar(x.h.no_kk)} ${x.h.nama.slice(0,28).padEnd(28)} ${x.st.s} ${rp(x.st.paid)}`),'','Total '+rp(tot)],`${judul}. ${L.length} KK, total ${rp(tot)}`));
    h+=`</div><div class="kisi ${tabel?'tabel':''}">`+L.map(({h:k,agt,st})=>`<article class="kartu"><b>${esc(k.nama)}</b><div>${samar(k.no_kk)}</div><span class="lencana ${st.s.split(' ')[0]}">${st.s}</span>${st.luring?' Tersimpan Luring':''}
      <details><summary>Lihat Anggota KK (${agt.length})</summary>${agt.map(a=>esc(a.nama+' ('+a.hubungan+')')).join('<br>')}</details><div class="aksi">
      ${m.w?tombol('Catat Bayar',()=>form(n,{no_kk:k.no_kk,jenis:'MASUK',periode:F.bln,kasus_id:F.kasus,nominal:st.due?Math.max(0,st.due-st.paid):''})):''}
      ${tombol('Lihat Status',()=>pesan(data(n).filter(r=>r.no_kk===k.no_kk).map(r=>`${r.periode} ${r.jenis} ${rp(r.nominal)}`).join('; ')||'Belum ada riwayat'))}
      ${tombol('Pengingat WA',()=>wa(k.no_wa,`Yth. ${k.nama}, pengingat iuran ${namaTampil(n).replace('Kas ','').replace(/_/g,' ')}: ${st.s}. Terima kasih.`))}</div></article>`).join('')+'</div><h2>Semua transaksi</h2>';
  }else h+='</div>';
  const al=/Alokasi/.test(n)&&alokasi();
  if(al){h+=`<article class="kartu">Jimpitan ${F.bln}: <b>${rp(al.total)}</b>, Kas PKK ${rp(Math.min(al.total,al.pkk))}<br>${al.hasil.map(x=>`${esc(x[0])} ${x[1]}%: ${rp(x[2])}`).join('<br>')}
    ${al.total<al.pkk?'<p class="lencana Belum">Pemasukan di bawah potongan PKK. Pembagian ditahan sampai dikonfirmasi Bendahara.</p>':''}<div class="aksi">
    ${tombol('Cetak alokasi',()=>cetak(`<h3>Alokasi Jimpitan ${F.bln}</h3><p>Total ${rp(al.total)}, Kas PKK ${rp(Math.min(al.total,al.pkk))}</p><table>${al.hasil.map(x=>`<tr><td>${esc(x[0])}<td>${x[1]}%<td>${rp(x[2])}</tr>`).join('')}</table>`))}
    ${S.cache.meta.Riwayat_Alokasi_Jimpitan?.w?tombol(al.total<al.pkk?'Konfirmasi dan simpan':'Simpan ke riwayat',()=>antre('Riwayat_Alokasi_Jimpitan','add',{id:uid(),periode:F.bln,total:al.total,potongan_pkk:al.pkk,hasil:al.hasil.map(x=>x[0]+':'+x[2]).join(', ')})):''}</div></article>`}
  if(n.startsWith('Kas_'))h+='<div class="alat">'+(iuran?'':'<input id="bln" type="month" value="'+F.bln+'">')+tombol('PDF rincian kas bulan ini',()=>{
    const L=data(n).filter(r=>r.periode===F.bln&&(r.jenis==='MASUK'||r.jenis==='KELUAR')),t=j=>L.filter(r=>r.jenis===j).reduce((x,r)=>x+Number(r.nominal),0);
    kirimPDF(['RUKUN TETANGGA 13 / RUKUN WARGA 03','',`Rincian ${nama(n)} periode ${F.bln}`,'',...L.map(r=>`${r.tanggal} ${r.jenis.padEnd(6)} ${rp(r.nominal).padStart(14)} ${String(r.keterangan||r.kategori||'').slice(0,42)}`),'',`Masuk ${rp(t('MASUK'))}  Keluar ${rp(t('KELUAR'))}`],`Rincian ${nama(n)} ${F.bln}`)})+'</div>';
  if(n==='Rekap_Bulanan')h+='<article class="kartu"><h2>Saldo semua subkas</h2>'+Object.keys(S.cache.data).filter(k=>k.startsWith('Kas_')&&k!=='Kas_Utama').map(k=>`${nama(k.slice(4))}: ${rp(data(k).reduce((s,r)=>s+(r.jenis==='MASUK'?1:r.jenis==='KELUAR'?-1:0)*r.nominal,0))}`).join('<br>')+'</article>';
  const q=F.q.toLowerCase();
  h+=`<div class="kisi ${tabel?'tabel':''}">`+data(n).filter(r=>!inbox||F.s==='Semua'||r.status===F.s).filter(r=>!q||Object.values(r).join(' ').toLowerCase().includes(q)).slice(-150).reverse().map(r=>`<article class="kartu">${m.cols.filter(k=>r[k]).map(k=>`<div><small>${k.replace(/_/g,' ')}:</small> ${esc(k==='no_kk'?samar(r[k]):r[k])}</div>`).join('')}${r.luring?'<span class="lencana Kurang">Tersimpan Luring</span>':''}${n==='Data_Warga'&&String(r.is_kepala_keluarga).toUpperCase()==='TRUE'?programKK(r,m.w):''}${r.status_sinkron?`<span class="lencana Belum">${esc(r.status_sinkron)}</span>`:''}<div class="aksi">
    ${m.w?tombol('✏️ Ubah',()=>form(n,r,'update'))+tombol('🗑️ Batalkan',e=>{if(e.textContent==='Yakin batalkan?')antre(n,'batal',{id:r.id},r.diperbarui_pada);else e.textContent='Yakin batalkan?'}):''}
    ${isSuper()&&r.status_sinkron?`<div>${esc(usulan(n,r.id))}</div>`+tombol('Pakai versi baru',()=>antre(n,'tinjau',{id:r.id,pakaiBaru:true}))+tombol('Pertahankan versi lama',()=>antre(n,'tinjau',{id:r.id,pakaiBaru:false})):''}
    ${isSuper()?tombol('Hapus permanen',e=>{if(e.textContent==='Yakin hapus permanen?')antre(n,'hapus',{id:r.id});else e.textContent='Yakin hapus permanen?'}):''}
    ${r.jenis==='KASUS'?tombol('Draf WA kasus',()=>wa('',`Berita duka: ${r.keterangan} (${r.tanggal}). Iuran Rukun Pepadang Rp15.000 per Kepala Keluarga peserta aktif. Terima kasih.`)):''}
    ${n==='Pengajuan_Surat'&&r.nomor_surat?tombol('Cetak surat',()=>surat(r)):''}
    ${/Surat/.test(n)&&r.no_wa?tombol('Kabari via WA',()=>wa(r.no_wa,`Pengajuan ${r.tiket}: ${r.status}. ${r.tanggapan||''}`)):''}</div></article>`).join('')+'</div>';
  return h;
}

function laporan(p,b,maks,saldo){
  const pos=Object.entries(p.pos||{}),total=k=>Object.values(p.bulanan).reduce((s,x)=>s+x[k],0);
  return `<p>Total masuk ${rp(total('MASUK'))}<br>Total keluar ${rp(total('KELUAR'))}<br><strong>Saldo ${rp(saldo)}</strong></p>
  <h3>Pos kas</h3>${pos.length?`<div class="gulir"><table><tr><th>Pos<th>Masuk<th>Keluar<th>Saldo</tr>${pos.map(([n,v])=>`<tr><td>${nama(namaTampil(n).replace('Kas ',''))}<td>${rp(v.MASUK)}<td>${rp(v.KELUAR)}<td>${rp(v.MASUK-v.KELUAR)}</tr>`).join('')}</table></div>`:'Belum ada transaksi.'}
  <h3>Per bulan</h3>${b.map(([k,v])=>`${k}<div class="bar" style="width:${v.MASUK/maks*100}%"></div>Masuk ${rp(v.MASUK)}<div class="bar k" style="width:${v.KELUAR/maks*100}%"></div>Keluar ${rp(v.KELUAR)}<br>`).join('')}`;
}
function publik(){
  const p=S.publik||{info:[],bulanan:{},agenda:[],umkm:[]},b=Object.entries(p.bulanan).sort().slice(-6);
  const maks=Math.max(1,...b.flatMap(x=>[x[1].MASUK,x[1].KELUAR])),saldo=Object.values(p.bulanan).reduce((s,x)=>s+x.MASUK-x.KELUAR,0);
  const kartu=a=>`<article class="kartu">${a}</article>`;
  const lipat=(id,judul,isi)=>`<details class="kartu lipat" data-k="${id}"><summary><h2>${judul}</h2></summary>${isi}</details>`;
  return `<div class="kisi">${lipat('Cek','Cek Tagihan & Kepesertaan',`<form id="cek"><label>Nama, No. KK, NIK, atau 4 digit akhir WA<input name="cari" required minlength="3"></label><button>🔍 Cek Status</button></form><div id="hasil"></div>`)}
  ${lipat('Ajukan','Ajukan Layanan Surat',`<form class="kirim" data-s="Pengajuan_Surat"><label>Nama pemohon<input name="nama_pemohon" required></label><label>Jenis surat<input name="jenis_surat" required></label><label>Keperluan<textarea name="keperluan_surat" required></textarea></label><label>Tanggal dibutuhkan<input type="date" name="tanggal_dibutuhkan"></label><label>Nomor WA<input name="no_wa" required></label><button>Kirim Pengajuan</button></form>`)}
  ${lipat('Laporan,','Laporan, Saran & Masukan',`<form class="kirim" data-s="Aspirasi_Warga"><label>Kategori<select name="kategori">${['Lingkungan','Keamanan','Sosial','Fasilitas Umum','Pelayanan RT'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Nama (boleh kosong)<input name="nama"></label><label>Pesan<textarea name="pesan" required></textarea></label><button>Kirim masukan</button></form>`)}
  ${lipat('Lacak','Lacak Tiket Layanan',`<form id="lacak"><label>Kode tiket<input name="tiket" required></label><button>Lacak</button></form><div id="tiket"></div>`)}
  ${lipat('Keuangan','Laporan Keuangan',laporan(p,b,maks,saldo))}
  ${Object.values(p.tautan||{}).some(Boolean)?lipat('Profil','Profil RT',[p.tautan.struktur_pengurus&&`<p style="white-space:pre-wrap">${esc(p.tautan.struktur_pengurus)}</p>`,...['adart:AD/ART','dokumentasi:Dokumentasi'].map(x=>{const[k,j]=x.split(':'),u=p.tautan['link_'+k]||'';return u.startsWith('https://')?`<p><a href="${esc(u)}" target="_blank" rel="noopener">${j}</a></p>`:''})].filter(Boolean).join('')):''}
  ${p.umkm.map(u=>kartu(`<b>${esc(u.nama_usaha)}</b><br>${esc(u.deskripsi)}<br>${esc(u.pemilik)} ${esc(u.no_wa)}`)).join('')}</div>`;
}

const SLOGAN='Bangkitkan Empati dan Peduli, Bersama Berarti dan Memberi Arti';
let ke=0,slides=[];
function geser(i){
  ke=slides.length?(i+slides.length)%slides.length:0;
  const x=slides[ke],el=$('#slide');
  el.classList.toggle('teks',!!x&&typeof x!=='string');
  if(!x){el.innerHTML='<div class="kosong">Guyub Rukun<small>RT 13 / RW 03 Kricak</small></div>';return}
  el.innerHTML=(typeof x==='string'?`<img src="${esc(x)}" alt="Foto kegiatan">`
    :`<button class="info" data-info="${ke}"><small>${esc(x.jenis||'Informasi')}</small><b>${esc(x.judul)}</b><span>${esc([waktu(x.waktu_acara),x.lokasi].filter(Boolean).join(' · '))}</span><u>Ketuk untuk baca lengkap</u></button>`)
    +(slides.length>1?`<div class="titik">${slides.map((_,j)=>`<button data-s="${j}" aria-label="Slide ${j+1}" class="${j===ke?'aktif':''}"></button>`).join('')}</div>`:'');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-info]');if(!b)return;
  const x=slides[b.dataset.info],d=$('#dialog');d.onclose=null;
  d.innerHTML=`<form method="dialog"><small>${esc(x.jenis)}</small><h2>${esc(x.judul)}</h2><p>${esc([waktu(x.waktu_acara),x.lokasi].filter(Boolean).join(' · '))}</p><p style="white-space:pre-wrap">${esc(x.isi)}</p><div class="aksi"><button>← Kembali</button><button type="button" id="pdf-info">📄 Unduh PDF</button></div></form>`;
  d.showModal();
  $('#pdf-info').onclick=()=>unduh(buatPDF(['RT 13 / RW 03 KRICAK, TEGALREJO, YOGYAKARTA','',(x.jenis||'Informasi').toUpperCase(),x.judul,[waktu(x.waktu_acara),x.lokasi].filter(Boolean).join(' - '),'',...String(x.isi||'').split('\n').flatMap(t=>t.match(/.{1,80}(\s|$)|.{1,80}/g)||[''])]));
});
const lewat=x=>(x.sampai&&x.sampai<hari())||x.jenis==='Undangan'&&Date.parse(x.waktu_acara+':00+07:00')+3600000<=Date.now();
const waktu=v=>{const d=new Date(v+':00+07:00');return /^\d{4}-.*T/.test(v)&&!isNaN(d)?d.toLocaleString('id-ID',{timeZone:'Asia/Jakarta',weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' WIB':v};
// maksimal 5 agenda terdekat menjadi slide
const agendaSlide=()=>(S.publik?.agenda||[]).filter(a=>a.tanggal>=hari()).sort((x,y)=>x.tanggal.localeCompare(y.tanggal)).slice(0,5)
  .map(a=>({jenis:'Agenda',judul:a.kegiatan,waktu_acara:new Date(a.tanggal+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),lokasi:a.lokasi,isi:''}));
const gambarSah=x=>/^data:image\/(jpeg|png);base64,/.test(x||'');
function merek(){
  const t=S.publik?.tampil||{},baru=[...(S.publik?.info||[]).filter(x=>!lewat(x)),...agendaSlide(),...(t.slides||[]).filter(gambarSah)];
  $('#slogan').textContent=`“${t.slogan||SLOGAN}”`;
  $('#logo').innerHTML=gambarSah(t.logo)?`<img src="${esc(t.logo)}" alt="">`:`<img src="${LOGO_KOP}" alt="">`;
  if(JSON.stringify(baru)!==JSON.stringify(slides)||!$('#slide').innerHTML){slides=baru;geser(0)}
}
setInterval(merek,30000); // buang undangan yang sudah lewat, juga saat luring
setInterval(()=>{if(slides.length>1&&!document.hidden&&!$('#dialog').open)geser(ke+1)},6000);
document.addEventListener('click',e=>{const b=e.target.closest('[data-s][aria-label]');if(b)geser(Number(b.dataset.s))});

async function kecilkan(file,sisi){
  const img=await createImageBitmap(file),c=document.createElement('canvas');let q=.82,out;
  do{const k=Math.min(1,sisi/Math.max(img.width,img.height));c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    out=c.toDataURL('image/jpeg',q);if(q>.5)q-=.08;else sisi*=.85}while(out.length>48000);
  return out;
}
async function ubahTampilan(kunci,nilai){
  if(!navigator.onLine)return pesan('Pengaturan tampilan perlu koneksi internet');
  try{pesan('Menyimpan...');await api({action:'tampilan',token:S.sesi.token,kunci,nilai});
    S.publik=await api({action:'publik'});await simpan('publik');render();pesan('Tampilan diperbarui')}catch(e){pesan(e.message)}
}
function halamanTampilan(){
  const t=S.publik?.tampil||{},sl=t.slides||[];
  return `<h2>Pengaturan Tampilan</h2><div class="kisi"><article class="kartu"><h2>Logo</h2><label>Ganti logo<input type="file" accept="image/*" data-unggah="logo"></label>${tombol('Pakai logo bawaan',()=>ubahTampilan('logo',''))}</article>
  <article class="kartu"><h2>Slogan</h2><label>Teks slogan<textarea id="teks-slogan" maxlength="200">${esc(t.slogan||SLOGAN)}</textarea></label>${tombol('Simpan slogan',()=>ubahTampilan('slogan',$('#teks-slogan').value.trim()))}</article>
  ${[1,2,3,4,5].map(i=>`<article class="kartu"><h2>Slide ${i}</h2>${gambarSah(sl[i-1])?`<img class="pratinjau" src="${esc(sl[i-1])}" alt="Slide ${i}">`:'<p>Kosong</p>'}<label>Unggah foto<input type="file" accept="image/*" data-unggah="slide_${i}"></label>${sl[i-1]?tombol('Hapus foto',()=>ubahTampilan('slide_'+i,'')):''}</article>`).join('')}</div>`;
}
document.addEventListener('change',async e=>{const k=e.target.dataset?.unggah,f=e.target.files?.[0];if(!k||!f)return;
  let hasil;try{hasil=await kecilkan(f,k==='logo'?192:1000)}catch{return pesan('Berkas gambar tidak bisa dibaca')}
  await ubahTampilan(k,hasil)});

function render(){
  status();merek();aksi=[];
  const isiEl=$('#isi');$('#hero').after(isiEl);
  const grupBuka=$('#menu .grup[open]')?.dataset.g,halLama=$('#menu').dataset.hal;
  const menu=S.sesi&&S.cache?Object.keys(S.cache.meta).filter(n=>S.cache.meta[n].menu&&n!=='Peserta_C1'):[];
  if(!menu.includes(halaman)&&!(halaman==='tampilan'&&isSuper()))halaman='publik';
  const grup=Object.entries(GRUP).map(([j,l])=>{const isi=l.split(',').filter(n=>menu.includes(n));
    return isi.length?`<details name="menu" class="grup" data-g="${j}" ${(grupBuka&&halLama===halaman?grupBuka===j:isi.includes(halaman))?'open':''}><summary>${j}</summary><div class="aksi">${isi.map(n=>tombol(nama(n),()=>{halaman=n;rinci=false;F.q='';F.s='Semua';F.kasus='';render()},halaman===n?'aktif':'')).join('')}</div></details>`:''}).join('');
  $('#menu').innerHTML=S.sesi?tombol('Tampilan Akses Publik',()=>{halaman='publik';render()},halaman==='publik'?'aktif':'')+grup+(isSuper()?tombol('Pengaturan Tampilan',()=>{halaman='tampilan';render()},halaman==='tampilan'?'aktif':''):'')+tombol('Keluar Akun',keluar):'';
  const buka=[...document.querySelectorAll('#isi details[open][data-k]')].map(e=>e.dataset.k);
  $('#hero').hidden=halaman!=='publik';
  const kunci=e=>(e.form.id||e.form.dataset.s)+'.'+e.name,isian=new Map([...document.querySelectorAll('#isi form [name]')].map(e=>[kunci(e),e.value]));
  $('#isi').innerHTML=halaman==='publik'?publik():halaman==='tampilan'?halamanTampilan():lembar(halaman);
  document.querySelectorAll('#isi form [name]').forEach(e=>{if(isian.get(kunci(e)))e.value=isian.get(kunci(e))});
  const penuh=!!S.sesi&&halaman!=='publik';
  document.body.classList.toggle('penuh',penuh);
  if(penuh){$('#isi').insertAdjacentHTML('afterbegin',tombol('← Kembali',()=>{halaman='publik';render()},'kembali'));if(halLama!==halaman)$('#isi').scrollTop=0}
  $('#menu').dataset.hal=halaman;
  document.querySelectorAll('#isi details[data-k]').forEach(e=>e.open=buka.includes(e.dataset.k));
}
async function keluar(){
  if(S.queue.some(q=>!q.publik))return pesan('Sinkronkan antrean dulu sebelum keluar');
  S.sesi=S.cache=null;await simpan('sesi');await simpan('cache');render();
}
function login(){
  const d=$('#dialog');
  d.innerHTML='<form method="dialog"><h2>Masuk pengurus</h2><label>Nama pengguna<input name="username"></label><label>Kata sandi<input type="password" name="password"></label><p><small>Lupa kata sandi? Hubungi petugas (Admin Utama) RT 13 untuk reset.</small></p><div class="aksi"><button value="ok">Masuk</button><button value="x">Tutup</button></div></form>';
  d.returnValue='';
  d.onclose=async()=>{if(d.returnValue!=='ok')return;try{const s=await api({action:'login',...Object.fromEntries(new FormData(d.querySelector('form')))});
    if(S.sesi?.username!==s.username){S.cache=null;await simpan('cache')}S.sesi=s;await simpan('sesi');sentuh();kilat('✅','Berhasil masuk',1200);sinkron()
  }catch(e){if(/salah/.test(e.message))kilat('😢','Pastikan user dan password anda sesuai.',2800);else pesan(e.message)}};
  d.showModal();
}
function kilat(ikon,teks,lama){const k=document.createElement('div');k.id='kilat';k.setAttribute('role','alert');k.innerHTML=`<b>${ikon}</b>${esc(teks)}`;document.body.append(k);setTimeout(()=>k.remove(),lama)}
// keluar otomatis setelah 15 menit tanpa aktivitas; antrean luring tetap disimpan
const BATAS=15*60000;
function sentuh(){sentuh.t=Date.now();try{localStorage.setItem('aktif',sentuh.t)}catch{}}
async function cekDiam(){
  if(!S.sesi)return;let t=sentuh.t;try{t=Number(localStorage.getItem('aktif'))||t}catch{}
  if(t&&Date.now()-t>BATAS){S.sesi=S.cache=null;halaman='publik';$('#dialog').close();await simpan('sesi');await simpan('cache');render();pesan('Keluar otomatis karena 15 menit tidak digunakan')}
}
['pointerdown','keydown','input','scroll'].forEach(e=>addEventListener(e,()=>{if(!S.sesi)return;let t=sentuh.t;try{t=Number(localStorage.getItem('aktif'))||t}catch{}if(t&&Date.now()-t>BATAS)cekDiam();else sentuh()},true));
setInterval(cekDiam,20000);
let ketuk=0;
$('#logo').onclick=()=>{if(Date.now()-ketuk<600)login();ketuk=Date.now()};
$('#sinkron').onclick=sinkron;
const tema=t=>{document.documentElement.dataset.tema=t;$('#saklar').checked=t==='gelap';document.querySelector('meta[name=theme-color]').content=t==='terang'?'#f3f5f7':'#1c1f22';
  document.querySelectorAll('[data-tema-pilih]').forEach(b=>b.classList.toggle('aktif',b.dataset.temaPilih===t));try{localStorage.setItem('tema',t)}catch{}};
document.querySelectorAll('[data-tema-pilih]').forEach(b=>b.onclick=()=>tema(b.dataset.temaPilih));
let awalTema;try{awalTema=localStorage.getItem('tema')}catch{}
$('#saklar').onchange=e=>tema(e.target.checked?'gelap':'terang');
tema(awalTema||(matchMedia('(prefers-color-scheme: light)').matches?'terang':'gelap'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)aksi[b.dataset.a](b)});
document.addEventListener('change',e=>{
  const t=e.target;if(t.dataset.bayar){aksi[t.dataset.bayar](t);return}if(t.dataset.prog){antre('Data_Warga','program',{id:t.dataset.id,program:t.dataset.prog,ikut:t.checked});return}const k={cari:'q',fs:'s',bln:'bln',kasus:'kasus'}[e.target.id];if(k){F[k]=e.target.value;render()}});
document.addEventListener('submit',async e=>{
  const f=e.target;if(f.method==='dialog')return;e.preventDefault();
  const d=Object.fromEntries(new FormData(f));
  if(f.classList.contains('kirim')){
    const tiket='T-'+uid().slice(0,8).toUpperCase();
    S.queue.push({publik:true,client_tx_id:uid(),sheet:f.dataset.s,tiket,data:d});await simpan('queue');f.reset();status();
    f.insertAdjacentHTML('afterend',`<p><b>Sudah diterima.</b> Pengurus akan menghubungi Anda bila diperlukan.</p>`);
    if(navigator.onLine){try{const it=S.queue.at(-1);await api({action:'kirim',...it});S.queue=S.queue.filter(q=>q!==it);await simpan('queue');status()}catch{pesan('Belum terkirim, akan dicoba lagi')}}
    return;
  }
  try{
    if(f.id==='lacak'){const r=await api({action:'lacak',...d});$('#tiket').textContent=[r.status,r.tanggapan,r.nomor].filter(Boolean).join(', ')}
    else{
      const r=await api({action:'cek',cari:d.cari}),out=$('#hasil');
      out.innerHTML=r.hasil.map(k=>`<p><strong>${esc(k.kepala)}</strong><br>KK ${esc(k.kk)}, ${k.anggota} jiwa</p>`+k.program.map(p=>`<div>${esc(p.nama)}: ${esc(p.peserta)}, <span class="lencana ${esc(p.bayar.split(' ')[0])}">${esc(p.bayar)}</span></div>`).join('')).join('<hr>')+(r.lebih?'<p>Hasil lain disembunyikan, ketik lebih lengkap.</p>':'')+'<p><button type="button" id="cetak-cek">📄 Unduh PDF</button></p>';
      $('#cetak-cek').onclick=()=>unduh(buatPDF(['RT 13 / RW 03 KRICAK - STATUS IURAN','Dicetak '+hari(),'',...r.hasil.flatMap(k=>[`${k.kepala} (KK ${k.kk}), ${k.anggota} jiwa`,...k.program.map(p=>`  ${p.nama}: ${p.peserta}, ${p.bayar}`),''])]));
    }
  }catch(x){pesan(x.message)}
});
addEventListener('online',sinkron);addEventListener('offline',status);
(async()=>{
  render(); // tampilkan halaman dulu, baru muat data
  try{for(const k in S)S[k]=await idb(k)??S[k]}catch{}
  await cekDiam();
  render();
  if(!API_BASE_URL.startsWith('http'))pesan('Belum terhubung ke server: isi API_BASE_URL di app.js');
  sinkron();
  try{await navigator.serviceWorker.register('service-worker.js')}catch{}
})();

function namaTampil(n){return String(n).replace(/_/g,' ').replace(/^(Kas C1 Peduli|C1 Peduli)$/,'Iuran C1').replace('Peserta C1','Peserta C1')}
function punyaC1(h){return !h.status_kependudukan||/\bKK\b/i.test(h.status_kependudukan)}
