# Im Browser am IG arbeiten (GitHub Codespaces)

Diese Anleitung richtet sich an alle, die am Implementierungsleitfaden mitschreiben wollen, ohne etwas zu
installieren. Vorkenntnisse in Git, Java oder dem IG Publisher sind nicht nötig. Gearbeitet wird in einem
**Codespace**: einer fertig eingerichteten Arbeitsumgebung, die GitHub in der Cloud startet und die im Browser wie
das Programm VS Code aussieht. SUSHI, IG Publisher und alle übrigen Werkzeuge sind dort schon vorhanden.

**Voraussetzungen**

* ein GitHub-Konto; zum Hochladen von Änderungen außerdem Schreibrechte auf dieses Repository, die das Projektteam
  vergibt
* ein aktueller Browser (Chrome, Edge, Firefox oder Safari)

Überblick: [1. Codespace starten](#1-codespace-starten) · [2. Eigenen Branch anlegen](#2-eigenen-branch-anlegen) ·
[3. Ändern und bauen](#3-ändern-und-bauen) · [4. Ergebnis ansehen](#4-ergebnis-ansehen) ·
[5. Speichern und hochladen](#5-speichern-und-hochladen) · [6. Pull Request](#6-pull-request-öffnen) ·
[Codespace beenden](#codespace-beenden-und-aufräumen) · [Fehlersuche](#fehlersuche)

---

## 1. Codespace starten

1. Auf GitHub das Repository öffnen: <https://github.com/Deutsche-Krebsregister-e-V/bestof-ig>.
2. Grünen Button **„Code“** anklicken, Reiter **„Codespaces“** wählen, dann **„Create codespace on main“**.
3. Ein neuer Browser-Tab öffnet sich. Beim ersten Mal dauert der Start einige Minuten, weil GitHub die
   Arbeitsumgebung herunterlädt. Warten, bis links die Dateiliste erscheint und unten im Terminal keine
   Installationsmeldungen mehr laufen.

Unten im Terminal steht danach eine Zeile wie `IG Publisher 3.0.8 (from the image, …)` (die Nummer kann abweichen). Das ist die Version, mit der
gebaut wird.

Einen bestehenden Codespace findet man später wieder über **„Code“ → „Codespaces“** oder unter
<https://github.com/codespaces>. Dort einfach den vorhandenen Eintrag öffnen, statt einen neuen anzulegen: die
eigenen, noch nicht hochgeladenen Änderungen liegen nur in diesem Codespace.

### Kurz orientieren

| Bereich | Wo | Wofür |
| --- | --- | --- |
| **Explorer** | linke Leiste, oberstes Symbol (zwei Blätter) | Dateien des Repositorys öffnen |
| **Editor** | Mitte | Datei bearbeiten; gespeichert wird mit `Strg+S` (Mac: `Cmd+S`) |
| **Terminal** | unten | Ausgabe der Tasks (Bauen, Hochladen) |
| **Task-Knöpfe** | ganz unten in der blauen Statusleiste: **Build**, **Serve IG**, **Commit & Push**, **Download** | die wichtigsten Arbeitsschritte mit einem Klick |
| **Branch** | Statusleiste unten links, z. B. `main` | zeigt, auf welchem Branch man arbeitet |

## 2. Eigenen Branch anlegen

**Vor der ersten Änderung immer einen eigenen Branch anlegen.** Ein Branch ist eine eigene Arbeitskopie des IG.
`main` ist der veröffentlichte Stand; was dort landet, geht ohne Prüfung direkt raus. Auf einem eigenen Branch
dagegen baut GitHub automatisch eine Vorschau, und die Änderungen kommen erst nach Durchsicht per Pull Request in
`main`.

1. Unten links in der Statusleiste auf den Branch-Namen `main` klicken.
2. Oben öffnet sich eine Auswahl. **„+ Create new branch…“** wählen.
3. Einen kurzen Namen aus Kürzel und Thema eingeben, nur Kleinbuchstaben, Ziffern, `-` und `/`, z. B.
   `mm/diagnose-text`. Mit Enter bestätigen.

Unten links steht jetzt der neue Name. Alles Weitere passiert auf diesem Branch.

Wer an einem bereits bestehenden Branch weiterarbeiten will: ebenfalls unten links klicken und den Branch aus der
Liste wählen (Einträge mit `origin/` davor liegen auf GitHub).

## 3. Ändern und bauen

### Wo steht was

| Pfad | Inhalt |
| --- | --- |
| `input/pagecontent/*.md` | Die Textseiten des IG in Markdown. Hier wird am meisten gearbeitet. |
| `sushi-config.yaml` | Seitentitel und Menü. Eine neue Seite braucht hier einen Eintrag. |
| `input/fsh/` | FHIR-Profile, Extensions und Beispiele in FHIR Shorthand (FSH) |
| `input/images/` | Bilder für die Seiten |
| `custom-template/` | Aussehen (Kopf, Logos, Farben). Nur nach Absprache ändern. |

Hausregeln für Seiten:

* Seitentitel nur in `sushi-config.yaml` eintragen, nicht in die Seite selbst (Ausnahme `index.md`).
* Offene Fragen als Kasten mit dem zugehörigen GitHub-Issue:
  `{% include open-item.html issue=12 titel="Kurzer Titel" text="Was offen ist." %}`
* Die Release Notes (`ReleaseNotes.md`) nicht von Hand ändern, sie entstehen aus dem Pull Request (Schritt 6).

### Bauen

Unten in der Statusleiste **Build** → **Full Build** anklicken (oder `Strg+Shift+B`, Mac `Cmd+Shift+B`).

Das Terminal zeigt den Fortschritt. Zuerst übersetzt SUSHI die FSH-Dateien, dann baut der IG Publisher alle Seiten.
**Der erste Build dauert mehrere Minuten**, weil Pakete und Terminologien geladen werden; spätere Builds sind
schneller. Fertig ist er, wenn das Terminal wieder still steht und am Ende eine Zusammenfassung mit
`Errors`, `Warnings` und `Broken Links` steht.

Ziel ist immer **`Errors: 0`** und **`Broken Links: 0`**. Details zu allen Meldungen stehen im Prüfbericht
`output/qa.html` (siehe nächster Abschnitt).

Wer nur FSH-Dateien geändert hat und schnell prüfen will, ob sie fehlerfrei sind: **Build** → **SUSHI Build**. Das
dauert Sekunden, erzeugt aber noch keine Seiten.

## 4. Ergebnis ansehen

1. In der Statusleiste **Serve IG** anklicken. Im Terminal erscheint `Serving HTTP on … port 8080`.
2. Unten rechts meldet sich ein Hinweis **„Your application running on port 8080 is available“**. Auf
   **„Open in Browser“** klicken. Der IG öffnet sich in einem neuen Tab.

   Den Hinweis verpasst? Unten im Bereich des Terminals den Reiter **„Ports“** öffnen, in der Zeile `8080` mit der
   Maus über die Adresse fahren und auf das Globus-Symbol klicken.
3. Den Prüfbericht erreicht man in diesem Tab, indem man an die Adresse `/qa.html` anhängt.

Nach einem neuen Build genügt es, die Seite im Vorschau-Tab neu zu laden. **Serve IG** läuft weiter und muss nicht
neu gestartet werden. Beenden lässt es sich im Terminal mit `Strg+C`.

Die Adresse der Vorschau (`https://<name>-8080.app.github.dev/`) gehört zum eigenen Codespace und ist nur für einen
selbst gedacht. Zum Zeigen an andere dient die Vorschau aus Schritt 5.

## 5. Speichern und hochladen

Änderungen liegen zunächst nur im Codespace. Damit sie gesichert sind und andere sie sehen, müssen sie auf GitHub
hochgeladen werden:

1. Prüfen, dass unten links **der eigene Branch** steht und nicht `main`.
2. In der Statusleiste **Commit & Push** anklicken.
3. Oben erscheint ein Eingabefeld für die Commit-Nachricht. Kurz und auf Deutsch beschreiben, was geändert wurde,
   z. B. `Diagnose: Beschreibung der Seitenlokalisation ergänzt`. Mit Enter bestätigen.

Das Terminal listet die mitgenommenen Dateien und meldet `✓ Committed …` und `✓ Pushed.` Der Task nimmt **alle**
geänderten Dateien mit. Steht dort eine Datei, die nicht dazugehört, statt des Knopfs die Ansicht
**Quellcodeverwaltung** (linke Leiste, Symbol mit drei verbundenen Punkten) verwenden: dort lässt sich jede Datei
einzeln auswählen.

**Beim ersten Mal** kann der Task abbrechen mit `Git identity is not configured`. Dann im Terminal einmalig den
eigenen Namen und die E-Mail-Adresse des GitHub-Kontos eintragen und den Task erneut starten:

```bash
git config --global user.name "Vorname Nachname"
git config --global user.email "name@example.org"
```

Nach jedem Hochladen baut GitHub den IG automatisch und stellt ihn als **Vorschau** auf GitHub Pages bereit. Den
Link findet man nach einigen Minuten unter **Actions** im Repository (Lauf „Build and Publish IG“, Abschnitt
„Summary“) und, sobald es einen Pull Request gibt, als Kommentar im Pull Request. Die Vorschau ist öffentlich: Jeder,
der den Link kennt, kann sie öffnen.

Zwischendurch ruhig öfter hochladen. Jeder Stand ist dann gesichert, auch wenn der Codespace später gelöscht wird.

## 6. Pull Request öffnen

Ist die Änderung fertig, wird sie per **Pull Request** zur Übernahme in `main` vorgeschlagen:

1. Auf <https://github.com/Deutsche-Krebsregister-e-V/bestof-ig> erscheint nach dem Hochladen oben ein gelber Hinweis mit dem eigenen
   Branch und dem Button **„Compare & pull request“**. Anklicken. (Alternativ: Reiter **„Pull requests“** →
   **„New pull request“**, als „compare“ den eigenen Branch wählen.)
2. Titel: kurz, was sich ändert.
3. Beschreibung: Die Vorlage hat zwei Abschnitte.
   * **Zusammenfassung:** was und warum, für die Reviewer.
   * **Release Note:** eine Zeile je Änderung für die Leser des IG, beginnend mit `add`, `change`, `fix` oder
     `remove`, z. B. ``- `change` Die Seite Diagnose beschreibt jetzt die Seitenlokalisation.`` Keine GitHub-Links
     und keine Issue-Nummern, die Leser des IG haben keinen Zugriff auf GitHub.
4. Rechts unter **Labels** genau ein Label setzen:

   | Label | Wann |
   | --- | --- |
   | `version:patch` | Korrekturen, Tippfehler, kleine Klarstellungen |
   | `version:minor` | neue Inhalte, neue Seiten oder Profile |
   | `version:major` | Änderungen, die bisherige Festlegungen umwerfen |
   | `version:none` | nichts, was Leser des IG sehen (z. B. nur diese Anleitung); Release Note dann leer lassen |

   Im Zweifel `version:patch` nehmen und im Pull Request nachfragen.
5. **„Create pull request“** anklicken.

GitHub prüft danach automatisch, ob der IG fehlerfrei baut und ob Label und Release Note passen. Das Ergebnis
erscheint unten im Pull Request. Ein rotes Kreuz heißt: Details anklicken, Ursache beheben, erneut **Commit & Push**
– der Pull Request aktualisiert sich von selbst. Nach der Durchsicht übernimmt das Projektteam die Änderung in
`main`.

Für die nächste Aufgabe wieder bei Schritt 2 beginnen: unten links auf den Branch klicken, `main` wählen, dann
**Quellcodeverwaltung** → `…` → **Pull** (holt den neuesten Stand), danach einen neuen Branch anlegen.

## Codespace beenden und aufräumen

* Ein Codespace hält nach 30 Minuten ohne Aktivität von selbst an. Wer fertig ist, beendet ihn unter <https://github.com/codespaces> über `…` → **„Stop codespace“**. Gespeicherte Dateien
  bleiben dabei erhalten.
* Nicht mehr benötigte Codespaces dort über `…` → **„Delete“** löschen. **Vorher prüfen, dass alles hochgeladen ist**
  (Schritt 5), sonst sind die Änderungen verloren. GitHub löscht Codespaces nach längerer Nichtbenutzung auch von
  selbst.

## Werkzeuge aktuell halten

Beim Anhalten und Wieder-Starten bleibt der Codespace derselbe, mit derselben Version des IG Publishers. Zeigt das
Terminal beim Start einen Hinweis wie `⚠ … days old`, die Umgebung neu aufbauen: `F1` drücken,
**„Codespaces: Full Rebuild Container“** eingeben und bestätigen. Das dauert einige Minuten; hochgeladene Änderungen
und Dateien im Repository bleiben erhalten, der Inhalt von `output/` wird neu gebaut.

## Fehlersuche

**Der Build endet mit Errors.** `output/qa.html` in der Vorschau öffnen (Schritt 4). Jede Meldung nennt Datei und
Stelle. Häufig: ein Tippfehler in einem Link, eine Seite fehlt in `sushi-config.yaml`, ein FSH-Fehler (dann
zeigt schon **SUSHI Build** die Zeile).

**Die Vorschau zeigt alte Inhalte.** Den Build erneut starten und abwarten, bis er fertig ist; dann den Tab mit
`Strg+Shift+R` (Mac `Cmd+Shift+R`) neu laden.

**„Serve IG“ meldet `Address already in use`.** Der Server läuft schon in einem anderen Terminal. Einfach die
Vorschau öffnen (Schritt 4) oder das alte Terminal schließen (Papierkorb-Symbol im Terminal-Bereich).

**Versehentlich auf `main` hochgeladen.** Nichts weiter ändern und das Projektteam informieren. Ein Push auf `main`
löst die Veröffentlichung aus und muss gegebenenfalls zurückgenommen werden.

**Der Codespace startet nicht oder hängt.** Unter <https://github.com/codespaces> den Codespace anhalten und neu
öffnen. Hilft das nicht: Änderungen sind hochgeladen? Dann den Codespace löschen und einen neuen anlegen.

---

Technischer Hintergrund (Image, Tasks, Ablage des Publishers) steht in der Anleitung der Vorlage
[Gefyra/IGPublisherDevContainer](https://github.com/Gefyra/IGPublisherDevContainer/blob/main/README.de.md). Bauen
ohne Codespace und die CI/CD beschreibt die [README](README.md).
