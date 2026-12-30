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
const MENU_INFO={'Tampilan Akses Publik':['🏠','Halaman warga'],'Administrasi':['🗂️','Warga, surat, info'],'Bendahara':['💰','Kas dan rekap'],'Sosial & Santunan':['🤝','Sosial dan peduli'],'Arisan':['🎲','Peserta dan setoran'],'Ronda & Jimpitan':['🏮','Jaga dan jimpitan'],'Kegiatan & Pembangunan':['🏗️','Acara dan proyek'],'UMKM & Perlengkapan':['🛍️','Usaha dan inventaris'],'Sistem':['⚙️','Akun dan data'],'Pengaturan Tampilan':['🎨','Logo, slide, tautan'],'Keluar Akun':['🚪','Akhiri sesi']};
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
  if(n==='Kas_Peduli'&&S.cache.meta[n].w)atas=tombol('➕ Catat total perolehan',formPeduli);
  if(['Pengaturan','Kas_C1_Peduli','Kas_Arisan','Kas_Jimpitan'].includes(n)&&S.cache.meta.Pengaturan?.w)atas+=tombol('💵 Atur nominal iuran',aturTarif);
  return (atas?`<div class="alat">${atas}</div>`:'')+_lembar2(n);
};
render();
// judul layar memakai nama iuran yang sama dengan menu
const _hias=hias;
hias=function(){_hias();document.querySelectorAll('#isi h2').forEach(h=>{h.textContent=h.textContent.replace(/^C1 Peduli:/,'Iuran C1:').replace(/^Kas C1 Peduli$/,'Iuran C1').replace(/^Kas Peduli$/,'Program Empati Peduli')})};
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
  document.querySelectorAll('#menu .aksi button,#isi h2').forEach(el=>{el.textContent=el.textContent.replace(/(Kas )?C1 Peduli/,'Iuran C1').replace(/^Peserta C1$/,'Peserta C1').replace(/^Iuran C1: /,'Iuran C1: ')})};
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
