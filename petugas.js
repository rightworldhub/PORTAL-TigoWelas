// ===== Cari warga (publik): hanya nama dan nomor rumah =====
const rumah=a=>String(a||'').replace(/\s*RT\s*\d+.*$/i,'').trim()||'belum diisi';
const _publik13=publik;
publik=function(){
  const d=document.createElement('div');d.innerHTML=_publik13();
  d.querySelector('details[data-k=warga]>summary')?.insertAdjacentHTML('afterend',`<form id="carirumah"><label>Cari nama atau nomor rumah<input name="kata" required placeholder="contoh: Budi atau 759"></label><button>🔍 Cari</button></form><div id="hasil-warga" aria-live="polite"></div>`);
  return d.innerHTML;
};
document.addEventListener('submit',async e=>{
  if(e.target.id!=='carirumah')return;e.preventDefault();e.stopImmediatePropagation();
  const out=$('#hasil-warga');out.textContent='Mencari...';
  try{const r=await api({action:'cariwarga',kata:new FormData(e.target).get('kata')});
    out.innerHTML=r.hasil.length?`<ol>${r.hasil.map(x=>`<li><strong>${esc(x.nama)}</strong><br>${esc(rumah(x.alamat))}</li>`).join('')}</ol>${r.lebih?'<p>Masih ada hasil lain, ketik lebih lengkap.</p>':''}`:'<p>Tidak ditemukan.</p>'}
  catch(x){out.textContent=x.message}
},true);

// ===== Catat pembayaran: filter status; Jimpitan diisi manual =====
const _centang=centang;
centang=function(n){
  const m=S.cache.meta[n],simpanF={q:F.q,s:F.s};
  F.q='';F.s='Semua';const semua=daftarIuran(n);F.q=simpanF.q;F.s=simpanF.s;
  const L=daftarIuran(n),jml=s=>semua.filter(x=>x.st.s===s).length,jimpit=n==='Kas_Jimpitan';
  const tarif=n==='Kas_Pangrupiloyo'?25000:n==='Kas_Rukun_Pepadang'?15000:Number(atur('tarif_'+n.split('_')[1].toLowerCase()));
  let h=`<h2>${nm(n)}: catat pembayaran</h2><div class="alat"><input id="cari" placeholder="Cari nama atau 4 digit KK" value="${esc(F.q)}"><select id="fs" aria-label="Status pembayaran">${[['Semua','Semua',semua.length],['Belum Lunas','Belum bayar',jml('Belum Lunas')],['Kurang Bayar','Kurang bayar',jml('Kurang Bayar')],['Lunas','Lunas',jml('Lunas')]].map(([v,t,c])=>`<option value="${v}" ${F.s===v?'selected':''}>${t} (${c})</option>`).join('')}</select>`;
  if(n!=='Kas_Rukun_Pepadang')h+=`<input id="bln" type="month" value="${F.bln}" aria-label="Bulan">`;
  h+=tombol('Rincian & laporan',()=>{rinci=true;render()})+`</div><p><strong>Lunas ${jml('Lunas')} dari ${semua.length} KK</strong>${tarif?` · ${jimpit?'minimal ':''}${rp(tarif)}`:' · isi nominal iuran dulu'}</p><div class="daftar">`;
  h+=L.map(({h:k,st})=>{
    const lunas=st.s==='Lunas',kurang=Math.max(0,(st.due||0)-st.paid),info=`<span>${esc(k.nama)}<small>${samar(k.no_kk)}${st.paid?' · dibayar '+rp(st.paid):''}${!lunas&&kurang?' · kurang '+rp(kurang):''}${jimpit&&st.paid>tarif?' · bayar lebih '+rp(st.paid-tarif):''}${jimpit&&!lunas&&st.paid?' · belum lunas':''}${st.luring?' · belum terkirim':''}</small></span>`;
    if(!jimpit){const i=aksi.push(el=>bayar(n,k,kurang,el))-1;
      return `<label class="baris ${lunas?'sudah':''}"><input type="checkbox" data-bayar="${i}" ${lunas?'checked':''} ${m.w&&(lunas||kurang)?'':'disabled'}>${info}</label>`}
    const catat=tombol('Catat',b=>{const v=Number(b.parentElement.querySelector('input').value);if(!Number.isInteger(v)||v<=0)return pesan('Isi jumlah yang dibayar');
      antre(n,'add',{id:uid(),tanggal:hari(),periode:F.bln,no_kk:k.no_kk,jenis:'MASUK',nominal:v})});
    const riwayat=data(n).filter(r=>r.no_kk===k.no_kk&&r.jenis==='MASUK'&&r.periode===F.bln).map(r=>tombol('🗑️ '+rp(r.nominal),e=>{if(e.textContent!=='Yakin hapus?'){e.textContent='Yakin hapus?';return}
      if(S.queue.some(q=>q.op==='add'&&q.data.id===r.id)){if(sibuk)return pesan('Sedang dikirim, coba lagi');S.queue=S.queue.filter(q=>q.data?.id!==r.id);simpan('queue');render()}else antre(n,'batal',{id:r.id},r.diperbarui_pada)})).join('');
    return `<div class="baris ${lunas?'sudah':''}">${lunas?'✅':'⬜'}${info}${m.w?`<div class="isi-bayar"><input type="number" inputmode="numeric" min="1" step="1000" value="${lunas?'':kurang||''}" placeholder="Jumlah Rp" aria-label="Jumlah bayar ${esc(k.nama)}">${catat}${riwayat}</div>`:''}</div>`}).join('');
  return h+(L.length?'</div>':'Tidak ada warga pada pilihan ini.</div>');
};

