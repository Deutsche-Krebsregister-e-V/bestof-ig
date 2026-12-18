// Ausbaustufe in der Artefakttabelle (DataTables-Variante des Basis-Templates).
// artifacts.xml legt die Badges aus stufe.html je Ressource (Schlüssel Typ/Id) als JSON in #artefakt-stufen ab;
// dieses Skript setzt sie vor die Beschreibung, bevor artifacts-table.js die Tabelle aufbaut. Damit findet auch der
// Beschreibungsfilter „MVP“ oder „Vollausbau“.
(function(){
  var el = document.getElementById('artefakt-stufen');
  var blocks = window.artifactsTableData;
  if (!el || !blocks) return;
  var stufen = JSON.parse(el.textContent);
  Object.keys(blocks).forEach(function(lang){
    (blocks[lang].rows || []).forEach(function(row){
      var badge = stufen[row.r];
      if (!badge) return;
      var d = row.d || '';
      row.d = d.indexOf('<p>') === 0 ? '<p>' + badge + ' ' + d.slice(3) : '<p>' + badge + '</p>' + d;
    });
  });
})();
