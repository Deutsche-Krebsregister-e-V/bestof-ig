#!/usr/bin/env bash
set -euo pipefail

# Leitet aus dem Namen eines Arbeits-Branches den Ordnernamen seiner Vorschau
# auf GitHub Pages ab und gibt ihn aus. Einzige Stelle für diese Regel;
# ig-publisher.yml (Veröffentlichen) und ig-preview-cleanup.yml (Aufräumen)
# rufen beide dieses Skript auf und finden so denselben Ordner
# preview/<name>/ auf dem Branch gh-pages.
#
#   name = <bereinigter Branch-Name, gekürzt>-<4 Hex-Zeichen>
#
#   * bereinigter Name: Kleinbuchstaben, jede Folge anderer Zeichen als a-z/0-9
#     wird zu einem '-', führende und abschließende '-' entfallen.
#   * gekürzt auf 40 Zeichen, danach abschließende '-' entfernt.
#   * 4 Hex-Zeichen: Anfang des SHA-256 über den unveränderten Branch-Namen.
#     Unterscheidet Branches, die nach dem Bereinigen gleich aussehen
#     (z. B. a/b und a-b).
#
# Beispiel: js/profil-patient -> js-profil-patient-<hash>
#
# Aufruf: preview-name.sh <branch-name>
# Ein vorangestelltes refs/heads/ wird ignoriert.

branch="${1:?Branch-Name fehlt}"
branch="${branch#refs/heads/}"

max_name=40
hash_len=4

if command -v sha256sum > /dev/null 2>&1; then
  hash="$(printf '%s' "$branch" | sha256sum | cut -c1-"$hash_len")"
else
  hash="$(printf '%s' "$branch" | shasum -a 256 | cut -c1-"$hash_len")"
fi

name="$(printf '%s' "$branch" \
  | LC_ALL=C tr '[:upper:]' '[:lower:]' \
  | LC_ALL=C sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')"
name="$(printf '%s' "${name:0:max_name}" | sed -E 's/-+$//')"

if [ -n "$name" ]; then
  echo "${name}-${hash}"
else
  echo "${hash}"
fi