// ===== Penanda tangan sesuai petugas pos, tanggal dan jam cetak =====
const POS_PERAN={Kas_Arisan:['DIV_ARISAN','Arisan'],Peserta_Arisan:['DIV_ARISAN','Arisan'],Kas_Sosial:['DIV_SOSIAL','Sosial'],Kas_Tali_Asih:['DIV_SOSIAL','Tali Asih'],Kas_Pangrupiloyo:['DIV_PANGRUPILOYO','Pangrupiloyo'],Peserta_Pangrupiloyo:['DIV_PANGRUPILOYO','Pangrupiloyo'],Kas_Rukun_Pepadang:['DIV_RUKUN_PEPADANG','Rukun Pepadang'],Peserta_Pepadang:['DIV_RUKUN_PEPADANG','Rukun Pepadang'],Kas_Pembangunan:['DIV_PEMBANGUNAN','Pembangunan'],Kas_Jimpitan:['DIV_RONDA_JIMPITAN','Ronda & Jimpitan'],Wajib_Ronda:['DIV_RONDA_JIMPITAN','Ronda & Jimpitan'],Kas_C1_Peduli:['DIV_C1_PEDULI','Iuran C1'],Kas_Peduli:['DIV_C1_PEDULI','Empati Peduli'],Agenda_Acara:['DIV_AGENDA_ACARA','Acara'],Kas_Acara:['DIV_AGENDA_ACARA','Acara'],Data_UMKM:['DIV_UMKM','UMKM'],Kas_Budaya:['DIV_BUDAYA','Budaya'],Inventaris_RT:['DIV_PERLENGKAPAN','Perlengkapan'],Peminjaman_Aset:['DIV_PERLENGKAPAN','Perlengkapan']};
const BENDA=['Kas_Utama','Rekap_Bulanan','Kategori_Kas','Formula_Alokasi_Jimpitan','Riwayat_Alokasi_Jimpitan'];
penanda=function(){
  const j=k=>[JABATAN[k],pejabat(k)];
  if(S.sesi&&BENDA.includes(halaman))return [j('nama_ketua_rt'),j('nama_bendahara'),j('nama_sekretaris')];
  const pos=S.sesi&&POS_PERAN[halaman];
  if(!pos)return [j('nama_ketua_rt'),j('nama_sekretaris')];
  const sendiri=S.sesi.peran.split(',').map(x=>x.trim()).includes(pos[0]);
  return [['Petugas '+pos[1],sendiri?S.sesi.nama||S.sesi.username:S.cache?.petugas?.[pos[0]]||'']];
};
const waktuCetak=()=>'Yogyakarta, '+new Date().toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(' pukul ',', pukul ')+' WIB';
const _cetak13=cetak;
cetak=function(html){
  const tgl=`<p class="tgl">${waktuCetak()}</p>`;
  _cetak13(html.includes('class="ttd"')?html.replace('<div class="ttd">',tgl+'<div class="ttd">'):html+tgl);
};
const _buat13=buatPDF;
buatPDF=function(b){return _buat13([...b,'',' '.repeat(44)+waktuCetak()])};
render();

