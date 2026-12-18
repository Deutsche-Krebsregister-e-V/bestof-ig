# Versionshistorie (ig-history)

Vorlage für die Seite „Versionshistorie“ (`history.html`), die der IG Publisher bei der offiziellen Veröffentlichung
(`-go-publish`) in den Ordner jedes IGs auf der Website schreibt. Grundlage ist das HL7-Repo
[fhir-ig-history-template](https://github.com/HL7/fhir-ig-history-template); der übernommene Stand steht in
`HL7-STAND.txt`, die Original-Anleitung in `README-HL7.md`.

Der Ordner gehört nicht zum IG-Template. Der Publisher liest ihn nur, wenn ihn der Release-Lauf ausdrücklich übergibt:

```bash
java -jar publisher.jar -go-publish -source . -web <webroot> -history ./custom-template/ig-history …
```

Bei normalen Builds und Vorschauen spielt er keine Rolle. Er liegt bewusst nicht unter `content/`, sonst würde er in
jeden IG kopiert.

## Abweichungen vom HL7-Original

* `history.template`: Seitensprache Deutsch, Überschrift „Versionshistorie“; `history.js` und `history-cm.js` werden
  aus dem IG-Ordner geladen statt von hl7.org. Damit hängt die Seite nicht von einem fremden Server ab, und beim
  Aufruf gehen keine Zugriffe an Dritte.
* `manifest.ini`: zusätzlich `history.js` und `history-cm.js`, damit der Publisher beide Skripte in den IG-Ordner
  kopiert.
* `history.js`: deutsche Tabellentexte; die Links je Version (Startseite, Download, QA, Paket) als Text statt als
  Bilder von hl7.org.
* `history.shtml`, `history.cfml`: deutscher Weiterleitungstext.
* `assets-hist/images/logo-dkr.png`: Logo für den Seitenkopf (Deutsche Krebsregister e.V.), dasselbe wie im IG-Template.
* Neu: `bestof/` mit Seitenkopf und -fuß im Layout des Best-of-IG (siehe unten).

Alle anderen Dateien sind unverändert. `history.template` selbst soll laut HL7 nicht angepasst werden; wir tun es
trotzdem in den zwei genannten Punkten, weil die Seite sonst Englisch bliebe und Skripte von hl7.org lädt.

## Seitenkopf und -fuß (`bestof/`)

Kopf und Fuß der Seite kommen nicht aus diesem Ordner, sondern aus `templates/` im Webroot (dem Ordner mit der
Website). Dort erwartet der Publisher `header.template`, `preamble.template` und `postamble.template`. Die
Die eigenen Fassungen liegen hier unter `bestof/`, damit das Branding an einer Stelle gepflegt wird. Der Release-Lauf
kopiert sie vor dem Publisher-Aufruf nach `<webroot>/templates/`. `hl7/` enthält die HL7-Fassungen als Vorlage.

## Neuen HL7-Stand übernehmen

1. HL7-Repo klonen und mit dem Commit in `HL7-STAND.txt` vergleichen.
2. Unveränderte Dateien übernehmen; bei `history.template`, `history.js`, `manifest.ini`, `history.shtml` und
   `history.cfml` die Änderungen von HL7 in unsere Fassung einarbeiten.
3. `HL7-STAND.txt` aktualisieren.

## Offen

* Erst der erste Lauf mit `-go-publish` zeigt, ob der Publisher die zusätzlichen Einträge in `manifest.ini` so
  verarbeitet wie erwartet und ob der zusätzliche Ordner beim Laden des IG-Templates unbeachtet bleibt.
