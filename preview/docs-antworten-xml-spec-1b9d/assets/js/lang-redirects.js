doRedirect();

// Leitet die sprachneutrale Startseite (output/index.html) auf die passende
// Sprachfassung um. Ältere IG Publisher schreiben die Sprachen als Inline-Skript
// (langs=["de"]), neuere als Attribut am body (<body data-langs="de">).
function doRedirect() {
  var langs = readLangs();
  if (!langs.length) return;
  var userLang = navigator.language || navigator.userLanguage || "";
  var path = window.location.pathname;
  var pageName = path.substring(path.lastIndexOf('/') + 1);
  var suffix = window.location.search + window.location.hash;
  for (var i = 0; i < langs.length; i++) {
    if ((userLang == langs[i]) || userLang.startsWith(langs[i] + "-")) {
      window.location.replace(langs[i] + "/" + pageName + suffix);
      return;
    }
  }
  window.location.replace(langs[0] + "/" + pageName + suffix);
}

function readLangs() {
  var attr = document.body && document.body.getAttribute("data-langs");
  if (attr) return attr.split(/[\s,]+/).filter(Boolean);
  if (typeof window.langs !== "undefined" && window.langs.length) return window.langs;
  return [];
}
