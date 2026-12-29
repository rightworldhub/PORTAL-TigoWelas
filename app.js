const API_BASE_URL='https://script.google.com/macros/s/AKfycbx6NVqRx4N0nwfcSH91tPJ8Ur8ADfOOhJ7on06ELhUuG5-IV7uCVdDlhpsVyZro7Ub1Zw/exec';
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
const api=async b=>{const r=await(await fetch(API_BASE_URL,{method:'POST',body:JSON.stringify(b)})).json();if(r.error)throw Error(r.error);return r};
const pesan=t=>{$('#pesan').textContent=t;clearTimeout(pesan.t);pesan.t=setTimeout(()=>$('#pesan').textContent='',6000)};

function status(){const n=S.queue.length;$('#status').textContent=!navigator.onLine?`Luring (${n} antrean)`:n?`Menunggu Sinkronisasi: ${n} data`:'Daring';$('#sinkron').hidden=!S.sesi}

let sibuk=false;
async function sinkron(){
  if(sibuk||!navigator.onLine||!API_BASE_URL.startsWith('http'))return;sibuk=true;
  try{
    // kiriman publik
    for(const it of S.queue.filter(q=>q.publik)){await api({action:'kirim',...it});S.queue=S.queue.filter(q=>q!==it);await simpan('queue')}
    if(S.sesi){
      const items=S.queue.filter(q=>!q.publik&&q.username===S.sesi.username);
      if(items.length){
        const {results}=await api({action:'sync',token:S.sesi.token,items});
        const ids=results.map(r=>r.client_tx_id);S.queue=S.queue.filter(q=>!ids.includes(q.client_tx_id));await simpan('queue');
        const gagal=results.filter(r=>!r.ok);if(gagal.length)pesan('Ditolak: '+gagal.map(g=>g.msg).join('; '));
      }
      S.cache=await api({action:'pull',token:S.sesi.token});await simpan('cache');
    }
    S.publik=await api({action:'publik'});await simpan('publik');
  }catch(e){pesan(e.message==='SESI_HABIS'?'Sesi habis. Ketuk logo 2 kali untuk masuk lagi. Antrean tetap tersimpan.':e.message)}
  sibuk=false;render();
}

// data tembolok + antrean luring
function data(n){
  const m=new Map((S.cache?.data[n]||[]).map(r=>[r.id,r]));
  S.queue.filter(q=>q.sheet===n&&!q.publik).forEach(q=>m.set(q.data.id,{...m.get(q.data.id),...q.data,luring:true,...(q.op==='batal'&&{status_batal:'TRUE'})}));
  return [...m.values()].filter(r=>String(r.status_batal).toUpperCase()!=='TRUE');
}
const kepala=()=>data('Data_Warga').filter(r=>String(r.is_kepala_keluarga).toUpperCase()==='TRUE');
const atur=k=>data('Pengaturan').find(r=>r.kunci===k)?.nilai||'';

