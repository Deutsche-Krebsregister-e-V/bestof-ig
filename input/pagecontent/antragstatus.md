{% comment %}
Quellen: docs/Best-of-Antragstatus.md, docs/oBDS_BestOf_Menge_Antrag_Status_0.1.0.xsd, docs/Test_Menge_Antrag_Status.xml,
docs/API-Endpunkte.md, docs/openapi.yaml (Stand 2026-04-23 / WIP)
{% endcomment %}

### Zweck

Das Krebsregister führt zu jedem eingegangenen Antrag einen Antragsstatus. Darüber fragt die meldende Einrichtung den
Bearbeitungsstand ihrer Anträge ab. Dasselbe Datenobjekt beantwortet die Antragstellung, die Abfrage eines einzelnen
Status und die Abfrage mehrerer Status; bei den ersten beiden enthält es per Konvention genau ein Statuselement (siehe
[API-Endpunkte](endpunkte.html)).

### Struktur

```
Menge_Antrag_Status {Schema_Version}
└─ Antrag_Status [0..*]
   ├─ Antrag_ID [1]
   ├─ Status [1]
   ├─ Letztes_Statusupdate [1]
   ├─ Datenabruf_moeglich_bis [0..1]
   ├─ Ablehnungsbegruendung [0..1]
   └─ Landesrechtliche_Hinweise [0..1]
```

### Elemente

