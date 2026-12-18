# IG-Template „Best of Datensatz Krebsregister“

Lokales IG-Publisher-Template für den Implementierungsleitfaden „Best of Datensatz Krebsregister“. Es liegt als
normaler Ordner `custom-template/` im IG-Repository (kein eigenes Repo, kein Submodule) und wird über `ig.ini`
(`template = #custom-template`) eingebunden. Abgeleitet ist es vom Gefyra-Template der MEDI:CUS-IGs; es enthält das
HL7-Basis-Template `fhir2.base.template` und ergänzt projekteigene Includes (Hinweis-Kästen für offene Punkte,
Seitenstatus, optionale Ausbaustufen-Badges) sowie CSS, Logos und Header/Footer-Fragmente.

Den Ordner nicht in `template` umbenennen: `/template` ist ein Build-Artefakt des Publishers und ignoriert.

## Seitenkopf, Logos und Farben

* `includes/bestof-fragment-header.html`: Seitenkopf. Links das Logo des Deutsche Krebsregister e.V. als Hauptlogo
  (50 px hoch), rechts klein (24 px) die Logos der Projektpartner in der Reihenfolge des Projektkonzepts:
  Klinisches Krebsregister Niedersachsen, Hessisches Krebsregister, Universitätsmedizin Göttingen,
  Universitätsmedizin Frankfurt, JLU Gießen / IMI (GTDS), IT-Choice, Gefyra, fbeta.
