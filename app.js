const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString('id-ID');

// Data contoh (nanti bisa diganti data dari database/API)
const D = {
  kandang: [
    { id: 'A', umur: 38, pop: 3200, mati: 14, pakan: 'Layer 1', status: 'Produktif', hdp: 86 },
    { id: 'B', umur: 44, pop: 3100, mati: 22, pakan: 'Layer 1', status: 'Perlu vaksin', hdp: 82 },
    { id: 'C', umur: 29, pop: 3180, mati: 9, pakan: 'Layer Starter', status: 'Produktif', hdp: 71 },
    { id: 'D', umur: 61, pop: 3000, mati: 41, pakan: 'Layer 2', status: 'Pantau', hdp: 68 }
  ],
  prod: [
    { tgl: '16 Des', k: 'A', telur: 2750, retak: 38, mati: 1 },
    { tgl: '16 Des', k: 'B', telur: 2540, retak: 41, mati: 2 },
    { tgl: '16 Des', k: 'C', telur: 2260, retak: 25, mati: 0 },
    { tgl: '15 Des', k: 'D', telur: 2040, retak: 52, mati: 3 }
  ],
  trend: [9120, 9300, 9210, 9480, 9550, 9400, 9610, 9700, 9580, 9720, 9810, 9760, 9840, 9870],
  pakan: [
    { n: 'Layer 1', kg: 3400, max: 6000 },
    { n: 'Layer 2', kg: 1200, max: 4000 },
    { n: 'Layer Starter', kg: 2100, max: 3000 },
    { n: 'Vitamin & premix', kg: 90, max: 300 }
  ],
  vaksin: [
    { n: 'Newcastle Disease (ND)', k: 'B', t: '17 Des 2026', d: false },
    { n: 'Avian Influenza (AI)', k: 'D', t: '20 Des 2026', d: false },
    { n: 'Gumboro', k: 'C', t: '28 Des 2026', d: false },
    { n: 'Cacing & vitamin', k: 'A', t: '10 Des 2026', d: true }
  ],
  kas: [
    { t: 'Penjualan telur', v: 48600000, masuk: true },
    { t: 'Penjualan ayam afkir', v: 6400000, masuk: true },
    { t: 'Pembelian pakan', v: 31200000 },
    { t: 'Obat & vaksin', v: 2800000 },
    { t: 'Gaji karyawan', v: 9000000 }
  ]
};

const menu = [
  ['dashboard', 'Dashboard'], ['kandang', 'Kandang'], ['produksi', 'Produksi telur'],
  ['pakan', 'Pakan & stok'], ['kesehatan', 'Kesehatan'], ['keuangan', 'Keuangan']
];

function toast(pesan) {
  const t = $('#toast');
  t.textContent = pesan;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2300);
}

// Kerangka halaman: sidebar + judul + isi
function shell(aktif, judul, sub, isi, aksi = '') {
  return `<div class="app">
    <nav>
      <div class="logo">SIPA<small>Peternakan Makmur Jaya</small></div>
      ${menu.map(([k, l]) => `<a href="#${k}" class="${k === aktif ? 'on' : ''}">${l}</a>`).join('')}
      <button class="out" onclick="location.hash='masuk'">Keluar</button>
    </nav>
    <main>
      <div class="head"><div><h1>${judul}</h1><p>${sub}</p></div>${aksi}</div>
      ${isi}
    </main>
  </div>`;
}

const V = {};      // kumpulan tampilan (view)
const after = {};  // fungsi yang dijalankan setelah halaman tampil

V.masuk = () => `<div class="login"><div class="card">
  <h1>SIPA</h1><p>Sistem Informasi Peternakan Ayam</p>
  <div class="f"><label for="u">Email</label><input id="u" value="admin"></div>
  <div class="f"><label for="p">Kata sandi</label><input id="p" type="password" value="123"></div>
  <button class="btn" style="width:100%" onclick="location.hash='dashboard'">Masuk</button>
</div></div>`;

