{% comment %}
Quellen: docs/Best-of-Antrag.md, docs/oBDS_BestOf_Antrag_0.1.0.xsd, docs/Test_Antrag.xml, docs/Webservice.md,
docs/openapi.yaml (Stand 2026-04-23 / WIP)
{% endcomment %}

### Zweck

Mit dem Best-of-Antrag fordert die meldende Einrichtung Best-of-Daten beim Krebsregister an. Über die Parameter lässt
sich die Anfrage gezielt einschränken, damit nur die jeweils benötigten Daten abgerufen werden und nicht jedes Mal alle
Daten neu übermittelt werden müssen. Ohne Einschränkungen werden alle Daten geliefert, die für den anfragenden Benutzer
zulässig sind.

Das Register nimmt den Antrag entgegen, vergibt eine Antrags-ID (UUIDv4) und speichert den Antrag. Die Antwort ist
immer ein [Antragsstatus](antragstatus.html).

### Struktur

```
Antrag {Schema_Version}
├─ Parameter [1]
│  ├─ Menge_Melder_ID [1]
│  │  └─ Melder_ID [1..*]
│  ├─ Menge_Melder_Patient_ID [0..1]
│  │  └─ Melder_Patient_ID [1..*]
│  ├─ Menge_Tumor_ICD10_Code [0..1]
│  │  └─ Tumor_ICD_Code [1..*]
│  ├─ Tumor_Diagnosezeitraum [0..1]
│  │  ├─ Von [1]
│  │  └─ Bis [1]
│  └─ Nur_bei_Fremdmeldung [1]
└─ Antragstext [0..1]
```

### Elemente

| Element | Kard. | Typ | Beschreibung |
| --- | --- | --- | --- |
| `@Schema_Version` | 1..1 | Enumeration | Version des Schemas in SemVer-Notation, derzeit nur `0.1.0` (Vorabversion) |
| `Parameter` | 1..1 | | Parameter zur Einschränkung der Anfrage |
| `Parameter/Menge_Melder_ID/Melder_ID` | 1..* | Text, max. 50 Zeichen | Meldestellen, für deren Patienten der Antrag gestellt wird; Pflicht, mindestens eine. Ein Benutzer kann für mehrere Meldestellen berechtigt sein. Format register- bzw. projektspezifisch |
| `Parameter/Menge_Melder_Patient_ID/Melder_Patient_ID` | 0..* | Text, max. 50 Zeichen | Patienten, auf die eingeschränkt wird, z. B. zum Abruf bestimmter Patientenkollektive |
| `Parameter/Menge_Tumor_ICD10_Code/Tumor_ICD_Code` | 0..* | Muster `[CD]\d\d(\.\d(\d)?)?` | ICD-10-Codes gemäß Best-of des Krebsregisters; Semantik „beginnt mit“ (`C50` liefert auch alle `C50.x`). Ungültige Codes werden ignoriert |
| `Parameter/Tumor_Diagnosezeitraum/Von`, `…/Bis` | 0..1 | Datum | Zeitraum des Diagnosedatums laut Best-of des Registers; Grenzen inklusive |
| `Parameter/Nur_bei_Fremdmeldung` | 1..1 | `J`/`N`, Vorgabe `N` | `J`: nur Patienten, zu denen im Register Datensätze von Meldequellen vorliegen, die nicht zur anfragenden Einrichtung gehören |
| `Antragstext` | 0..1 | Text, 1 bis 10.000 Zeichen | Freitext für landesrechtliche Antrags- bzw. Glaubhaftmachungsanforderungen; die Obergrenze ist eine technische Grenze, keine fachliche Anforderung |
{: .grid}

### Meldestellen und Fremdmeldungen {#meldestellen-und-fremdmeldungen}

`Menge_Melder_ID` und `Nur_bei_Fremdmeldung` sind zwei voneinander unabhängige Filter. Beide bestimmen, für welche
Patienten Daten geliefert werden, nicht welche Daten zu diesen Patienten kommen (Abstimmung mit den Autoren der
XML-Spezifikation am 15.12.2026).

