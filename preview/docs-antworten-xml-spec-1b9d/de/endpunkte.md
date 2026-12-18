# API-Endpunkte - Best of Datensatz Krebsregister v0.1.0

## API-Endpunkte

Die Endpunkte der Plattform-Spezifikation im Überblick. Die Plattform beschreibt sie zusätzlich als OpenAPI-Spezifikation (OpenAPI 3.1.0, Stand 23.04.2026, als „WIP“ gekennzeichnet). Die Basis-URL hat die Form `https://<Krebsregister-URL>/bestof/<API-Version>`, Beispiel für die Version: `v1`. Alle Request- und Response-Bodies sind Ende-zu-Ende-verschlüsselt (`Content-Type: application/octet-stream`), siehe [API](api.md).

| | | | | |
| :--- | :--- | :--- | :--- | :--- |
| [Antragstellung](#antragstellung) | `POST …/bestof/<API-Version>/antraege` | [Antrag](antrag.md) | [Antragstatus](antragstatus.md)mit genau einem Status | `201 Created` |
| [Antragseinsicht](#antragseinsicht) | `GET …/bestof/<API-Version>/antraege/<id>` | – | [Antrag](antrag.md)unverändert | `200 OK` |
| [Antragsstatus](#antragsstatus) | `GET …/bestof/<API-Version>/status/<id>` | – | [Antragstatus](antragstatus.md)mit genau einem Status | `200 OK` |
| [Mehrere Antragsstatus](#mehrere-antragsstatus) | `GET …/bestof/<API-Version>/status` | – | [Antragstatus](antragstatus.md) | `200 OK` |
| [Datenabruf](#datenabruf) | `GET …/bestof/<API-Version>/daten/<id>` | – | [Best-of-Daten](daten.md) | `200 OK` |

### Rangfolge der Quellen

Weichen die Quellen der Plattform voneinander ab, gilt das Schema vor der Textbeschreibung und diese vor der OpenAPI (Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026). Die Textbeschreibung wird nach Änderungen am Schema teils erst später nachgezogen; die OpenAPI ist ein früher Entwurf mit zahlreichen TODOs. Ihre technischen Platzhalter (Sicherheitsschema, Kontakt, Lizenz) sind für diesen Leitfaden ohne Belang.

### Antragstellung

Die Einrichtung sendet den verschlüsselten [Best-of-Antrag](antrag.md) per `POST` an den Anträge-Endpunkt. Im Erfolgsfall (`201 Created`) antwortet das Register mit dem [Antragstatus](antragstatus.md), der per Konvention genau ein Statuselement enthält.

**Fehlerfall: ungültiger Antrag** – `422 Unprocessable Entity` mit Header `X-Cause` (kommaseparierte Liste von Fehlertexten). Zulässige Fehlertexte:

* `Negatives Zeitfenster: Diagnosedatum` – untere Grenze des Diagnosezeitraums liegt nach der oberen.
* `Fehlender Antragstext` – das Landesrecht verlangt einen Antragstext, er fehlt.

### Antragseinsicht

Ein gestellter Antrag kann über seine ID abgerufen werden. Die Antwort enthält den [Best-of-Antrag](antrag.md) unverändert, so wie er an das Register übermittelt wurde.

### Antragsstatus

Der Status eines einzelnen Antrags kann über seine ID abgerufen werden. Die Antwort enthält den [Antragstatus](antragstatus.md) mit genau einem Statuselement.

### Mehrere Antragsstatus

Der Benutzer ruft eine Übersicht seiner Anträge ab und kann sie über URL-Parameter filtern. Gibt es keine Anträge oder passt keiner zu den Filtern, ist die Liste leer. Alle Parameter sind optional, Zeitgrenzen gelten inklusive.

| | | |
| :--- | :--- | :--- |
| `Status` | Status-Code, wiederholbar (`?Status=GENEHMIGT&Status=KEINE_DATEN`) | nur Anträge mit einem dieser Status |
| `AntragstellungAb`,`AntragstellungBis` | Zeitpunkt | Zeitraum der Antragstellung |
| `UpdateAb`,`UpdateBis` | Zeitpunkt | Zeitraum der letzten Statusänderung |

Zeitpunkte sind lokale Zeitstempel nach ISO 8601 mit Pflichtangabe der Zeitzone (RFC 3339, Abschnitt 5). Das Register soll sie URL-dekodieren, um eine Kodierung durch die Meldersoftware abzufangen.

**Fehlerfall: ungültiger Request** – `422 Unprocessable Entity` mit `X-Cause`. Zulässige Fehlertexte:

* `Unbekannter Status <Name des übermittelten Status>` – der Status ist nicht definiert. Der übermittelte Wert ist ein möglicher Angriffsvektor und muss beim Parsen und bei der Ausgabe in der Fehlermeldung escaped werden.
* `Negatives Zeitfenster: Antragstellung`
* `Negatives Zeitfenster: Updatezeitraum`

### Datenabruf

Ist der Antrag genehmigt und sind die Daten verfügbar (Status weder `KEINE_DATEN` noch `ABGELAUFEN`), ruft der Benutzer die [Best-of-Daten](daten.md) über die ID des Antrags ab. Bis `Datenabruf_moeglich_bis` ist das mehrfach möglich; es ist nicht garantiert, dass jeder Abruf dasselbe Ergebnis liefert (siehe [Prozess](prozess.md#ablauf)). Nach Ablauf darf der Datenabruf kein Ergebnis mehr liefern.

Jeder Abruf liefert den dann aktuellen Stand als vollständige Sicht; einen bestimmten Datenstand kann der Client nicht anfordern. Der Status `KEINE_DATEN` soll entfallen: Liegen keine Daten vor, liefert der Abruf eines genehmigten Antrags künftig ein leeres Ergebnis (siehe [Statusübergänge](antragstatus.md#statusuebergaenge)).

### Fehlerfälle

**Fremde Anträge:** Existiert ein Antrag mit der angefragten ID, der Benutzer hat aber keinen Zugriff darauf, antworten Antragseinsicht, Antragsstatus und Datenabruf aus Sicherheitsgründen mit `404 Not Found`, nicht mit `403 Forbidden`.

| | |
| :--- | :--- |
| `400 Bad Request` | Nachricht syntaktisch fehlerhaft (z. B. XML-Fehler, Query-Parameter mit falschem Format). Bei Fehlern der Entschlüsselung oder Schemaprüfung mit`X-Cause`:`RandomKey konnte nicht entschlüsselt werden`,`Body konnte mit RandomKey nicht entschlüsselt werden`oder`Body nicht schemakonform zu <Name des Schemas>` |
| `401 Unauthorized` | nicht authentifiziert |
| `403 Forbidden` | fehlende Berechtigung (Ausnahme: fremde Anträge, siehe oben) |
| `404 Not Found` | Ressource nicht gefunden |
| `422 Unprocessable Entity` | semantischer Fehler, siehe die einzelnen Endpunkte |
| `500 Internal Server Error` | unbekannter Serverfehler; Betreiber bzw. Hersteller informieren |

### Offene Punkte

Offener Punkt
Issue noch nicht angelegt
Abbildung der Endpunkte auf FHIR-Interaktionen
Rückfrage Projektteam

Die Endpunkte sind RPC-artig benannt (`antraege`, `status`, `daten`). Für die FHIR-API ist festzulegen, auf welche Ressourcen und Operationen sie abgebildet werden, z. B. Antrag als `Task` oder als Operation mit `Parameters`, Status als Zustand der Task, Datenabruf als `Bundle` oder als asynchroner Export.

Bei Abbildung auf `Task` lassen sich die Filter der Statusliste so ausdrücken:

| | | |
| :--- | :--- | :--- |
| `AntragstellungAb`,`AntragstellungBis` | `authored-on=ge…&authored-on=le…` | Standard-Suchparameter |
| `UpdateAb`,`UpdateBis` | `modified=ge…&modified=le…` | fachlicher Zeitpunkt`Task.lastModified`, nicht`_lastUpdated` |
| `Status` | – | kein Standard-Suchparameter, siehe unten |

Nicht mit Standardmitteln abbildbar ist der Statusfilter:

* Die fünf Status der Plattform passen nicht 1:1 auf `Task.status` (z. B. `GENEHMIGT`, `KEINE_DATEN` und `ABGELAUFEN` gegenüber `completed`, `rejected`, `cancelled`). Naheliegend ist, sie in `Task.businessStatus` zu führen; dafür gibt es in R4 keinen Suchparameter, der Leitfaden müsste einen eigenen `SearchParameter` definieren. Alternativ wird nur auf `Task.status` gefiltert, mit Verlust an Unterscheidung.
* Die Plattform wiederholt den Parameter für eine Oder-Verknüpfung (`?Status=A&Status=B`). In FHIR bedeutet Wiederholung Und; Oder wird kommagetrennt ausgedrückt (`?status=A,B`).

Offener Punkt
Issue noch nicht angelegt
Fehlermeldungen als OperationOutcome
Rückfrage Projektteam

Die Plattform meldet Fehler über HTTP-Status und den Header `X-Cause` mit festen deutschen Fehlertexten. In FHIR übernimmt das `OperationOutcome` im Body; `X-Cause` entfällt.

Zu klären ist, wie verbindlich die Fehlertexte sind. Vorschlag: Maßgeblich ist der Code, nicht der Text. Der Leitfaden legt HTTP-Status und `OperationOutcome.issue.code` fest (FHIR-Standard, z. B. `invalid`, `not-found`, `processing`); wo der Client fachliche Fälle unterscheiden muss (z. B. negatives Zeitfenster, unbekannter Status), zusätzlich einen Code in `issue.details.coding`. `issue.details.text` und `issue.diagnostics` bleiben dem Server überlassen, etwa die Standardmeldungen seiner FHIR-Implementierung. Offen ist, für welche Fälle eigene Codes nötig sind und welche Fehler bei der FHIR-Abbildung wegfallen (etwa Entschlüsselungsfehler, falls die Payload-Verschlüsselung entfällt).

Dazu gehört der Abruf ohne Treffer: Weil `KEINE_DATEN` als Status entfallen soll (siehe [Statusübergänge](antragstatus.md#statusuebergaenge)), ist festzulegen, ob der Abruf dann ein leeres Bundle liefert oder ein `OperationOutcome` mit eigenem Code.

