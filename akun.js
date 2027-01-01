// ===== Akun pengguna: sandi standar, kirim WA, ganti sandi =====
const SINGKAT={SUPER_ADMIN:'Admin',ADMIN_SEKRETARIS:'Sekretaris',BENDAHARA:'Bendahara',DIV_C1_PEDULI:'Empati',DIV_ARISAN:'Arisan',DIV_SOSIAL:'Sosial',DIV_PANGRUPILOYO:'Pangrupiloyo',DIV_RUKUN_PEPADANG:'Pepadang',DIV_PEMBANGUNAN:'Pembangunan',DIV_RONDA_JIMPITAN:'Ronda',DIV_AGENDA_ACARA:'Acara',DIV_UMKM:'Umkm',DIV_BUDAYA:'Budaya',DIV_PERLENGKAPAN:'Perlengkapan'};
const peranDari=r=>String(r.peran||'').split(',').map(x=>x.trim()).filter(Boolean);
const sandiStandar=r=>(SINGKAT[peranDari(r)[0]]||'Petugas')+'@'+new Date().getFullYear();
async function resetSandi(r,kirim){
  if(!navigator.onLine)return pesan('Reset kata sandi perlu koneksi internet');
  const sandi=sandiStandar(r);
  if(kirim)wa(r.no_wa,`Akses Aplikasi RT 13\nAlamat: ${location.href.split(/[?#]/)[0]}\nNama pengguna: ${r.username}\nKata sandi: ${sandi}\nKetuk logo 2 kali untuk masuk, lalu segera ganti kata sandi. Jangan diteruskan ke orang lain.`);
  await antre('Users','update',{id:r.id,password:sandi},r.diperbarui_pada);
}
function halamanPengguna(){
  const dua=(t,f)=>tombol(t,e=>{if(e.dataset.yakin)f();else{e.dataset.yakin=1;e.textContent='Yakin? Ketuk lagi'}});
  return `<h2>Pengguna</h2>${tombol('➕ Tambah pengguna',()=>form('Users',{aktif:'TRUE'}))}<div class="kisi">${data('Users').map(r=>`<article class="kartu"><h2>${esc(r.nama||r.username)}</h2><p>Nama pengguna: <strong>${esc(r.username)}</strong><br>${peranDari(r).map(p=>esc(PERAN[p]||p)).join(', ')||'Akses per menu'}<br>Aktif: ${String(r.aktif).toUpperCase()==='TRUE'?'Ya':'Tidak'}<br>WA: ${esc(r.no_wa||'belum diisi')}<br>Sandi standar reset: <strong>${esc(sandiStandar(r))}</strong></p><div class="aksi">${tombol('✏️ Ubah',()=>form('Users',r,'update'))}${dua('🔑 Reset sandi',()=>resetSandi(r))}${r.no_wa?dua('💬 Reset & kirim WA',()=>resetSandi(r,true)):''}</div></article>`).join('')}</div>`;
}
function gantiSandi(){
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Ganti kata sandi</h2><label>Kata sandi sekarang<input type="password" name="lama" required></label><label>Kata sandi baru (minimal 8 huruf/angka)<input type="password" name="baru" minlength="8" required></label><div class="aksi"><button value="ok">💾 Simpan</button><button value="batal" formnovalidate>← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    try{await api({action:'gantisandi',token:S.sesi.token,...Object.fromEntries(new FormData(d.querySelector('form')))});pesan('Kata sandi sudah diganti')}catch(e){pesan(e.message)}};
  d.showModal();
}
const _lembar10=lembar;
lembar=n=>n==='Users'?halamanPengguna():_lembar10(n);

// ===== Tombol "Lihat" di samping cetak / PDF =====
let modeLihat=false;
function tampilPenuh(isi){
  $('#dialog').close();
  const k=document.createElement('div');k.id='taut';k.className='lihat';
  k.innerHTML=`<div class="alat"><button type="button">← Kembali</button></div><div class="kertas">${isi}</div>`;
  k.querySelector('button').onclick=()=>k.remove();document.body.append(k);
}
const kopHTML=()=>`<div class="kop"><img src="${LOGO_KOP}" alt=""><div>${KOP.map(x=>`<b>${x}</b>`).join('')}</div></div>`;
const _cetak=cetak;
cetak=function(html){
  if(!modeLihat)return _cetak(html);
  modeLihat=false;
  const ttd=/Mengetahui/.test(html)?'':`<div class="ttd">${penanda().map(([j,n])=>`<div>${j}<br><br><br>( ${esc(n||'..................')} )</div>`).join('')}</div>`;
  tampilPenuh(kopHTML()+html+ttd);
};
const _buat=buatPDF;
buatPDF=function(b){const f=_buat(b);f.baris=b;return f};
const _unduh=unduh;
unduh=function(f){
  if(!modeLihat||!f.baris)return _unduh(f);
  modeLihat=false;
  tampilPenuh(kopHTML()+`<pre>${esc(f.baris.join('\n'))}</pre><p>${penanda().map(([j,n])=>`${j}: ${esc(n||'..................')}`).join('<br>')}</p>`);
};
const BISA=/^\W*(Cetak|Unduh Laporan|Unduh PDF|Buat Laporan|Laporan (bulanan|tahunan)|PDF )/;
function pasangLihat(){
  document.querySelectorAll('button:not([data-lihat])').forEach(b=>{
    if(!BISA.test(b.textContent.trim()))return;
    b.dataset.lihat=1;
    const v=document.createElement('button');v.type='button';v.dataset.lihat=1;v.textContent='👁️ Lihat';v.title='Lihat '+b.textContent;
    v.onclick=ev=>{ev.stopPropagation();modeLihat=true;b.click();modeLihat=false};
    b.after(v);
  });
}
new MutationObserver(pasangLihat).observe(document.body,{childList:true,subtree:true});

