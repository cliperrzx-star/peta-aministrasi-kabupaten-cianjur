// Peta interaktif Kabupaten Cianjur. Data geometri harus diisi dengan GeoJSON resmi.
const map = L.map('map').setView([-6.82, 107.14], 9);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '&copy; OpenStreetMap'
}).addTo(map);

const statusEl = document.getElementById('status');
const layers = { admin:null, density:null, rth:null, campus:null, mountains:null };
let kecamatanFeatures = [];

function densityColor(v) {
  if (v == null || !Number.isFinite(Number(v))) return '#d1d5db';
  v = Number(v);
  return v > 5000 ? '#7f1d1d' : v > 3000 ? '#b91c1c' :
         v > 2000 ? '#ea580c' : v > 1000 ? '#f59e0b' :
         v > 500 ? '#facc15' : '#bbf7d0';
}
function featureName(f) {
  const p = f.properties || {};
  return p.kecamatan || p.KECAMATAN || p.name || p.NAMOBJ || 'Nama kecamatan tidak tersedia';
}
function adminStyle() {
  return {color:'#164e63',weight:1.5,fillColor:'#94a3b8',fillOpacity:.13};
}
function densityStyle(feature) {
  const p = feature.properties || {};
  return {color:'#334155',weight:1,fillColor:densityColor(p.kepadatan),fillOpacity:.68};
}
function popup(feature) {
  const p = feature.properties || {};
  const name = featureName(feature);
  const pop = p.jumlah_penduduk ?? 'Belum tersedia';
  const area = p.luas_km2 ?? 'Belum tersedia';
  const density = p.kepadatan ?? 'Belum tersedia';
  return `<b>${name}</b><br>Jumlah penduduk: ${pop}<br>Luas: ${area} km²<br>Kepadatan: ${density} jiwa/km²`;
}
function makePointLayer(data, kind) {
  const styles = {
    rth: {radius:7,color:'#166534',fillColor:'#22c55e'},
    campus: {radius:7,color:'#1d4ed8',fillColor:'#60a5fa'},
    mountains: {radius:7,color:'#7c2d12',fillColor:'#f97316'}
  };
  return L.geoJSON(data, {
    pointToLayer: (_, latlng) => L.circleMarker(latlng, {...styles[kind],fillOpacity:.9}),
    onEachFeature: (f, layer) => {
      const p=f.properties||{};
      layer.bindPopup(`<b>${p.nama||p.name||'Nama belum tersedia'}</b><br>${p.keterangan||p.alamat||''}`);
    }
  });
}
async function loadJSON(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Gagal membaca ${path} (${response.status})`);
  return response.json();
}
async function init() {
  try {
    const geo = await loadJSON('data/cianjur_kecamatan.geojson');
    kecamatanFeatures = geo.features || [];
    layers.admin = L.geoJSON(geo, {
      style: adminStyle,
      onEachFeature: (f,l) => l.bindPopup(popup(f))
    }).addTo(map);
    layers.density = L.geoJSON(geo, {
      style: densityStyle,
      onEachFeature: (f,l) => l.bindPopup(popup(f))
    });
    if (layers.admin.getBounds().isValid()) map.fitBounds(layers.admin.getBounds());
    statusEl.textContent = `Batas kecamatan dimuat: ${kecamatanFeatures.length} fitur.`;
  } catch (e) {
    statusEl.textContent = 'Batas kecamatan belum dimuat. Tambahkan data/cianjur_kecamatan.geojson dari sumber resmi. ' + e.message;
  }
  const pointFiles = [
    ['rth','data/rth.geojson'],
    ['campus','data/perguruan_tinggi.geojson'],
    ['mountains','data/gunung.geojson']
  ];
  for (const [key,path] of pointFiles) {
    try { layers[key] = makePointLayer(await loadJSON(path), key); }
    catch (_) { layers[key] = L.layerGroup(); }
  }
  bindToggle('adminToggle','admin');
  bindToggle('densityToggle','density');
  bindToggle('rthToggle','rth');
  bindToggle('campusToggle','campus');
  bindToggle('mountainToggle','mountains');
  document.getElementById('legend').innerHTML =
    '<b>Legenda kepadatan</b><div class="legend-row">🟩 &lt; 500 jiwa/km²</div><div>🟨 500–1.000</div><div>🟧 1.001–2.000</div><div>🟥 2.001–5.000</div><div>🟥 &gt; 5.000</div>';
}
function bindToggle(id,key) {
  document.getElementById(id).addEventListener('change', e => {
    const layer=layers[key]; if(!layer) return;
    if(e.target.checked) layer.addTo(map); else map.removeLayer(layer);
  });
}
document.getElementById('searchButton').addEventListener('click', () => {
  const q=document.getElementById('searchBox').value.trim().toLocaleLowerCase('id');
  if(!q) return;
  const f=kecamatanFeatures.find(x=>featureName(x).toLocaleLowerCase('id').includes(q));
  if(!f) { statusEl.textContent='Kecamatan tidak ditemukan. Pastikan GeoJSON memuat nama kecamatan.'; return; }
  const temp=L.geoJSON(f);
  map.fitBounds(temp.getBounds(),{padding:[25,25]});
  temp.addTo(map).bindPopup(popup(f)).openPopup();
  setTimeout(()=>map.removeLayer(temp),8000);
});
init();
