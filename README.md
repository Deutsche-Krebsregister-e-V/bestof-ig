# Best of Datensatz Krebsregister – FHIR Implementation Guide

FHIR-R4-Implementierungsleitfaden für den Best-of-Datensatz der Plattform § 65c: Übermittlung zwischen
Landeskrebsregistern (Server) und meldenden Kliniken (Client). Gebaut mit SUSHI und dem HL7 IG Publisher.
Grundlage ist das Projektkonzept vom 27.10.2026 (Ausschreibung 2026-0060, Bieter Deutsche Krebsregister e.V.,
FHIR-Expertise Gefyra GmbH), Laufzeit November 2026 bis Juli 2027.

Dieses Repository ist öffentlich, ebenso alles, was daraus auf GitHub Pages veröffentlicht wird:

* **Stand von `main`:** <https://deutsche-krebsregister-e-v.github.io/bestof-ig/>
* **Vorschauen** je Arbeits-Branch: `https://deutsche-krebsregister-e-v.github.io/bestof-ig/preview/<name>/`. Den
  genauen Link nennen die Zusammenfassung des Workflow-Laufs und der Kommentar im PR (siehe [CI/CD](#cicd)).
* **Offizielle Versionen** entstehen getrennt davon über den HL7-Publikationsprozess, siehe
  [Offizielle Veröffentlichung](#offizielle-veröffentlichung).

**Ohne Installation im Browser mitarbeiten:** Schritt-für-Schritt-Anleitung für GitHub Codespaces in
[`ANLEITUNG.md`](ANLEITUNG.md).

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `sushi-config.yaml` | IG-Metadaten, Abhängigkeiten, Seiten und Menü |
| `input/fsh/` | FSH-Quellen (Profile, Extensions, Terminologien, Beispiele) |
| `input/pagecontent/` | Markdown-Seiten des IG; Seitentitel kommen aus `sushi-config.yaml`, Front-Matter nur in `index.md` |
| `input/ignoreWarnings.txt` | Bewusst akzeptierte Warnungen des IG Publishers |
| `custom-template/` | IG-Template als **normaler Ordner** (kein Submodule): Header mit Logos, CSS, Includes. Siehe [`custom-template/README.md`](custom-template/README.md) |
| `publication/publication-request.json` | Feste Angaben für die offizielle Veröffentlichung (`-go-publish`) |
| `.github/workflows/` | Build, Validierung, Vorschau, Veröffentlichung auf GitHub Pages, Versionsprüfung, Aufräumen, offizielle Veröffentlichung |
| `translations/` | Deutsche Konformitätsverben für den Publisher (`-po`), siehe [`translations/README.md`](translations/README.md) |
| `.devcontainer/` | Dev Container mit SUSHI, IG Publisher und Hilfsskripten |

Template-Änderungen (Logos, Farben, Includes) werden direkt in `custom-template/` gemacht und mit dem IG committet.

## Lokal bauen

Im Dev Container stehen die Tasks aus `.vscode/tasks.json` bereit (SUSHI, Full Build, Serve IG auf Port 8080). Im
Browser als Codespace: siehe [`ANLEITUNG.md`](ANLEITUNG.md).

Ohne Dev Container:

```bash
# publisher.jar einmalig laden (außerhalb des Repos)
mkdir -p ~/.fhir/tools/publisher
curl -L https://github.com/HL7/fhir-ig-publisher/releases/latest/download/publisher.jar -o ~/.fhir/tools/publisher/publisher.jar

# SUSHI + IG Publisher, Output in output/
java -Dfile.encoding=UTF-8 -jar ~/.fhir/tools/publisher/publisher.jar -ig .   -po translations/rendering-phrases-de.po -trust-template "$PWD/custom-template"
```

`-trust-template` ist seit IG Publisher 3.0.8 nötig, weil `custom-template` eigene Skripte mitbringt; der Publisher
merkt sich die Freigabe danach in `~/.fhir/fhir-settings.json`. Build-Skripte wie `_build.sh`/`_build.bat` liegen
bewusst nicht im Repo: Der Publisher wertet Skripte im Repo-Root als Sicherheitsrisiko und wird den Build künftig
abbrechen.

Ergebnis unter `output/de/index.html`, QA-Bericht unter `output/qa.html`. Ziel: `Errors: 0`, `Broken Links: 0`.

## CI/CD

Der Workflow `Build and Publish IG` (`.github/workflows/ig-publisher.yml`) veröffentlicht auf GitHub Pages:

* **Push auf einen Arbeits-Branch** (jeder Branch außer `main`, `gh-pages` und `dependabot/*`): baut den IG und legt
  den Build als Vorschau in den Ordner `preview/<name>/` des Branches `gh-pages`. Den Link schreibt der Lauf in seine
  Zusammenfassung und in einen offenen PR des Branches. Wird der Branch gelöscht (auch automatisch beim Mergen),
  entfernt `ig-preview-cleanup.yml` die Vorschau wieder. Branches aus Forks bekommen keine Vorschau.
* **Pull Request gegen `main`:** baut den IG und schreibt das Validierungsergebnis als Kommentar in den PR.
* **Push auf `main`:** erhöht die Version (Job `version`), baut, hängt `full-ig.zip` an das rollende Release
  `ig-latest` und legt den Build in den Wurzelordner von `gh-pages`.
* **`tx-health`:** prüft vorher `tx.fhir.org`. Ist der Server nicht erreichbar, baut der Lauf ohne
  Terminologieserver (`-tx n/a`); auf `main` wird dann nicht gebaut.
* **`validation-gate`:** macht den Lauf rot, wenn der IG Publisher Validierungsfehler meldet – nach dem Publish,
  damit die gerenderte Ausgabe trotzdem verfügbar ist.
* **Canonical-URLs:** `publish-pages.sh` legt je Ressource eine Weiterleitung `<Typ>/<id>.html` → `de/<Typ>-<id>.html`
  und im Wurzelordner eine `404.html` an.

**GitHub Pages:** Quelle ist der Branch `gh-pages`. Er enthält nur statische Builds und besteht immer aus genau einem
Commit; `.github/scripts/publish-pages.sh` ersetzt darin jeweils nur den eigenen Teil (Wurzelordner für `main`,
`preview/<name>/` für eine Vorschau). GitHub Pages kennt keinen Zugriffsschutz: Auch Vorschauen sind für jeden
erreichbar, der die Adresse kennt.

**Name der Vorschau:** `.github/scripts/preview-name.sh` bildet ihn aus dem bereinigten Branch-Namen (höchstens 40
Zeichen) und vier Hex-Zeichen SHA-256 über den Branch-Namen, z. B. `js/profil-patient` → `js-profil-patient-<hash>`.

Empfohlen: *Settings → General → Automatically delete head branches* aktivieren, dann räumt ein Merge die Vorschau ab.

### Version und Release Notes

Jeder PR entscheidet über die Version:

1. **Label:** genau eines von `version:major`, `version:minor`, `version:patch` oder `version:none`. `version:none` nur,
   wenn der PR weder `input/` noch `sushi-config.yaml` ändert.
2. **Release Note:** außer bei `version:none` der Abschnitt `## Release Note` in der PR-Beschreibung (Vorlage ist
   vorbereitet), je Zeile ``- `add` Text`` mit `add`, `change`, `fix` oder `remove`. Der Text erscheint unverändert im
   IG; GitHub-Links, PR-/Issue-Nummern, Leistungsbereiche (`LG-01` …) und Meilensteine (`M1`–`M8`) lehnt der Check ab.

`version-check.yml` prüft das an jedem PR. Nach dem Merge erhöht der Job `version` die Version in
`sushi-config.yaml`, ergänzt `input/pagecontent/ReleaseNotes.md`, committet beides als `Version x.y.z [version-bump]`
und setzt den Tag `vx.y.z`. Direkte Pushes auf `main`, die Leser betreffen, stoppen den Lauf; dann den Workflow
manuell auf `main` mit `direct_level` und `direct_note` starten. Tests:
`node --test .github/scripts/version-bump.test.js`.

## Offizielle Veröffentlichung

Offizielle Versionen entstehen nach dem HL7-Publikationsprozess (`-go-publish`) und liegen im Webroot-Repo
[`Deutsche-Krebsregister-e-V/bestof-ig-webroot`](https://github.com/Deutsche-Krebsregister-e-V/bestof-ig-webroot).
Von dort überträgt ein eigener Workflow sie per SFTP auf den Webserver. Der Build auf GitHub Pages läuft unabhängig
davon weiter.

1. *Actions → Release veröffentlichen → Run workflow*, Branch `main`.

   | Eingabe | Wert |
   | --- | --- |
   | `tag` | leer für den aktuellen Stand von `main`, sonst ein Versions-Tag, z. B. `v0.3.0` |
   | `modus` | `milestone`: die Version wird die aktuelle Fassung unter der Canonical. `working`: sie liegt nur im Versionsordner. `technical-correction`: ersetzt die aktuelle Fassung mit Hinweis |
   | `status` | Status der Version, z. B. `draft`. Erscheint in der Versionshistorie und in der Kopfzeile jeder Seite |
   | `reihe` | Reihe in der Versionshistorie, z. B. `Release 1` |
   | `beschreibung` | ein Satz für die Versionshistorie, ohne Anführungszeichen |
   | `erste_version` | nur beim allerersten Lauf ankreuzen, danach nie wieder |
   | `kaesten_ausblenden` | blendet die Kästen zu offenen Punkten und Annahmen sowie die Seite „Offene Punkte“ aus |

   Der Lauf passt nur seinen eigenen Checkout an (Release-Label, Kästen), am Repo ändert sich nichts.
2. Der Lauf öffnet im Webroot-Repo einen Pull Request `release/de.dkr.bestof-<version>`; der Link steht in der
   Zusammenfassung des Laufs. Das Log des Publishers und die Archive hängen als Artefakt am Lauf.
3. Den PR im Webroot-Repo prüfen und mergen, dann dort den Workflow „Veröffentlichen“ starten. Einzelheiten stehen in
   der README des Webroot-Repos.

Eine Version lässt sich nur einmal veröffentlichen. Soll ein Fehler in einer veröffentlichten Version behoben werden,
entsteht daraus eine neue Version.

## Einrichtung GitHub

1. *Settings → Pages*: Source „Deploy from a branch“, Branch `gh-pages`, Ordner `/ (root)`. Der Branch entsteht mit
   dem ersten Lauf des Workflows.
2. *Settings → Actions → General → Workflow permissions*: „Read and write permissions“, damit die Workflows auf
   `gh-pages` schreiben können.
3. Branch Protection für `main`: Pull Request mit einer Freigabe durch einen Code Owner (`.github/CODEOWNERS`). Der
   Job `version` pusht den Versions-Commit und den Tag direkt auf `main`; GitHub lässt dafür keine Ausnahme für
   `github-actions[bot]` zu. Deshalb das Secret `VERSION_PUSH_TOKEN` anlegen: ein Fine-grained Personal Access Token
   einer Person, die in der Branch Protection ohne Review pushen darf, mit *Contents: write* auf dieses Repository.
   Läuft das Token ab, scheitert der Job `version` nach dem nächsten Merge mit Versions-Label.
4. Labels `version:major`, `version:minor`, `version:patch`, `version:none` im Repository anlegen.
5. Für die offizielle Veröffentlichung: Secret `WEB_REPO_TOKEN` mit *Contents: write* und *Pull requests: write* auf
   das Webroot-Repo (Fine-grained Personal Access Token oder Token einer GitHub App). Liegt das Webroot-Repo woanders,
   die Variable `WEB_REPO` (`owner/repo`) setzen.
6. Optional eine eigene Domain für GitHub Pages einrichten und ihre Adresse als Variable `PAGES_BASE_URL` hinterlegen
   (z. B. `https://ig.example.org`), damit die Links auf die Vorschauen stimmen. Außerdem `ci-build` in
   `publication/publication-request.json` anpassen.

## Offen

* Paket-ID `de.dkr.bestof` und Canonical `http://dkr.info/fhir/bestof` sind vorläufig.
* Herausgeber ist vorerst die Gefyra GmbH, perspektivisch der Deutsche Krebsregister e.V.
