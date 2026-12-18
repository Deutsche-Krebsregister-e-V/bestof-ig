#!/usr/bin/env bash
# Blendet in einem ausgecheckten IG die Kästen (open-item.html), die
# Issue-Verweise und die Seite "Offene Punkte" aus. Aufgerufen vor SUSHI von
# der offiziellen Veröffentlichung (release-publish.yml im Webroot-Repo). Am Repo selbst ändert
# sich nichts.
#
# Die Kästen bleiben im Markdown; der Schalter ist eine Jekyll-Datendatei, kein
# IG-Parameter (der scheitert an der Validierung), siehe
# custom-template/README.md, "Kästen ausblenden".
#
# Aufruf: hide-open-items.sh <ig-ordner>
set -euo pipefail

ig="${1:?Aufruf: hide-open-items.sh <ig-ordner>}"
config="$ig/sushi-config.yaml"

mkdir -p "$ig/input/data"
echo '{ "hideopenitems": "y" }' > "$ig/input/data/veroeffentlichung.json"

# Ohne path-data gibt der Publisher input/data nicht an Jekyll weiter.
grep -q '^  path-data:' "$config" ||
  sed -i '/^parameters:$/a\  path-data: input/data' "$config"
grep -q '^  path-data: input/data$' "$config"

# Seiten "Offene Punkte" und "Übersicht Kästen" nicht bauen: aus pages und menu
# nehmen und die Markdown-Dateien im Checkout löschen. Die Muster hängen nicht
# an der Einrückung, damit sie auch für verschachtelte Seiten gelten.
sed -i -e '/^ *offene-punkte\.md:$/,+1d' -e '/^ *kaesten-uebersicht\.md:$/,+1d' \
  -e '/^ *Offene Punkte: offene-punkte\.html$/d' \
  -e '/^ *Übersicht Kästen: kaesten-uebersicht\.html$/d' "$config"
rm -f "$ig/input/pagecontent/offene-punkte.md" "$ig/input/pagecontent/kaesten-uebersicht.md"

if grep -nE 'offene-punkte|kaesten-uebersicht' "$config"; then
  echo "::error::sushi-config.yaml nennt die ausgeblendeten Seiten noch (Fundstellen oben)."
  exit 1
fi
echo "Kästen, Issue-Verweise und die Seite Offene Punkte sind ausgeblendet."
