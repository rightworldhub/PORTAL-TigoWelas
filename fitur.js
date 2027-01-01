// Fitur tambahan: grafik, laporan, notulen, tombol footer, templat, pengingat
const WARNA=['#22a35a','#e0a020','#d93a31','#2f6fb0','#8a56a8','#777'];
function bulat(isi){ // isi: [label, jumlah]
  const t=isi.reduce((s,x)=>s+x[1],0);let a=25;
  return `<svg viewBox="0 0 42 42" width="130" role="img" aria-label="Grafik bulat"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#8884" stroke-width="8"/>${isi.map((x,i)=>{const p=t?x[1]/t*100:0,c=`<circle cx="21" cy="21" r="15.9" fill="none" stroke="${WARNA[i%6]}" stroke-width="8" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${a}"/>`;a-=p;return c}).join('')}</svg><div>${isi.map((x,i)=>`<div><span style="color:${WARNA[i%6]}">●</span> ${esc(x[0])}: ${x[1]}${t?` (${Math.round(x[1]/t*100)}%)`:''}</div>`).join('')}</div>`;
}
function batang(baris){ // baris: [label, masuk, keluar]
  const m=Math.max(1,...baris.flatMap(x=>[x[1],x[2]])),w=(v)=>v/m*220;
  return `<svg viewBox="0 0 320 ${baris.length*34+4}" width="100%" style="max-width:640px" fill="currentColor" font-size="10">${baris.map((x,i)=>`<text x="0" y="${i*34+18}">${x[0]}</text><rect x="52" y="${i*34+5}" width="${w(x[1])}" height="12" fill="${WARNA[0]}"/><rect x="52" y="${i*34+18}" width="${w(x[2])}" height="12" fill="${WARNA[2]}"/><text x="${56+w(x[1])}" y="${i*34+15}" font-size="8">${x[1]?x[1].toLocaleString('id-ID'):''}</text><text x="${56+w(x[2])}" y="${i*34+28}" font-size="8">${x[2]?x[2].toLocaleString('id-ID'):''}</text>`).join('')}</svg><div><span style="color:${WARNA[0]}">■</span> Masuk <span style="color:${WARNA[2]}">■</span> Keluar</div>`;
}
const bulanan=o=>{const k=Object.keys(o).sort().slice(-12);return k.length?batang(k.map(b=>[b,...o[b]])):'<p>Belum ada transaksi.</p>'};
const lipatan=(id,judul,isi)=>`<details class="kartu lipat" data-k="${id}"><summary><h2>${judul}</h2></summary>${isi}</details>`;
const nm=n=>n==='Kas_C1_Peduli'?'Iuran C1':n==='Kas_Peduli'?'Program Empati Peduli':n.replace('Kas_','').replace(/_/g,' ');