V.dashboard = () => {
  const t = D.trend, mx = Math.max(...t), mn = Math.min(...t);
  const titik = t.map((v, i) => `${20 + i * (560 / 13)},${150 - (v - mn) / (mx - mn) * 120}`).join(' ');
  const populasi = D.kandang.reduce((a, k) => a + k.pop, 0);
  const telur = 9870;
  return shell('dashboard', 'Selamat pagi', 'Rabu, 23 Desember 2026', `
    <div class="grid g4">
      <div class="card stat"><span>Populasi ayam</span><b>${fmt(populasi)}</b><em>4 kandang aktif</em></div>
      <div class="card stat"><span>Telur hari ini</span><b>${fmt(telur)}</b><em>+1,2% dari kemarin</em></div>
      <div class="card stat"><span>Produksi (HDP)</span><b>79,1%</b><em class="bad">Kandang D turun</em></div>
      <div class="card stat"><span>Stok pakan</span><b>6,2 hari</b><em class="bad">Layer 2 menipis</em></div>
    </div>
    <div class="grid g2" style="margin-top:14px">
      <div class="card chart">
        <h3>Produksi telur 14 hari terakhir</h3>
        <svg viewBox="0 0 600 180" role="img" aria-label="Grafik produksi telur naik">
          <polyline points="20,170 ${titik} 580,170" fill="#F2B134" opacity=".18"/>
          <polyline points="${titik}" fill="none" stroke="#1F4E4A" stroke-width="3" stroke-linejoin="round"/>
          <text x="20" y="176" fill="#5C6B69" font-size="11">3 Des</text>
          <text x="550" y="176" fill="#5C6B69" font-size="11">16 Des</text>
        </svg>
      </div>
      <div class="card"><h3>Perlu tindakan</h3>
        <ul class="list">
          <li><span class="grow">Vaksin ND Kandang B<small>Besok, 17 Des</small></span><a href="#kesehatan" class="pill warn">Lihat</a></li>
          <li><span class="grow">Stok Layer 2 tinggal 4 hari<small>Pesan sebelum 19 Des</small></span><a href="#pakan" class="pill bad">Pesan</a></li>
          <li><span class="grow">Mortalitas Kandang D 1,4%<small>Di atas batas 1%</small></span><a href="#kandang" class="pill warn">Periksa</a></li>
        </ul>
      </div>
    </div>`);
};

V.kandang = () => shell('kandang', 'Kandang', 'Klik baris untuk melihat detail', `
  <div class="card tbl"><table>
    <thead><tr><th>Kandang</th><th>Umur (minggu)</th><th>Populasi</th><th>Mati (bulan ini)</th><th>HDP</th><th>Status</th></tr></thead>
    <tbody>${D.kandang.map((k, i) => `
      <tr class="click" tabindex="0" onclick="detail(${i})" onkeydown="if(event.key==='Enter')detail(${i})">
        <td><b>Kandang ${k.id}</b></td><td>${k.umur}</td><td>${fmt(k.pop)}</td><td>${k.mati}</td><td>${k.hdp}%</td>
        <td><span class="pill ${k.status === 'Produktif' ? '' : k.status === 'Pantau' ? 'bad' : 'warn'}">${k.status}</span></td>
      </tr>`).join('')}
    </tbody></table></div>
  <div id="det"></div>`,
  `<button class="btn" onclick="toast('Formulir tambah kandang dibuka')">Tambah kandang</button>`);

V.produksi = () => shell('produksi', 'Produksi telur', 'Catat hasil panen harian per kandang', `
  <div class="card"><h3>Catat produksi hari ini</h3>
    <div class="form">
      <div><label for="fk">Kandang</label><select id="fk">${D.kandang.map(k => `<option>${k.id}</option>`).join('')}</select></div>
      <div><label for="ft">Telur (butir)</label><input id="ft" type="number" min="0" placeholder="2750"></div>
      <div><label for="fr">Telur retak</label><input id="fr" type="number" min="0" placeholder="30"></div>
      <div><label for="fm">Ayam mati</label><input id="fm" type="number" min="0" value="0"></div>
    </div>
    <button class="btn" style="margin-top:14px" onclick="simpanProduksi()">Simpan catatan</button>
  </div>
  <div class="card tbl" style="margin-top:14px"><h3>Riwayat terbaru</h3>
    <table><thead><tr><th>Tanggal</th><th>Kandang</th><th>Telur</th><th>Retak</th><th>Ayam mati</th></tr></thead>
    <tbody id="riwayat"></tbody></table></div>`);

