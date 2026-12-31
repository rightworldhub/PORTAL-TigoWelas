// Terjemahan tampilan. Nilai yang disimpan di Sheets tidak diubah.
const PERAN={SUPER_ADMIN:'Admin Utama',ADMIN_SEKRETARIS:'Sekretaris',BENDAHARA:'Bendahara',DIV_C1_PEDULI:'Petugas C1 & Empati Peduli',DIV_ARISAN:'Petugas Arisan',DIV_SOSIAL:'Petugas Sosial',DIV_PANGRUPILOYO:'Petugas Pangrupiloyo',DIV_RUKUN_PEPADANG:'Petugas Rukun Pepadang',DIV_PEMBANGUNAN:'Petugas Pembangunan',DIV_RONDA_JIMPITAN:'Petugas Ronda & Jimpitan',DIV_AGENDA_ACARA:'Petugas Agenda Acara',DIV_UMKM:'Petugas UMKM',DIV_BUDAYA:'Petugas Budaya',DIV_PERLENGKAPAN:'Petugas Perlengkapan'};
const KATA={TRUE:'Ya',FALSE:'Tidak',MASUK:'Masuk',KELUAR:'Keluar',KASUS:'Kasus',TAGIHAN:'Tagihan',TAYANG:'Tayang',DRAF:'Draf',BUKA:'Buka',TUTUP:'Tutup',PERLU_TINJAUAN:'Perlu ditinjau',
  add:'Tambah',update:'Ubah',batal:'Batalkan',hapus:'Hapus',tinjau:'Tinjau',LOGIN_GAGAL:'Gagal masuk',HAPUS_PERMANEN:'Hapus permanen',UBAH_TAMPILAN:'Ubah tampilan',ALOKASI:'Penyaluran',BATAL_ALOKASI:'Batal penyaluran','403_FORBIDDEN':'Akses ditolak',...PERAN};
const JUDUL={Users:'Pengguna','Audit Log':'Catatan Aktivitas','Template Surat':'Templat Surat'};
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
// peran dipilih dengan centang, tanpa mengetik kode
const _form3=form;
form=function(n,awal={},op='add'){
  _form3(n,awal,op);
  const el=$('#dialog [name=peran]');if(n!=='Users'||!el)return;
  const punya=el.value.split(',').map(x=>x.trim()),kotak=document.createElement('fieldset');
  kotak.innerHTML='<legend>Peran (boleh lebih dari satu)</legend>'+Object.entries(PERAN).map(([k,v])=>`<label class="pilih"><input type="checkbox" value="${k}" ${punya.includes(k)?'checked':''}> <span>${v}</span></label>`).join('');
  el.type='hidden';el.hidden=true;const lbl=el.closest('label');lbl.after(kotak);lbl.hidden=true;
  kotak.onchange=()=>el.value=[...kotak.querySelectorAll('input:checked')].map(x=>x.value).join(',');
};
const _render9=render;
render=function(){_render9();const el=$('#pengguna');
  if(el&&S.sesi)el.textContent='👤 '+(S.sesi.nama||S.sesi.username)+' · '+S.sesi.peran.split(',').map(p=>PERAN[p.trim()]||p).join(', ')};
render();sisir(document.body);
