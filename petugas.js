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
    const lunas=st.s==='Lunas',kurang=Math.max(0,(st.due||0)-st.paid),info=`<span>${esc(k.nama)}<small>${samar(k.no_kk)}${st.paid?' · dibayar '+rp(st.paid):''}${!lunas&&kurang?' · kurang '+rp(kurang):''}${st.luring?' · belum terkirim':''}</small></span>`;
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
buatPDF=function(b){return _buat13([...b,'',waktuCetak()])};
render();

// ===== Ikon kartu Ronda: kentongan dan uang 2000 (ilustrasi buatan sendiri) =====
MENU_INFO['Ronda & Jimpitan'][0]='<svg viewBox="0 0 96 64" width="84" height="56" role="img" aria-label="Kentongan dan uang 2000">'+
 '<path d="M20 3v8" stroke="#e8d3a0" stroke-width="3" stroke-linecap="round"/><rect x="9" y="10" width="22" height="50" rx="10" fill="#b9772f" stroke="#5a3410" stroke-width="2"/>'+
 '<rect x="17" y="19" width="6" height="30" rx="3" fill="#3a1f08"/><path d="M10 20h20M10 50h20" stroke="#5a3410" stroke-width="2"/>'+
 '<path d="M31 47l10-17" stroke="#d9a35a" stroke-width="4" stroke-linecap="round"/>'+
 '<g transform="rotate(-8 66 42)"><rect x="40" y="27" width="52" height="30" rx="3" fill="#cfd3d6" stroke="#5f666b" stroke-width="2"/><rect x="44" y="31" width="44" height="22" rx="2" fill="none" stroke="#8a9298"/>'+
 '<circle cx="54" cy="42" r="6" fill="#aab1b6"/><text x="74" y="47" font-size="13" font-weight="700" text-anchor="middle" fill="#2f3438" font-family="sans-serif">2000</text></g></svg>';
render();
