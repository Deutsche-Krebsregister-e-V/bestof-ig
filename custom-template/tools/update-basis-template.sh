#!/usr/bin/env bash
# Übernimmt das HL7-Basis-Template fhir2.base.template in dieses Repo.
#
# Das Template hängt nicht mehr per `base` an fhir2.base.template#current, weil der IG Publisher diese Version bei
# jedem Build von build.fhir.org lädt und der Build scheitert, wenn der Server nicht erreichbar ist. Stattdessen
# liegen die Dateien des Basis-Templates hier im Repo; dieses Skript holt einen neuen Stand.
#
# Aufruf:
#   tools/update-basis-template.sh                 # lädt den aktuellen Stand von build.fhir.org
#   tools/update-basis-template.sh <pfad.tgz>      # aus einem heruntergeladenen Paket
#   tools/update-basis-template.sh <verzeichnis>   # aus dem Paket-Cache, z. B. ~/.fhir/packages/fhir2.base.template#current
#
# Danach `git diff` prüfen, einen IG bauen und committen.
set -euo pipefail

REPO=$(cd "$(dirname "$0")/.." && pwd)
SRC=${1:-https://build.fhir.org/ig/HL7/ig-template-base2/package.tgz}
MANIFEST="$REPO/tools/basis-template-dateien.txt"
STAND="$REPO/tools/basis-template-stand.txt"

# Dateien, die dieses Template selbst pflegt und die das Basis-Template nicht überschreiben darf
EIGENE='^(\.github/.*|README\.md|package-list\.json|\.gitignore|package/.*)$'
# Dateien des Basis-Templates, die dieses Template durch eine angepasste Fassung ersetzt. Das Skript überschreibt sie
# nicht, legt aber die Basis-Fassung unter tools/basis-original/ ab und meldet, wenn sie sich geändert hat; die Änderung
# ist dann von Hand in die eigene Fassung zu übernehmen.
UEBERSCHRIEBEN='^(includes/artifacts\.xml|includes/fragment-pageend\.html|includes/template-page-md\.html|layouts/layout-profile\.html|content/assets/js/requirements-table\.js)$'
ORIGINAL="$REPO/tools/basis-original"

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir "$TMP/base"
if [ -d "$SRC" ]; then
  cp -r "$SRC"/. "$TMP/base"
else
  if [[ $SRC == http* ]]; then curl -fsSL "$SRC" -o "$TMP/base.tgz"; else cp "$SRC" "$TMP/base.tgz"; fi
  tar -xzf "$TMP/base.tgz" -C "$TMP/base"
fi

# Je nach Quelle liegen die Template-Dateien im Wurzelverzeichnis oder unter package/
BASE="$TMP/base"
[ -f "$BASE/config.json" ] || BASE="$TMP/base/package"
[ -f "$BASE/config.json" ] || { echo "Kein Template gefunden (config.json fehlt) in $SRC" >&2; exit 1; }
PKG="$BASE/package/package.json"
[ -f "$PKG" ] || PKG="$BASE/package.json"
grep -q '"name" *: *"fhir2.base.template"' "$PKG" || { echo "$SRC ist nicht fhir2.base.template" >&2; exit 1; }

(cd "$BASE" && find . -type f ! -name '.index.db' ! -name '.index.json' | sed 's|^\./||' | grep -v -E "$EIGENE" | grep -v -E "$UEBERSCHRIEBEN" | LC_ALL=C sort) > "$TMP/neu.txt"

(cd "$BASE" && find . -type f | sed 's|^\./||' | grep -E "$UEBERSCHRIEBEN" || true) | while read -r f; do
  if [ -f "$ORIGINAL/$f" ] && ! cmp -s "$BASE/$f" "$ORIGINAL/$f"; then
    echo "PRÜFEN: Das Basis-Template hat $f geändert. Unterschied mit 'git diff tools/basis-original/$f' ansehen und in $f übernehmen."
  fi
  mkdir -p "$ORIGINAL/$(dirname "$f")"
  cp "$BASE/$f" "$ORIGINAL/$f"
done

# Dateien entfernen, die das Basis-Template nicht mehr enthält
if [ -f "$MANIFEST" ]; then
  LC_ALL=C comm -23 "$MANIFEST" "$TMP/neu.txt" | while read -r f; do rm -f "$REPO/$f"; echo "entfernt: $f"; done
fi

while read -r f; do
  mkdir -p "$REPO/$(dirname "$f")"
  cp "$BASE/$f" "$REPO/$f"
done < "$TMP/neu.txt"
cp "$TMP/neu.txt" "$MANIFEST"

# Header, Footer und CSS dieses Templates an die Fragmente des Basis-Templates anhängen
# (früher per _append.fragment-*.html, das der IG Publisher nur mit einem Basis-Template auswertet)
for teil in css header footer; do
  printf '\n{%% include bestof-fragment-%s.html %%}\n' "$teil" >> "$REPO/includes/fragment-$teil.html"
done

{
  if [[ $SRC == http* ]]; then echo "Quelle: $SRC"; else echo "Quelle: $(basename "$SRC")"; fi
  grep -E '"(date|original-version)"' "$PKG" | sed 's/^ *//'
} > "$STAND"

echo "Basis-Template übernommen: $(wc -l < "$MANIFEST") Dateien"
cat "$STAND"
