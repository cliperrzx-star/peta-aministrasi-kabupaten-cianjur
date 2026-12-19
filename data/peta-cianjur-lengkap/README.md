# Peta Administrasi dan Persebaran Kabupaten Cianjur

## File
- `index.html` — halaman utama
- `style.css` — tampilan responsif
- `script.js` — peta Leaflet, layer, pencarian, popup, choropleth
- `data/statistik_kecamatan_2025.csv` — jumlah penduduk dan kepadatan 32 kecamatan
- `data/cianjur_kecamatan.geojson` — tempat GeoJSON poligon kecamatan resmi
- `data/rth.geojson`, `data/perguruan_tinggi.geojson`, `data/gunung.geojson` — koleksi titik (sengaja kosong sampai diverifikasi)

## Penting tentang akurasi
CSV statistik berasal dari publikasi BPS Kabupaten Cianjur, *Statistik Daerah Kabupaten Cianjur 2025*, Lampiran 1 dan Lampiran 3. Tahun data 2025. Jumlah penduduk dan kepadatan tersedia untuk seluruh 32 kecamatan. Luas poligon belum disisipkan karena luas harus dihitung/diambil dari batas geospasial resmi yang sama.
File GeoJSON kecamatan kosong dengan sengaja; jangan mengisi menggunakan koordinat perkiraan. Unduh batas administrasi dari BIG/Ina-Geoportal, pilih layer kecamatan, filter Kabupaten Cianjur, ekspor sebagai GeoJSON WGS84 (EPSG:4326), lalu simpan sebagai `data/cianjur_kecamatan.geojson`. Pastikan hasil berisi 32 fitur dan nama kecamatan sesuai CSV.
Sumber BIG: https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_WILAYAH/MapServer
Layer batas kecamatan: `Batas Wilayah Administrasi Kecamatan` (layer 10) atau layer area kecamatan yang sesuai pada layanan BIG. Pastikan filter kabupaten Cianjur diterapkan saat ekspor.
Sumber BPS: https://cianjurkab.bps.go.id/ dan publikasi Statistik Daerah Kabupaten Cianjur 2025.

## Mengisi titik RTH, kampus, dan gunung
Gunakan GeoJSON FeatureCollection EPSG:4326. Untuk setiap titik, isi properties minimal `nama`, `jenis`, `alamat`, `sumber`, `tahun`, dan geometry Point dengan koordinat `[longitude, latitude]`. Pastikan titik berada di dalam batas Kabupaten Cianjur. Gunung yang berada di perbatasan harus diberi keterangan lintas wilayah, bukan diklaim seluruhnya berada di Cianjur. Jangan masukkan data yang belum terverifikasi.

Contoh struktur (contoh struktur saja, bukan lokasi nyata):
```json
{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"nama":"NAMA HASIL VERIFIKASI","jenis":"taman","alamat":"ALAMAT HASIL VERIFIKASI","sumber":"URL SUMBER","tahun":2025},"geometry":{"type":"Point","coordinates":[107.0,-6.8]}}]}
```

## GitHub Pages
1. Buat repository baru.
2. Unggah seluruh isi folder proyek (bukan file ZIP-nya saja).
3. Buka Settings → Pages.
4. Pilih Deploy from a branch, branch `main`, folder `/ (root)`, lalu Save.
5. Buka URL GitHub Pages yang diberikan GitHub.
6. Uji setiap layer dan periksa Console browser jika ada file yang gagal dimuat.

Leaflet dan OpenStreetMap dimuat melalui CDN, sehingga perangkat perlu koneksi internet. Tidak perlu server berbayar.
