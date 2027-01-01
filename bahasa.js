// Terjemahan tampilan. Nilai yang disimpan di Sheets tidak diubah.
const PERAN={SUPER_ADMIN:'Admin Utama',ADMIN_SEKRETARIS:'Sekretaris',BENDAHARA:'Bendahara',DIV_C1_PEDULI:'Petugas C1 & Empati Peduli',DIV_ARISAN:'Petugas Arisan',DIV_SOSIAL:'Petugas Sosial',DIV_PANGRUPILOYO:'Petugas Pangrupiloyo',DIV_RUKUN_PEPADANG:'Petugas Rukun Pepadang',DIV_PEMBANGUNAN:'Petugas Pembangunan',DIV_RONDA_JIMPITAN:'Petugas Ronda & Jimpitan',DIV_AGENDA_ACARA:'Petugas Agenda Acara',DIV_UMKM:'Petugas UMKM',DIV_BUDAYA:'Petugas Budaya',DIV_PERLENGKAPAN:'Petugas Perlengkapan'};
const KATA={TRUE:'Ya',FALSE:'Tidak',MASUK:'Masuk',KELUAR:'Keluar',KASUS:'Kasus',TAGIHAN:'Tagihan',TAYANG:'Tayang',DRAF:'Draf',BUKA:'Buka',TUTUP:'Tutup',PERLU_TINJAUAN:'Perlu ditinjau',
  add:'Tambah',update:'Ubah',batal:'Batalkan',hapus:'Hapus',tinjau:'Tinjau',LOGIN_GAGAL:'Gagal masuk',HAPUS_PERMANEN:'Hapus permanen',UBAH_TAMPILAN:'Ubah tampilan',ALOKASI:'Penyaluran',BATAL_ALOKASI:'Batal penyaluran','403_FORBIDDEN':'Akses ditolak',...PERAN};
// pilihan peran di formulir Pengguna menulis kode dengan spasi
Object.entries(PERAN).forEach(([k,v])=>KATA[k.replace(/_/g,' ')]=v);
const JUDUL={'Kas Peduli':'Program Empati Peduli',Users:'Pengguna','Audit Log':'Catatan Aktivitas','Template Surat':'Templat Surat'};
const KOLOM_ID={username:'Nama pengguna',password:'Kata sandi','is kepala keluarga':'Kepala Keluarga?','is pinned':'Sematkan di atas?',nik:'NIK','no kk':'No. KK','no wa':'No. WA','no kk atau nik':'No. KK atau NIK','ttl pemohon':'Tempat/tanggal lahir','subkas tujuan':'Kas tujuan','potongan pkk':'Potongan Kas PKK',rincian:'Pembagian (persen)',lpj:'Laporan pertanggungjawaban','kasus id':'Kode kasus','nomor surat':'Nomor surat',tampil:'Tampilkan ke publik?',hasil:'Hasil pembagian',detail:'Rincian',aksi:'Tindakan'};
const rapi=t=>KOLOM_ID[t]||t.charAt(0).toUpperCase()+t.slice(1);
function terjemah(simpul){
  const asli=simpul.nodeValue,t=asli.trim();if(!t)return;
  const induk=simpul.parentElement;if(!induk||induk.closest('script,style,textarea'))return;
  let baru=KATA[t]||JUDUL[t];
  if(!baru){
    if(induk.tagName==='SMALL'&&t.endsWith(':'))baru=rapi(t.slice(0,-1))+':';
    else if(induk.tagName==='LABEL'&&KOLOM_ID[t])baru=KOLOM_ID[t];
    else if(induk.tagName==='LABEL'&&/^[a-z ]+$/.test(t))baru=rapi(t);
    else baru=t.replace(/403 FORBIDDEN/g,'Akses ditolak').replace(/PERLU_TINJAUAN/g,'Perlu ditinjau').replace(/SUPER[_ ]ADMIN/g,'Admin Utama').replace(/Super Admin/g,'Admin Utama').replace(/\bTemplate\b/g,'Templat').replace(/\btemplate\b/g,'templat').replace(/^Slide (\d)$/,'Foto $1').replace(/^Pengumuman$/,'Pengumuman').replace(/\bslide\b/g,'foto geser');
  }
  if(baru!==t){
    if(induk.tagName==='OPTION'&&!induk.hasAttribute('value'))induk.setAttribute('value',induk.textContent); // nilai asli tetap terkirim
    simpul.nodeValue=asli.replace(t,()=>baru);
  }
}
function sisir(akar){
  if(akar.nodeType===3)return terjemah(akar);
  const w=document.createTreeWalker(akar,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))terjemah(n);
}
new MutationObserver(daftar=>daftar.forEach(m=>m.type==='characterData'?terjemah(m.target):m.addedNodes.forEach(sisir))).observe(document.body,{childList:true,subtree:true,characterData:true});
const _render9=render;
render=function(){_render9();const el=$('#pengguna');
  if(el&&S.sesi)el.textContent='👤 '+(S.sesi.nama||S.sesi.username)+' · '+S.sesi.peran.split(',').map(p=>PERAN[p.trim()]||p).join(', ')};
render();sisir(document.body);

// ===== Tombol keluar di header, halaman publik buka/tutup =====
let lihatPublik=false;
document.addEventListener('click',e=>{const b=e.target.closest('#menu>button');if(b&&b.textContent.includes('Tampilan Akses Publik'))lihatPublik=!lihatPublik},true);
const _render10=render;
render=function(){
  _render10();
  if(!S.sesi)lihatPublik=false;
  const sembunyi=!!S.sesi&&halaman==='publik'&&!lihatPublik;
  $('#hero').hidden=halaman!=='publik'||sembunyi;$('#isi').hidden=sembunyi;
  document.querySelectorAll('#menu>button').forEach(b=>{
    if(b.textContent.includes('Keluar Akun'))b.remove();
    else if(b.textContent.includes('Tampilan Akses Publik')){
      b.classList.toggle('aktif',halaman==='publik'&&lihatPublik);b.setAttribute('aria-expanded',halaman==='publik'&&lihatPublik);
      const k=b.querySelector('small');if(k)k.textContent=lihatPublik?'Ketuk untuk sembunyikan':'Ketuk untuk tampilkan';
    }
  });
  const el=$('#pengguna');
  if(S.sesi&&el){const t=document.createElement('button');t.id='keluar';t.type='button';t.title='Keluar akun';t.setAttribute('aria-label','Keluar akun');t.textContent='🚪';t.onclick=keluar;el.append(t)}
};
render();
