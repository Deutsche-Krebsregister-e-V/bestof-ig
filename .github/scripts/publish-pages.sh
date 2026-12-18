#!/usr/bin/env bash
set -euo pipefail

# Veröffentlicht den IG-Publisher-Output auf GitHub Pages. Quelle der Pages ist
# der Branch 'gh-pages' (Settings > Pages > Deploy from a branch, Ordner /):
#
#   /                      Build von main
#   /preview/<name>/       Vorschau je Arbeits-Branch (<name> aus preview-name.sh)
#
# Drei Aufgaben, je nach MODE und TARGET_DIR:
#   MODE=publish, TARGET_DIR leer         Build von main: ersetzt alles außer preview/
#   MODE=publish, TARGET_DIR=preview/<n>  Vorschau: ersetzt nur diesen Ordner
#   MODE=remove,  TARGET_DIR=preview/<n>  Vorschau entfernen
#
# Der Branch besteht immer aus genau einem Commit ohne Vorgänger; er wächst also
# nicht mit jedem Build. Mehrere Läufe (main und Vorschauen verschiedener
# Branches) können gleichzeitig schreiben: Jeder Lauf holt den aktuellen Stand,
# ändert nur seinen Teil und pusht mit --force-with-lease auf genau den geholten
# Stand. Kam ein anderer Lauf dazwischen, lehnt GitHub den Push ab und der Lauf
# beginnt mit dem neuen Stand von vorn.
#
# Erwartete Umgebungsvariablen:
#   GITHUB_TOKEN     - Token mit contents:write
#   REPO             - owner/repo
#   MODE             - publish (Default) oder remove
#   TARGET_DIR       - leer (Build von main) oder preview/<name>
#   IG_OUTPUT_DIR    - Verzeichnis mit dem IG-Publisher-Output (Default: ig-output)
#   INCLUDE_FULL_IG  - 'true': full-ig.zip mitveröffentlichen (Default: false)
#   PAGES_BRANCH     - Ziel-Branch (Default: gh-pages)
#   GIT_AUTHOR_NAME  - Committer-Name  (optional)
#   GIT_AUTHOR_EMAIL - Committer-E-Mail (optional)

: "${GITHUB_TOKEN:?GITHUB_TOKEN is required}"
: "${REPO:?REPO is required}"

mode="${MODE:-publish}"
target_dir="${TARGET_DIR:-}"
output_dir="${IG_OUTPUT_DIR:-ig-output}"
pages_branch="${PAGES_BRANCH:-gh-pages}"
git_name="${GIT_AUTHOR_NAME:-github-actions[bot]}"
git_email="${GIT_AUTHOR_EMAIL:-41898282+github-actions[bot]@users.noreply.github.com}"
remote_url="https://x-access-token:${GITHUB_TOKEN}@github.com/${REPO}.git"
source_sha="${GITHUB_SHA:-manual}"

case "${mode}" in
  publish|remove) ;;
  *) echo "::error::Unbekannter MODE: ${mode}"; exit 1 ;;
esac

# Außer dem Wurzelordner ist nur preview/<name> erlaubt, damit ein Lauf nie
# etwas anderes als seine eigene Vorschau überschreibt oder löscht.
if [ -n "${target_dir}" ] && ! printf '%s' "${target_dir}" | grep -Eq '^preview/[a-z0-9][a-z0-9-]*$'; then
  echo "::error::Ungültiges TARGET_DIR: ${target_dir} (erwartet leer oder preview/<name>)."
  exit 1
fi
if [ "${mode}" = "remove" ] && [ -z "${target_dir}" ]; then
  echo "::error::MODE=remove braucht TARGET_DIR=preview/<name>; der Build von main wird nie entfernt."
  exit 1
fi

