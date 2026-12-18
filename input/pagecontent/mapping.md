{% comment %}
Mapping der Plattform-Spezifikation (XML-Schemata, REST-API) auf FHIR R4. Zeilen nur für Abbildungen, die im Leitfaden
entschieden oder als Vorschlag festgehalten sind; Details und offene Fragen stehen in den Kästen der jeweiligen Seite.
{% endcomment %}

Dieser Leitfaden bildet die Best-of-Spezifikation der Plattform § 65c (XML-Schemata und REST-API) auf FHIR R4 ab. Diese
Seite zeigt je Bereich, wohin ein Element oder eine Interaktion der Plattform-Spezifikation in FHIR abgebildet wird.
Gibt es kein FHIR-Äquivalent, steht in der Anmerkung, ob die Anforderung anders umgesetzt wird oder entfällt.

Die Tabellen wachsen mit den Profilen. Spalte „Stand“: **entschieden** heißt, der Leitfaden arbeitet damit;
**Vorschlag** heißt, die Abbildung ist beschrieben, aber noch nicht festgelegt (siehe Kasten auf der verlinkten Seite).

### Best-of-Antrag

| Plattform | FHIR | Stand | Anmerkung |
| --- | --- | --- | --- |
| Antrag (Wurzelelement `Antrag`) | `Task` | Vorschlag | alternativ Operation mit `Parameters`, siehe [API-Endpunkte](endpunkte.html) |
| `Tumor_Diagnosezeitraum` (`Von`, `Bis`) | Datums-Suchparameter auf das Diagnosedatum mit `ge` und `le` | entschieden | FHIR-Suchlogik für Datumswerte, siehe [Best-of-Antrag](antrag.html) |
| ICD-10-Filter (Code) | `Coding` mit `system` `http://fhir.de/CodeSystem/bfarm/icd-10-gm` und `version`, beide 1..1 | entschieden | siehe [Best-of-Antrag](antrag.html) |
{: .grid}

### Best-of-Antragstatus

| Plattform | FHIR | Stand | Anmerkung |
| --- | --- | --- | --- |
| `Status` (fünf Werte) | `Task.businessStatus` | Vorschlag | passt nicht 1:1 auf `Task.status`, siehe [API-Endpunkte](endpunkte.html) |
{: .grid}

### Best-of-Daten

| Plattform | FHIR | Stand | Anmerkung |
| --- | --- | --- | --- |
| `Schema_Version` | `meta.profile` mit versionierter Canonical | entschieden | siehe [API](api.html) |
| Primärtumor: ICD-10 Code und Version | `Condition.code.coding` mit `system` und `version` (ICD-10-GM) | entschieden | siehe [Best-of-Antrag](antrag.html) |
{: .grid}

### API

| Plattform | FHIR | Stand | Anmerkung |
| --- | --- | --- | --- |
| API-Version im Pfad (`…/bestof/v1`) | CapabilityStatement (`fhirVersion`, `implementationGuide`) | entschieden | `/v1` im Pfad entfällt, siehe [API](api.html) |
| Filter `AntragstellungAb`, `AntragstellungBis` | Suchparameter `authored-on` (`ge`, `le`) | Vorschlag | siehe [API-Endpunkte](endpunkte.html) |
| Filter `UpdateAb`, `UpdateBis` | Suchparameter `modified` (`ge`, `le`) | Vorschlag | fachlicher Zeitpunkt `Task.lastModified` |
| Filter `Status` | eigener `SearchParameter` auf `Task.businessStatus` | Vorschlag | in R4 kein Standard-Suchparameter |
| Fehler: HTTP-Status und Header `X-Cause` | HTTP-Status und `OperationOutcome` | entschieden | `X-Cause` entfällt; welche eigenen Codes nötig sind, ist offen |
{: .grid}
