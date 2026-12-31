// Ekspor & impor Data Warga (.xlsx) tanpa pustaka luar
const KOLOM=[['ID (jangan diubah)','id'],['No KK','no_kk'],['NIK','nik'],['Nama','nama'],['Hubungan','hubungan'],['Kepala Keluarga (YA/TIDAK)','is_kepala_keluarga'],['Jenis Kelamin','jenis_kelamin'],['Tempat Lahir','tempat_lahir'],['Tanggal Lahir (TTTT-BB-HH)','tanggal_lahir'],['Agama','agama'],['Status Nikah','status_nikah'],['Status Kependudukan','status_kependudukan'],['Alamat','alamat'],['No WA','no_wa'],['Aktif (YA/TIDAK)','aktif']];
const huruf=i=>String.fromCharCode(65+i);
const xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=-1;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return(c^-1)>>>0};
function zip(berkas){ // tanpa kompresi
  const enc=new TextEncoder(),isi=[],pusat=[];let pos=0;
  const u=(...a)=>{const o=[];for(const[v,n]of a)for(let i=0;i<n;i++)o.push((v>>>(8*i))&255);return new Uint8Array(o)};
  for(const[nama,teks]of berkas){const n=enc.encode(nama),d=enc.encode(teks),c=crc(d),inti=[[20,2],[0x800,2],[0,2],[0,4],[c,4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
    isi.push(u([0x04034b50,4],...inti),n,d);pusat.push(u([0x02014b50,4],[20,2],...inti,[0,2],[0,2],[0,2],[0,4],[pos,4]),n);pos+=30+n.length+d.length}
  const besar=pusat.reduce((s,x)=>s+x.length,0);
  return new Blob([...isi,...pusat,u([0x06054b50,4],[0,4],[berkas.length,2],[berkas.length,2],[besar,4],[pos,4],[0,2])]);
}
function eksporWarga(){
  const L=data('Data_Warga').sort((a,b)=>String(a.no_kk).localeCompare(b.no_kk)||(b.is_kepala_keluarga==='TRUE')-(a.is_kepala_keluarga==='TRUE'));
  const nilai=(r,k)=>k==='no_kk'&&String(r[k]).startsWith('9999')?'':k==='is_kepala_keluarga'||k==='aktif'?(String(r[k]).toUpperCase()==='TRUE'?'YA':'TIDAK'):r[k]||'';
  const baris=[KOLOM.map(k=>k[0]),...L.map(r=>KOLOM.map(k=>nilai(r,k[1])))];
  // semua sel berformat teks agar 16 digit dan angka 0 di depan tidak berubah
  const sheet=`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="${KOLOM.length}" width="22" style="1" customWidth="1"/></cols><sheetData>${baris.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>`<c r="${huruf(j)}${i+1}" s="1" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/relationships',T='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const f=zip([['[Content_Types].xml',`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`],
    ['_rels/.rels',`<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="Data Warga" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml','<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf numFmtId="49" applyNumberFormat="1"/></cellXfs></styleSheet>'],
    ['xl/worksheets/sheet1.xml',sheet]]);
  unduh(new File([f],`data-warga-${hari()}.xlsx`,{type:T+'sheet'}));
}
async function bacaXlsx(file){
  const b=new Uint8Array(await file.arrayBuffer()),v=new DataView(b.buffer);
  let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw Error('Berkas bukan Excel .xlsx');
  const isi={};let p=v.getUint32(e+16,true);
  for(let i=0;i<v.getUint16(e+10,true);i++){
    const m=v.getUint16(p+10,true),n=v.getUint32(p+20,true),ln=v.getUint16(p+28,true),lo=v.getUint32(p+42,true),nama=new TextDecoder().decode(b.slice(p+46,p+46+ln));
    const awal=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true);isi[nama]={m,d:b.slice(awal,awal+n)};
    p+=46+ln+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  const buka=async n=>{const x=isi[n];if(!x)return null;const t=x.m?await new Response(new Blob([x.d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():new TextDecoder().decode(x.d);return new DOMParser().parseFromString(t,'application/xml')};
  const ss=await buka('xl/sharedStrings.xml'),kata=ss?[...ss.getElementsByTagName('si')].map(s=>[...s.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
  const s=await buka(Object.keys(isi).filter(n=>/^xl\/worksheets\/.*\.xml$/.test(n)).sort()[0]);
  if(!s)throw Error('Lembar kerja tidak ditemukan');
  return [...s.getElementsByTagName('row')].map(row=>{const r=[];[...row.getElementsByTagName('c')].forEach(c=>{
    let j=0;for(const h of c.getAttribute('r').replace(/\d/g,''))j=j*26+h.charCodeAt(0)-64;
    const t=c.getAttribute('t'),x=c.getElementsByTagName('v')[0]?.textContent||'';
    r[j-1]={s:(t==='s'?kata[x]:t==='inlineStr'?[...c.getElementsByTagName('t')].map(y=>y.textContent).join(''):x).trim(),angka:!t||t==='n'}});return r});
}
function rencanaImpor(baris){
  const judul=(baris[0]||[]).map(c=>c?.s.toLowerCase().split(' (')[0]||''),idx=KOLOM.map(k=>judul.indexOf(k[0].toLowerCase().split(' (')[0]));
  if(idx[1]<0||idx[3]<0)throw Error('Judul kolom No KK dan Nama tidak ditemukan. Pakai berkas hasil Ekspor sebagai contoh.');
  const lama=data('Data_Warga'),baru=[],ubah=[],lewat=[],terpakai=new Set();
  baris.slice(1).forEach((r,i)=>{
    const d={},salah=t=>lewat.push(`Baris ${i+2}: ${t}`);let rusak='';
    KOLOM.forEach(([nama,k],n)=>{const c=r[idx[n]];if(!c||c.s==='')return;let x=c.s;
      if((k==='no_kk'||k==='nik')&&c.angka)rusak=`${nama} berformat angka, ubah ke Teks`;
      if(k==='tanggal_lahir'&&c.angka)x=new Date(Date.UTC(1899,11,30)+Number(x)*86400000).toISOString().slice(0,10);
      if(k==='is_kepala_keluarga'||k==='aktif')x=/^(ya|true|1)$/i.test(x)?'TRUE':'FALSE';
      d[k]=x});
    if(!Object.keys(d).length)return;
    if(rusak)return salah(rusak);
    if(d.no_kk&&!/^\d{16}$/.test(d.no_kk))return salah('No KK harus 16 digit');
    if(d.nik&&!/^\d{16}$/.test(d.nik))return salah('NIK harus 16 digit');
    if(d.tanggal_lahir&&!/^\d{4}-\d\d-\d\d$/.test(d.tanggal_lahir))return salah('Tanggal lahir harus TTTT-BB-HH');
    const ada=lama.find(x=>d.id&&x.id===d.id)||lama.find(x=>d.nik&&x.nik===d.nik)||lama.find(x=>x.no_kk===d.no_kk&&d.nama&&String(x.nama).toLowerCase()===d.nama.toLowerCase());
    if(ada){if(terpakai.has(ada.id))return salah('data ganda');terpakai.add(ada.id);
      const beda=Object.fromEntries(Object.entries(d).filter(([k,x])=>k!=='id'&&x!==String(ada[k]??'')));
      if(Object.keys(beda).length)ubah.push({data:{id:ada.id,...beda},base:ada.diperbarui_pada});
    }else{if(!d.no_kk||!d.nama)return salah('data baru wajib berisi No KK dan Nama');
      baru.push({data:{aktif:'TRUE',is_kepala_keluarga:'FALSE',...d,id:uid()}})}
  });
  return{baru,ubah,lewat};
}
async function imporWarga(file){
  let R;try{R=rencanaImpor(await bacaXlsx(file))}catch(e){return pesan(e.message)}
  const d=$('#dialog');d.returnValue='';
  d.innerHTML=`<form method="dialog"><h2>Periksa sebelum impor</h2><p><strong>${R.baru.length}</strong> data baru, <strong>${R.ubah.length}</strong> diperbarui, <strong>${R.lewat.length}</strong> dilewati.</p>${R.lewat.length?`<ul>${R.lewat.slice(0,20).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<p>Sel kosong tidak menghapus data lama. Tidak ada data yang dihapus.</p><div class="aksi">${R.baru.length+R.ubah.length?'<button value="ok">✅ Impor</button>':''}<button value="batal">← Kembali</button></div></form>`;
  d.onclose=async()=>{if(d.returnValue!=='ok')return;
    const semua=[...R.baru.map(x=>({...x,op:'add'})),...R.ubah.map(x=>({...x,op:'update'}))].sort((a,b)=>(b.data.is_kepala_keluarga==='TRUE')-(a.data.is_kepala_keluarga==='TRUE'));
    semua.forEach(x=>S.queue.push({client_tx_id:uid(),waktu:new Date().toISOString(),username:S.sesi.username,peran:S.sesi.peran,sheet:'Data_Warga',...x}));
    await simpan('queue');pesan(`${semua.length} data masuk antrean kirim`);render();sinkron()};
  d.showModal();
}
const _warga2=wargaKK;
wargaKK=function(){
  const tombolExcel=S.cache.meta.Data_Warga.w?`<div class="alat">${tombol('⬇️ Ekspor Excel',eksporWarga)}<label>⬆️ Impor Excel<input type="file" id="impor" accept=".xlsx"></label></div>`:'';
  return tombolExcel+_warga2();
};
document.addEventListener('change',e=>{if(e.target.id==='impor'&&e.target.files[0]){imporWarga(e.target.files[0]);e.target.value=''}});
render();
