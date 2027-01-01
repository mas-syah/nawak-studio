# Nawak Studio MCP

[![Try Live Demo](docs/try-live-demo.svg)](https://mas-syah.github.io/nawak-studio/)

Coba edit karosel dan ekspor PNG langsung di browser tanpa instalasi. Draf tersimpan di browser yang kamu gunakan. Untuk memakai AI tanpa server lokal, pilih **Hubungkan MCP** di editor.

[Prompt Codex](#instalasi-otomatis-dengan-codex) · [Prompt Google Antigravity](#instalasi-otomatis-dengan-google-antigravity) · [Panduan manual Antigravity](ANTIGRAVITY.md) · [Lisensi MIT](LICENSE)

## Kolaborasi agen · v2.5

Ikuti [panduan Remote MCP](#remote-mcp-tanpa-instalasi-lokal) untuk menghubungkan hingga empat agen dalam satu tab. Setiap agen memakai token berbeda. Server Python lokal tetap memakai sesi tunggal.

Panel menampilkan aktivitas terbaru. Perintah agen diproses bergiliran. Jika revisi slide sudah berubah, baca ulang sebelum mengedit. Setiap agen remote harus memanggil get_brand_kit sebelum memperbarui pengaturan. Agen remote hanya bisa membatalkan perubahan terakhirnya sendiri saat masih berada di puncak riwayat. Semua agen yang terhubung dapat membaca seluruh format aktif dan memakai aset proyek. Gunakan agen yang dipercaya.

## Chat AI · v2.4

1. Buka **Chat AI** di panel kanan. Pilih OpenAI, Gemini, Claude, OpenRouter atau Ollama. Sesuaikan ID model dengan model yang tersedia di akun atau komputer kamu.
2. Untuk layanan cloud, gunakan kunci API terbatas. Kunci berada di formulir tab ini dan dikirim langsung ke penyedia yang dipilih. Hapus isinya atau muat ulang setelah selesai. Biaya API mengikuti penyedia. Ollama memakai localhost port 11434 dan membutuhkan model yang sudah terpasang serta izin origin browser.
3. Pilih slide lalu kirim pesan. Penyedia menerima riwayat percakapan terbaru, teks dan properti layer slide aktif, pilihan serta Brand Kit. Gambar asli dan token MCP tidak dikirim oleh chat. Chat memerlukan akses langsung dari browser ke penyedia. Kebijakan CORS, jaringan lokal atau kuota dapat membatasi akses.
4. Tinjau daftar perubahan, lalu klik **Terapkan** atau **Tolak**. Satu persetujuan adalah satu langkah undo. Perubahan yang diusulkan untuk revisi lama akan ditolak. Chat menangani teks, gaya, posisi, skala dan latar slide aktif. Untuk membuat slide atau menambah aset gunakan MCP.

## Tata letak · v2.3

- Shift + klik pada kanvas atau daftar layer untuk memilih beberapa objek. Seret area kosong dalam slide untuk seleksi kotak. Ctrl/Cmd + G membuat grup dan Ctrl/Cmd + Shift + G memisahkannya. Grup menempati urutan layer teratas yang dipilih.
- Di **Desain**, pilih satu objek untuk meratakannya ke slide atau beberapa objek untuk meratakan ke batas pilihan. Gunakan **Jarak** pada minimal tiga objek. Shift + 2 memusatkan tampilan pada pilihan atau slide.
- Seret objek untuk melihat garis magnetis merah muda. Tahan Alt untuk menonaktifkannya sementara. **Garis bantu** menyimpan koordinat X/Y per format, berlaku untuk seluruh slide dan tidak muncul pada hasil ekspor. Klik angka untuk menghapus garis.
- MCP menyediakan get_selection, zoom_to_selection, group_layers, ungroup_layers, align_layers dan distribute_layers. Perintah tata letak memakai slide, revision dan layers (daftar indeks mulai dari nol). Untuk perataan tambahkan direction berupa left, center, right, top, middle atau bottom. Untuk jarak gunakan horizontal atau vertical.
- Uji dengan `python test_layout_chat.py` pada server uji port 8129. Tes ini menyimulasikan respons kelima penyedia tanpa biaya API. Tes remote mencakup dua agen pada tab yang sama dan satu tab lain yang terisolasi.

## Brand Kit dan Aset · v2.2

Pilih **Brand Kit** di panel kiri. Atur enam warna lewat kode HEX atau pemilih warna. Klik contoh warna di sebelah kiri untuk mewarnai teks, bentuk, atau latar slide. Pilih font lalu klik **Judul** atau **Isi** untuk menerapkannya pada teks terpilih atau membuat teks baru. Tulis panduan merek agar agen bisa membacanya. Perubahan pengaturan tidak mengubah desain lama secara otomatis.

Buka **Aset → Unggah gambar** untuk menyimpan beberapa PNG, JPEG, atau WebP (maksimal 12 MB per gambar). Editor mengonversi gambar ke WebP dengan sisi terpanjang maksimal 2560 piksel. Cari gambar berdasarkan nama lalu klik untuk memasukkannya. Menghapus gambar dari pustaka mempertahankan salinan pada slide.

Brand Kit dan gambar unggahan tersimpan di proyek untuk kedua format, termasuk saat diduplikasi atau dicadangkan sebagai JSON. Riwayat undo berlaku untuk perubahan slide. Perubahan pengaturan merek dan pustaka berada di luar riwayat ini. Ukuran JSON bertambah sesuai gambar yang digunakan. Hanya hubungkan agen tepercaya karena agen bisa mengubah panduan dan memasukkan aset ke slide untuk dirender.

**Contoh prompt untuk agen**

> Baca get_brand_kit dan list_assets. Gunakan font judul dan palet proyek untuk membuat slide baru setelah slide pertama. Masukkan logo dari pustaka jika tersedia, lalu tunjukkan pratinjaunya.

- `get_brand_kit()` membaca colors, heading, body dan guide. Gunakan `update_brand_kit` untuk mengubah satu atau beberapa nilai. Warna berupa enam kode HEX dan panduan maksimal 2000 karakter.
- `list_assets()` menampilkan ID dan nama. `add_image(slide, revision, asset_id)` memasukkan gambar ke tengah slide.
- `add_layer` dan perubahan teks di `edit_slide` menerima `role` bernilai `heading` atau `body`.
- Jalankan `python test_brand.py` dengan server uji yang sama seperti pengujian dashboard.

## Proyek saya · v2.1

Klik **Proyek** di kiri atas untuk mencari, membuka, mengganti nama, atau menduplikasi proyek. Kartu menampilkan hingga dua slide dari format yang terakhir disimpan. Klik **+ Proyek baru** untuk memilih kanvas kosong atau templat Freedive. Buka proyek lain dulu sebelum menghapus proyek yang aktif.

Editor membuka kembali proyek terakhir di tab tersebut. Draf lama muncul sebagai *Freedive untuk pemula*. Proyek disimpan di IndexedDB pada browser dan alamat situs yang digunakan. Gunakan **Simpan proyek** untuk mencadangkan JSON sebelum menghapus data browser. Tombol **Buka** mengimpor JSON ke proyek aktif, jadi buat proyek kosong dulu jika ingin mempertahankan proyek sebelumnya.

Berpindah proyek memuat ulang editor, mengosongkan riwayat undo dan memutus koneksi MCP. Hubungkan kembali agen hanya jika ingin memberinya akses ke proyek baru. Pengelolaan daftar proyek hanya tersedia di antarmuka editor.

Untuk uji dashboard, jalankan `python -m http.server 8129 --bind 127.0.0.1` dari root repo lalu `python test_projects.py` di terminal lain dengan Playwright dan Chromium.

## Remote MCP tanpa instalasi lokal

### Setup sekali · v2.6

1. Buka [live demo](https://mas-syah.github.io/nawak-studio/) dan pilih **Hubungkan MCP**.
2. Pilih **Hubungkan** di baris Codex, Antigravity, Claude atau Cursor. Gunakan **Tambah agen lain** untuk klien lain. Pilih **Izinkan akses** untuk proyek ini.
3. Setelah status **Siap**, klik **Salin konfigurasi**. Tempel blok TOML ke konfigurasi pribadi Codex, atau gabungkan entri `nawak` di `mcpServers` untuk klien JSON. Jangan menimpa entri lain. Untuk klien dengan formulir Streamable HTTP, pilih **Salin URL** dan **Salin token**.
4. Muat ulang klien MCP. Minta agen membaca `get_canvas`. Buka editor lebih dulu, lalu biarkan tab terbuka selama bekerja.

![Dialog Connect AI Agent](docs/connect-agent.png)

**Izin dan koneksi ulang**

- Token lama dari v2.5 perlu diganti sekali. Koneksi baru tidak memerlukan token baru setiap jam, setelah reload, atau setelah klien dimulai ulang. Jika klien dimulai saat editor tertutup, buka proyek lalu lakukan reconnect di klien.
- Editor menyimpan izin di IndexedDB pada profil browser ini, terpisah dari JSON proyek. Saat editor dibuka, hanya agen yang diizinkan untuk proyek tersebut yang tersambung otomatis. Pindah proyek menghentikan koneksi. Klik **Izinkan** untuk memindahkan izin ke proyek lain dengan konfigurasi yang sama. Impor JSON menjeda akses.
- Klik **•••** pada agen lalu **Jeda** untuk berhenti sementara. Pilih **Cabut akses** untuk menghapus pasangan dan menonaktifkan token lama. Menghapus data situs atau berganti profil browser memerlukan setup baru.
- Konfigurasi hasil salin berisi token rahasia jangka panjang. Simpan di file privat, jangan masukkan ke chat, Git atau folder bersama. Gunakan hanya browser dan Worker tepercaya. Untuk hosting sendiri, pilih **Pengaturan lanjutan** sebelum menghubungkan agen. Koneksi yang sudah dibuat tetap memakai Worker asal.
- Worker hanya menerima perintah saat editor terhubung. MCP memakai Streamable HTTP tanpa ID sesi dengan autentikasi Bearer pada setiap permintaan. Status **Terhubung** menandakan agen sudah menghubungi editor sejak koneksi terakhir.

Untuk menyimpan token di variabel lingkungan, gunakan contoh Codex berikut di `~/.codex/config.toml` lalu isi `NAWAK_TOKEN` dari **Salin token**.

```toml
[mcp_servers.nawak_remote]
url = "https://nawak-studio.syahrul-munir-4.workers.dev/mcp"
bearer_token_env_var = "NAWAK_TOKEN"
```

Draf tetap disimpan di browser. Agen dapat membaca, mengubah dan mengekspor semua slide format aktif. Perintah, data layer dan PNG yang diminta melewati Worker. Worker menyimpan sesi dalam memori tanpa database desain. Gunakan demo untuk konten nonrahasia. Setiap koneksi WebSocket memakai Durable Object aktif dan dapat menghabiskan kuota Cloudflare.

### Hosting Worker sendiri

[Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/mas-syah/nawak-studio) atau jalankan `npx wrangler@4 login` lalu `npx wrangler@4 deploy` dari root repo. Masukkan URL Worker ke editor. Untuk fork Pages, sesuaikan `EDITOR_ORIGIN` di wrangler.toml dengan origin situs (tanpa path). Origin memfilter browser, bukan autentikasi pengguna. Untuk layanan publik berskala besar, batasi laju permintaan ke /editor/* di Cloudflare.

Uji integrasi dari root repo di tiga terminal dengan Chromium di /usr/bin/chromium serta paket Python playwright dan mcp.

```sh
python -m http.server 8098 --bind 127.0.0.1
npx wrangler@4 dev --local --port 8787 --var EDITOR_ORIGIN:http://127.0.0.1:8098
python remote/test_remote.py
```

## MCP lokal

Editor karosel lokal dengan enam slide awal untuk tiap format. Agen berbicara lewat MCP stdio ke server Python. Tab editor mengambil perintah lewat HTTP lokal dan menjalankannya di kanvas Fabric.js. Hasil edit masuk ke riwayat Urungkan dan penyimpanan lokal editor. Tidak diperlukan akun Figma atau kunci API untuk server ini. Klien dan model AI dipilih terpisah.

![Editor Nawak Studio dalam mode gelap dengan tiga slide demo, daftar layer di kiri, dan pengaturan teks judul di kanan](docs/nawak-studio.png)

## Instalasi otomatis dengan Google Antigravity

Klik ikon **Copy** di kanan atas blok berikut. Tempel seluruh prompt ke Agent Google Antigravity di komputer tempat kamu akan membuka editor. Gunakan mode yang mengizinkan agen menjalankan terminal dan mengedit file.

```text
Instal dan konfigurasikan Nawak Studio MCP di komputer saya agar
Google Antigravity bisa membaca dan mengedit desain secara langsung.
Kerjakan instalasi sampai tahap pengujian, jangan hanya memberi tutorial.

Repositori resmi proyek ini
https://github.com/mas-syah/nawak-studio

1. Siapkan lingkungan
- Deteksi sistem operasi, Git, dan Python 3.11 atau 3.12.
- Clone repositori ke folder permanen. Jika sudah ada, cek remote
  dan perubahan lokal. Pertahankan pekerjaan saya saat memperbarui.
- Baca README.md, ANTIGRAVITY.md, requirements.txt, setup_nawak.py,
  server.py, dan bridge.js. Tinjau skrip sebelum menjalankannya.
- Dari folder proyek, jalankan setup_nawak.py dengan Python yang
  sesuai. Pastikan .venv, dependensi, dan nawak-config.json tersedia.

2. Konfigurasikan MCP
- Temukan file konfigurasi MCP aktif untuk versi Antigravity saya.
  Cadangkan file itu sebelum mengeditnya. Jangan tampilkan rahasia.
- Gabungkan entri mcpServers.nawak dari nawak-config.json ke konfigurasi
  aktif tanpa menghapus server lain. Gunakan transport stdio.
- Pastikan command adalah path absolut Python di .venv dan args
  berisi path absolut server.py. Validasi JSON dan kedua path.
- Muat ulang konfigurasi atau restart server nawak melalui Antigravity.
  Jangan jalankan instance kedua atau hentikan proses lain di port 4317.

3. Hubungkan editor
- Buka http://127.0.0.1:4317/ di browser pada komputer yang sama.
- Pastikan editor dimuat. Klik Hubungkan MCP dan minta saya menyetujui
  akses jika diperlukan. Tunggu hingga tombol Putus MCP terlihat.
- Pertahankan akses lokal. Jangan mengekspos port ke internet atau
  mengubah pengaturan keamanan sistem.

4. Uji melalui MCP di Antigravity
- Pastikan inspect_slide, focus_slide, render_slide, dan edit_slide
  tersedia. Gunakan inspect_slide pada slide 1 untuk membaca layer.
- Jalankan focus_slide dan render_slide untuk memeriksa sampul.
- Hanya pada proyek demo yang aman diubah, uji edit_slide dengan
  revision terbaru. Render hasilnya, batalkan perubahan, lalu periksa
  kembali. Jika yang terbuka adalah proyek saya, lewati uji tulis dan
  laporkan bahwa uji tersebut belum dilakukan.

5. Gunakan MCP untuk permintaan desain berikutnya
- Periksa slide dan identifikasi layer berdasarkan isi dan properti.
- Gunakan revision terbaru dan gabungkan revisi terkait dalam satu
  edit_slide. Pertahankan elemen lain. Render hasil untuk menilai
  komposisi, jarak, posisi, keterbacaan, dan konsistensi visual.
- Jangan mengubah kode editor untuk revisi desain biasa.

6. Verifikasi dan laporkan
- Jika gagal, periksa Python, dependensi, path, JSON, log server,
  port, koneksi browser, dan daftar alat. Perbaiki masalah yang
  bisa ditangani dengan aman. Jika saya perlu bertindak, jelaskan
  langkah spesifiknya dan lanjutkan setelah saya selesai.
- Laporkan lokasi instalasi dan konfigurasi, versi Python, status
  dependensi, server dan editor, hasil uji tiap alat, URL editor,
  serta cara menyambungkan ulang setelah komputer dinyalakan kembali.
- Nyatakan koneksi berhasil hanya setelah Antigravity menerima
  respons MCP dari editor. Bedakan hasil teruji dan yang belum diuji.
```

Jika agen tidak punya akses ke pengaturan MCP, ikuti [panduan instalasi manual](ANTIGRAVITY.md).

## Instalasi otomatis dengan Codex

Klik ikon **Copy** di kanan atas blok ini, lalu tempel ke agen Codex yang punya akses terminal di komputer tempat kamu akan membuka editor. Jika kamu memakai Codex Cloud, instalasi berjalan di mesin Cloud dan browser juga perlu dibuka di sana.

```text
Instal dan hubungkan Nawak Studio MCP ke Codex di lingkungan ini.
Kerjakan langsung instalasi, konfigurasi, dan verifikasi koneksinya.

Repositori proyek
https://github.com/mas-syah/nawak-studio

1. Periksa sistem operasi, Git, Python 3.11 atau 3.12, dan Codex CLI.
   Jika repositori sudah tersedia, periksa remote dan perubahan lokal.
   Pertahankan pekerjaan saya. Jika belum tersedia, clone ke folder
   permanen yang bisa diakses Codex.

2. Baca README.md, requirements.txt, server.py, dan bridge.js.
   Tinjau kode sebelum menjalankannya. Di folder repositori, buat
   atau gunakan kembali .venv dan jalankan pip install -r requirements.txt
   melalui Python di .venv. Jangan mengubah instalasi Python global.

3. Periksa entri yang ada dengan codex mcp get nawak.
   Jika sudah sesuai, gunakan kembali. Jika entri itu mengarah ke
   proyek lain, tanyakan sebelum menggantinya. Pertahankan server lain.
   Jika belum terdaftar, gunakan perintah berikut dengan kedua path
   diganti lokasi absolut yang benar di komputer ini.

   codex mcp add nawak -- "<python-venv>" "<server.py>"

   Gunakan .venv/bin/python di macOS atau Linux dan
   .venv/Scripts/python.exe di Windows. Verifikasi dengan
   codex mcp get nawak dan codex mcp list. Jangan tampilkan rahasia.

4. Pastikan Codex memuat server nawak melalui stdio. Jika sesi ini
   belum memuat alat baru dan perlu sesi baru, beri saya instruksi
   singkat serta prompt untuk melanjutkan verifikasi di sesi baru.
   Jangan jalankan server kedua atau hentikan proses lain di port 4317.

5. Setelah server aktif, buka http://127.0.0.1:4317/ di browser
   pada mesin yang sama. Biarkan server hanya dapat diakses lokal.
   Minta saya menyetujui akses lewat Hubungkan MCP. Pastikan tombol
   berubah menjadi Putus MCP dan biarkan tab editor terbuka.

6. Periksa ketersediaan inspect_slide, focus_slide, render_slide,
   dan edit_slide di Codex. Panggil tiga alat pertama untuk slide 1.
   Uji edit_slide hanya pada proyek demo yang aman diubah. Gunakan
   revision terbaru, periksa hasil dengan render_slide, lalu urungkan
   dan verifikasi pemulihan. Jangan mengubah desain pribadi saat menguji.

7. Laporkan lokasi instalasi, status registrasi, hasil panggilan MCP,
   URL editor, serta cara menyambungkan ulang. Bedakan server yang
   terdaftar dari editor yang sudah merespons. Jika ada kendala,
   selesaikan yang bisa ditangani dan sebutkan apa yang belum teruji.
```

Untuk menjalankan perintah sendiri, ikuti [panduan manual Codex CLI](#memulai-dengan-codex-cli).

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

## Navigasi dan slide v2

Pilih Instagram atau TikTok, lalu gunakan **+ Slide**, **Salin**, atau **Hapus** di panel kiri. Setiap format memiliki 1–20 slide dan riwayat undo/redo terpisah selama tab terbuka. Slide baru berlatar putih dan muncul setelah slide yang dipilih. JSON versi 2 menyimpan kedua format. Draf dan JSON lama berisi 12 slide tetap bisa dibuka. Simpan salinan lama bila masih memakai editor v1.

## Kontrak alat

- Mulai dengan `get_canvas()` untuk melihat format, daftar slide, revisi dan slide aktif.
- `create_slide`, `duplicate_slide`, dan `delete_slide` menerima slide dan revision. Tambah dan salin menyisipkan sesudah nomor tersebut. Gunakan daftar baru setelah setiap perubahan.
- `add_layer` menerima slide, revision, kind (text, rect, circle), text dan color opsional. Gunakan edit_slide untuk mengatur posisi.
- `delete_layer` dan `reorder_layer` menerima slide, revision dan layer. Tambahkan to untuk posisi tujuan dari belakang ke depan, mulai dari nol.
- Pada server lokal, `undo()` dan `redo()` berlaku untuk perubahan terakhir pada format aktif, termasuk perubahan manual. Untuk agen remote berlaku pembatasan di bagian kolaborasi.

- inspect_slide(slide) mengembalikan revision dan layers untuk slide aktif bernomor mulai dari 1. Indeks layer mulai dari nol. Periksa ulang setelah perubahan manual, pengurutan ulang atau pergantian format.
- focus_slide(slide) memusatkan tampilan.
- edit_slide(slide, revision, changes, background) menerima satu daftar perubahan per slide. Warna berupa #RRGGBB. Setiap indeks hanya boleh muncul sekali. x dan y mengikuti origin layer. scale relatif terhadap ukuran saat ini. Contoh perubahan untuk layer 3 bila berupa teks adalah `[{"layer":3,"text":"Mulai di sini","center_x":true,"color":"#041c43"}]`. Gunakan daftar kosong untuk latar saja. Jika timeout, cek ulang sebelum mengirim lagi.
- render_slide(slide, full_size) mengirim PNG ke klien sebagai konten gambar. Lebar default 540 px. Gunakan true untuk 1080 px.

## Batas penggunaan

Server Python lokal memakai satu pengguna dan satu tab. Pakai di mesin pribadi tepercaya. Jangan meneruskan port ke internet. Proses lokal lain di mesin dapat meniru browser. Pilih hanya agen tepercaya karena teks dan PNG yang diminta bisa diteruskan ke penyedia model. Tidak ada sinkronisasi dengan tab Cloud atau perangkat lain. Draf disimpan dalam browser per origin dan dapat hilang jika data browser dihapus. Simpan JSON secara berkala. Belum mendukung pembuatan layer baru melalui MCP atau impor file .fig.

## Uji integrasi

```sh
.venv/bin/python -m pip install playwright
.venv/bin/python -m playwright install chromium
.venv/bin/python test.py
```

Hentikan sesi MCP yang memakai port 4317 sebelum menjalankan tes. Tes memakai profil sementara.

## Lisensi

Kode asli menggunakan MIT dalam LICENSE. Fabric.js memakai MIT, Dela Gothic One dan Lato memakai SIL Open Font License. Lihat THIRD_PARTY.txt. index.html memuat pustaka dan font secara inline. Demo menggunakan ilustrasi pengganti. Foto produk dan kontak bisnis tidak disertakan. Hak atas proyek impor tetap pada pemilik masing-masing.