* **`Menge_Melder_ID`** wählt die Patienten aus, zu denen die genannten Meldestellen gemeldet haben. So lässt sich
  ein Antrag etwa auf die Patienten einer Abteilung beschränken.
  * Das Element ist Pflicht und verlangt mindestens eine Meldestelle; es gilt das Schema, nicht das „optional“ seiner
    Dokumentation.
  * Der Benutzer muss für jede genannte Meldestelle berechtigt sein. Welcher Benutzer für welche Meldestellen handeln
    darf, führt das Register in seiner Stammdatenverwaltung; Anträge für andere Meldestellen weist es ab.
  * Auf den Umfang der Daten wirkt der Filter nicht: Zu jedem ausgewählten Patienten liefert das Register alle
    Erkrankungen, nicht nur das, was die genannten Meldestellen gemeldet haben (siehe
    [Prozess](prozess.html#ablauf), Behandlungskontext).
* **`Nur_bei_Fremdmeldung`** = `J` behält davon nur die Patienten, zu denen im Register einrichtungsfremde Datensätze
  vorliegen, also Datensätze von Meldequellen, die nicht zur anfragenden Einrichtung gehören.
  * Der Filter ist bewusst grob. Er spart Patienten aus, zu denen die Einrichtung nichts Neues erfahren würde.
  * „Fremd“ bezieht sich auf die Einrichtung, nicht auf die einzelnen Meldestellen der Menge: Die Meldung einer
    anderen Meldestelle derselben Einrichtung ist keine Fremdmeldung.
  * Das Element heißt `Nur_bei_Fremdmeldung` wie im Schema; die Strukturbeschreibung schreibt abweichend
    `Nur_bei_Fremdmeldungen`. Der Diskussionskommentar dazu in Schema und OpenAPI ist überholt.

**Beispiel:** Ein Krankenhaus hat die Meldestellen A (Strahlentherapie) und B (Gynäkologie). A hat zu den Patienten 1
und 2 gemeldet, B zu Patient 3. Zu Patient 3 liegt außerdem die Meldung eines Melders C vor, der nicht zum Krankenhaus
gehört.

| `Menge_Melder_ID` | `Nur_bei_Fremdmeldung` | gelieferte Patienten |
| --- | --- | --- |
| A, B | `N` | 1, 2, 3 |
| B | `N` | 3 |
| A, B | `J` | 3 |
| A | `J` | keine |
{: .grid}

### Diagnosezeitraum in FHIR

Der Diagnosezeitraum wird in FHIR als Suche auf das Diagnosedatum ausgedrückt, mit den Präfixen `ge` und `le` des
Datums-Suchparameters (z. B. `recorded-date=ge2021-01-01&recorded-date=le2023-12-31` an der Condition). Es gilt die
FHIR-Suchlogik für Datumswerte: Jeder Wert steht für den Zeitraum seiner Genauigkeit, „2021-03“ also für den ganzen
März 2021. Damit sind ungenaue Diagnosedaten, offene Enden (nur eine der beiden Grenzen) und die Prüfung der Parameter
durch FHIR festgelegt; eigene Regeln trifft dieser Leitfaden dazu nicht.

### Beispiel

```xml
<Antrag xmlns="http://www.basisdatensatz.de/oBDS/XML/BestOf/Antrag" Schema_Version="0.1.0">
  <Parameter>
    <Menge_Melder_ID>
      <Melder_ID>MS-10001</Melder_ID>
      <Melder_ID>MS-10002</Melder_ID>
    </Menge_Melder_ID>
    <Menge_Melder_Patient_ID>
      <Melder_Patient_ID>PAT-0004711</Melder_Patient_ID>
      <Melder_Patient_ID>PAT-0004712</Melder_Patient_ID>
    </Menge_Melder_Patient_ID>
    <Menge_Tumor_ICD10_Code>
      <Tumor_ICD_Code>C50</Tumor_ICD_Code>
      <Tumor_ICD_Code>C34.1</Tumor_ICD_Code>
      <Tumor_ICD_Code>D05</Tumor_ICD_Code>
    </Menge_Tumor_ICD10_Code>
    <Tumor_Diagnosezeitraum>
      <Von>2021-01-01</Von>
      <Bis>2023-12-31</Bis>
    </Tumor_Diagnosezeitraum>
    <Nur_bei_Fremdmeldung>J</Nur_bei_Fremdmeldung>
  </Parameter>
  <Antragstext>
    Antrag auf Bereitstellung der Best-of-Daten für qualitätsgesicherte interne Auswertungen gemäß landesrechtlicher Vorgaben.
  </Antragstext>
</Antrag>
```

### Offene Punkte

{% capture op_einrichtung %}
Die Autoren der XML-Spezifikation haben geklärt, dass `Nur_bei_Fremdmeldung` einrichtungsfremde Datensätze meint
(siehe [Meldestellen und Fremdmeldungen](antrag.html#meldestellen-und-fremdmeldungen)). Offen bleibt, was dabei als Einrichtung
gilt:

* Die Register schneiden Meldestellen unterschiedlich zu. Ein Krankenhaus kann je nach Land eine einzige oder viele
  Meldestellen haben, etwa eine je Abteilung.
* Woran erkennt das Register, welche Meldestellen zu derselben Einrichtung gehören? Davon hängt ab, welche Meldungen
  als fremd zählen.
* Dass der Filter je Patient greift, ist bisher nur für einzelne Register bestätigt; andere können es anders
  handhaben.

Zu klären mit den beiden am Projekt beteiligten Registern.
{% endcapture %}
{% include open-item.html titel="Abgrenzung von Einrichtung und Meldestelle" rueckfrage="projektteam" text=op_einrichtung %}

{% capture op_icd %}
Im Antragsfilter werden ICD-10-Codes ohne Version übertragen und nur per Muster geprüft; ungültige Codes werden
stillschweigend ignoriert. In den [Best-of-Daten](daten.html) trägt dagegen jeder Primärtumor Code **und** Version,
und das Schema erlaubt dort ICD-10-GM wie ICD-10-WHO (`10 20xx GM`, `10 20xx WHO` oder `Sonstige`).

**Entscheidung für FHIR:** Binding auf `http://fhir.de/CodeSystem/bfarm/icd-10-gm`, `Coding.system` und
`Coding.version` jeweils 1..1. Das gilt für den Antragsfilter wie für die Diagnose in den Best-of-Daten und passt zum
Modul Onkologie der Medizininformatik-Initiative.

**Annahme:** Zu jedem Tumor sind immer ein ICD-10-GM-Code und seine Version bekannt. Kodierungen in ICD-10-WHO oder
`Sonstige` berücksichtigt der Leitfaden nicht.
{% endcapture %}
{% include open-item.html typ="annahme" titel="ICD-10-GM mit Version" rueckfrage="projektteam" text=op_icd %}

{% capture op_id %}
Die Antrags-ID vergibt das Register. Sendet ein Client einen Antrag nach einem Timeout erneut, entstünde ein zweiter
Antrag. Die Plattform sieht dagegen keinen Schutz vor (Abstimmung mit den Autoren der XML-Spezifikation am
15.12.2026): Ein Client kann denselben Antrag beliebig oft senden, auch nach einer Ablehnung, und erhält jedes Mal eine
neue Antrags-ID. Die Autoren wollen eine Empfehlung zum Schutz vor massenhaft gestellten Anträgen in ihre
Spezifikation aufnehmen. Der Leitfaden arbeitet bis zur Abstimmung im Projektteam mit folgender Annahme:

* **Client-Kennung:** Der Client vergibt je Antrag eine eigene UUIDv4 als zusätzlichen Identifier (in FHIR z. B.
  `Task.identifier` mit dem System des Clients). Die Antrags-ID des Registers bleibt die führende ID.
* **Idempotente Anlage:** Antragstellung als Conditional Create (`If-None-Exist: identifier=<system>|<uuid>`). Kommt
  dieselbe Kennung vom selben Benutzer erneut, legt das Register keinen zweiten Antrag an und antwortet mit `200` und
  dem bestehenden Antrag samt aktuellem Status statt mit `201`.
* **Abweichender Inhalt:** Gleiche Kennung mit anderen Parametern führt zu `422` mit eigenem Fehlertext, z. B.
  `Kennung bereits mit anderem Antrag verwendet`.
* **Aufbewahrung:** Das Register kennt die Kennung mindestens so lange, wie der Antrag abrufbar ist.
{% endcapture %}
{% include open-item.html typ="annahme" titel="Wiederholte Antragstellung" rueckfrage="projektteam" text=op_id %}

{% capture op_antragstext %}
**Ergebnis der Abstimmung mit den Autoren der XML-Spezifikation (15.12.2026):**

* Der Antragstext bleibt in der ersten Version der Plattform ein Freitext. Die Obergrenze von 10.000 Zeichen ist eine
  technische Grenze.
* Register können im Freitext strukturierte Angaben verlangen. Eine gemeinsame Struktur gibt es nicht; ein Versuch,
  den Inhalt unter den Registern abzustimmen, kam nicht zum Abschluss.
* Ein Schlüssel-Wert-Format ist für die erste Version nicht vorgesehen und frühestens für eine spätere zu erwarten.
* Bei manueller Prüfung stützen sich Register häufig auf schriftliche Nachweise außerhalb der Schnittstelle. Wie viel
  ein formalisierter Fragebogen dort nützt, ist deshalb offen.

**Offen für den Leitfaden:** Für eine maschinelle Antragstellung aus dem Tumordokumentationssystem ist ein Freitext,
dessen Inhalt je Land variiert, schwer zu befüllen. In FHIR wäre der Antragstext ein String-Input des Antrags. Zu
entscheiden ist, ob der Leitfaden daneben optional eine QuestionnaireResponse vorsieht, deren Questionnaire das
jeweilige Register festlegt. Im Termin wurde diese Option befürwortet; die Beratung im Projektteam steht aus (siehe
auch den Kasten zu landesrechtlichen Unterschieden auf der Seite [Prozess](prozess.html)).
{% endcapture %}
{% include open-item.html titel="Form des Antragstexts" rueckfrage="projektteam" text=op_antragstext %}