site=""
if [ "${mode}" = "publish" ]; then
  if [ ! -f "${output_dir}/index.html" ]; then
    echo "::error::IG-Output unvollständig (kein index.html in ${output_dir}); Abbruch."
    exit 1
  fi

  site="$(mktemp -d)"
  cp -R "${output_dir}/." "${site}/"

  # Das Gesamt-ZIP nur auf Anforderung veröffentlichen (Build von main).
  # GitHub lehnt Dateien über 100 MB ab; dann hier schon abbrechen, der zuletzt
  # veröffentlichte Stand bleibt online.
  if [ "${INCLUDE_FULL_IG:-false}" = "true" ]; then
    full_ig_zip="${site}/full-ig.zip"
    max_bytes=$((95 * 1024 * 1024))
    if [ ! -f "${full_ig_zip}" ]; then
      echo "::error::full-ig.zip fehlt im Output; Abbruch ohne Veröffentlichung."
      exit 1
    fi
    size_bytes="$(wc -c < "${full_ig_zip}")"
    if [ "${size_bytes}" -gt "${max_bytes}" ]; then
      echo "::error::full-ig.zip ist ${size_bytes} Bytes groß und überschreitet ${max_bytes} Bytes (Dateilimit von GitHub: 100 MB); Abbruch ohne Veröffentlichung."
      exit 1
    fi
  else
    find "${site}" -type f -name "full-ig.zip" -delete
  fi

  # Canonical-URLs der Ressourcen (<canonical>/<Typ>/<id>, z. B.
  # StructureDefinition/bestof-patient) gibt es im normalen Build nicht; die
  # Weiterleitungsordner erzeugt der IG Publisher nur bei -go-publish. Deshalb
  # hier je Ressource eine kleine Seite <Typ>/<id>.html, die auf die Seite der
  # Ressource weiterleitet. GitHub Pages liefert sie auch unter <Typ>/<id> ohne
  # .html aus. Das Ziel ist relativ, damit es in jedem Unterordner stimmt.
  # Nur HTML, keine Unterscheidung nach Accept-Header.
  lang_dir=""
  if [ -d "${site}/de" ]; then
    lang_dir="de/"
  fi
  redirect_count=0
  for json in "${site}"/*.json; do
    [ -f "${json}" ] || continue
    name="$(basename "${json}" .json)"
    type="${name%%-*}"
    id="${name#*-}"
    # Nur <Typ>-<id>.json mit großgeschriebenem Ressourcentyp, passender Seite und
    # passendem resourceType; package.json, qa.json usw. fallen heraus.
    [ "${type}" != "${name}" ] || continue
    case "${type}" in [A-Z]*) ;; *) continue ;; esac
    [ -f "${site}/${lang_dir}${name}.html" ] || continue
    grep -q "\"resourceType\" *: *\"${type}\"" "${json}" || continue
    stub="${site}/${type}/${id}.html"
    [ -e "${stub}" ] && continue
    mkdir -p "${site}/${type}"
    target="../${lang_dir}${name}.html"
    cat > "${stub}" <<EOF
<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"/>
<meta http-equiv="refresh" content="0; url=${target}"/>
<title>Weiterleitung: ${type}/${id}</title>
<script>window.location.replace("${target}");</script>
</head><body><p>Weiter zu <a href="${target}">${type}/${id}</a>.</p></body></html>
EOF
    redirect_count=$((redirect_count + 1))
  done
  echo "Weiterleitungen für Canonical-URLs: ${redirect_count}"

  # Aus welchem Commit der Stand gebaut wurde; ig-publisher.yml (Job
  # preview-link) liest die Datei, um eine bestehende Vorschau zu verlinken.
  printf '%s\n' "${source_sha}" > "${site}/.ig-build"

  # Fehlerseite für unbekannte Pfade. GitHub Pages kennt nur eine 404.html im
  # Wurzelordner, sie gilt auch für die Vorschauen.
  if [ -z "${target_dir}" ] && [ ! -f "${site}/404.html" ]; then
    cat > "${site}/404.html" <<'EOF'
<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"/><title>Seite nicht gefunden</title></head>
<body><h1>Seite nicht gefunden</h1><p>Diese Adresse gibt es in diesem Implementation Guide nicht.</p></body></html>
EOF
  fi
fi

max_attempts=6
attempt=1
while :; do
  work="$(mktemp -d)"
  git -C "${work}" init -q
  git -C "${work}" config user.name "${git_name}"
  git -C "${work}" config user.email "${git_email}"
  # Der Output enthält Dateien mit beliebigen Zeilenenden; unverändert übernehmen.
  git -C "${work}" config core.autocrlf false

  # Aktuellen Stand des Pages-Branches holen (nur den einen Commit).
  base=""
  if git -C "${work}" fetch -q --depth 1 "${remote_url}" "refs/heads/${pages_branch}" 2> /dev/null; then
    base="$(git -C "${work}" rev-parse FETCH_HEAD)"
    git -C "${work}" checkout -q --detach FETCH_HEAD
  fi

  if [ "${mode}" = "remove" ]; then
    if [ ! -d "${work}/${target_dir}" ]; then
      echo "Keine Vorschau ${target_dir} auf ${pages_branch} vorhanden."
      exit 0
    fi
    rm -rf "${work:?}/${target_dir}"
    message="Vorschau ${target_dir} entfernt"
  elif [ -z "${target_dir}" ]; then
    # Build von main: alles ersetzen, die Vorschauen bleiben stehen.
    find "${work}" -mindepth 1 -maxdepth 1 ! -name .git ! -name preview -exec rm -rf {} +
    cp -R "${site}/." "${work}/"
    message="IG-Build ${source_sha} (main)"
  else
    rm -rf "${work:?}/${target_dir}"
    mkdir -p "${work}/${target_dir}"
    cp -R "${site}/." "${work}/${target_dir}/"
    message="IG-Build ${source_sha} (${target_dir})"
  fi

  # Ohne .nojekyll ließe GitHub Pages Jekyll über den Build laufen und würde
  # Dateien und Ordner mit führendem Unterstrich oder Punkt nicht ausliefern.
  touch "${work}/.nojekyll"

  git -C "${work}" add -A
  tree="$(git -C "${work}" write-tree)"
  if [ -n "${base}" ] && [ "${tree}" = "$(git -C "${work}" rev-parse "${base}^{tree}")" ]; then
    echo "${pages_branch} hat diesen Stand schon; nichts zu übertragen."
    exit 0
  fi
  # Commit ohne Vorgänger: der Branch bleibt bei einem einzigen Commit.
  commit="$(git -C "${work}" commit-tree "${tree}" -m "${message}")"

  # Mit Vorgängerstand: nur überschreiben, wenn der Branch noch dort steht.
  # Ohne: der Push legt den Branch an und scheitert, falls es ihn inzwischen gibt.
  if [ -n "${base}" ]; then
    lease=(--force-with-lease="refs/heads/${pages_branch}:${base}")
  else
    lease=()
  fi
  if git -C "${work}" push -q "${lease[@]}" "${remote_url}" "${commit}:refs/heads/${pages_branch}"; then
    echo "${message}: auf Branch '${pages_branch}' veröffentlicht."
    break
  fi

  if [ "${attempt}" -ge "${max_attempts}" ]; then
    echo "::error::Push auf ${pages_branch} nach ${max_attempts} Versuchen abgelehnt."
    exit 1
  fi
  echo "Push abgelehnt (Versuch ${attempt}), ein anderer Lauf hat ${pages_branch} geändert; neuer Anlauf."
  rm -rf "${work}"
  attempt=$((attempt + 1))
  sleep $((RANDOM % 10 + 3))
done