const PILIH={jenis_kelamin:['Laki-laki','Perempuan'],is_kepala_keluarga:['FALSE','TRUE'],aktif:['TRUE','FALSE'],is_pinned:['FALSE','TRUE'],tampil:['TRUE','FALSE']};
function opsi(n,k){
  if(k==='jenis')return n==='Pengumuman'?['Undangan','Informasi']:n==='Kategori_Kas'?['MASUK','KELUAR']:n==='Kas_Rukun_Pepadang'?['MASUK','KELUAR','KASUS']:n.startsWith('Kas_')?['MASUK','KELUAR']:null;
  if(k==='status')return n==='Pengumuman'?['TAYANG','DRAF']:n.startsWith('Peserta')||n==='Wajib_Ronda'?['Aktif','Nonaktif']:n==='Rekap_Bulanan'?['BUKA','TUTUP']:/Surat|Aspirasi/.test(n)?['Baru','Diproses','Selesai','Ditolak']:null;
  if(k==='kategori'&&n==='Kas_Utama')return ['',...data('Kategori_Kas').map(r=>r.nama)];
  return PILIH[k]||null;
}
function form(n,awal={},op='add'){
  const cols=[...S.cache.meta[n].cols];if(n==='Users')cols.push('password');
  const d=$('#dialog');
  d.innerHTML=`<form method="dialog"><h2>${esc(n.replace(/_/g,' '))}</h2>${cols.map(k=>{
    const v=awal[k]??(k==='tanggal'?hari():''),o=opsi(n,k);
    const t=/^tanggal/.test(k)?'date':k==='password'?'password':/nominal|jumlah|potongan/.test(k)?'number':'text';
    return `<label>${k.replace(/_/g,' ')}${o?`<select name="${k}">${o.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select>`
    :/isi|pesan|keterangan|tanggapan|rincian|keperluan|deskripsi|peran/.test(k)?`<textarea name="${k}">${esc(v)}</textarea>`:`<input type="${t}" name="${k}" value="${esc(v)}">`}</label>`}).join('')}
    <div class="aksi"><button value="ok">Simpan</button><button value="batal" formnovalidate>Tutup</button></div></form>`;
  d.returnValue='';
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    const isi=Object.fromEntries(new FormData(d.querySelector('form')));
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
    due=sekali?25000:Number(atur('tarif_'+n.split('_')[1].toLowerCase()));if(!paid)return{s:'Belum Lunas',paid,luring:false}}
  return{s:paid>=due?'Lunas':paid?'Kurang Bayar':'Belum Lunas',paid,due,luring:k.some(r=>r.luring)};
}

let F={q:'',s:'Semua',bln:hari().slice(0,7),kasus:''};
const IURAN=['Kas_Pangrupiloyo','Kas_Rukun_Pepadang','Kas_C1_Peduli','Kas_Arisan','Kas_Jimpitan'];
function daftarIuran(n){
  return kepala().map(h=>{const agt=data('Data_Warga').filter(r=>r.no_kk===h.no_kk);return{h,agt,st:statusKK(n,h.no_kk,F.bln,F.kasus)}})
  .filter(x=>(!F.q||x.h.no_kk.slice(-4)===F.q||x.agt.some(a=>a.nama.toLowerCase().includes(F.q.toLowerCase())))
    &&(F.s==='Semua'||(F.s==='Tersimpan Luring'?x.st.luring:x.st.s===F.s)));
}
const samar=k=>k.slice(0,6)+'****'+k.slice(-4);
const wa=(no,t)=>window.open(`https://wa.me/${String(no||'').replace(/\D/g,'').replace(/^0/,'62')}?text=${encodeURIComponent(t)}`);
function cetak(html){let c=$('#cetak');if(!c){c=document.createElement('div');c.id='cetak';document.body.append(c)}
  c.innerHTML=`<div class="kop"><h2>RUKUN TETANGGA 13 / RUKUN WARGA 03</h2><p>KELURAHAN KRICAK, KEMANTREN TEGALREJO, KOTA YOGYAKARTA</p></div>${html}`;print()}
function surat(r){cetak(`<h3 style="text-align:center">SURAT PENGANTAR / KETERANGAN<br>Nomor: ${esc(r.nomor_surat)}</h3><p>Pengurus RT 13 / RW 03 Kelurahan Kricak menerangkan bahwa:</p>
<p>Nama Lengkap: ${esc(r.nama_pemohon)}<br>Tempat / Tanggal Lahir: ${esc(r.ttl_pemohon)}<br>Jenis Kelamin: ${esc(r.jenis_kelamin)}<br>Nomor KK / NIK: ${esc(r.no_kk_atau_nik)}<br>Alamat Domisili: ${esc(r.alamat_domisili)}</p>
<p>Yang bersangkutan benar berdomisili di lingkungan RT 13 / RW 03. Surat ini diterbitkan untuk keperluan ${esc(r.keperluan_surat)}.</p><p>Yogyakarta, ${esc(r.tanggal_terbit)}</p>
<table><tr><td>Mengetahui, Ketua RW 03<br><br><br>(${esc(atur('nama_ketua_rw'))})</td><td>Ketua RT 13 / Sekretaris<br><br><br>(${esc(atur('nama_pengurus_rt'))})</td></tr></table>`)}