V.pakan = () => shell('pakan', 'Pakan & stok', 'Stok gudang per jenis', `
  <div class="card">${D.pakan.map(p => {
    const pc = Math.round(p.kg / p.max * 100);
    return `<div><b>${p.n}</b> <span style="float:right;color:var(--muted)">${fmt(p.kg)} kg · ${pc}%</span>
      <div class="bar"><i class="${pc < 40 ? 'low' : ''}" style="width:${pc}%"></i></div></div>`;
  }).join('')}</div>`,
  `<button class="btn" onclick="toast('Permintaan pesanan Layer 2 dikirim ke pemasok')">Pesan pakan</button>`);

V.kesehatan = () => shell('kesehatan', 'Kesehatan & vaksinasi', 'Jadwal bulan Desember',
  `<div class="card"><ul class="list" id="vaksin"></ul></div>`);

V.keuangan = () => {
  const masuk = D.kas.filter(x => x.masuk).reduce((a, x) => a + x.v, 0);
  const keluar = D.kas.filter(x => !x.masuk).reduce((a, x) => a + x.v, 0);
  return shell('keuangan', 'Keuangan', 'Ringkasan Desember 2026', `
    <div class="grid g3">
      <div class="card stat"><span>Pemasukan</span><b>Rp${fmt(masuk)}</b></div>
      <div class="card stat"><span>Pengeluaran</span><b>Rp${fmt(keluar)}</b></div>
      <div class="card stat"><span>Laba bersih</span><b style="color:var(--ok)">Rp${fmt(masuk - keluar)}</b></div>
    </div>
    <div class="card tbl" style="margin-top:14px"><h3>Transaksi</h3><table><tbody>
      ${D.kas.map(x => `<tr><td>${x.t}</td>
        <td style="text-align:right;color:${x.masuk ? 'var(--ok)' : 'var(--danger)'}">${x.masuk ? '+' : '−'} Rp${fmt(x.v)}</td></tr>`).join('')}
    </tbody></table></div>`,
    `<button class="btn alt" onclick="toast('Laporan keuangan diunduh')">Unduh laporan</button>`);
};
// Detail kandang saat baris diklik
function detail(i) {
  const k = D.kandang[i];
  $('#det').innerHTML = `<div class="card detail"><h3>Kandang ${k.id}</h3>
    <p style="margin:0">Pakan: <b>${k.pakan}</b> · Mortalitas bulan ini:
    <b>${(k.mati / k.pop * 100).toFixed(2).replace('.', ',')}%</b> · Umur ${k.umur} minggu.</p>
    <button class="btn" style="margin-top:12px" onclick="location.hash='produksi'">Catat produksi</button></div>`;
}

// Produksi telur: tampilkan riwayat dan simpan catatan baru
function tampilRiwayat() {
  $('#riwayat').innerHTML = D.prod.map(p =>
    `<tr><td>${p.tgl}</td><td>Kandang ${p.k}</td><td>${fmt(p.telur)}</td><td>${p.retak}</td><td>${p.mati}</td></tr>`).join('');
}
function simpanProduksi() {
  const telur = +$('#ft').value;
  if (!telur) { toast('Isi jumlah telur terlebih dahulu'); $('#ft').focus(); return; }
  D.prod.unshift({ tgl: '16 Des', k: $('#fk').value, telur, retak: +$('#fr').value || 0, mati: +$('#fm').value || 0 });
  tampilRiwayat();
  $('#ft').value = ''; $('#fr').value = '';
  toast('Catatan produksi disimpan');
}
after.produksi = tampilRiwayat;

// Kesehatan: centang vaksinasi
function tampilVaksin() {
  $('#vaksin').innerHTML = D.vaksin.map((v, i) => `<li>
    <input type="checkbox" style="width:20px" id="v${i}" ${v.d ? 'checked' : ''} onchange="centangVaksin(${i}, this.checked)">
    <label for="v${i}" class="grow ${v.d ? 'done' : ''}" style="margin:0;color:var(--ink);font-size:15px">${v.n}<small>Kandang ${v.k} · ${v.t}</small></label>
    <span class="pill ${v.d ? '' : 'warn'}">${v.d ? 'Selesai' : 'Terjadwal'}</span></li>`).join('');
}
function centangVaksin(i, status) {
  D.vaksin[i].d = status;
  tampilVaksin();
  toast(status ? 'Vaksinasi selesai dicatat' : 'Status dikembalikan');
}
after.kesehatan = tampilVaksin;
function route() {
  const h = location.hash.slice(1) || 'masuk';
  const p = V[h] ? h : 'masuk';
  $('#root').innerHTML = V[p]();
  if (after[p]) after[p]();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();