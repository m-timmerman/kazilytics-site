// Transaction map: one dot per place, area proportional to value. Always all clients, all years.
// Data: window.KAZI_MAP_DATA from data/locations.js (anonymised, see tools/build_map_data.py)
// [place, lat, lng, county, n_clients, terminal: cr, dr, n_cr, n_dr, branch: cr, dr, n_cr, n_dr]
// cr/dr are relative sizes (0-10000) used only for dot size; no amounts are shown.
(function () {
  var el = document.getElementById('tx-map');
  var DATA = window.KAZI_MAP_DATA;
  if (!el || !window.L || !DATA) return;

  var CR = '#00983A', DR = '#D7442E';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var map = L.map(el, { preferCanvas: true, scrollWheelZoom: false }).setView([0.3, 37.9], 6);
  // Zoom with the scroll wheel only after the map has been clicked, so the page still scrolls.
  map.on('click', function () { map.scrollWheelZoom.enable(); });
  map.on('mouseout', function () { map.scrollWheelZoom.disable(); });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  var layer = L.layerGroup().addTo(map);
  var $ = function (id) { return document.getElementById(id); };

  function draw() {
    var showCr = $('map-cr').checked, showDr = $('map-dr').checked;
    var useT = $('map-src-t').checked, useB = $('map-src-b').checked;
    var list = [];
    DATA.forEach(function (d) {
      var p = { name: d[0], lat: d[1], lng: d[2], county: d[3], clients: d[4], cr: 0, dr: 0, ncr: 0, ndr: 0 };
      if (useT) { p.cr += d[5]; p.dr += d[6]; p.ncr += d[7]; p.ndr += d[8]; }
      if (useB) { p.cr += d[9]; p.dr += d[10]; p.ncr += d[11]; p.ndr += d[12]; }
      if (p.ncr + p.ndr > 0) list.push(p);
    });
    var max = 1;
    list.forEach(function (p) { max = Math.max(max, showCr ? p.cr : 0, showDr ? p.dr : 0); });
    var radius = function (v) { return 3 + 30 * Math.sqrt(v / max); };
    var dots = [];
    list.forEach(function (p) {
      if (showCr && p.cr > 0) dots.push([p, p.cr, CR]);
      if (showDr && p.dr > 0) dots.push([p, p.dr, DR]);
    });
    dots.sort(function (a, b) { return b[1] - a[1]; });   // big first, so small dots stay clickable
    layer.clearLayers();
    dots.forEach(function (t) {
      var p = t[0];
      L.circleMarker([p.lat, p.lng], { radius: radius(t[1]), color: t[2], weight: 1, fillColor: t[2], fillOpacity: 0.45 })
        .bindPopup('<b>' + esc(p.name) + '</b>' + (p.county ? ' <span class="muted">(' + esc(p.county) + ')</span>' : '') +
          '<table><tr><td>Credits</td><td style="color:' + CR + '">' + p.ncr + '</td></tr>' +
          '<tr><td>Debits</td><td style="color:' + DR + '">' + p.ndr + '</td></tr>' +
          '<tr><td>Clients</td><td>' + p.clients + '</td></tr></table>')
        .addTo(layer);
    });
    $('map-totals').textContent = list.length + ' places';
  }
  ['map-cr', 'map-dr', 'map-src-t', 'map-src-b'].forEach(function (id) {
    $(id).addEventListener('change', draw);
  });
  draw();
})();