| Element | Kard. | Typ | Beschreibung |
| --- | --- | --- | --- |
| `@Schema_Version` | 1..1 | Enumeration | Version des Schemas, derzeit nur `0.1.0` (Vorabversion) |
| `Antrag_Status` | 0..* | | Status eines Antrags |
| `Antrag_Status/Antrag_ID` | 1..1 | UUIDv4 | ID des Antrags |
| `Antrag_Status/Status` | 1..1 | Code, siehe unten | Bearbeitungsstand |
| `Antrag_Status/Letztes_Statusupdate` | 1..1 | Zeitpunkt mit Zeitzone | Zeitpunkt der letzten Statusänderung |
| `Antrag_Status/Datenabruf_moeglich_bis` | 0..1 | Zeitpunkt mit Zeitzone | spätester Zeitpunkt für den Download der Daten; bei `GENEHMIGT` Pflicht (siehe [Pflichtangaben je Status](#pflichtangaben)) |
| `Antrag_Status/Ablehnungsbegruendung` | 0..1 | Text, max. 10.000 Zeichen | Begründung bei Ablehnung; bei `ABGELEHNT` Pflicht (siehe [Pflichtangaben je Status](#pflichtangaben)) |
| `Antrag_Status/Landesrechtliche_Hinweise` | 0..1 | Text, max. 10.000 Zeichen | Hinweise nach Landesrecht |
{: .grid}

### Status

| Code | Bedeutung |
| --- | --- |
| `EINGEGANGEN` | Der Antrag wurde erfolgreich übermittelt und wird bearbeitet. |
| `GENEHMIGT` | Der Antrag wurde genehmigt, die Daten stehen über den [Datenabruf](endpunkte.html#datenabruf) bereit. |
| `ABGELEHNT` | Der Antrag wurde abgelehnt, die Ablehnungsbegründung liegt vor. |
| `KEINE_DATEN` | Für die Parameter des Antrags liegen keine Daten vor. Soll als Status entfallen, siehe [Statusübergänge](#statusuebergaenge). |
| `ABGELAUFEN` | Der Antrag ist nicht mehr gültig. |
{: .grid}

Laut OpenAPI kann bei automatischer Prüfung schon die Antwort auf die Antragstellung `GENEHMIGT` enthalten. Bei
manueller Prüfung enthält sie zunächst `EINGEGANGEN`; das Register aktualisiert den Status später. Genehmigte Anträge
laufen nach einer gewissen Zeit ab (`ABGELAUFEN`); danach liefert der Datenabruf kein Ergebnis mehr.

### Statusübergänge {#statusuebergaenge}

Die Quellen der Plattform beschreiben die Übergänge nicht ausdrücklich. Nach der Abstimmung mit den Autoren der
XML-Spezifikation am 15.12.2026 gilt:

| Von | Nach | Auslöser |
| --- | --- | --- |
| `EINGEGANGEN` | `GENEHMIGT` | Antragsprüfung erfolgreich; bei automatischer Prüfung schon in der Antwort auf die Antragstellung |
| `EINGEGANGEN` | `ABGELEHNT` | Antragsprüfung nicht erfolgreich |
| `GENEHMIGT` | `ABGELAUFEN` | `Datenabruf_moeglich_bis` ist überschritten |
{: .grid}

* **`ABGELAUFEN` nur nach `GENEHMIGT`:** Der Status begrenzt, wie lange ein Register große Exporte zum Abruf vorhalten
  muss. Für abgelehnte Anträge ist er nicht gedacht; sie bleiben abgelehnt.
* **`KEINE_DATEN` ist kein Zustand des Antrags:** Ob Daten vorliegen, kann sich mit jedem neuen Datenstand ändern. Die
  Angabe gehört deshalb zur Antwort auf den einzelnen Abruf. Künftig wird ein solcher Antrag genehmigt, und der Abruf
  liefert ein leeres Ergebnis.

**Hinweis:** Die Spezifikation der Plattform führt `KEINE_DATEN` derzeit noch als Status, und ihr Beispiel zeigt
dieselbe `Antrag_ID` einmal mit `KEINE_DATEN` und einmal mit `ABGELAUFEN`. Dieser Leitfaden geht vom abgestimmten Stand
aus. Wie der Abruf in FHIR ein leeres Ergebnis ausdrückt, wird zusammen mit den Fehlermeldungen festgelegt (siehe
[API-Endpunkte](endpunkte.html)).

### Pflichtangaben je Status {#pflichtangaben}

`Ablehnungsbegruendung` ist bei `ABGELEHNT` Pflicht, `Datenabruf_moeglich_bis` bei `GENEHMIGT`. Das XML-Schema führt
beide als optional, weil die Pflicht vom Status abhängt; gemeint ist sie als inhaltliche Bedingung, wie sie die OpenAPI
beschreibt (Abstimmung vom 15.12.2026). In FHIR wird daraus bei der Profilierung eine Invariante.

### Beispiel

```xml
<Menge_Antrag_Status xmlns="http://www.basisdatensatz.de/oBDS/XML/BestOf/MengeAntragStatus" Schema_Version="0.1.0">
  <Antrag_Status>
    <Antrag_ID>123e4567-e89b-42d3-a456-426614174000</Antrag_ID>
    <Status>EINGEGANGEN</Status>
    <Letztes_Statusupdate>2026-03-19T14:30:00+01:00</Letztes_Statusupdate>
  </Antrag_Status>
  <Antrag_Status>
    <Antrag_ID>550e8400-e29b-41d4-a716-446655440000</Antrag_ID>
    <Status>GENEHMIGT</Status>
    <Letztes_Statusupdate>2026-03-19T14:30:00+01:00</Letztes_Statusupdate>
    <Datenabruf_moeglich_bis>2026-03-19T14:30:00+01:00</Datenabruf_moeglich_bis>
    <Landesrechtliche_Hinweise>Bitte beachten Sie die Einschränkungen</Landesrechtliche_Hinweise>
  </Antrag_Status>
  <Antrag_Status>
    <Antrag_ID>9f1c2e33-7b6a-4c1f-8a2e-123456789abc</Antrag_ID>
    <Status>ABGELEHNT</Status>
    <Letztes_Statusupdate>2026-03-19T14:30:00+01:00</Letztes_Statusupdate>
    <Ablehnungsbegruendung>Datenanforderung entspricht nicht den gesetzlichen Vorgaben.</Ablehnungsbegruendung>
  </Antrag_Status>
</Menge_Antrag_Status>
```

### Offene Punkte

{% capture op_ablauf %}
Nach Ablauf ist für den Client nur das Verhalten der FHIR-Schnittstelle relevant; was das Register intern mit den
exportierten Daten macht, ist nicht Gegenstand dieses Leitfadens. Festzulegen ist:

* wie der Abruf des Ergebnisses nach Ablauf antwortet; naheliegend ist `410 Gone` für das Ergebnis, während der
  Antrag mit dem Status `ABGELAUFEN` lesbar bleibt;
* dass für einen erneuten Abruf ein neuer Antrag nötig ist; eine Verlängerung sieht die Plattform nicht vor;
* wie lange Antrag und Status nach `ABGELAUFEN` abrufbar bleiben.
{% endcapture %}
{% include open-item.html titel="Verhalten nach Ablauf" rueckfrage="projektteam" text=op_ablauf %}