// ===== Ikon kartu Ronda: kentongan dan uang 2000 (ilustrasi buatan sendiri) =====
MENU_INFO['Ronda & Jimpitan'][0]='<svg viewBox="0 0 96 64" width="84" height="56" role="img" aria-label="Kentongan dan uang 2000">'+
 '<path d="M20 3v8" stroke="#e8d3a0" stroke-width="3" stroke-linecap="round"/><rect x="9" y="10" width="22" height="50" rx="10" fill="#b9772f" stroke="#5a3410" stroke-width="2"/>'+
 '<rect x="17" y="19" width="6" height="30" rx="3" fill="#3a1f08"/><path d="M10 20h20M10 50h20" stroke="#5a3410" stroke-width="2"/>'+
 '<path d="M31 47l10-17" stroke="#d9a35a" stroke-width="4" stroke-linecap="round"/>'+
 '<g transform="rotate(-8 66 42)"><rect x="40" y="27" width="52" height="30" rx="3" fill="#cfd3d6" stroke="#5f666b" stroke-width="2"/><rect x="44" y="31" width="44" height="22" rx="2" fill="none" stroke="#8a9298"/>'+
 '<circle cx="54" cy="42" r="6" fill="#aab1b6"/><text x="74" y="47" font-size="13" font-weight="700" text-anchor="middle" fill="#2f3438" font-family="sans-serif">2000</text></g></svg>';
render();

// ===== Kalender Masehi & Jawa (dihitung di perangkat, tetap jalan saat luring) =====
const PASARAN=['Legi','Pahing','Pon','Wage','Kliwon'];
const BULAN_JAWA=['Sura','Sapar','Mulud','Bakda Mulud','Jumadil Awal','Jumadil Akhir','Rejeb','Ruwah','Pasa','Sawal','Sela','Besar'];
const TAHUN_JAWA=['Alip','Ehe','Jimawal','Je','Dal','Be','Wawu','Jimakir'];
const PANJANG=[354,355,354,354,355,354,354,355]; // satu windu = 2835 hari
function tanggalJawa(y,m,d){
  // Patokan kurup Asapon: 1 Sura Alip 1867 = Selasa Pon, 24 Maret 1936
  const selisih=Math.round((Date.UTC(y,m-1,d)-Date.UTC(1936,2,24))/86400000);
  let sisa=((selisih%2835)+2835)%2835,tahun=1867+Math.floor(selisih/2835)*8,i=0;
  while(sisa>=PANJANG[i]){sisa-=PANJANG[i];i++}
  tahun+=i;let b=0;
  for(;b<11;b++){const n=b%2?29:30;if(sisa<n)break;sisa-=n}
  return{hari:sisa+1,bulan:BULAN_JAWA[b],tahun,nama:TAHUN_JAWA[i],pasaran:PASARAN[(((selisih+2)%5)+5)%5]};
}
const kal=document.createElement('div');kal.id='kalender';
kal.innerHTML='<div class="angka-tgl" id="k-angka"></div><div class="teks-tgl"><strong id="k-hari"></strong><span id="k-masehi"></span><span id="k-jawa"></span></div><div class="jam"><time id="k-jam"></time><small>WIB</small></div>';
$('#hero').prepend(kal);
const isiTeks=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t};
function detak(){
  const wib=new Date(Date.now()+7*3600000),y=wib.getUTCFullYear(),m=wib.getUTCMonth()+1,d=wib.getUTCDate(),j=tanggalJawa(y,m,d),dua=n=>String(n).padStart(2,'0');
  const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  isiTeks('#k-angka',String(d));isiTeks('#k-hari',HARI[wib.getUTCDay()]+' '+j.pasaran);isiTeks('#k-masehi',`${d} ${BLN[m-1]} ${y}`);
  isiTeks('#k-jawa',`${j.hari} ${j.bulan} ${j.tahun} ${j.nama}`);isiTeks('#k-jam',`${dua(wib.getUTCHours())}.${dua(wib.getUTCMinutes())}.${dua(wib.getUTCSeconds())}`);
}