const _publik=publik;
publik=function(){
  const p=S.publik||{},d=document.createElement('div');d.innerHTML=_publik();
  [...d.querySelectorAll('.kartu')].find(k=>k.querySelector('h2')?.textContent==='Laporan Keuangan')?.remove();
  const total={};Object.values(p.kas||{}).forEach(v=>Object.entries(v).forEach(([b,x])=>{total[b]=total[b]||[0,0];total[b][0]+=x[0];total[b][1]+=x[1]}));
  const trend=o=>{const k=Object.keys(o).sort();if(k.length<2)return'';const s=b=>o[b][0]-o[b][1],n=s(k.at(-1))-s(k.at(-2));return`<p>${n>=0?'▲ Naik':'▼ Turun'} ${rp(Math.abs(n))} dari bulan sebelumnya</p>`};
  const saldo=Object.values(total).reduce((s,x)=>s+x[0]-x[1],0);
  let h=lipatan('bayar','Status Pembayaran',(p.status||[]).map(x=>`<details data-k="s${esc(x.nama)}"><summary><b>${esc(x.nama)}</b></summary><p>Terkumpul ${rp(x.masuk)}. Lunas ${x.lunas} KK, kurang ${x.kurang} KK, belum ${x.belum} KK.</p></details>${bulat([['Lunas',x.lunas],['Kurang',x.kurang],['Belum',x.belum]])}`).join('')||'Belum ada data.')+
    lipatan('uang','Laporan Keuangan',`<p><b>Saldo keseluruhan: ${rp(saldo)}</b></p>${trend(total)}${bulanan(total)}`+Object.entries(p.kas||{}).map(([n,o])=>`<h3>${nm(n)}</h3>${trend(o)}${bulanan(o)}`).join(''));
  if(p.notulen)h+=lipatan('notulen','Notulen Terakhir',`<h3>${esc(p.notulen.judul)}</h3><p>${esc(p.notulen.tanggal)}</p><p style="white-space:pre-wrap">${esc(p.notulen.isi)}</p>`);
  const foot=(p.tombol||[]).map(t=>t.split('|')).filter(t=>/^https:\/\//.test(t[1]||''));
  return d.innerHTML+`<div class="kisi">${h}</div><footer class="aksi">${foot.map(t=>tombol(esc(t[0]),()=>bukaTaut(t[0],t[1]))).join('')}</footer>`;
};
function bukaTaut(judul,url){
  const k=document.createElement('div');k.id='taut';
  k.innerHTML=`<div class="alat"><button>← Kembali</button><strong>${esc(judul)}</strong><a href="${esc(url)}" target="_blank" rel="noopener">Buka di tab baru</a></div><iframe src="${esc(url)}" title="${esc(judul)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
  k.querySelector('button').onclick=()=>k.remove();document.body.append(k);
}

const _tampilan=halamanTampilan;
halamanTampilan=function(){
  const t=S.publik?.tombol||[];
  return _tampilan()+`<h2>Tombol tautan footer</h2><div class="kisi">${[1,2,3].map(i=>{const[a='',b='']=(t[i-1]||'').split('|');return`<article class="kartu"><h2>Tombol ${i}</h2><label>Nama tombol<input id="tn${i}" maxlength="24" value="${esc(a)}"></label><label>Link (https://)<input id="tl${i}" value="${esc(b)}"></label>${tombol('💾 Simpan',()=>{const n=$('#tn'+i).value.trim(),l=$('#tl'+i).value.trim();if((n||l)&&!(n&&l.startsWith('https://')))return pesan('Isi nama dan link https://');ubahTampilan('tombol_'+i,n?n.replace(/\|/g,' ')+'|'+l:'')})}</article>`}).join('')}</div>`;
};

// Data warga: kolom kosong tetap kosong, grafik & cetak
PILIH.status_kependudukan=['','KK & DOMISILI RT 13','KK RT 13','DOMISILI RT 13'];
PILIH.jenis_kelamin=['','Laki-laki','Perempuan'];
PILIH.status_nikah=['','Belum Kawin','Kawin','Cerai Hidup','Cerai Mati'];
const _form=form;
form=function(n,awal={},op='add'){
  _form(n,awal,op);
  const el=$('#dialog [name=no_kk]');
  if(n==='Data_Warga'&&el&&el.value.startsWith('9999')){const lama=el.value;el.value='';el.placeholder='Belum diisi';const d=$('#dialog'),f=d.onclose;d.onclose=()=>{if(!el.value)el.value=lama;f()}}
};
function grafikWarga(){
  const w=data('Data_Warga'),hit=(daftar,f)=>daftar.map(l=>[l,w.filter(r=>f(r)===l).length]);
  const usia=r=>{const u=Math.floor((Date.now()-new Date(r.tanggal_lahir))/31557600000);return !r.tanggal_lahir||isNaN(u)?'Belum diisi':u<=5?'0-5':u<=17?'6-17':u<=40?'18-40':u<=59?'41-59':'60+'};
  return `<h3>Jenis kelamin</h3>${bulat(hit(['Laki-laki','Perempuan','Belum diisi'],r=>r.jenis_kelamin||'Belum diisi'))}<h3>Usia</h3>${bulat(hit(['0-5','6-17','18-40','41-59','60+','Belum diisi'],usia))}<h3>Status pernikahan</h3>${bulat(hit(['Belum Kawin','Kawin','Cerai Hidup','Cerai Mati','Belum diisi'],r=>r.status_nikah||'Belum diisi'))}`;
}
const _warga=wargaKK;
wargaKK=()=>_warga()+lipatan('grafik','📊 Grafik Status Warga',grafikWarga()+tombol('📄 Cetak / simpan PDF',()=>cetak('<h3>Grafik Status Warga, '+hari()+'</h3>'+grafikWarga())));

function laporanKas(n,per){
  const r=data(n).filter(x=>String(x.periode).startsWith(per)&&/MASUK|KELUAR/.test(x.jenis)).sort((a,b)=>String(a.tanggal).localeCompare(b.tanggal));
  const o={};r.forEach(x=>{o[x.periode]=o[x.periode]||[0,0];o[x.periode][x.jenis==='MASUK'?0:1]+=Number(x.nominal)});
  const jml=i=>Object.values(o).reduce((s,v)=>s+v[i],0),nama=k=>kepala().find(h=>h.no_kk===k)?.nama||'';
  cetak(`<h3>Laporan ${nm(n)} ${per}</h3><p>Masuk ${rp(jml(0))}, Keluar ${rp(jml(1))}, Selisih ${rp(jml(0)-jml(1))}</p>${bulanan(o)}<table><tr><th>Tanggal<th>Nama / keterangan<th>Jenis<th>Nominal</tr>${r.map(x=>`<tr><td>${esc(x.tanggal)}<td>${esc([nama(x.no_kk),x.keterangan].filter(Boolean).join(' - '))}<td>${x.jenis}<td>${rp(x.nominal)}</tr>`).join('')}</table>`);
}
function pengingat(n){
  const L=kepala().filter(h=>n!=='Kas_C1_Peduli'||punyaC1(h)).map(h=>({h,st:statusKK(n,h.no_kk,F.bln,F.kasus)})).filter(x=>x.st.s!=='Lunas'),d=$('#dialog'),teks=x=>`Yth. ${x.h.nama}, mengingatkan iuran ${nm(n)} periode ${F.bln}: ${x.st.s}. Matur nuwun.`;
  d.onclose=null;
  d.innerHTML=`<form method="dialog"><h2>Pengingat ${nm(n)}: ${L.length} KK</h2><button type="button" id="grup">📢 Pesan untuk grup warga</button>${L.map((x,i)=>`<div class="anggota"><span>${esc(x.h.nama)}</span>${x.h.no_wa?`<button type="button" data-w="${i}">💬 Kirim</button>`:'<small>No. WA kosong</small>'}</div>`).join('')}<button>← Kembali</button></form>`;
  d.querySelector('#grup').onclick=()=>wa('',`Pengingat iuran ${nm(n)} periode ${F.bln}. Masih ${L.length} KK belum lunas. Mohon segera dilunasi, matur nuwun.`);
  d.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const x=L[b.dataset.w];wa(x.h.no_wa,teks(x));b.textContent='✅ Dibuka'});
  d.showModal();
}
const contoh={Undangan:'Assalamu’alaikum Wr. Wb.\nMengharap kehadiran Bapak/Ibu warga RT 13 pada acara tersebut.\nAtas kehadirannya kami ucapkan terima kasih.',
 'Berita Duka':'Innalillahi wa inna ilaihi raji’un.\nTelah berpulang: (nama)\nUsia: \nDimakamkan: \nRumah duka: '};
const templat=j=>data('Template_Surat').filter(x=>x.nama===j).pop()?.isi;
const _lembar=lembar;
lembar=function(n){
  let atas='';
  if(/^Kas_/.test(n))atas+=tombol('📄 Laporan bulanan',()=>laporanKas(n,F.bln))+tombol('📄 Laporan tahunan',()=>laporanKas(n,F.bln.slice(0,4)));
  if(IURAN.includes(n))atas+=tombol('💬 Pengingat tagihan',()=>pengingat(n));
  if(n==='Pengumuman'&&S.cache.meta[n].w)atas+=['Undangan','Berita Duka'].map(j=>tombol('➕ '+j,()=>form(n,{jenis:j,status:'TAYANG',tanggal:hari(),isi:templat(j)||contoh[j],judul:j}))).join('');
  if(n==='Template_Surat'&&S.cache.meta[n].w)atas+=`<label>Jenis draf<select id="jenis-draf"><option>Surat</option><option>Undangan</option><option>Berita Duka</option></select></label><label>Unggah draf (.txt)<input type="file" id="draf" accept=".txt,text/plain"></label>`;
  return (atas?`<div class="alat">${atas}</div>`:'')+_lembar(n);
};
document.addEventListener('change',async e=>{
  const f=e.target.id==='draf'&&e.target.files[0];if(!f)return;
  if(f.size>20000)return pesan('Berkas terlalu besar, maksimal 20 KB teks');
  await antre('Template_Surat','add',{id:uid(),nama:$('#jenis-draf').value,isi:await f.text()});
});
render();

// ===== Kartu menu berlogo =====
const MENU_INFO={'Tampilan Akses Publik':['🏠','Halaman warga'],'Administrasi':['🗂️','Warga, surat, info'],'Bendahara':['💰','Kas dan rekap'],'Sosial & Santunan':['🤝','Sosial dan peduli'],'Arisan':['👛','Peserta dan setoran'],'Ronda & Jimpitan':['🏮','Jaga dan jimpitan'],'Kegiatan & Pembangunan':['🏗️','Acara dan proyek'],'UMKM & Perlengkapan':['🛍️','Usaha dan inventaris'],'Sistem':['⚙️','Akun dan data'],'Pengaturan Tampilan':['🎨','Logo, slide, tautan'],'Keluar Akun':['🚪','Akhiri sesi']};
function hias(){
  document.querySelectorAll('#menu>button,#menu>.grup>summary').forEach(el=>{
    const t=el.textContent,i=MENU_INFO[t];
    if(i)el.innerHTML=`<span class="ikon" aria-hidden="true">${i[0]}</span><b>${esc(t)}</b><small>${i[1]}</small>`;
  });
  document.querySelectorAll('#menu .aksi button').forEach(b=>{if(b.textContent==='Kas C1 Peduli')b.textContent='Iuran C1';else if(b.textContent==='Kas Peduli')b.textContent='Program Empati Peduli'});
}
const _render=render;
render=function(){_render();hias()};

// ===== Halaman publik: kartu 2 kolom berlogo =====
const UBIN={Cek:['🔍','Cek Tagihan'],Ajukan:['✉️','Layanan Surat'],'Laporan,':['💬','Saran & Masukan'],Lacak:['🎫','Lacak Tiket'],bayar:['📊','Status Iuran'],uang:['💰','Keuangan RT'],notulen:['📝','Notulen']};
const _publik2=publik;
publik=function(){
  const d=document.createElement('div');d.innerHTML=_publik2();
  const ubin=document.createElement('div');ubin.className='ubin';
  d.querySelectorAll('details.lipat').forEach(k=>{
    const i=UBIN[k.dataset.k],h=k.querySelector('summary h2');
    if(i)h.innerHTML=`<span class="ikon" aria-hidden="true">${i[0]}</span>${i[1]}`;
    ubin.append(k);
  });
  d.querySelectorAll('.kisi').forEach(k=>{if(!k.children.length)k.remove()});
  d.prepend(ubin);return d.innerHTML;
};

// ===== Program Empati Peduli: total perolehan spontan, bukan per KK =====
function formPeduli(){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Perolehan Program Empati Peduli</h2><label>Tanggal<input type="date" name="tanggal" value="${hari()}" required></label><label>Sumber<select name="kategori"><option>Kotak sukarela pertemuan</option><option>Sirkuler</option><option>Sumber lain</option></select></label><label>Kegiatan / keperluan<input name="keterangan" required></label><label>Total terkumpul (Rp)<input type="number" name="nominal" min="1" required></label><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;const x=Object.fromEntries(new FormData(d.querySelector('form')));
    await antre('Kas_Peduli','add',{id:uid(),...x,periode:x.tanggal.slice(0,7),jenis:'MASUK',no_kk:''})};
  d.showModal();
}

// ===== Nominal iuran: cukup pilih =====
function aturTarif(){
  const d=$('#dialog'),J={tarif_c1:'Iuran C1',tarif_arisan:'Arisan',tarif_jimpitan:'Ronda / Jimpitan'};d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Nominal iuran per KK</h2><label>Jenis iuran<select name="kunci">${Object.entries(J).map(([k,v])=>`<option value="${k}">${v} (sekarang ${rp(atur(k))})</option>`).join('')}</select></label><label>Nominal<select name="nilai">${[1000,2000,3000,5000,10000,15000,20000,25000,30000,50000,75000,100000,150000,200000].map(n=>`<option value="${n}">${rp(n)}</option>`).join('')}</select></label><p>Tetap: Pangrupiloyo Rp25.000, Rukun Pepadang Rp15.000.</p><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal">← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;const x=Object.fromEntries(new FormData(d.querySelector('form'))),lama=data('Pengaturan').find(r=>r.kunci===x.kunci);
    if(lama)await antre('Pengaturan','update',{...x,id:lama.id},lama.diperbarui_pada);else await antre('Pengaturan','add',{...x,id:uid()})};
  d.showModal();
}
const _lembar2=lembar;
lembar=function(n){
  let atas='';
  if(false)atas=tombol('➕ Catat total perolehan',formPeduli);
  if(['Pengaturan','Kas_C1_Peduli','Kas_Arisan','Kas_Jimpitan'].includes(n)&&S.cache.meta.Pengaturan?.w)atas+=tombol('💵 Atur nominal iuran',aturTarif);
  return (atas?`<div class="alat">${atas}</div>`:'')+_lembar2(n);
};
render();
// judul layar memakai nama iuran yang sama dengan menu
const _hias=hias;
hias=function(){_hias();document.querySelectorAll('#isi h2').forEach(h=>{if(!h.children.length)h.textContent=h.textContent.replace(/^C1 Peduli:/,'Iuran C1:').replace(/^Kas C1 Peduli$/,'Iuran C1').replace(/^Kas Peduli$/,'Program Empati Peduli')})};
render();

// ===== Rukun Pepadang: kasus kematian =====
function formKasus(){
  const d=$('#dialog'),sudah=new Set(data('Kas_Rukun_Pepadang').filter(r=>r.jenis==='KASUS').map(r=>r.kategori)),non=new Set(data('Peserta_Pepadang').filter(r=>r.status==='Nonaktif').map(r=>r.no_kk));
  const kk=new Map(kepala().map(h=>[h.no_kk,h.nama]));
  const L=data('Data_Warga').filter(w=>!sudah.has(w.id)&&!non.has(w.no_kk)&&w.aktif!=='FALSE').sort((a,b)=>a.nama.localeCompare(b.nama));
  d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Catat kasus kematian</h2><label>Nama yang meninggal<select name="kategori" required><option value="">- pilih warga terdaftar -</option>${L.map(w=>`<option value="${esc(w.id)}">${esc(w.nama)} (KK ${esc(kk.get(w.no_kk)||'?')})</option>`).join('')}</select></label><label>Tanggal wafat<input type="date" name="tanggal" value="${hari()}" required></label><p>Setiap Kepala Keluarga akan ditagih ${rp(15000)}.</p><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;const x=Object.fromEntries(new FormData(d.querySelector('form'))),w=L.find(v=>v.id===x.kategori);
    await antre('Kas_Rukun_Pepadang','add',{id:uid(),...x,periode:x.tanggal.slice(0,7),jenis:'KASUS',nominal:15000,no_kk:w.no_kk,keterangan:w.nama})};
  d.showModal();
}
function daftarKasus(){
  const L=data('Kas_Rukun_Pepadang').filter(r=>r.jenis==='KASUS').sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal)),bln=L.filter(r=>r.periode===F.bln).length,w=S.cache.meta.Kas_Rukun_Pepadang.w;
  return `<div class="kartu"><h2>Kasus kematian</h2><label>Bulan<input id="bln" type="month" value="${F.bln}"></label><p><strong>${bln} kasus = ${rp(bln*15000)} per KK</strong></p>${L.filter(r=>r.periode===F.bln).map(r=>`<div class="anggota"><span>${esc(r.keterangan)}<small> ${esc(r.tanggal)}${r.luring?' · tagihan dibuat setelah terkirim':''}</small></span>${w?tombol('🗑️ Batalkan',e=>{if(e.textContent==='Yakin?')antre('Kas_Rukun_Pepadang','batal',{id:r.id},r.diperbarui_pada);else e.textContent='Yakin?'}):''}</div>`).join('')||'<p>Tidak ada kasus di bulan ini.</p>'}</div>`;
}
const _lembar3=lembar;
lembar=function(n){
  if(n!=='Kas_Rukun_Pepadang')return _lembar3(n);
  F.kasus='';
  const atas=S.cache.meta[n].w?`<div class="alat">${tombol('➕ Catat kasus kematian',formKasus)}</div>`:'';
  return atas+(rinci?'':daftarKasus())+_lembar3(n);
};
render();
// nama Iuran C1 di menu dan judul
const _hias2=hias;
hias=function(){_hias2();
  document.querySelectorAll('#menu .aksi button,#isi h2').forEach(el=>{if(el.children.length)return;const t=el.textContent.replace(/(Kas )?C1 Peduli/,'Iuran C1');if(t!==el.textContent)el.textContent=t})};
render();

// ===== Pengeluaran semua kas + bukti foto/dokumen =====
async function bacaBukti(file){
  if(!file||!file.size)return '';
  if(file.type.startsWith('image/')){
    const img=await createImageBitmap(file),k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.8);
  }
  if(file.type!=='application/pdf'||file.size>3e6)throw Error('Bukti harus foto atau PDF, maksimal 3 MB');
  return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)});
}
function formKeluar(n,r){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>${r?'Unggah bukti':'Catat pengeluaran'}</h2>${r?`<p>${esc(r.keterangan)}, ${rp(r.nominal)}</p>`:`<label>Tanggal<input type="date" name="tanggal" value="${hari()}" required></label><label>Untuk keperluan<input name="keterangan" required></label><label>Jumlah (Rp)<input type="number" name="nominal" min="1" required></label>`}<label>Foto atau dokumen PDF bukti<input type="file" name="berkas" accept="image/*,application/pdf" ${r?'required':''}></label><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    const x=Object.fromEntries(new FormData(d.querySelector('form'))),file=x.berkas;delete x.berkas;
    let lampiran;try{lampiran=await bacaBukti(file)}catch(e){return pesan(e.message||'Berkas tidak bisa dibaca')}
    if(r)await antre(n,'update',{id:r.id,lampiran},r.diperbarui_pada);
    else await antre(n,'add',{id:uid(),...x,periode:x.tanggal.slice(0,7),jenis:'KELUAR',no_kk:'',...(lampiran&&{lampiran})})};
  d.showModal();
}
async function lihatBukti(n,r){
  try{
    let url=r.lampiran;
    if(!url){const x=await api({action:'bukti',token:S.sesi.token,sheet:n,id:r.id});url=`data:${x.mime};base64,${x.isi}`}
    const blob=await(await fetch(url)).blob(),u=URL.createObjectURL(blob),k=document.createElement('div');k.id='taut';
    k.innerHTML=`<div class="alat"><button>← Kembali</button><strong>Bukti pengeluaran</strong><a href="${u}" download="bukti.${blob.type==='application/pdf'?'pdf':'jpg'}">Unduh</a></div>${blob.type.startsWith('image/')?`<img src="${u}" alt="Bukti pengeluaran" style="max-width:100%;object-fit:contain;flex:1;min-height:0">`:'<p style="padding:12px">Dokumen PDF. Tekan Unduh untuk membukanya.</p>'}`;
    k.querySelector('button').onclick=()=>{URL.revokeObjectURL(u);k.remove()};document.body.append(k);
  }catch(e){pesan(e.message)}
}
function daftarKeluar(n){
  const w=S.cache.meta[n].w,L=data(n).filter(r=>r.jenis==='KELUAR').sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal));
  return `<div class="kartu"><h2>Pengeluaran: ${rp(L.reduce((s,r)=>s+Number(r.nominal),0))}</h2>${w?tombol('➖ Catat pengeluaran',()=>formKeluar(n)):''}${L.slice(0,30).map(r=>`<div class="anggota"><span>${esc(r.keterangan)}<small> ${esc(r.tanggal)} · ${rp(r.nominal)}</small></span>${r.bukti||r.lampiran?tombol('📎 Lihat',()=>lihatBukti(n,r)):w?tombol('📤 Unggah bukti',()=>formKeluar(n,r)):'<small>tanpa bukti</small>'}</div>`).join('')||'<p>Belum ada pengeluaran.</p>'}</div>`;
}
const _lembar4=lembar;
lembar=function(n){return _lembar4(n)+(/^Kas_/.test(n)?daftarKeluar(n):'')};
render();

// ===== Pemasukan semua kas, setoran ronda, penyaluran jimpitan =====
function formUang(n,judul,isian,tambah){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>${judul}</h2><label>Tanggal<input type="date" name="tanggal" value="${hari()}" required></label>${isian}<label>Jumlah (Rp)<input type="number" name="nominal" min="1" required></label><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;const x=Object.fromEntries(new FormData(d.querySelector('form')));
    await antre(n,'add',{id:uid(),...x,periode:x.tanggal.slice(0,7),...tambah})};
  d.showModal();
}
const SUMBER=`<label>Sumber dana<select name="kategori"><option>Donasi warga</option><option>Sirkuler</option><option>Kotak sukarela pertemuan</option><option>Sumber lain</option></select></label><label>Keterangan<input name="keterangan" required></label>`;
const hapus=(n,r)=>tombol('🗑️',e=>{if(e.textContent==='Yakin?')antre(n,'batal',{id:r.id},r.diperbarui_pada);else e.textContent='Yakin?'});
function daftarMasuk(n){
  const w=S.cache.meta[n].w,L=data(n).filter(r=>r.jenis==='MASUK'&&!r.no_kk).sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal)),semua=data(n).reduce((s,r)=>s+(r.jenis==='MASUK'?1:r.jenis==='KELUAR'?-1:0)*Number(r.nominal),0);
  return `<div class="kartu"><h2>Pemasukan lain & alokasi: ${rp(L.reduce((s,r)=>s+Number(r.nominal),0))}</h2><p><strong>Saldo kas: ${rp(semua)}</strong></p>${w?tombol('➕ Catat pemasukan',()=>formUang(n,'Catat pemasukan',SUMBER,{jenis:'MASUK',no_kk:''})):''}${L.slice(0,30).map(r=>`<div class="anggota"><span>${esc(r.keterangan)}<small> ${esc(r.tanggal)} · ${esc(r.kategori)} · ${rp(r.nominal)}</small></span>${w&&r.kategori!=='Alokasi Jimpitan'?hapus(n,r):''}</div>`).join('')}</div>`;
}
async function salur(batal){
  if(S.queue.some(q=>!q.publik))return pesan('Sinkronkan dulu antrean yang belum terkirim');
  try{await api({action:'alokasi',token:S.sesi.token,periode:F.bln,batal});pesan(batal?'Alokasi dibatalkan':'Jimpitan sudah disalurkan');await sinkron()}catch(e){pesan(e.message)}
}
function bayarBebas(){
  const n='Kas_Jimpitan';
  formUang(n,'Pembayaran warga (nominal bebas)',`<label>Kepala Keluarga<select name="no_kk" required><option value="">- pilih -</option>${kepala().map(h=>`<option value="${esc(h.no_kk)}">${esc(h.nama)}</option>`).join('')}</select></label>`,{jenis:'MASUK'});
}
function setoran(){
  const m=S.cache.meta,n='Kas_Jimpitan',ini=r=>r.periode===F.bln,tot=l=>l.reduce((s,r)=>s+Number(r.nominal),0);
  const L=data('Setoran_Ronda').filter(ini).sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal)),bayar=tot(data(n).filter(r=>ini(r)&&r.jenis==='MASUK'&&r.no_kk)),setor=tot(L),beda=setor-bayar;
  const salurTot=tot(data(n).filter(r=>ini(r)&&r.kategori==='Alokasi Jimpitan')),w=m.Setoran_Ronda?.w;
  return `<div class="kartu"><h2>Cocokkan bulan ${F.bln}</h2><p>Bayar warga: <strong>${rp(bayar)}</strong><br>Diterima petugas ronda: <strong>${rp(setor)}</strong><br><span class="lencana ${beda?'Belum':'Lunas'}">${beda?'Selisih '+rp(Math.abs(beda))+(beda>0?', pembayaran warga belum lengkap':', setoran ronda kurang'):'Cocok'}</span></p>
  ${m[n].w?tombol('💵 Bayar nominal lain',bayarBebas):''}${w?tombol('🏮 Catat setoran ronda',()=>formUang('Setoran_Ronda','Setoran petugas ronda','<label>Nama petugas / regu<input name="petugas" required></label>',{})):''}
  ${m.Formula_Alokasi_Jimpitan?.w?(salurTot?`<p>Sudah disalurkan ${rp(salurTot)}${salurTot!==bayar?' (ada perubahan sesudahnya, batalkan lalu salurkan ulang)':''}</p>`+tombol('↩️ Batalkan penyaluran',e=>{if(e.textContent==='Yakin batalkan?')salur(true);else e.textContent='Yakin batalkan?'}):tombol('🔀 Salurkan sesuai formula',e=>{if(e.textContent==='Yakin salurkan?')salur(false);else e.textContent='Yakin salurkan?'})):''}
  ${L.map(r=>`<div class="anggota"><span>${esc(r.petugas)}<small> ${esc(r.tanggal)} · ${rp(r.nominal)}</small></span>${w?hapus('Setoran_Ronda',r):''}</div>`).join('')}</div>`;
}
const _lembar5=lembar;
lembar=function(n){
  const h=_lembar5(n);
  if(n==='Kas_Jimpitan')return h+setoran();
  if(/^Kas_/.test(n)&&!['Kas_C1_Peduli','Kas_Utama'].includes(n))return daftarMasuk(n)+h;
  return h;
};
render();

// ===== Nama pengguna yang sedang masuk =====
const _render2=render;
render=function(){
  _render2();
  let el=$('#pengguna');
  if(!el){el=document.createElement('div');el.id='pengguna';document.querySelector('header').append(el)}
  el.hidden=!S.sesi;
  if(S.sesi)el.textContent='👤 '+(S.sesi.nama||S.sesi.username)+' · '+S.sesi.peran.split(',').map(p=>p.trim().replace(/^DIV_/,'').replace(/_/g,' ')).join(', ');
};
// ===== Potongan Kas PKK bisa diatur =====
function aturPKK(){
  const lama=data('Formula_Alokasi_Jimpitan').sort((a,b)=>String(a.diperbarui_pada).localeCompare(b.diperbarui_pada)).pop(),d=$('#dialog');
  if(!lama)return pesan('Formula belum tersedia, sinkronkan dulu');
  d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Potongan Kas PKK per bulan</h2><label>Jumlah (Rp)<input type="number" name="potongan_pkk" min="0" step="1000" list="pkk" value="${esc(lama.potongan_pkk)}" required></label><datalist id="pkk">${[50000,75000,100000,150000,200000].map(n=>`<option value="${n}">`).join('')}</datalist><p>Berlaku untuk penyaluran berikutnya.</p><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    await antre('Formula_Alokasi_Jimpitan','add',{id:uid(),potongan_pkk:d.querySelector('[name=potongan_pkk]').value,rincian:lama.rincian})};
  d.showModal();
}
const _lembar6=lembar;
lembar=function(n){
  const bisa=['Kas_Jimpitan','Formula_Alokasi_Jimpitan'].includes(n)&&S.cache.meta.Formula_Alokasi_Jimpitan?.w;
  return (bisa?`<div class="alat">${tombol('✂️ Atur potongan Kas PKK',aturPKK)}</div>`:'')+_lembar6(n);
};
render();

// ===== Publik: status bayar di Cek Tagihan, keuangan dalam tabel =====
const LABEL={belum:'Belum bayar',kurang:'Kurang bayar',lunas:'Lunas'},KELAS={belum:'Belum',kurang:'Kurang',lunas:'Lunas'};
function grafikBayar(){
  const s=S.publik?.status||[];
  return `<h3>Status bayar warga</h3><p>Ketuk grafik untuk melihat daftar nama.</p><div class="dua">${s.map(x=>{
    const t=x.lunas+x.kurang+x.belum;
    return `<details class="kartu" data-k="p${esc(x.nama)}"><summary><strong>${esc(x.nama)}</strong>${t?bulat([['Lunas',x.lunas],['Kurang',x.kurang],['Belum',x.belum]]):'<p>Belum ada tagihan</p>'}</summary>${['belum','kurang','lunas'].map(k=>{const L=(x.daftar||[]).filter(d=>d[1]===k).map(d=>d[0]).sort((a,b)=>a.localeCompare(b));return L.length?`<p class="lencana ${KELAS[k]}">${LABEL[k]}: ${L.length}</p><ol>${L.map(n=>`<li>${esc(n)}</li>`).join('')}</ol>`:''}).join('')}</details>`}).join('')||'<p>Belum ada data.</p>'}</div>`;
}
const angka=n=>Number(n).toLocaleString('id-ID');
function tabelKeuangan(){
  const kas=Object.entries(S.publik?.kas||{}),bln=[...new Set(kas.flatMap(([,o])=>Object.keys(o)))].sort();
  if(!bln.length)return '<p>Belum ada transaksi.</p>';
  const kini=bln.at(-1),nama=p=>new Date(p+'-01T00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'});
  const baris=kas.map(([n,o])=>{let awal=0;Object.entries(o).forEach(([b,v])=>{if(b<kini)awal+=v[0]-v[1]});const[m,k]=o[kini]||[0,0];return[nm(n),awal,m,k,awal+m-k]});
  const jml=i=>baris.reduce((s,r)=>s+r[i],0);
  let saldo=0;const riwayat=bln.map(b=>{const m=kas.reduce((s,[,o])=>s+(o[b]?.[0]||0),0),k=kas.reduce((s,[,o])=>s+(o[b]?.[1]||0),0);saldo+=m-k;return[nama(b),m,k,saldo]}).reverse();
  return `<div class="ringkas">Uang kas sekarang<b>${rp(jml(4))}</b></div>
  <h3>Per kas, ${nama(kini)} (Rp)</h3><div class="gulir"><table><tr><th>Kas<th>Awal<th>Masuk<th>Keluar<th>Saldo</tr>${baris.map(r=>`<tr><td>${esc(r[0])}${r.slice(1).map(v=>`<td>${angka(v)}`).join('')}</tr>`).join('')}<tr class="jumlah"><td>Jumlah${[1,2,3,4].map(i=>`<td>${angka(jml(i))}`).join('')}</tr></table></div>
  <h3>Per bulan (Rp)</h3><div class="gulir"><table><tr><th>Bulan<th>Masuk<th>Keluar<th>Saldo</tr>${riwayat.map(r=>`<tr><td>${r[0]}${r.slice(1).map(v=>`<td>${angka(v)}`).join('')}</tr>`).join('')}</table></div>
  <p><small>Masuk dan Keluar termasuk pemindahan antarkas, misalnya pembagian Jimpitan.</small></p>`;
}
const _publik3=publik;
publik=function(){
  const d=document.createElement('div');d.innerHTML=_publik3();
  d.querySelector('details[data-k=bayar]')?.remove();
  d.querySelector('details[data-k=Cek]')?.insertAdjacentHTML('beforeend',grafikBayar());
  const u=d.querySelector('details[data-k=uang]');
  if(u){const s=u.querySelector('summary'),grafik=[...u.childNodes].filter(x=>x!==s);
    const g=document.createElement('details');g.dataset.k='ugrafik';g.innerHTML='<summary><strong>Lihat grafik</strong></summary>';g.append(...grafik);
    u.insertAdjacentHTML('beforeend',tabelKeuangan());u.append(g)}
  return d.innerHTML;
};
render();

// ===== Kop surat, footer, dan nama pengurus =====
const JABATAN={nama_ketua_rt:'Ketua RT 13',nama_sekretaris:'Sekretaris',nama_bendahara:'Bendahara',nama_ketua_rw:'Ketua RW 03'};
const pejabat=k=>atur(k)||S.publik?.pengurus?.[k]||'';
const KOP=['PENGURUS RUKUN TETANGGA 13 / RUKUN WARGA 03','KELURAHAN KRICAK, KEMANTREN TEGALREJO','KOTA YOGYAKARTA'];
const KAKI='Sekretariat RT 13 / RW 03 Kricak, Tegalrejo, Yogyakarta 55242';
// Petugas: nama pengguna yang masuk. Bendahara, Sekretaris, Admin Utama (dan publik): Ketua RT + Sekretaris
function penanda(){
  const peran=(S.sesi?.peran||'').split(',').map(x=>x.trim());
  if(!S.sesi||peran.some(p=>['SUPER_ADMIN','BENDAHARA','ADMIN_SEKRETARIS'].includes(p)))
    return ['nama_ketua_rt','nama_sekretaris'].map(k=>[JABATAN[k],pejabat(k)]);
  return [['Petugas Input',S.sesi.nama||S.sesi.username]];
}
cetak=function(html){
  let c=$('#cetak');if(!c){c=document.createElement('div');c.id='cetak';document.body.append(c)}
  const ttd=/Mengetahui/.test(html)?'':`<div class="ttd">${penanda().map(([j,n])=>`<div>${j}<br><br><br>( ${esc(n||'..................')} )</div>`).join('')}</div>`;
  c.innerHTML=`<div class="kop"><img src="${LOGO_KOP}" alt=""><div>${KOP.map(x=>`<b>${x}</b>`).join('')}</div></div>${html}${ttd}<footer>${KAKI}</footer>`;
  c.querySelector('img').decode().catch(()=>{}).then(()=>print());
};
buatPDF=function(baris){
  const t=x=>String(x).replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/·/g,'-').replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
  const jpg=atob(LOGO_KOP.split(',')[1]),ttd=['',...penanda().map(([j,n])=>' '.repeat(44)+`${j}: ${n||'..................'}`)];
  const semua=[...baris,...ttd],hal=[];for(let i=0;i<semua.length;i+=54)hal.push(semua.slice(i,i+54));
  const teks=(f,u,x,y,s)=>`BT /${f} ${u} Tf ${x} ${y} Td (${t(s)}) Tj ET\n`;
  const o=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${hal.length}/Kids[${hal.map((_,i)=>6+i*2+' 0 R').join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Courier>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>',
    `<</Type/XObject/Subtype/Image/Width 260/Height 260/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n${jpg}\nendstream`];
  hal.forEach((h,i)=>{const c='q 68 0 0 68 45 756 cm /L Do Q\n'+KOP.map((x,j)=>teks('B',j?11:12,128,806-j*16,x)).join('')+'1.5 w 45 748 m 550 748 l S\n'+h.map((x,j)=>teks('F',10,50,728-j*12,x)).join('')+'0.5 w 45 50 m 550 50 l S\n'+teks('F',8,50,38,`${KAKI}  |  Hal. ${i+1}/${hal.length}`);
    o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R/B 4 0 R>>/XObject<</L 5 0 R>>>>/Contents ${7+i*2} 0 R>>`,`<</Length ${c.length}>>\nstream\n${c}\nendstream`)});
  let p='%PDF-1.4\n';const at=o.map((x,i)=>{const n=p.length;p+=`${i+1} 0 obj\n${x}\nendobj\n`;return n});
  const x=p.length;p+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new File([Uint8Array.from(p,ch=>ch.charCodeAt(0))],'dokumen-rt13.pdf',{type:'application/pdf'});
};
function aturPengurus(){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Nama pengurus</h2>${Object.entries(JABATAN).map(([k,v])=>`<label>${v}<input name="${k}" value="${esc(atur(k))}"></label>`).join('')}<div class="aksi"><button value="ok">💾 Simpan</button><button value="batal">← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    for(const[k,v]of new FormData(d.querySelector('form'))){const lama=data('Pengaturan').find(r=>r.kunci===k);if((lama?.nilai||'')===v)continue;
      await antre('Pengaturan',lama?'update':'add',{id:lama?.id||uid(),kunci:k,nilai:v},lama?.diperbarui_pada)}};
  d.showModal();
}
const _tampilan2=halamanTampilan;
halamanTampilan=function(){return `<div class="alat">${tombol('🖊️ Nama pengurus (laporan & surat)',aturPengurus)}</div>`+_tampilan2()};

