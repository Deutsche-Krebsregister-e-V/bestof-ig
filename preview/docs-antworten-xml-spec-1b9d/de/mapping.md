# Mapping - Best of Datensatz Krebsregister v0.1.0

## Mapping

Dieser Leitfaden bildet die Best-of-Spezifikation der Plattform § 65c (XML-Schemata und REST-API) auf FHIR R4 ab. Diese Seite zeigt je Bereich, wohin ein Element oder eine Interaktion der Plattform-Spezifikation in FHIR abgebildet wird. Gibt es kein FHIR-Äquivalent, steht in der Anmerkung, ob die Anforderung anders umgesetzt wird oder entfällt.

Die Tabellen wachsen mit den Profilen. Spalte „Stand“: **entschieden** heißt, der Leitfaden arbeitet damit; **Vorschlag** heißt, die Abbildung ist beschrieben, aber noch nicht festgelegt (siehe Kasten auf der verlinkten Seite).

### Best-of-Antrag

| | | | |
| :--- | :--- | :--- | :--- |
| Antrag (Wurzelelement`Antrag`) | `Task` | Vorschlag | alternativ Operation mit`Parameters`, siehe[API-Endpunkte](endpunkte.md) |
| `Tumor_Diagnosezeitraum`(`Von`,`Bis`) | Datums-Suchparameter auf das Diagnosedatum mit`ge`und`le` | entschieden | FHIR-Suchlogik für Datumswerte, siehe[Best-of-Antrag](antrag.md) |
| ICD-10-Filter (Code) | `Coding`mit`system``http://fhir.de/CodeSystem/bfarm/icd-10-gm`und`version`, beide 1..1 | entschieden | siehe[Best-of-Antrag](antrag.md) |

### Best-of-Antragstatus

| | | | |
| :--- | :--- | :--- | :--- |
| `Status`(fünf Werte) | `Task.businessStatus` | Vorschlag | passt nicht 1:1 auf`Task.status`, siehe[API-Endpunkte](endpunkte.md) |

### Best-of-Daten

| | | | |
| :--- | :--- | :--- | :--- |
| `Schema_Version` | `meta.profile`mit versionierter Canonical | entschieden | siehe[API](api.md) |
| Primärtumor: ICD-10 Code und Version | `Condition.code.coding`mit`system`und`version`(ICD-10-GM) | entschieden | siehe[Best-of-Antrag](antrag.md) |

### API

| | | | |
| :--- | :--- | :--- | :--- |
| API-Version im Pfad (`…/bestof/v1`) | CapabilityStatement (`fhirVersion`,`implementationGuide`) | entschieden | `/v1`im Pfad entfällt, siehe[API](api.md) |
| Filter`AntragstellungAb`,`AntragstellungBis` | Suchparameter`authored-on`(`ge`,`le`) | Vorschlag | siehe[API-Endpunkte](endpunkte.md) |
| Filter`UpdateAb`,`UpdateBis` | Suchparameter`modified`(`ge`,`le`) | Vorschlag | fachlicher Zeitpunkt`Task.lastModified` |
| Filter`Status` | eigener`SearchParameter`auf`Task.businessStatus` | Vorschlag | in R4 kein Standard-Suchparameter |
| Fehler: HTTP-Status und Header`X-Cause` | HTTP-Status und`OperationOutcome` | entschieden | `X-Cause`entfällt; welche eigenen Codes nötig sind, ist offen |