// ===== Nama singkat di header =====
const namaSingkat=n=>String(n||'').trim().split(/\s+/).find(k=>!/^(bapak|ibu|pak|bu|bpk|h|hj|drs|dr|ir)\.?$/i.test(k))||String(n||'');
const _render14=render;
render=function(){_render14();const el=$('#pengguna');if(S.sesi&&el&&el.firstChild?.nodeType===3)el.firstChild.nodeValue='👤 '+namaSingkat(S.sesi.nama||S.sesi.username)};

// ===== Jam analog klasik dan tanggal Hijriah (Umm al-Qura, tanpa internet) =====
const ROMAWI=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
$('#kalender .jam').innerHTML='<svg id="analog" viewBox="0 0 100 100" role="img"><circle cx="50" cy="50" r="48" fill="#fbf6e9" stroke="#8a6a1f" stroke-width="4"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="#8a6a1f" stroke-width=".8"/>'+
  Array.from({length:60},(_,i)=>`<path d="M50 8v${i%5?1.5:3.5}" stroke="#3b2f14" stroke-width="${i%5?.6:1.4}" transform="rotate(${i*6} 50 50)"/>`).join('')+
  ROMAWI.map((r,i)=>{const a=i*Math.PI/6;return`<text x="${(50+31*Math.sin(a)).toFixed(1)}" y="${(53-31*Math.cos(a)).toFixed(1)}" text-anchor="middle" font-size="8.5" font-family="Georgia,serif" font-weight="700" fill="#2a2008">${r}</text>`}).join('')+
  '<path id="j-jam" d="M50 56V29" stroke="#1d1605" stroke-width="3.6" stroke-linecap="round"/><path id="j-menit" d="M50 58V17" stroke="#1d1605" stroke-width="2.2" stroke-linecap="round"/><path id="j-detik" d="M50 62V13" stroke="#a82a1c" stroke-width=".9"/><circle cx="50" cy="50" r="3" fill="#8a6a1f"/></svg>';
$('#k-masehi').insertAdjacentHTML('afterend','<span id="k-hijri"></span>');
const BULAN_HIJRI=['Muharram','Safar','Rabiulawal','Rabiulakhir','Jumadilawal','Jumadilakhir','Rajab','Syakban','Ramadan','Syawal','Zulkaidah','Zulhijah'];
let FMT_H=null;try{const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:'UTC',day:'numeric',month:'numeric',year:'numeric'});if(/islamic/.test(f.resolvedOptions().calendar))FMT_H=f}catch{}
function hijriah(wib){
  if(!FMT_H)return'';
  const b=Object.fromEntries(FMT_H.formatToParts(wib).map(x=>[x.type,x.value]));
  return `${b.day} ${BULAN_HIJRI[parseInt(b.month)-1]} ${parseInt(b.year)} H`;
}
detak=function(){
  const wib=new Date(Date.now()+7*3600000),y=wib.getUTCFullYear(),m=wib.getUTCMonth()+1,d=wib.getUTCDate(),j=tanggalJawa(y,m,d);
  const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  isiTeks('#k-angka',String(d));isiTeks('#k-hari',HARI[wib.getUTCDay()]+' '+j.pasaran);isiTeks('#k-masehi',`${d} ${BLN[m-1]} ${y}`);
  isiTeks('#k-hijri',hijriah(wib));isiTeks('#k-jawa',`${j.hari} ${j.bulan} ${j.tahun} ${j.nama}`);
  const h=wib.getUTCHours(),mn=wib.getUTCMinutes(),s=wib.getUTCSeconds();
  [['#j-jam',(h%12)*30+mn/2],['#j-menit',mn*6+s/10],['#j-detik',s*6]].forEach(([id,a])=>$(id).setAttribute('transform',`rotate(${a} 50 50)`));
  $('#analog').setAttribute('aria-label',`Pukul ${String(h).padStart(2,'0')}.${String(mn).padStart(2,'0')} WIB`);
};
const detakBaru=setInterval(()=>detak(),1000);detak();render();

// ===== Kartu waktu: matahari/bulan, jam analog, 3 kalender berjajar (di bawah slogan) =====
const jamEl=$('#analog');
kal.innerHTML='<div class="atas"><div class="langit"><div id="k-langit"></div><small id="k-ket"></small></div><strong id="k-hari"></strong><div class="jam"></div></div><div class="tiga">'+
  [['m','Masehi'],['h','Hijriah'],['j','Jawa']].map(([k,t])=>`<div><small>${t}</small><b id="t-${k}"></b><span id="b-${k}"></span><span id="y-${k}"></span></div>`).join('')+'</div>';
