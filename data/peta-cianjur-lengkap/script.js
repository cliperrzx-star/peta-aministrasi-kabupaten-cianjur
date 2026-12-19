const map=L.map('map').setView([-6.82,107.14],9);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
const fmt=n=>Number(n).toLocaleString('id-ID');
const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'');
let stats=new Map(), boundaries=null, rth=null, campus=null, mountains=null;
const $=id=>document.getElementById(id);
function color(v){return v>3000?'#253494':v>2000?'#2c7fb8':v>1000?'#41b6c4':v>500?'#a1dab4':'#ffffcc'}
function getName(p){return p.kecamatan||p.KECAMATAN||p.NAMOBJ||p.WADMKC||p.name||p.NAME_3||''}
function style(feature){const s=stats.get(normalize(getName(feature.properties)));return {color:'#344d48',weight:1.25,fillColor:s?color(s.density):'#d1d5db',fillOpacity:.78}}
function showInfo(feature){const name=getName(feature.properties),s=stats.get(normalize(name));$('info').innerHTML=`<b>${name||'Nama wilayah tidak tersedia'}</b><br>Jumlah penduduk: ${s?fmt(s.population)+' jiwa':'DATA BELUM TERSEDIA'}<br>Kepadatan: ${s?fmt(s.density)+' jiwa/km²':'DATA BELUM TERSEDIA'}<br>Luas: DATA BELUM TERSEDIA (belum dicocokkan dengan poligon resmi)<br><small>Sumber statistik: BPS Kabupaten Cianjur, 2025.</small>`}
function bindArea(f,l){l.on('click',()=>showInfo(f));l.bindTooltip(getName(f.properties)||'Nama belum tersedia')}
function pointLayer(data,kind){const colors={rth:'#16a34a',campus:'#2563eb',mountains:'#ea580c'};return L.geoJSON(data,{pointToLayer:(f,ll)=>L.circleMarker(ll,{radius:7,color:colors[kind],fillColor:colors[kind],fillOpacity:.9}),onEachFeature:(f,l)=>{const p=f.properties||{};l.on('click',()=>{$('info').innerHTML=`<b>${p.nama||p.name||'Nama belum tersedia'}</b><br>${p.jenis||p.keterangan||''}<br>Alamat: ${p.alamat||'DATA BELUM TERSEDIA'}<br>Koordinat: ${l.getLatLng().lat.toFixed(6)}, ${l.getLatLng().lng.toFixed(6)}`})}})}
async function loadJSON(path){const r=await fetch(path);if(!r.ok)throw Error(path+' tidak ditemukan');return r.json()}
async function loadCSV(){const t=await (await fetch('data/statistik_kecamatan_2025.csv')).text();const lines=t.trim().split(/\r?\n/).slice(1);for(const line of lines){const [name,pop,density]=line.split(',');stats.set(normalize(name),{population:Number(pop),density:Number(density)})}$('dataStatus').textContent=`${stats.size} kecamatan: data penduduk dan kepadatan tahun 2025 berhasil dimuat.`}
function addGeojson(data){if(!data.features?.length)throw Error('GeoJSON kosong');boundaries=L.geoJSON(data,{style,onEachFeature:bindArea}).addTo(map);map.fitBounds(boundaries.getBounds(),{padding:[15,15]})}
async function init(){try{await loadCSV()}catch(e){$('dataStatus').textContent='Gagal memuat CSV statistik: '+e.message}
try{const g=await loadJSON('data/cianjur_kecamatan.geojson');addGeojson(g)}catch(e){$('dataStatus').textContent+=' Batas kecamatan belum tersedia: tambahkan GeoJSON resmi BIG ke data/cianjur_kecamatan.geojson.'}
for(const [key,file] of [['rth','rth.geojson'],['campus','perguruan_tinggi.geojson'],['mountains','gunung.geojson']]){try{const d=await loadJSON('data/'+file);window[key]=pointLayer(d,key)}catch(e){window[key]=L.layerGroup()}}
$('admin').addEventListener('change',e=>toggle(boundaries,e.target.checked));$('density').addEventListener('change',e=>{if(!boundaries)return;if(e.target.checked){boundaries.setStyle(style)}else{boundaries.setStyle({fillOpacity:0,color:'#344d48',weight:1.25})}});
for(const [id,key] of [['rth','rth'],['campus','campus'],['mountains','mountains']])$(id).addEventListener('change',e=>toggle(window[key],e.target.checked));
}
function toggle(layer,on){if(!layer)return;if(on)layer.addTo(map);else map.removeLayer(layer)}
$('find').addEventListener('click',()=>{const q=normalize($('search').value);if(!q)return;let found=false;if(boundaries)boundaries.eachLayer(l=>{if(normalize(getName(l.feature.properties)).includes(q)){map.fitBounds(l.getBounds());l.openTooltip();showInfo(l.feature);found=true}});if(!found)$('info').textContent='Wilayah tidak ditemukan pada GeoJSON yang dimuat.'});
init();