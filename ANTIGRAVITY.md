# Instalasi Google Antigravity

Versi komunitas menggunakan ilustrasi demo. Kamu dapat mengimpor proyek Nawak melalui tombol Buka.

1. Ekstrak ke folder permanen di komputer yang menjalankan Antigravity. Pasang Python 3.12. Di terminal folder ini jalankan `py -3.12 setup_nawak.py` (Windows) atau `python3 setup_nawak.py` (macOS/Linux). Diperlukan koneksi internet untuk pip. File nawak-config.json akan dibuat dengan lokasi Python dan server di komputer ini. Jalankan ulang bila folder berpindah.
2. Jika memakai Antigravity CLI dan perintah agy tersedia, tambahkan opsi `--register` pada perintah tadi untuk mendaftarkan server melalui agy. Jika belum ada agy, gunakan cara manual berikut.
3. Antigravity IDE → panel agen → … → MCP Servers → Manage MCP Servers → View raw config. Di Antigravity App cari MCP Servers → Copy Config File Path. Bila menu tersembunyi, pilih Settings → General → Interface Layout → Software Engineering. Buat salinan konfigurasi lama. Jika kosong, salin isi nawak-config.json. Jika sudah ada server, tambahkan hanya properti "nawak" ke objek "mcpServers" yang ada, pisahkan entri dengan koma. Simpan dan restart server atau buka ulang aplikasi. Gunakan satu klien aktif agar port 4317 bebas.
4. Setelah server aktif, buka http://127.0.0.1:4317/ di browser komputer yang sama. Hindari membuka index.html secara langsung. Klik Buka untuk mengimpor JSON tepercaya jika diperlukan. Simpan cadangan draf sebelum menggantinya. Klik Hubungkan MCP dan setujui. Biarkan tab aktif. Tombol Putus MCP menunjukkan editor tersambung.
5. Uji dengan meminta agen memanggil inspect_slide dan render_slide untuk slide 1 tanpa mengubah desain. Alat lain adalah focus_slide dan edit_slide. Perubahan mengikuti format aktif dan dapat diurungkan. Putus MCP setelah selesai. Draf lokal tidak sinkron dengan Codex. Browser perlu disambungkan ulang setelah restart server.
6. Jika editor tidak terbuka, cek status server di MCP Servers, pastikan folder tidak berpindah dan port 4317 tidak dipakai. Jangan mengekspos port ini ke internet. Gunakan agen tepercaya karena teks dan hasil render dapat diteruskan ke penyedia model.

Dokumentasi resmi Google https://antigravity.google/docs/mcp