function alokasi(){
  const f=data('Formula_Alokasi_Jimpitan').sort((a,b)=>a.diperbarui_pada?.localeCompare(b.diperbarui_pada)).pop();if(!f)return null;
  const total=data('Kas_Jimpitan').filter(r=>r.jenis==='MASUK'&&r.periode===F.bln).reduce((s,r)=>s+Number(r.nominal),0);
  const pkk=Number(f.potongan_pkk),sisa=Math.max(0,total-pkk);
  return{total,pkk,hasil:f.rincian.split(',').map(x=>{const[a,p]=x.split(':');return[a.trim(),Number(p),Math.round(sisa*p/100)]})};
}

const tombol=(t,f,cls='')=>{const i=aksi.push(f)-1;return`<button class="${cls}" data-a="${i}">${t}</button>`};
let aksi=[];
function lembar(n){
  const m=S.cache.meta[n],iuran=IURAN.includes(n);
  let h=`<h2>${n.replace(/_/g,' ')}</h2><div class="alat"><input id="cari" placeholder="Cari nama atau 4 digit KK" value="${esc(F.q)}">`;
  if(iuran)h+=`<select id="fs">${['Semua','Lunas','Belum Lunas','Kurang Bayar','Tersimpan Luring'].map(x=>`<option ${x===F.s?'selected':''}>${x}</option>`).join('')}</select>`;
  if(iuran||n==='Formula_Alokasi_Jimpitan')h+=`<input id="bln" type="month" value="${F.bln}">`;
  if(n==='Kas_Rukun_Pepadang')h+=`<select id="kasus"><option value="">Semua kasus</option>${data(n).filter(r=>r.jenis==='KASUS').map(r=>`<option value="${esc(r.id)}" ${r.id===F.kasus?'selected':''}>${esc(r.tanggal+' '+r.keterangan)}</option>`).join('')}</select>`;
  h+=tombol(tabel?'Mode Kartu':'Mode Tabel',()=>{tabel=!tabel;render()});
  if(m.w)h+=tombol('Tambah data',()=>form(n,n.startsWith('Kas_')?{jenis:'MASUK',periode:F.bln}:{}));
  if(iuran){
    const L=daftarIuran(n),tot=L.reduce((s,x)=>s+x.st.paid,0),judul=`${n.replace(/_/g,' ')}, periode ${F.bln}, filter ${F.s}`;
    h+=tombol('Buat Laporan PDF',()=>cetak(`<h3>${esc(judul)}</h3><table><tr><th>Nomor KK<th>Kepala Keluarga<th>Status<th>Dibayar</tr>${L.map(x=>`<tr><td>${samar(x.h.no_kk)}<td>${esc(x.h.nama)}<td>${x.st.s}<td>${rp(x.st.paid)}</tr>`).join('')}<tr><th colspan="3">Total<th>${rp(tot)}</tr></table>`));
    h+=tombol('Kirim ringkasan WA',()=>wa('',`${judul}\n${L.map(x=>`${x.h.nama}: ${x.st.s}`).join('\n')}\nTotal ${rp(tot)}`));
    h+=`</div><div class="kisi ${tabel?'tabel':''}">`+L.map(({h:k,agt,st})=>`<article class="kartu"><b>${esc(k.nama)}</b><div>${samar(k.no_kk)}</div><span class="lencana ${st.s.split(' ')[0]}">${st.s}</span>${st.luring?' Tersimpan Luring':''}
      <details><summary>Lihat Anggota KK (${agt.length})</summary>${agt.map(a=>esc(a.nama+' ('+a.hubungan+')')).join('<br>')}</details><div class="aksi">
      ${m.w?tombol('Catat Bayar',()=>form(n,{no_kk:k.no_kk,jenis:'MASUK',periode:F.bln,kasus_id:F.kasus,nominal:st.due?Math.max(0,st.due-st.paid):''})):''}
      ${tombol('Lihat Status',()=>pesan(data(n).filter(r=>r.no_kk===k.no_kk).map(r=>`${r.periode} ${r.jenis} ${rp(r.nominal)}`).join('; ')||'Belum ada riwayat'))}
      ${tombol('Pengingat WA',()=>wa(k.no_wa,`Yth. ${k.nama}, pengingat iuran ${n.replace('Kas_','').replace(/_/g,' ')}: ${st.s}. Terima kasih.`))}</div></article>`).join('')+'</div><h2>Semua transaksi</h2>';
  }else h+='</div>';
  const al=/Alokasi/.test(n)&&alokasi();
  if(al){h+=`<article class="kartu">Jimpitan ${F.bln}: <b>${rp(al.total)}</b>, Kas PKK ${rp(Math.min(al.total,al.pkk))}<br>${al.hasil.map(x=>`${esc(x[0])} ${x[1]}%: ${rp(x[2])}`).join('<br>')}
    ${al.total<al.pkk?'<p class="lencana Belum">Pemasukan di bawah potongan PKK. Pembagian ditahan sampai dikonfirmasi Bendahara.</p>':''}<div class="aksi">
    ${tombol('Cetak alokasi',()=>cetak(`<h3>Alokasi Jimpitan ${F.bln}</h3><p>Total ${rp(al.total)}, Kas PKK ${rp(Math.min(al.total,al.pkk))}</p><table>${al.hasil.map(x=>`<tr><td>${esc(x[0])}<td>${x[1]}%<td>${rp(x[2])}</tr>`).join('')}</table>`))}
    ${S.cache.meta.Riwayat_Alokasi_Jimpitan?.w?tombol(al.total<al.pkk?'Konfirmasi dan simpan':'Simpan ke riwayat',()=>antre('Riwayat_Alokasi_Jimpitan','add',{id:uid(),periode:F.bln,total:al.total,potongan_pkk:al.pkk,hasil:al.hasil.map(x=>x[0]+':'+x[2]).join(', ')})):''}</div></article>`}
  const q=F.q.toLowerCase();
  h+=`<div class="kisi ${tabel?'tabel':''}">`+data(n).filter(r=>!q||Object.values(r).join(' ').toLowerCase().includes(q)).slice(-150).reverse().map(r=>`<article class="kartu">${m.cols.filter(k=>r[k]).map(k=>`<div><small>${k.replace(/_/g,' ')}:</small> ${esc(k==='no_kk'?samar(r[k]):r[k])}</div>`).join('')}${r.luring?'<span class="lencana Kurang">Tersimpan Luring</span>':''}${r.status_sinkron?`<span class="lencana Belum">${esc(r.status_sinkron)}</span>`:''}<div class="aksi">
    ${m.w?tombol('Ubah',()=>form(n,r,'update'))+tombol('Batalkan',e=>{if(e.textContent==='Yakin batalkan?')antre(n,'batal',{id:r.id},r.diperbarui_pada);else e.textContent='Yakin batalkan?'}):''}
    ${n==='Pengajuan_Surat'&&r.nomor_surat?tombol('Cetak surat',()=>surat(r)):''}
    ${/Surat/.test(n)&&r.no_wa?tombol('Kabari via WA',()=>wa(r.no_wa,`Pengajuan ${r.tiket}: ${r.status}. ${r.tanggapan||''}`)):''}</div></article>`).join('')+'</div>';
  return h;
}

