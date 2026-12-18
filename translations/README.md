# Übersetzungen für den IG Publisher

## `rendering-phrases-de.po`

Setzt die Conformance-Verben des IG Publishers auf Deutsch: `MUSS`, `DARF NICHT`, `SOLL`, `SOLL NICHT`, `KANN`.

### Wozu

Die Festlegungen dieses IG sind als **Conformance Statements** ausgezeichnet (`§id^akteure^kategorien:Text§`, siehe
[Managing Conformance Statements](https://build.fhir.org/ig/FHIR/ig-guidance/conformance-statements.html)). Der
Publisher liest das Konformitätsverb aus dem Satz und braucht dafür die Begriffe der jeweiligen Sprache. Er hält sie
unter den Schlüsseln `CONF_SHALL`, `CONF_SHALLNOT`, `CONF_SHOULD`, `CONF_SHOULDNOT` und `CONF_MAY`.

Die im Publisher-Jar mitgelieferte `rendering-phrases_de.properties` enthält diese Schlüssel **nicht** (Stand
Publisher 2.3.4: fünf Zeilen, nur Bundle-Begriffe). Ohne die Datei hier fiele die Erkennung auf die englischen
Begriffe zurück und jede Aussage erschiene in der Conformance-Tabelle als *Unknown Conformance*.

### Wie sie geladen wird

Über den Kommandozeilenschalter `-po`. Der Dateiname ist nicht frei wählbar: Der Publisher leitet Bundle und Locale
aus ihm ab und erwartet `rendering-phrases-<locale>.po` bzw. `validator-messages-<locale>.po`. Passt der Name nicht,
meldet er `Skipping …: filename doesn't match a known PO convention` und baut ohne Übersetzung weiter.

Der Schalter ist fest eingebaut in:

| Ort | Zeile |
| --- | --- |
| `.vscode/tasks.json` | Task „IG Publisher: Full Build" |
| `.github/workflows/ig-publisher.yml` | Schritt „Build IG" |

Wer lokal baut, muss ihn selbst mitgeben (siehe README im Repo-Root, „Lokal bauen“):

```bash
java -jar ~/.fhir/tools/publisher/publisher.jar -ig . -po translations/rendering-phrases-de.po -trust-template "$PWD/custom-template"
```

### Prüfen, ob es gewirkt hat

Nach dem Build auf der Seite [Conformance und Tests](../input/pagecontent/conformance-und-tests.md), Abschnitt
„Übersicht aller Festlegungen": In der Spalte mit dem Konformitätsverb muss `MUSS`/`SOLL`/`KANN` stehen, nicht
`Unknown Conformance`.

### Verwandte Optionen

- `-po-dir <verzeichnis>` lädt alle `.po`-Dateien eines Verzeichnisses.
- `-po-stale-handling include|exclude|warn` steuert, wie Übersetzungen behandelt werden, deren englischer Quelltext
  sich gegenüber dem Jar geändert hat. Voreinstellung ist `include`.
- `tx-unload-early` ist mit Conformance Statements **unverträglich** und darf hier nicht gesetzt werden.
