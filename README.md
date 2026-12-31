# Nawak Studio MCP

[Panduan Google Antigravity](ANTIGRAVITY.md) · [Lisensi MIT](LICENSE)

Editor karosel lokal dengan enam slide untuk tiap format. Agen berbicara lewat MCP stdio ke server Python. Tab editor mengambil perintah lewat HTTP lokal dan menjalankannya di kanvas Fabric.js. Hasil edit masuk ke riwayat Urungkan dan penyimpanan lokal editor. Tidak diperlukan akun Figma atau kunci API untuk server ini. Klien dan model AI dipilih terpisah.

## Memulai dengan Codex CLI

Gunakan Python 3.11 atau 3.12 dan Codex CLI di komputer yang sama dengan browser. Ekstrak ZIP, masuk ke folder hasil ekstraksi, lalu jalankan di macOS atau Linux.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
codex mcp add nawak -- "$PWD/.venv/bin/python" "$PWD/server.py"
codex mcp list
```

Untuk Windows PowerShell gunakan perintah berikut.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
codex mcp add nawak -- "$PWD\.venv\Scripts\python.exe" "$PWD\server.py"
codex mcp list
```

1. Mulai sesi Codex CLI baru dan aktifkan server nawak. Jika klien baru menjalankan server saat dipakai, panggil inspect_slide sekali. Pesan untuk membuka editor sebelum tersambung adalah normal.
2. Buka http://127.0.0.1:4317/ di browser yang sama mesinnya dengan server. Hanya satu proses dapat memakai port ini.
3. Pilih format di panel kiri. Untuk melanjutkan desain lama, gunakan Simpan proyek di editor lama lalu Buka file JSON di sini. Simpan salinan sebelum mengganti draf. Foto proyek ikut tersimpan dalam JSON. Buka hanya proyek tepercaya.
4. Klik Hubungkan MCP dan setujui akses. Selama tombol Putus MCP terlihat, agen dapat membaca, mengedit dan mengekspor seluruh slide format aktif. Biarkan tab aktif. Setelah reload atau sesi terputus, sambungkan ulang. Bila tab lama ditutup, tunggu 15 detik.
5. Coba minta agen melakukan hal berikut.

> Gunakan nawak. Periksa slide 1, pusatkan kedua baris judul dengan center_x dan besarkan dua foto 10% dengan scale 1.1. Gunakan satu edit_slide, lalu tampilkan render_slide.

6. Gunakan Urungkan untuk membatalkan satu batch. Klik Putus MCP setelah selesai. Untuk melepas konfigurasi jalankan `codex mcp remove nawak`.

Untuk klien MCP stdio lain pilih executable Python dari .venv sebagai command dan path absolut server.py sebagai argumen. Argumen kedua opsional berupa path absolut Nawak.html versi pribadi yang tepercaya. Server menyisipkan bridge.js ke editor sewaktu menyajikan HTML. Jangan membuka index.html langsung jika ingin memakai MCP.

## Kontrak alat

- inspect_slide(slide) mengembalikan revision dan layers untuk slide 1–6. Indeks layer mulai dari nol. Periksa ulang setelah perubahan manual, pengurutan ulang atau pergantian format.
- focus_slide(slide) memusatkan tampilan.
- edit_slide(slide, revision, changes, background) menerima satu daftar perubahan per slide. Warna berupa #RRGGBB. Setiap indeks hanya boleh muncul sekali. x dan y mengikuti origin layer. scale relatif terhadap ukuran saat ini. Contoh perubahan untuk layer 3 bila berupa teks adalah `[{"layer":3,"text":"Mulai di sini","center_x":true,"color":"#041c43"}]`. Gunakan daftar kosong untuk latar saja. Jika timeout, cek ulang sebelum mengirim lagi.
- render_slide(slide, full_size) mengirim PNG ke klien sebagai konten gambar. Lebar default 540 px. Gunakan true untuk 1080 px.

## Batas penggunaan

Prototipe satu pengguna dan satu tab. Pakai di mesin pribadi tepercaya. Jangan meneruskan port ke internet. Proses lokal lain di mesin dapat meniru browser. Pilih hanya agen tepercaya karena teks dan PNG yang diminta bisa diteruskan ke penyedia model. Tidak ada sinkronisasi dengan tab Cloud atau perangkat lain. Draf disimpan dalam browser per origin dan dapat hilang jika data browser dihapus. Simpan JSON secara berkala. Belum mendukung pembuatan layer baru melalui MCP atau impor file .fig.

## Uji integrasi

```sh
.venv/bin/python -m pip install playwright
.venv/bin/python -m playwright install chromium
.venv/bin/python test.py
```

Hentikan sesi MCP yang memakai port 4317 sebelum menjalankan tes. Tes memakai profil sementara.

## Lisensi

Kode asli menggunakan MIT dalam LICENSE. Fabric.js memakai MIT, Dela Gothic One dan Lato memakai SIL Open Font License. Lihat THIRD_PARTY.txt. index.html memuat pustaka dan font secara inline. Demo menggunakan ilustrasi pengganti. Foto produk dan kontak bisnis tidak disertakan. Hak atas proyek impor tetap pada pemilik masing-masing.