kal.querySelector('.jam').append(jamEl);
$('#slogan').after(kal);
// jam terbit/terbenam perkiraan untuk Yogyakarta (7,78 LS, 110,37 BT), dalam menit WIB
function matahari(wib){
  const n=Math.floor((wib-Date.UTC(wib.getUTCFullYear(),0,0))/86400000),r=Math.PI/180,g=2*Math.PI*(n-1)/365;
  const dek=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g);
  const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  const ha=Math.acos(Math.cos(90.833*r)/(Math.cos(-7.78*r)*Math.cos(dek))-Math.tan(-7.78*r)*Math.tan(dek))/r;
  const tengah=720-4*110.37-eq+420;return[tengah-4*ha,tengah+4*ha];
}
const umurBulan=t=>(((t-Date.UTC(2000,0,6,18,14))/86400000)%29.530588853+29.530588853)%29.530588853;
const jm=m=>String(Math.floor(m/60)).padStart(2,'0')+'.'+String(Math.floor(m%60)).padStart(2,'0');
function langit(wib){
  const menit=wib.getUTCHours()*60+wib.getUTCMinutes(),[terbit,benam]=matahari(wib),siang=menit>=terbit&&menit<benam;
  if(siang){
    const p=(menit-terbit)/(benam-terbit),a=Math.PI*(1-p),x=50+38*Math.cos(a),y=50-34*Math.sin(a),rendah=p<.12||p>.88;
    return{ket:p<.12?'Matahari terbit':p>.88?'Menjelang terbenam':'Siang',svg:`<rect width="100" height="64" rx="10" fill="${rendah?'#f3a45c':'#8fd0f5'}"/><path d="M12 50A38 34 0 0 1 88 50" fill="none" stroke="#fff" stroke-dasharray="2 3"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${rendah?'#e8551f':'#ffd23f'}" stroke="#fff3b0" stroke-width="3"/><path d="M0 50h100v4q0 10-10 10H10Q0 64 0 54z" fill="#3c7a4a"/>`};
  }
  const umur=umurBulan(wib.getTime()-7*3600000),f=umur/29.530588853,cos=Math.cos(2*Math.PI*f),rx=(16*Math.abs(cos)).toFixed(2),muda=f<.5;
  // sisi terang: busur tepi lalu busur batas bayangan
  const terang=`M50 10A16 16 0 0 ${muda?1:0} 50 42A${rx} 16 0 0 ${muda?(cos>0?0:1):(cos>0?1:0)} 50 10Z`;
  const lewat=((menit-benam+1440)%1440)/(1440-(benam-terbit)),x=(12+76*lewat)-50,y=22-14*Math.sin(Math.PI*lewat);
  return{ket:'Bulan, hari ke-'+(Math.floor(umur)+1),svg:`<rect width="100" height="64" rx="10" fill="#14213d"/>${[[14,14],[30,40],[72,12],[86,34],[60,46]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="1" fill="#fff"/>`).join('')}<g transform="translate(${x.toFixed(1)} ${(y-14).toFixed(1)})"><circle cx="50" cy="26" r="16" fill="#3a4663"/><path d="${terang}" fill="#f6efd0"/></g><path d="M0 50h100v4q0 10-10 10H10Q0 64 0 54z" fill="#0b1526"/>`};
}
let langitTerakhir='';
detak=function(){
  const wib=new Date(Date.now()+7*3600000),y=wib.getUTCFullYear(),m=wib.getUTCMonth()+1,d=wib.getUTCDate(),j=tanggalJawa(y,m,d),h=wib.getUTCHours(),mn=wib.getUTCMinutes(),s=wib.getUTCSeconds();
  const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const H=hijriah(wib).match(/^(\d+) (.+) (\d+ H)$/);
  isiTeks('#k-hari',HARI[wib.getUTCDay()]+' '+j.pasaran);
  [['m',d,BLN[m-1],y],['h',H?.[1]||'-',H?.[2]||'',H?.[3]||''],['j',j.hari,j.bulan,j.tahun+' '+j.nama]].forEach(([k,a,b,c])=>{isiTeks('#t-'+k,String(a));isiTeks('#b-'+k,b);isiTeks('#y-'+k,String(c))});
  [['#j-jam',(h%12)*30+mn/2],['#j-menit',mn*6+s/10],['#j-detik',s*6]].forEach(([id,a])=>$(id).setAttribute('transform',`rotate(${a} 50 50)`));
  $('#analog').setAttribute('aria-label',`Pukul ${jm(h*60+mn)} WIB`);
  const kunci=d+':'+h+':'+mn;
  if(kunci!==langitTerakhir){langitTerakhir=kunci;const L=langit(wib);$('#k-langit').innerHTML=`<svg viewBox="0 0 100 64" role="img" aria-label="${L.ket}">${L.svg}</svg>`;isiTeks('#k-ket',L.ket)}
};
detak();

// ===== Layar memuat setelah berhasil masuk =====
let baruMasuk=false;
const _kilat=kilat;
kilat=function(ikon,teks,lama){if(ikon==='✅')baruMasuk=true;_kilat(ikon,teks,lama)};
const _sinkron=sinkron;
sinkron=async function(){
  const perlu=S.sesi&&!S.sesi.wajib&&(baruMasuk||!S.cache)&&navigator.onLine&&!$('#muat');
  if(!perlu)return _sinkron();
  const k=document.createElement('div');k.id='muat';k.setAttribute('role','status');k.innerHTML=`<img src="${LOGO_KOP}" alt=""><p>Memuat tampilan akses...</p>`;document.body.append(k);
  const mulai=Date.now();
  try{await _sinkron();while((sibuk||Date.now()-mulai<1600)&&Date.now()-mulai<25000)await new Promise(r=>setTimeout(r,200))}
  finally{k.remove();baruMasuk=false}
};

// ===== Penyaluran jimpitan berjeda dua bulan =====
const JEDA_ALOKASI=2; // uang terkumpul bulan N dibagi pada bulan N+2
function bulanSumber(b){const[y,m]=b.split('-').map(Number);const d=new Date(Date.UTC(y,m-1-JEDA_ALOKASI,1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')}
const namaBulan=b=>new Date(b+'-01T00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'});
function setoran(){
  const m=S.cache.meta,n='Kas_Jimpitan',src=bulanSumber(F.bln),tot=l=>l.reduce((s,r)=>s+Number(r.nominal),0);
  const L=data('Setoran_Ronda').filter(r=>r.periode===src).sort((a,b)=>String(b.tanggal).localeCompare(a.tanggal));
  const bayar=tot(data(n).filter(r=>r.periode===src&&r.jenis==='MASUK'&&r.no_kk)),setor=tot(L),beda=setor-bayar;
  const salurTot=tot(data(n).filter(r=>r.periode===F.bln&&r.kategori==='Alokasi Jimpitan')),w=m.Setoran_Ronda?.w;
  return `<div class="kartu"><h2>Penyaluran bulan ${namaBulan(F.bln)}</h2><p>Yang dibagi adalah uang yang terkumpul bulan <strong>${namaBulan(src)}</strong>.</p>
  <p>Bayar warga: <strong>${rp(bayar)}</strong><br>Setoran petugas ronda: <strong>${rp(setor)}</strong><br><span class="lencana ${beda?'Belum':'Lunas'}">${beda?'Selisih '+rp(Math.abs(beda))+(beda>0?', pembayaran warga belum lengkap':', setoran ronda kurang'):'Cocok'}</span></p>
  ${m[n].w?tombol('💵 Bayar nominal lain',bayarBebas):''}${w?tombol('🏮 Catat setoran ronda',()=>formUang('Setoran_Ronda','Setoran petugas ronda',('<label>Kelompok hari<select name="petugas" required>'+['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'].map(x=>`<option value="Kelompok ${x}">Kelompok ${x}</option>`).join('')+'</select></label>'),{})):''}
  ${m.Formula_Alokasi_Jimpitan?.w?(salurTot?`<p>Sudah disalurkan ${rp(salurTot)}</p>`+tombol('↩️ Batalkan penyaluran',e=>{if(e.textContent==='Yakin batalkan?')salur(true);else e.textContent='Yakin batalkan?'}):tombol('🔀 Salurkan sesuai formula',e=>{if(e.textContent==='Yakin salurkan?')salur(false);else e.textContent='Yakin salurkan?'})):''}
  ${L.map(r=>`<div class="anggota"><span>${esc(r.petugas)}<small> ${esc(r.tanggal)} · ${rp(r.nominal)}</small></span>${w?hapus('Setoran_Ronda',r):''}</div>`).join('')}</div>`;
}

// ===== Ikon kartu: Bendahara (Rp), Kegiatan (gunungan, helm, palu, obeng), UMKM (tenda, kursi, piring, gelas) =====
MENU_INFO['Bendahara'][0]='<svg viewBox="0 0 96 64" width="84" height="56" role="img" aria-label="Rupiah"><circle cx="48" cy="32" r="27" fill="#e9b949" stroke="#6b4a0c" stroke-width="3"/><circle cx="48" cy="32" r="21" fill="none" stroke="#6b4a0c" stroke-width="1.4" stroke-dasharray="3 2"/><text x="48" y="41" font-size="22" font-weight="700" text-anchor="middle" font-family="Georgia,serif" fill="#3a2705">Rp</text></svg>';
MENU_INFO['Kegiatan & Pembangunan'][0]='<svg viewBox="0 0 96 64" width="84" height="56" role="img" aria-label="Gunungan, helm, palu, dan obeng"><path d="M18 4C26 16 30 30 28 44C26 54 22 58 18 60C14 58 10 54 8 44C6 30 10 16 18 4Z" fill="#7b4a1d" stroke="#2e1a07" stroke-width="1.6"/><path d="M18 14C22 24 23 34 22 44C21 50 20 54 18 56C16 54 15 50 14 44C13 34 14 24 18 14Z" fill="#e2b24e"/><ellipse cx="18" cy="30" rx="3" ry="6" fill="#2e1a07"/><path d="M38 34A14 14 0 0 1 66 34Z" fill="#ffd21f" stroke="#7a5b00" stroke-width="1.6"/><rect x="34" y="33" width="36" height="5" rx="2.5" fill="#f0b400" stroke="#7a5b00" stroke-width="1.2"/><g transform="rotate(-40 60 50)"><rect x="57" y="28" width="5" height="26" rx="2" fill="#9a6a3a"/><rect x="50" y="20" width="19" height="10" rx="2" fill="#6c7277"/></g><g transform="rotate(30 80 52)"><rect x="77" y="34" width="7" height="12" rx="3" fill="#d23a2e"/><rect x="79.5" y="45" width="2" height="15" fill="#aeb6bd"/></g></svg>';
MENU_INFO['UMKM & Perlengkapan'][0]='<svg viewBox="0 0 96 64" width="84" height="56" role="img" aria-label="Tenda, kursi, piring, dan gelas"><path d="M2 54L22 12L42 54Z" fill="#d9485a" stroke="#5a1520" stroke-width="1.5"/><path d="M22 12L30 54H22Z" fill="#ffffff" opacity=".85"/><path d="M0 54H44" stroke="#5a1520" stroke-width="2"/><rect x="47" y="26" width="3" height="28" fill="#6b4a2a"/><rect x="47" y="30" width="13" height="3" rx="1" fill="#9aa2a8"/><rect x="60" y="30" width="3" height="24" fill="#9aa2a8"/><ellipse cx="74" cy="46" rx="11" ry="5" fill="#f4f6f8" stroke="#8b949c" stroke-width="1.4"/><ellipse cx="74" cy="45" rx="6" ry="2.5" fill="none" stroke="#c9d0d6"/><path d="M89 30H96L94 52H91Z" fill="#cfe8f5" stroke="#5f8ea6" stroke-width="1.4"/></svg>';

// ===== Slide bergeser bergantian kanan dan kiri =====
let arahSlide=1;
const _geser14=geser;
geser=function(i){_geser14(i);arahSlide=-arahSlide;const el=$('#slide');if(!el.firstElementChild)return;
  const w=document.createElement('div');w.className='slayd '+(arahSlide>0?'dari-kanan':'dari-kiri');while(el.firstChild)w.append(el.firstChild);el.append(w)};

// ===== Kas Jimpitan & Setoran Ronda: tanpa tombol Tambah data =====
const _lembarSiap=lembar;
lembar=function(n){let h=_lembarSiap(n);if(n==='Setoran_Ronda'||n==='Kas_Jimpitan')h=h.replace(/<button[^>]*>Tambah data<\/button>/g,'');return h};
render();