// ===== Template surat, undangan, berita duka: Word, PDF, gambar, atau teks =====
PILIH.agama=['','Islam','Kristen','Katolik','Hindu','Buddha','Konghucu','Kepercayaan'];
const JENIS=['Surat','Undangan','Berita Duka Muslim','Berita Duka Umum'];
const MIME={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
function formTemplat(){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Unggah template</h2><label>Jenis<select name="nama">${JENIS.map(j=>`<option>${j}</option>`).join('')}</select></label><label>Berkas Word, PDF, gambar, atau teks (maks. 3 MB)<input type="file" name="berkas" accept=".doc,.docx,.pdf,.txt,image/jpeg,image/png" required></label><p>Teks (.txt) terisi otomatis. Word, PDF, dan gambar disimpan sebagai contoh yang bisa diunduh.</p><div class="aksi"><button value="ok">💾 Unggah</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    const fd=new FormData(d.querySelector('form')),file=fd.get('berkas'),ext=file.name.split('.').pop().toLowerCase(),isi={id:uid(),nama:fd.get('nama'),nama_berkas:file.name};
    if(ext==='txt')isi.isi=(await file.text()).slice(0,20000);
    else{if(!MIME[ext]||file.size>3e6)return pesan('Berkas harus Word, PDF, atau gambar, maksimal 3 MB');
      isi.lampiran=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok('data:'+MIME[ext]+';base64,'+r.result.split(',')[1]);r.readAsDataURL(file)})}
    await antre('Template_Surat','add',isi)};
  d.showModal();
}
async function unduhTemplat(r){
  try{let url=r.lampiran;if(!url){const x=await api({action:'bukti',token:S.sesi.token,sheet:'Template_Surat',id:r.id});url=`data:${x.mime};base64,${x.isi}`}
    unduh(new File([await(await fetch(url)).blob()],r.nama_berkas||'template'))}catch(e){pesan(e.message)}
}
function halamanTemplat(){
  const w=S.cache.meta.Template_Surat.w,L=data('Template_Surat');
  return `<h2>Template surat, undangan, berita duka</h2>${w?tombol('📤 Unggah template',formTemplat):''}<div class="kisi">${JENIS.map(j=>`<article class="kartu"><h2>${j}</h2>${L.filter(r=>r.nama===j).map(r=>`<div class="anggota"><span>${esc(r.nama_berkas||'Teks template')}</span>${r.bukti||r.lampiran?tombol('⬇️ Unduh',()=>unduhTemplat(r)):''}${w?tombol('🗑️',e=>{if(e.textContent==='Yakin?')antre('Template_Surat','batal',{id:r.id},r.diperbarui_pada);else e.textContent='Yakin?'}):''}</div>`).join('')||'<p>Belum ada.</p>'}</article>`).join('')}</div>`;
}
contoh['Berita Duka Muslim']='Innalillahi wa inna ilaihi raji’un.\nTelah berpulang ke rahmatullah: (nama)\nUsia: \nDimakamkan: \nRumah duka: ';
contoh['Berita Duka Umum']='Telah berpulang: (nama)\nSemoga mendapat tempat terbaik di sisi Tuhan Yang Maha Esa.\nUsia: \nDimakamkan: \nRumah duka: ';
const _lembar7=lembar;
lembar=function(n){
  if(n==='Template_Surat')return halamanTemplat();
  const h=document.createElement('div');h.innerHTML=_lembar7(n);
  if(n==='Pengumuman'&&S.cache.meta[n].w){
    const lama=[...h.querySelectorAll('[data-a]')].find(b=>b.textContent==='➕ Berita Duka');
    if(lama)lama.outerHTML=['Berita Duka Muslim','Berita Duka Umum'].map(j=>tombol('➕ '+j,()=>form(n,{jenis:'Berita Duka',status:'TAYANG',tanggal:hari(),isi:templat(j)||contoh[j],judul:'Berita Duka'}))).join('');
  }
  return (n==='Pengaturan'&&S.cache.meta[n].w?`<div class="alat">${tombol('🖊️ Nama pengurus',aturPengurus)}</div>`:'')+h.innerHTML;
};
merek();render();