function publik(){
  const p=S.publik||{info:[],bulanan:{},agenda:[],umkm:[]},b=Object.entries(p.bulanan).sort().slice(-6);
  const maks=Math.max(1,...b.flatMap(x=>[x[1].MASUK,x[1].KELUAR])),saldo=Object.values(p.bulanan).reduce((s,x)=>s+x.MASUK-x.KELUAR,0);
  const kartu=a=>`<article class="kartu">${a}</article>`;
  const agenda=p.agenda.filter(x=>x.tanggal>=hari()).sort((x,y)=>x.tanggal.localeCompare(y.tanggal));
  const tgl=t=>new Date(t+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const atas=(agenda[0]?kartu(`<h2>Agenda terdekat</h2><b>${esc(agenda[0].kegiatan)}</b><br>${esc(tgl(agenda[0].tanggal))}<br>${esc(agenda[0].lokasi)}`):'')+
    p.info.map(i=>kartu(`<h2>${esc(i.judul)}</h2>${esc(i.jenis)}<details data-k="${esc(i.judul)}"><summary>Lihat Detail</summary><p>${esc(i.waktu_acara)} ${esc(i.lokasi)}</p><p>${esc(i.isi)}</p></details>`)).join('');
  const lipat=(id,judul,isi)=>`<details class="kartu lipat" data-k="${id}"><summary><h2>${judul}</h2></summary>${isi}</details>`;
  return (atas?`<div class="kisi">${atas}</div>`:'')+
  `<div class="kisi">${lipat('Cek','Cek Tagihan & Kepesertaan',`<form id="cek"><label>4 digit akhir Nomor KK<input name="digit" pattern="\\d{4}" required inputmode="numeric"></label><label>PIN Cek Tagihan<input name="pin" maxlength="6" minlength="6" required></label><button>Cek Status</button></form><div id="hasil"></div>`)}
  ${lipat('Ajukan','Ajukan Layanan Surat',`<form class="kirim" data-s="Pengajuan_Surat"><label>Nama pemohon<input name="nama_pemohon" required></label><label>Jenis surat<input name="jenis_surat" required></label><label>Keperluan<textarea name="keperluan_surat" required></textarea></label><label>Tanggal dibutuhkan<input type="date" name="tanggal_dibutuhkan"></label><label>Nomor WA<input name="no_wa" required></label><button>Kirim Pengajuan</button></form>`)}
  ${lipat('Laporan,','Laporan, Saran & Masukan',`<form class="kirim" data-s="Aspirasi_Warga"><label>Kategori<select name="kategori">${['Lingkungan','Keamanan','Sosial','Fasilitas Umum','Pelayanan RT'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Nama (boleh kosong)<input name="nama"></label><label>Pesan<textarea name="pesan" required></textarea></label><button>Kirim masukan</button></form>`)}
  ${lipat('Lacak','Lacak Tiket Layanan',`<form id="lacak"><label>Kode tiket<input name="tiket" required></label><button>Lacak</button></form><div id="tiket"></div>`)}
  ${kartu(`<h2>Kas warga: ${rp(saldo)}</h2>${b.map(([k,v])=>`${k}<div class="bar" style="width:${v.MASUK/maks*100}%"></div>Masuk ${rp(v.MASUK)}<div class="bar k" style="width:${v.KELUAR/maks*100}%"></div>Keluar ${rp(v.KELUAR)}<br>`).join('')}`)}
  ${agenda.length>1?kartu('<h2>Agenda berikutnya</h2>'+agenda.slice(1).map(a=>esc(`${a.tanggal}: ${a.kegiatan}, ${a.lokasi}`)).join('<br>')):''}
  ${p.umkm.map(u=>kartu(`<b>${esc(u.nama_usaha)}</b><br>${esc(u.deskripsi)}<br>${esc(u.pemilik)} ${esc(u.no_wa)}`)).join('')}</div>`;
}

function render(){
  status();aksi=[];
  const menu=S.sesi&&S.cache?Object.keys(S.cache.meta).filter(n=>S.cache.meta[n].menu):[];
  if(!menu.includes(halaman))halaman='publik';
  $('#menu').innerHTML=S.sesi?tombol('Tampilan Akses Publik',()=>{halaman='publik';render()},halaman==='publik'?'aktif':'')+menu.map(n=>tombol(n.replace(/_/g,' '),()=>{halaman=n;F.q='';F.s='Semua';F.kasus='';render()},halaman===n?'aktif':'')).join('')+tombol('Keluar Akun',keluar):'';
  const buka=[...document.querySelectorAll('#isi details[open][data-k]')].map(e=>e.dataset.k);
  $('#isi').innerHTML=halaman==='publik'?publik():lembar(halaman);
  document.querySelectorAll('#isi details[data-k]').forEach(e=>e.open=buka.includes(e.dataset.k));
}
async function keluar(){
  if(S.queue.some(q=>!q.publik))return pesan('Sinkronkan antrean dulu sebelum keluar');
  S.sesi=S.cache=null;await simpan('sesi');await simpan('cache');render();
}
function login(){
  const d=$('#dialog');
  d.innerHTML='<form method="dialog"><h2>Masuk pengurus</h2><label>Nama pengguna<input name="username"></label><label>Kata sandi<input type="password" name="password"></label><div class="aksi"><button value="ok">Masuk</button><button value="x">Tutup</button></div></form>';
  d.returnValue='';
  d.onclose=async()=>{if(d.returnValue!=='ok')return;try{const s=await api({action:'login',...Object.fromEntries(new FormData(d.querySelector('form')))});
    if(S.sesi?.username!==s.username){S.cache=null;await simpan('cache')}S.sesi=s;await simpan('sesi');sinkron()}catch(e){pesan(e.message)}};
  d.showModal();
}
let ketuk=0;
$('#logo').onclick=()=>{if(Date.now()-ketuk<600)login();ketuk=Date.now()};
$('#sinkron').onclick=sinkron;
const tema=t=>{document.documentElement.dataset.tema=t;document.querySelector('meta[name=theme-color]').content=t==='terang'?'#f3f5f7':'#1c1f22';
  document.querySelectorAll('[data-tema-pilih]').forEach(b=>b.classList.toggle('aktif',b.dataset.temaPilih===t));try{localStorage.setItem('tema',t)}catch{}};
document.querySelectorAll('[data-tema-pilih]').forEach(b=>b.onclick=()=>tema(b.dataset.temaPilih));
let awalTema;try{awalTema=localStorage.getItem('tema')}catch{}
tema(awalTema||(matchMedia('(prefers-color-scheme: light)').matches?'terang':'gelap'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)aksi[b.dataset.a](b)});
document.addEventListener('change',e=>{const k={cari:'q',fs:'s',bln:'bln',kasus:'kasus'}[e.target.id];if(k){F[k]=e.target.value;render()}});
document.addEventListener('submit',async e=>{
  const f=e.target;if(f.method==='dialog')return;e.preventDefault();
  const d=Object.fromEntries(new FormData(f));
  if(f.classList.contains('kirim')){
    const tiket='T-'+uid().slice(0,8).toUpperCase();
    S.queue.push({publik:true,client_tx_id:uid(),sheet:f.dataset.s,tiket,data:d});await simpan('queue');f.reset();status();
    f.insertAdjacentHTML('afterend',`<p><b>Kode tiket: ${tiket}</b>. Catat untuk melacak status.</p>`);
    if(navigator.onLine){try{const it=S.queue.at(-1);await api({action:'kirim',...it});S.queue=S.queue.filter(q=>q!==it);await simpan('queue');status()}catch{pesan('Belum terkirim, akan dicoba lagi')}}
    return;
  }
  try{
    if(f.id==='lacak'){const r=await api({action:'lacak',...d});$('#tiket').textContent=[r.status,r.tanggapan,r.nomor].filter(Boolean).join(', ')}
    else{let r;const k='cek_'+d.digit+d.pin.toUpperCase();
      if(navigator.onLine){r=await api({action:'cek',...d});await idb(k,r)}else r=await idb(k);
      $('#hasil').innerHTML=r?`<p>${esc(r.kepala)}, ${r.anggota} anggota. Iuran dihitung 1 kewajiban per Kepala Keluarga.</p>`+r.program.map(p=>`<p><b>${p.nama}</b>: ${p.peserta}, ${p.bayar}</p>`).join(''):'Belum ada hasil tersimpan untuk dibuka luring'}
  }catch(x){pesan(x.message)}
});
addEventListener('online',sinkron);addEventListener('offline',status);
(async()=>{
  render(); // tampilkan halaman dulu, baru muat data
  try{for(const k in S)S[k]=await idb(k)??S[k]}catch{}
  render();
  if(!API_BASE_URL.startsWith('http'))pesan('Belum terhubung ke server: isi API_BASE_URL di app.js');
  sinkron();
  try{await navigator.serviceWorker.register('service-worker.js')}catch{}
})();