* Im Seitenfuß stehen direkt hinter dem Copyright Links auf Impressum (<https://www.dkr.de/impressum>) und
  Datenschutzerklärung (<https://www.dkr.de/datenschutzerklaerung>) des Deutsche Krebsregister e.V.
  (`includes/fragment-pageend.html`).
* Logodateien unter `content/assets/images/logo-*.{png,svg}`, jeweils von der Website der Organisation.
  Ein Logo ändern: Datei ersetzen, bei anderem Seitenverhältnis die Höhe im Header prüfen (UMG ist sehr breit und
  deshalb auf 15 px gesetzt, fbeta wirkt durch die fette Pixelschrift größer und steht auf 16 px).
* Layout der Logoleiste: Ende von `content/assets/css/fhir-ig.css` (`#dkr-nav`, `#partner-logos`). Unter 992 px
  Breite rutscht die Leiste in eine eigene Zeile.
* Akzentfarbe ist das Rot aus dem Gefyra-Logo, `#d32e22` (Hover `#a3231a`), oben in `fhir-ig.css`.

## Basis-Template

Die Dateien von `fhir2.base.template` liegen direkt in diesem Ordner; `package/package.json` nennt kein `base`.
Hinge das Template an `fhir2.base.template#current`, lüde der IG Publisher es bei jedem Build von build.fhir.org und
scheiterte, wenn der Server nicht erreichbar ist.

* Welche Dateien vom Basis-Template stammen, steht in `tools/basis-template-dateien.txt`, der übernommene Stand in
  `tools/basis-template-stand.txt`. Diese Dateien nicht von Hand ändern, sondern über das Skript.
* Eigene Dateien mit demselben Pfad haben Vorrang und werden vom Skript nicht überschrieben: `README.md`,
  `package-list.json`, `.gitignore` und `package/`.
* Fünf Dateien des Basis-Templates ersetzt dieses Template durch eine angepasste Fassung: `includes/artifacts.xml`
  (externe Profile, Ausbaustufe), `includes/fragment-pageend.html` (Impressum und Datenschutz im Seitenfuß),
  `includes/template-page-md.html` (Schalter „Kästen ausblenden“), `layouts/layout-profile.html` (Tab „Must-Support“
  auf den Profilseiten) und `content/assets/js/requirements-table.js` (Kategorie-Filter der Festlegungstabelle bei
  mehreren Kategorien je Zeile). Die Änderungen sind mit `Gefyra` kommentiert. Die unveränderte Basis-Fassung liegt unter
  `tools/basis-original/`. Ändert das Basis-Template eine dieser Dateien, meldet das Skript `PRÜFEN: …`; die Änderung
  ist dann von Hand zu übernehmen (`git diff tools/basis-original/<datei>` zeigt sie).
* Eigener Header, Footer und eigenes CSS stehen in `includes/bestof-fragment-header.html`,
  `bestof-fragment-footer.html` und `bestof-fragment-css.html`. Das Skript hängt an `fragment-header.html`,
  `fragment-footer.html` und `fragment-css.html` des Basis-Templates je ein Include darauf an.

Das Basis-Template setzt die Regeln des IG Publishers für Skripte in den Seiten um (`AUTHOR-RULES.md`): die
Content-Security-Policy steht als Erstes im `<head>`, es gibt keine Inline-Skripte und keine Event-Handler wie
`onclick` oder `onload`. Die offizielle Veröffentlichung (`-go-publish`) bricht sonst ab. Eigene Includes und Seiten
müssen sich daran halten: Skripte nur als `.js`-Datei unter `content/assets/js/`, Aktionen über `data-`-Attribute.

Neuen Stand des Basis-Templates übernehmen (aus dem Repo-Root):

```bash
custom-template/tools/update-basis-template.sh            # lädt https://build.fhir.org/ig/HL7/ig-template-base2/package.tgz
custom-template/tools/update-basis-template.sh <pfad>     # alternativ ein package.tgz oder ~/.fhir/packages/fhir2.base.template#current
git diff --stat                                           # prüfen, IG bauen, dann committen
```

## Versionshistorie für die offizielle Veröffentlichung

`ig-history/` enthält die Vorlage für die Seite „Versionshistorie“, die der IG Publisher bei der offiziellen
Veröffentlichung (`-go-publish -history ./custom-template/ig-history`) erzeugt: eine deutsche Fassung des
HL7-Repos `fhir-ig-history-template` mit Kopf und Fuß unter `ig-history/bestof/`. Der Ordner gehört nicht zum
IG-Template und wirkt nicht auf normale Builds. Details stehen in `ig-history/README.md`.

## Offene Punkte und Issues

Offene Punkte und Annahmen werden als GitHub-Issues im IG-Repository
[`Deutsche-Krebsregister-e-V/bestof-ig`](https://github.com/Deutsche-Krebsregister-e-V/bestof-ig) geführt. Das Include `open-item.html` verlinkt auf
`https://github.com/Deutsche-Krebsregister-e-V/bestof-ig/issues/<nummer>`.

## Aus dem MEDI:CUS-Template übernommen, derzeit ungenutzt

Die Ausbaustufen-Badges (`stufe.html`, `stufe-legende.html`, `artefakt-stufen.js`) und die Darstellung externer
Profile in `artifacts.xml` greifen nur, wenn das IG die zugehörigen Daten (`input/data/artefakt_stufen.json`,
`external_profiles.json`) oder eine Seite `scope.html#ausbaustufen` mitbringt. Die Beschreibungen weiter unten
nennen teils noch Beispiele aus den MEDI:CUS-IGs.

## Liquid und Includes

Diese Datei beschreibt, welche Liquid-Bausteine in den Markdown-Seiten unter `input/pagecontent/` der IG-Repos
genutzt werden können und sollen, welche Includes dieses Template bereitstellt und welche Stolpersteine es gibt.

## Verarbeitungskette

1. Der IG Publisher (mit SUSHI) kopiert die Markdown-Seiten nach `temp/pages/_includes/de/` und das Template
   (`custom-template/`, das Basis-Template ist enthalten) nach `temp/pages/`.
2. Jekyll wertet zuerst **Liquid** aus (Tags `{% ... %}`, Ausgaben `{{ ... }}`), danach wandelt **kramdown** das Ergebnis
   von Markdown nach HTML.
3. Das Ergebnis liegt unter `output/de/<seite>.html`.

Folgen für Autoren:

* Liquid sieht das rohe Markdown. Ein Include kann Markdown ausgeben, muss es aber selbst mit `markdownify` wandeln
  (siehe `open-item.html`).
* HTML-Blöcke (`<div>`, `<table>` …) werden von kramdown unverändert durchgereicht, wenn sie am Zeilenanfang beginnen.
  Markdown *innerhalb* eines HTML-Blocks wird nur mit `markdown="1"` am Element verarbeitet.
* Überschriften erhalten automatisch Anker aus dem Text in Kleinbuchstaben mit Bindestrichen, z. B.
  `### Offene Punkte und Annahmen` → `#offene-punkte-und-annahmen`.
* Ein Liquid-Fehler bricht den gesamten Jekyll-Lauf ab. Im Build-Log steht dann `Liquid Exception: ...`; das
  `output/`-Verzeichnis wird nicht aktualisiert.

## Erlaubte Liquid-Bausteine in Seiten

| Baustein | Einsatz | Beispiel |
| --- | --- | --- |
| `{% include name.html param=wert %}` | Projekteigene Includes aus `custom-template/includes/` einbinden | `{% include open-item.html issue=12 text="…" %}` |
| `{% capture var %} … {% endcapture %}` | Mehrzeiligen Text in eine Variable legen, um ihn an ein Include zu übergeben | siehe unten |
| `{% assign var = wert %}` | Kurze Variablen, z. B. aus `site.data.info` | `{% assign excludexml = site.data.info.excludexml \| downcase \| slice: 0 %}` |
| `{% if %}` / `{% elsif %}` / `{% else %}` / `{% endif %}`, `{% unless %}` | Inhalt abhängig von der IG-Konfiguration ein- oder ausblenden | `downloads.md` |
| `{% comment %} … {% endcomment %}` | Hinweise für Autoren, die nicht gerendert werden | `downloads.md` |
| `{% raw %} … {% endraw %}` | Liquid-Syntax wörtlich anzeigen, z. B. in Code-Beispielen | siehe Stolpersteine |

Nicht verwenden:

* `{% for %}` über `site.data.*` direkt in Seiten. Solche Schleifen gehören in ein Include unter `custom-template/includes/`,
  damit sie wiederverwendbar bleiben.
* Includes des Basis-Templates mit Präfix `fragment-` (z. B. `fragment-notes.html`). Sie werden von den Layouts
  aufgerufen und erwarten Kontext, der in einer Seite nicht vorhanden ist.
* Jekyll-Front-Matter in Seiten. Einzige Ausnahme ist `index.md` (`layout: homepage`); Seitentitel kommen aus
  `sushi-config.yaml` (`pages:`).

## Projekteigene Includes

### Entwicklungs-Banner

Jede Seite des IG – auch die vom Publisher generierten Artefaktseiten – zeigt zwischen Menüleiste und Breadcrumb den
Hinweis „In Entwicklung – Dieser Implementation Guide ist ein Arbeitsstand und nicht freigegeben". Das Banner ist reines
CSS (`#segment-breadcrumb::before` in `content/assets/css/fhir-ig.css`) und braucht keine Änderung an den Seiten. Für
eine freigegebene Fassung den CSS-Block entfernen.

### `seitenstatus.html` – Bearbeitungsstand je Seite

Markiert ganz oben auf einer Seite, ob sie noch ein KI-Entwurf ist oder schon von den Autoren bearbeitet wurde. Gehört
als **erste Zeile** in jede Seite (bei `index.md` direkt nach dem Front-Matter), vor `stufe-legende.html`. Styling in
`content/assets/css/fhir-ig.css` (Klassen `seitenstatus`, `seitenstatus-<status>`).

| `status` | Anzeige | Bedeutung |
| --- | --- | --- |
| `ki` | KI-Entwurf (violett) | automatisiert abgeleitet, von den Autoren noch nicht bearbeitet |
| `in-bearbeitung` | In Bearbeitung (gelb) | die Autoren überarbeiten die Seite gerade |
| `bearbeitet` | Von den Autoren bearbeitet (grün) | von den Autoren erstellt bzw. überarbeitet, weiterhin nicht freigegeben |

Ein fehlender oder unbekannter Wert rendert einen roten Kasten „Seitenstatus unbekannt".

**Interne Notizen je Seite** stehen in einem `comment`-Block direkt unter dem Include. Liquid entfernt ihn vollständig;
er erscheint weder im gerenderten IG noch im HTML-Quelltext:

```liquid
{% include seitenstatus.html status="ki" %}
{% comment %}
Notizen (nicht im IG sichtbar):
- Consent-Abschnitt mit Patrick abstimmen
{% endcomment %}
```

Im `comment`-Block keine Liquid-Tags schreiben (siehe Stolpersteine); ein HTML-Kommentar `<!-- … -->` wäre dagegen im
Quelltext der Seite sichtbar und ist für Notizen nicht geeignet.

### `seitenstatus-verweis.html` – Status einer Seite, auf der ein Abschnitt aufbaut

Übernimmt Inhalte einer anderen Seite (z. B. die Systemrollen von „Akteure“), zeigt dieser Include deren
Bearbeitungsstand automatisch an – mit Link auf die Seite und optionalem Hinweis. Er rendert beim Build das
Markdown-Include der Zielseite und liest den Marker `<!--seitenstatus:<status>-->` aus, den `seitenstatus.html` schreibt.
Hat die Zielseite keinen Seitenstatus, steht dort „kein Seitenstatus gesetzt".

| Parameter | Bedeutung |
| --- | --- |
| `seite` | Dateiname der Zielseite ohne Endung, z. B. `akteure` (Pflicht) |
| `hinweis` | Text unter der Statuszeile, Markdown erlaubt (optional; mehrzeilig über `capture`) |

```liquid
{% include seitenstatus-verweis.html seite="akteure" hinweis="Nach Finalisierung der Seite ist dieser Abschnitt mit ihr abzugleichen." %}
```

Nicht auf die eigene Seite verweisen und keine zwei Seiten gegenseitig verweisen lassen – das ergäbe eine Endlosrekursion.

### `open-item.html` – Hinweis-Kasten für offene Punkte und Annahmen

Systematik: siehe Startseite des IG, Abschnitt „Offene Punkte und Annahmen“. Jeder Punkt wird als GitHub-Issue geführt
und an der betroffenen Stelle im IG mit diesem Kasten markiert. Styling in `content/assets/css/fhir-ig.css`
(Klasse `offener-punkt`).

| Parameter | Bedeutung |
| --- | --- |
| `issue` | Nummer des GitHub-Issues in `Deutsche-Krebsregister-e-V/bestof-ig`; fehlt sie, zeigt der Kasten „Issue noch nicht angelegt“ |
| `titel` | Kurztitel (optional) |
| `typ` | `annahme` für eine unbestätigte Annahme (gelber Kasten); sonst offener Punkt (roter Kasten) |
| `text` | Inhalt, Markdown erlaubt (Pflicht) |

Einzeiler:

```liquid
{% include open-item.html issue=12 titel="Canonical-URL" text="Die Canonical-URL ist noch nicht final." %}

{% include open-item.html typ="annahme" issue=13 titel="JSON als Pflichtformat" text="Der IG geht davon aus, dass …" %}
```

Mehrzeiliger Text über `capture`:

```liquid
{% capture op_case %}
Erster Absatz mit **Markdown**.

Zweiter Absatz.
{% endcapture %}
{% include open-item.html issue=14 titel="Fallbegriff" text=op_case %}
```

Ist ein Punkt entschieden: Entscheidung im Issue dokumentieren, im IG umsetzen, im Entscheidungsprotokoll auf
`offene-punkte.md` eintragen, Kasten entfernen, Issue schließen.

### `ig-header-links.html` – Links im Seitenkopf je IG

Das Header-Fragment bindet dieses Include links neben dem IG-Titel ein (`<div id="ig-header-links">`). Im Template ist es
leer. Ein IG-Repo, das dort etwas anzeigen will, legt `input/includes/ig-header-links.html` an; der IG Publisher kopiert
`input/includes/` nach den Template-Includes und überschreibt damit die Template-Datei. Der Telekonsil-IG nutzt das für
den Verweis auf den Core IG:

```html
<span class="ig-header-links-label">Baut auf:</span> <a href="https://ig.gefyra.de/medicus-com-core">MEDI:CUS MDP Core Communication IG</a>
```

Styling: Klassen `#ig-header-links` und `ig-header-links-label` in `content/assets/css/fhir-ig.css`.

### `open-item-summary.html` – Übersicht aller Kästen eines IG

Ohne Parameter. Sammelt beim Build alle Kästen aus `open-item.html` von allen Seiten des IG und gibt sie getrennt nach
offenen Punkten und Annahmen aus, jeweils mit einer Zeile „Fundstelle: *Seitentitel*", die auf die Stelle im IG verlinkt.
Nichts muss doppelt gepflegt werden: Die Kästen stehen nur an ihrer Fundstelle.

```liquid
{% include open-item-summary.html %}
```

So funktioniert es: `open-item.html` rahmt jeden Kasten mit dem Marker `<!--op-item-->` ein und gibt ihm eine Anker-ID
(`op-issue-<nummer>`, sonst `op-<titel>` als Slug, sonst `op-<textanfang>`). Der Übersichts-Include rendert für jede
Seite aus `site.data.pages` das Markdown-Include der Seite, zerlegt das Ergebnis an den Markern und übernimmt die Kästen.
Die Seite, die den Include aufruft, wird übersprungen (sonst Endlosrekursion) — sie sollte deshalb selbst keine Kästen
enthalten. Vom Publisher erzeugte Seiten ohne Markdown-Include (`toc`, `artifacts`, `artifacts-table`, `searchform`)
stehen in einer Ausschlussliste im Include; bricht der Build mit `Could not locate the included file` ab, fehlt dort
ein Eintrag. Styling: Klassen `op-fundstelle` und `op-summary-stand` in `content/assets/css/fhir-ig.css`.

Beide IGs nutzen den Include auf der Seite „Übersicht offene Punkte und Annahmen" (`kaesten-uebersicht.md`).

### Kästen ausblenden (`hide-open-items`)

Für eine Veröffentlichung ohne Kästen gibt es den Schalter `hide-open-items`. Ist er gesetzt, geben `open-item.html`
und `open-item-summary.html` nichts aus. Die Kästen bleiben im Markdown stehen und erscheinen wieder, sobald der
Schalter fehlt. `issue.html` in den IG-Repos wertet ihn ebenfalls aus und blendet die Issue-Verweise im Fließtext aus.

Der Schalter ist eine Jekyll-Datendatei im Datenordner des IG (`path-data: input/data`), kein IG-Parameter: Ein
eigener Code unter `parameters:` in `sushi-config.yaml` scheitert an der Validierung gegen das HL7-ValueSet
`ig-parameters` und landet außerdem in der ImplementationGuide-Ressource.

Datei `input/data/veroeffentlichung.json`, in Liquid `site.data.veroeffentlichung.hideopenitems`:

```json
{ "hideopenitems": "y" }
```

Im IG-Repo ist die Datei nicht eingecheckt. Nur die offizielle Veröffentlichung (`release-publish.yml` im Webroot-Repo, Eingabe
`kaesten_ausblenden`) legt sie über `.github/scripts/hide-open-items.sh` in ihrem Checkout an. Der Build von `main`,
Vorschauen und PR-Builds zeigen die Kästen immer. Lokal lässt
sich die bereinigte Fassung prüfen, indem man die Datei vorübergehend anlegt und nicht committet.

Issue-Verweise im Fließtext: `issue.html` gibt im ausgeblendeten Modus die Markierung `%%ISSUEREF%%` aus.
`template-page-md.html` entfernt sie samt Trennzeichen bzw. Klammer: „(Issue #12)“ fällt ganz weg, aus „(Annahme,
Issue #12)“ wird „(Annahme)“. Steht ein Verweis als Satzglied („wird mit Issue #12 entschieden“, „Kasten zu Issue #12“)
oder als wörtliches „Issue #12“ ohne Include, bleibt eine Lücke bzw. der Text stehen. Solche Stellen werden in den
Seiten umformuliert.

Außerdem schneidet `template-page-md.html` bei gesetztem Schalter heraus:

* jeden Abschnitt, dessen Überschrift mit `### Offene Punkte` beginnt (auch „Offene Punkte und Annahmen“), bis zur
  nächsten `###`-Überschrift; Unterabschnitte `####` gehören dazu,
* Text zwischen `<!--kaesten-->` und `<!--/kaesten-->`, etwa Links auf die Seiten „Offene Punkte“ und „Übersicht
  Kästen“ außerhalb solcher Abschnitte. Ohne Schalter werden nur die Marker entfernt; sie erscheinen nie im HTML.

```markdown
| Anhang | <!--kaesten-->[Offene Punkte](offene-punkte.html), <!--/kaesten-->[Glossar](glossar.html) |
```

Die Seiten `offene-punkte` und `kaesten-uebersicht` selbst nimmt der Workflow-Schritt der IG-Repos aus `pages:` und
`menu:`.

### `stufe.html` – Badge für die Ausbaustufe

Systematik: Seite „Geltungsbereich" des IG, Abschnitt „Ausbaustufen und Kennzeichnung" (`scope.html#ausbaustufen`).
Jedes Artefakt, jeder Abschnitt und jede Tabellenzeile trägt eine von drei Stufen. Das Badge verlinkt auf die Definition.
Styling in `content/assets/css/fhir-ig.css` (Klassen `stufe`, `stufe-mvp`, `stufe-voll`, `stufe-uc`).

| Parameter | Bedeutung |
| --- | --- |
| `stufe` | `mvp` (MVP-Umsetzungsbaseline, gefülltes Badge), `voll` (Vollausbau der MDP, gestrichelt) oder `uc` (nur bei freigegebenem Use Case, gepunktet). Pflicht; ein unbekannter Wert rendert ein rotes „Stufe?" |
| `text` | Abweichende Beschriftung, z. B. `MVP (optional)` (optional) |

Das Include gibt genau ein `<a>`-Element **ohne Zeilenumbruch** aus. Es funktioniert deshalb auch in Tabellenzellen und
Überschriften:

```liquid
| Consent | `MedicusConsent` | {% include stufe.html stufe="mvp" %} | SHALL |

### Profile des Vollausbaus {% include stufe.html stufe="voll" %} {#voll-profile}

Binary bleibt klinikseitig zulässig, siehe {% include stufe.html stufe="uc" %} in der Matrix.
```

Bei Überschriften mit Badge immer eine explizite Anker-ID (`{#…}`) setzen, sonst landet der Badge-Text im automatisch
erzeugten Anker.

### `stufe-legende.html` – Legende der Ausbaustufen

Ohne Parameter. Gehört an den Anfang jeder Seite, die Stufen-Badges verwendet (vor „Zweck der Seite"). Rendert die drei
Badges mit Kurztext und Link auf die Definition. Styling: Klasse `stufe-legende`.

```liquid
{% include stufe-legende.html %}
```

### Blockwrapper `stufe-block` – ganze Abschnitte einer Stufe zuordnen

Kein Include, sondern ein HTML-Block mit `markdown="1"`, damit kramdown das Markdown darin verarbeitet. Der Block erhält
einen farbigen linken Rand, einen Hintergrundton und oben links einen Reiter mit der Stufe (per CSS `::before`). Gedacht für
längere Vollausbau- oder Use-Case-Abschnitte, die MVP-Implementierer überspringen können.

```html
<div class="stufe-block stufe-block-voll" markdown="1">

### Profile des Vollausbaus {#voll-profile}

Markdown, Tabellen und Includes funktionieren im Block wie außerhalb.

</div>
```

Klassen: `stufe-block-mvp`, `stufe-block-voll`, `stufe-block-uc`. Regeln:

* `<div …>` und `</div>` müssen am Zeilenanfang stehen. **Nach dem öffnenden `<div>` und vor `</div>` je eine Leerzeile**,
  sonst erkennt kramdown Tabellen im Block nicht (sie erscheinen dann als Fließtext mit Pipes).
* Überschriften im Block bekommen wie üblich Anker und erscheinen im Inhaltsverzeichnis der Seite.
* Offene-Punkte-Kästen (`open-item.html`) dürfen im Block stehen.

Beispielseite mit allen drei Bausteinen: `input/pagecontent/datenobjekte.md` in der MEDI:CUS MDP Core Communication IG
(`mediCus-com-core-ig`).

### `artifacts-table-generator.html` – Tabelle der IG-Artefakte

Vom Basis-Template übernommen. Rendert eine Tabelle aller Ressourcen des IG aus `site.data.resources`, optional gefiltert.

| Parameter | Bedeutung |
| --- | --- |
| `resourceType` | Nur Artefakte dieses Typs, z. B. `StructureDefinition` |
| `render` | Kommagetrennte Liste konkreter Artefakt-Schlüssel (`Typ/Id`) |
| `withDesc` | `false` blendet die Beschreibungsspalte aus |

```liquid
{% include artifacts-table-generator.html resourceType="StructureDefinition" %}
```

### `example-list-generator.html` – Liste der Beispiele

Vom Basis-Template übernommen, ohne Parameter. Listet alle Beispielinstanzen (`site.data.artifacts` mit Kennzeichen
`example`) gruppiert nach Ressourcentyp.

```liquid
{% include example-list-generator.html %}
```

Beide Generator-Includes werden derzeit von keiner Seite aufgerufen. Wer sie einsetzt, ergänzt bitte hier den Aufrufort.

### Externe Profile (`artifacts.xml`, Kasten `external-profile-note`)

Profile aus Abhängigkeiten, die ein IG unverändert nutzt (z. B. ISiKPatient), rendert
[Gefyra/ig-external-profiles-action](https://github.com/Gefyra/ig-external-profiles-action) über einen Hilfs-IG als
eigene Seite, ohne sie ins Package zu übernehmen. Die Action erzeugt je Profil das Include `extern-<id>.html` mit
Hinweis-Kasten (Klassen `stu-note external-profile-note`, Optik in `fhir-ig.css`) und die Datendatei
`external_profiles.json`.

Das Template überschreibt dafür `artifacts.xml` des Basis-Templates. Ist `site.data.external_profiles` vorhanden,

* verlinkt der Abschnitt „Globale Profile“ der Artefaktseite auf die Seite des Profils statt auf Simplifier und
* steht vor der Artefakttabelle ein Abschnitt „Externe Profile“ mit Profil, Version, Paket und Herausgeber.

Ohne die Datendatei bleiben diese beiden Punkte aus.

Die Ausbaustufe je externem Profil kennt die Action nicht. Ein IG pflegt sie in einer eigenen Datei
`input/data/externe_profile_stufen.json` (Profil-ID wie in `external-profiles.yaml`, Wert `mvp`, `voll` oder `uc`
wie bei [`stufe.html`](#stufehtml--badge-für-die-ausbaustufe)):

```json
{
  "ISiKPatient": "mvp",
  "ISiKOrganisation": "voll"
}
```

Gibt es die Datei, bekommt die Tabelle eine Spalte „Stufe“ mit dem Badge; ein Profil ohne Eintrag bleibt dort leer.
Ohne die Datei fehlt die Spalte.

### Ausbaustufe in der Artefakttabelle (`artifacts.xml`, `artefakt-stufen.js`)

Die Artefakttabelle des Basis-Templates (DataTables) baut `artifacts-table.js` aus `artifacts-table-data.js` auf; eine
eigene Spalte lässt sich dort nicht ergänzen, ohne das Skript zu ersetzen. Das Template setzt das Badge aus
[`stufe.html`](#stufehtml--badge-für-die-ausbaustufe) deshalb vor die Beschreibung des Artefakts. Der
Beschreibungsfilter findet so auch „MVP“, „Vollausbau“ oder „Use Case“.

Die Stufe pflegt der IG in `input/data/artefakt_stufen.json`, Schlüssel wie in der Artefakttabelle (`Typ/Id`):

```json
{
  "StructureDefinition/medicus-consent": "mvp",
  "CapabilityStatement/medicus-mdp-fachanwendungen-server": "voll"
}
```

Artefakte ohne Eintrag bleiben ohne Badge. Jeder andere Wert als `mvp`, `voll` oder `uc` erscheint wörtlich als
neutrales graues Badge ohne Link (Klasse `stufe-hinweis`), etwa `"ExampleScenario/medicus-tuc-01": "Debug"`. `artifacts.xml` legt die Badges als JSON (`#artefakt-stufen`) in die Seite
und bindet `assets/js/artefakt-stufen.js` vor `artifacts-table.js` ein. Ohne die Datei bleibt die Tabelle wie im
Basis-Template; bei der alten Variante (`oldartifacts`) greift der Schritt nicht. Voraussetzung im IG: Parameter `path-data: input/data` in
`sushi-config.yaml`, damit der Publisher die Datei an Jekyll weitergibt.

Unabhängig davon entfernt `artifacts.xml` leere Abschnitte „Globale Profile“ und „Terminologie-Parameter“. Die
DataTables-Variante des Basis-Templates (`fragment-artifacts-table.html`) enthält dafür noch die Bedingungen
`<xsl:if test="$globals='Y'">` und `<xsl:if test="$termparams='Y'">` der XSLT-Variante, die nichts auswertet; ohne
diesen Schritt stünden beide Abschnitte immer auf der Seite. „Globale Profile“ bleibt, wenn der IG globale Profile
definiert (`global:` in `sushi-config.yaml`), „Terminologie-Parameter“, wenn es Expansionsparameter gibt.

## Verfügbare Site-Daten

Der Publisher legt unter `temp/pages/_data/` JSON-Dateien ab, die in Liquid als `site.data.<name>` erreichbar sind.
Für Seiten relevant:

| Variable | Inhalt |
| --- | --- |
| `site.data.info` | IG-Konfiguration: `excludexml`, `excludejson`, `excludettl`, `releaselabel`, `copyrightyear`, `shownav`; `assets` (Pfad zu `assets/`, wird vom Publisher gesetzt) |
| `site.data.fhir` | FHIR-Metadaten des IG: `igId`, `igName`, `packageId`, `canonical`, `version`, `igVer` (FHIR-Version), `genDate`, `toolingVersion` |
| `site.data.resources` | Alle Ressourcen des IG mit Titel, Beschreibung und Pfad (Schlüssel `Typ/Id`) |
| `site.data.artifacts` | Alle Artefakte inkl. Kennzeichen `example` |
| `site.data.pages` | Alle Seiten mit Titel und Pfad |
| `site.data.veroeffentlichung` | Schalter `hideopenitems` (siehe „Kästen ausblenden“), nur wenn der IG die Datei anlegt |
| `site.data.external_profiles` | Nur mit ig-external-profiles-action und `path-data`: extern gerenderte Profile mit Seite, Version, Paket und den Resolver-Links, die der Publisher sonst setzt |
| `site.data.externe_profile_stufen` | Optional, vom IG gepflegt (`input/data/externe_profile_stufen.json`): Ausbaustufe je externem Profil für die Spalte „Stufe“ der Artefaktseite |
| `site.data.artefakt_stufen` | Optional, vom IG gepflegt (`input/data/artefakt_stufen.json`): Ausbaustufe je Artefakt (`Typ/Id`) für das Badge in der Artefakttabelle |

Die vollständigen Inhalte sind nach einem Build in `temp/pages/_data/*.json` einsehbar.

## Stolpersteine

* **Variablennamen** in `capture` dürfen nur Buchstaben, Ziffern und Unterstrich enthalten. `assumption-packages`
  bricht den Build, `assumption_packages` funktioniert. Gleiches gilt vorsorglich für `assign`.
* **`comment`-Blöcke werden trotzdem geparst.** Ein `{% capture %}` ohne Variable in einem Kommentar bricht den Build.
  Liquid-Syntax in Erläuterungen daher umschreiben oder in `{% raw %} … {% endraw %}` setzen.
* **Liquid in Code-Blöcken** (drei Backticks) wird ebenfalls ausgewertet. Beispiele für Liquid-Syntax in einer IG-Seite
  gehören in `{% raw %} … {% endraw %}`.
* **Hängender Build.** Nach einer `Liquid Exception` beendet sich der Publisher nicht immer; der Java-Prozess muss dann
  manuell beendet werden.
* **Externe Links** in Includes brauchen kein `target`; der Publisher kennzeichnet sie automatisch mit einem Symbol.
  `no-external="true"` unterdrückt das für interne Links, die wie externe aussehen.
* **Sprachpfad.** Seiten liegen wegen i18n unter `output/de/`, Downloads und Definitionen im Output-Root.
  Links auf Dateien im Root brauchen daher `../` (siehe `downloads.md`).

## Prüfen

Nach `./_genonce.sh` bzw. `_genonce.bat`:

```bash
grep -n "Liquid Exception" <build-log>
grep -n "offener-punkt" output/de/index.html
```

Der Build meldet am Ende `Errors: 0` und `Broken Links: 0`; das QA-Ergebnis liegt in `output/qa.html`.