// ===== Kembali ke tampilan terakhir (kartu utama yang sama, posisi yang sama) =====
let asal=null;
document.addEventListener('click',e=>{
  const sub=e.target.closest('#menu .grup .aksi button, #menu>button');
  if(sub&&halaman==='publik')asal={g:sub.closest('.grup')?.dataset.g,y:scrollY};
  if(!e.target.closest('button.kembali'))return;
  if(rinci){e.stopPropagation();rinci=false;render();return} // dari rincian kembali ke daftar centang
  const a=asal;setTimeout(()=>{if(!a)return;const g=a.g&&$(`#menu .grup[data-g="${a.g}"]`);if(g)g.open=true;scrollTo(0,a.y)},0);
},true);

// ===== Publik: grafik tagihan tersembunyi, tiket diganti ringkasan warga =====
function ringkasanWarga(){
  const p=S.publik?.populasi;if(!p)return '<p>Data belum tersedia.</p>';
  const g=(judul,o)=>`<details class="kartu" data-k="w${judul}"><summary><strong>${judul}</strong> (ketuk untuk melihat)</summary>${bulat(Object.entries(o))}</details>`;
  return `<div class="dua angka"><div class="ringkas">Kepala Keluarga<b>${p.kk}</b></div><div class="ringkas">Jumlah jiwa<b>${p.jiwa}</b></div></div>${g('Jenis kelamin',p.jk)}${g('Kelompok usia',p.usia)}${g('Status kependudukan',p.status)}`;
}
const _publik10=publik;
publik=function(){
  const d=document.createElement('div');d.innerHTML=_publik10();
  d.querySelector('details[data-k=Lacak]')?.remove();
  const dua=d.querySelector('details[data-k=Cek] .dua');
  if(dua){const g=document.createElement('details');g.dataset.k='cgrafik';g.innerHTML='<summary><strong>Lihat grafik status bayar</strong></summary>';
    const p=dua.previousElementSibling,h=p?.previousElementSibling;dua.before(g);g.append(...[h,p,dua].filter(Boolean))}
  d.querySelector('.ubin')?.insertAdjacentHTML('beforeend',`<details class="kartu lipat" data-k="warga"><summary><h2><span class="ikon" aria-hidden="true">👨‍👩‍👧‍👦</span>Data Warga</h2></summary>${ringkasanWarga()}</details>`);
  return d.innerHTML;
};
const _render11=render;
render=function(){
  _render11();
  const el=$('#pengguna');
  if(S.sesi&&el){const t=document.createElement('button');t.type='button';t.id='sandi';t.title='Ganti kata sandi';t.setAttribute('aria-label','Ganti kata sandi');t.textContent='🔑';t.onclick=gantiSandi;$('#keluar').before(t)}
};
render();

// ===== Wajib ganti kata sandi saat pertama masuk =====
const LUPA='<p><small>Lupa kata sandi? Hubungi petugas (Admin Utama) RT 13 untuk reset.</small></p>';
const keluarLangsung=keluar;
function wajibGanti(){
  const d=$('#dialog');d.onclose=null;d.oncancel=e=>e.preventDefault();
  d.innerHTML=`<form method="dialog"><h2>Ganti kata sandi dulu</h2><p>Ini pertama kali Anda masuk, atau sandi baru saja direset. Buat kata sandi milik Anda sendiri.</p><label>Kata sandi sekarang<input type="password" name="lama"></label><label>Kata sandi baru (minimal 8 huruf/angka)<input type="password" name="baru"></label><label>Ulangi kata sandi baru<input type="password" name="ulang"></label><p role="alert" id="salah-sandi"></p>${LUPA}<div class="aksi"><button type="button" id="simpan-sandi">💾 Simpan</button><button type="button" id="nanti-keluar">Keluar</button></div></form>`;
  const galat=t=>d.querySelector('#salah-sandi').textContent=t;
  d.querySelector('#nanti-keluar').onclick=()=>{d.oncancel=null;d.close();keluarLangsung()};
  d.querySelector('#simpan-sandi').onclick=async()=>{
    const x=Object.fromEntries(new FormData(d.querySelector('form')));
    if(x.baru.length<8)return galat('Kata sandi baru minimal 8 karakter');
    if(x.baru!==x.ulang)return galat('Ulangan kata sandi tidak sama');
    if(x.baru===x.lama)return galat('Kata sandi baru harus berbeda');
    try{await api({action:'gantisandi',token:S.sesi.token,lama:x.lama,baru:x.baru});S.sesi.wajib=false;await simpan('sesi');d.oncancel=null;d.close();pesan('Kata sandi sudah diganti');sinkron()}catch(e){galat(e.message)}
  };
  d.showModal();
}
// ===== Konfirmasi sebelum keluar, lalu kembali ke halaman warga =====
keluar=function(){
  const d=$('#dialog');d.returnValue='';d.oncancel=null;
  d.innerHTML=`<form method="dialog"><h2>Keluar akun</h2><p>Pastikan penambahan atau perubahan yang Anda buat sudah benar. Klik <strong>Ya</strong> jika sudah sesuai, klik <strong>Batal</strong> jika ingin kembali.</p><div class="aksi"><button value="ya">Ya</button><button value="batal">Batal</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ya')return;
    await keluarLangsung();
    if(!S.sesi){halaman='publik';render();document.querySelectorAll('#isi details[open]').forEach(x=>x.open=false);scrollTo(0,0)}};
  d.showModal();
};
const _render12=render;
render=function(){_render12();if(S.sesi?.wajib&&!$('#dialog').open)wajibGanti()};
render();
