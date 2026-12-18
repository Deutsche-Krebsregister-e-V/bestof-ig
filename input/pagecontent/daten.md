{% comment %}
Quellen: docs/Best-of-Daten.md, docs/oBDS_BO_2021.07_3.0.5_v0.1.0.xsd, docs/Test_Daten_Patient_mit_und_ohne_Meldung.xml,
docs/Begriffsdefinitionen.md, docs/Webservice.md, docs/openapi.yaml
{% endcomment %}

### Zweck

Die Best-of-Daten übermitteln die [konsolidierte Sicht des Krebsregisters](grundlagen.html#best-of) vom Krebsregister an
die meldende Einrichtung. Das Datenmodell lehnt sich bewusst eng an den oBDS an und folgt dem
[hierarchischen Modell](grundlagen.html#hierarchisches-modell): Patient → Tumor → Ereignis. Grundlage ist oBDS 3.0.5.

Zur Einordnung, wie sie die Autoren der XML-Spezifikation geben (Abstimmung am 15.12.2026): Krebsregisterdaten dienen
der Statistik und der Qualitätssicherung. Sie erheben nicht den Anspruch der Dokumentation einer behandelnden
Einrichtung und sind keine Grundlage für Therapieentscheidungen; Krebsregister sind keine Medizinprodukte. Die
Zuordnung von Meldungen zu Personen und Tumoren beruht teils auf stochastischen Verfahren und kann im Einzelfall
falsch sein. Der Nutzen für die Einrichtung liegt vor allem in Nachsorge und Verlauf.

### Struktur

```
BestOf_Daten {Schema_Version}
├─ Absender [1]
├─ Exportdatum [1]
├─ Antrag_ID [1]
├─ Datenstand [1]
├─ Menge_Patient [1]
│  └─ Patient [1..*] {Register_Patient_ID, Empfaenger_Patient_ID}
│     ├─ Patienten_Stammdaten [1]
│     ├─ Menge_Tumor [1]
│     │  └─ Tumor [1..*] {Register_Tumor_ID, Empfaenger_Tumor_ID}
│     │     ├─ Diagnose [1]
│     │     ├─ Pathologie [0..*]
│     │     ├─ OP [0..*]
│     │     ├─ ST [0..*]
│     │     ├─ SYST [0..*]
│     │     ├─ Verlauf [0..*]
│     │     ├─ Tod [0..1]
│     │     ├─ Vitalstatus [0..1]
│     │     └─ Tumorkonferenz [0..*]
│     └─ Anmerkung [0..1]
└─ Menge_Melder [1]
   └─ Melder [1..*] {ID}
```

* Eine Datei enthält genau einen Absender, einen oder mehrere Patienten und einen oder mehrere Melder.
* Ein Patient kann mehrere Tumoren haben.
* Ein Tumor enthält genau eine Diagnose und beliebig viele ereignisbezogene Meldeanlässe (Pathologie, OP = Operation,
  ST = Strahlentherapie, SYST = systemische Therapie, Verlauf, Tumorkonferenz; siehe [Abkürzungen](grundlagen.html#abkuerzungen)). Tod und Vitalstatus kommen je Tumor höchstens einmal vor.
* Die Meldeanlässe können jeweils `Menge_Meldung`, `Menge_Zusatzitem` und `Anmerkung` enthalten.

### Identifikatoren

| Ebene | Register-ID (Pflicht) | Empfänger-ID (optional) |
| --- | --- | --- |
| Patient | `@Register_Patient_ID` | `@Empfaenger_Patient_ID` |
| Tumor | `@Register_Tumor_ID` | `@Empfaenger_Tumor_ID` |
| OP, ST, SYST, Verlauf, Tumorkonferenz | `@Register_OP_ID`, `@Register_ST_ID`, `@Register_SYST_ID`, `@Register_Verlauf_ID`, `@Register_Tumorkonferenz_ID` | jeweils `@Empfaenger_…_ID` |
| Tod | `@Register_Abschluss_ID` | `@Empfaenger_Abschluss_ID` |
{: .grid}

Die Register-IDs dienen der Referenzierung. Empfänger-IDs liefert das Register, soweit die Einrichtung solche gemeldet
hat. Nach der Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026 gilt:

* **Empfänger-IDs fehlen regelmäßig:** Das Register liefert alle Tumoren eines Patienten, auch solche, zu denen die
  Einrichtung nicht gemeldet hat (siehe [Prozess](prozess.html#ablauf), Behandlungskontext). Für diese Tumoren und
  ihre Ereignisse kennt es keine Empfänger-ID. Die Empfänger-IDs sind deshalb optional, wie im Schema.
* **Register-IDs sind nicht garantiert stabil:** In den allermeisten Fällen behält ein Tumor seine
  `Register_Tumor_ID`. Bildet das Register den Best-of neu, kann es aber Tumoren zusammenlegen oder trennen; dann
  ändern sich IDs. Die Register verfolgen solche Änderungen nicht durchgängig nach.
* **Keine Register-ID für Diagnose, Pathologie und Vitalstatus:** Das Schema sieht dafür keine eigenen IDs vor, und
  kurzfristig kommen keine hinzu. Die Diagnose-IDs der Einsender aus dem oBDS eignen sich wegen ihrer Datenqualität
  nicht als Ersatz.
* **Kein Signal für Zusammenführungen:** Weder Zusammenführungen noch Trennungen oder Löschungen werden über die
  Schnittstelle mitgeteilt (siehe [Aktualisierung zwischen Lieferungen](#aktualisierung)).

### Patientenstammdaten und Zuordnung

Die Lieferung enthält die Patientenstammdaten vollständig, wie es die Kardinalitäten vorgeben, einschließlich Adresse
und Versichertendaten. Der Empfänger sollte die gelieferten Patienten mit seinem eigenen Bestand abgleichen, statt
sich allein auf eine ID zu verlassen: über `@Empfaenger_Patient_ID` (soweit geliefert), die `@Register_Patient_ID` aus
früheren Lieferungen und die Stammdaten, etwa Name, Geburtsdatum und Versichertennummer.

### Pflichtfelder

Die Tabelle nennt nur unbedingte Pflichtfelder: Elemente mit `minOccurs >= 1` auf einem immer erreichten Pfad und
Attribute mit `use="required"`. Maßgeblich ist das Schema: Wo die Strukturbeschreibung der Plattform abweicht, gilt das
Schema (siehe [Rangfolge der Quellen](endpunkte.html#rangfolge)). Das betrifft `Antrag_ID` (Pflicht, in der
Beschreibung optional) sowie `Empfaenger_Patient_ID` und `Empfaenger_Tumor_ID` (optional, in der Beschreibung Pflicht).
Wie die XML-Elemente heißen, etwa ob das Wurzelelement `oBDS`, `BestOf_Daten` oder `Daten` lautet, ist für die
FHIR-Abbildung unerheblich: Die Profile tragen FHIR-Namen und verweisen in der Beschreibung auf das jeweilige oBDS-
bzw. Best-of-Element.

| Pfad | Typ | Beschreibung |
| --- | --- | --- |
| `@Schema_Version` | Enumeration | Schema- bzw. Formatversion, derzeit `oBDS_BO_2021.07_3.0.5_v0.1.0` |
| `Absender/@Absender_ID` | Text, max. 50 | Kennung des Krebsregisters |
| `Absender/@Software_ID`, `Absender/@Software_Version` | Text, max. 255 | erzeugende Software und Version |
| `Exportdatum` | Datum | Tag des Exports; kann vom Datenstand abweichen |
| `Antrag_ID` | UUIDv4 | verknüpft die Lieferung mit dem Antrag, z. B. mit Antragsparametern und landesrechtlichen Hinweisen |
| `Datenstand` | Datum | Stand der Datenbasis, etwa der Tag, an dem das Register den Best-of zuletzt berechnet hat; sagt nichts darüber, ob sich einzelne Patienten geändert haben. In FHIR ein `dateTime`, die Angabe ohne Uhrzeit bleibt möglich |
| `…/Patient/@Register_Patient_ID` | Text, max. 50 | Kennung des Patienten im Register |
| `…/Patient/Patienten_Stammdaten/Nachname`, `…/Vornamen` | Text, max. 255 | Name |
| `…/Patient/Patienten_Stammdaten/Geschlecht` | Code | Geschlecht |
| `…/Patient/Patienten_Stammdaten/Geburtsdatum` | Datum mit Genauigkeit | Geburtsdatum |
| `…/Patient/Patienten_Stammdaten/Adresse` | | Adresse |
| `…/Tumor/@Register_Tumor_ID` | Text, max. 50 | Kennung des Tumors im Register |
| `…/Tumor/Diagnose/Primaertumor_ICD/Code`, `…/Version` | Code | ICD-10-Code des Primärtumors und ICD-Version |
| `…/Tumor/Diagnose/Diagnosedatum` | Datum mit Genauigkeit | Diagnosedatum |
| `…/Tumor/Diagnose/Diagnosesicherung` | Code | höchste erreichte Diagnosesicherung |
| `…/Tumor/Diagnose/Allgemeiner_Leistungszustand` | Code | Leistungszustand zum Diagnosezeitpunkt |
| `Menge_Melder/Melder/@ID` | Text, max. 50 | Kennung des Melders |
{: .grid}

Zusätzlich muss in `Patienten_Stammdaten` genau eine der Versicherungsstrukturen `Versichertendaten_GKV`,
`Versichertendaten_PKV` oder `Versichertendaten_Sonstige` vorhanden sein (`xs:choice`).

Alle weiteren Elemente der Meldeanlässe entsprechen dem oBDS 3.0.5; Details stehen im XML-Schema
`oBDS_BO_2021.07_3.0.5_v0.1.0.xsd`.

### Aktualisierung zwischen Lieferungen {#aktualisierung}

Jede Lieferung ist eine vollständige Sicht zum `Datenstand` und ersetzt frühere Lieferungen zu denselben
Antragsparametern (Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026):

* **Keine Änderungshistorie:** Die Register führen in der Regel keine Historie zwischen Datenständen und bilden keine
  Differenzen. Viele erzeugen den Best-of regelmäßig neu, indem sie ihre Regeln auf die Rohdaten anwenden.
* **Keine Begründung für Änderungen:** Fehlt ein Tumor oder ein Ereignis, das eine frühere Lieferung enthielt, erfährt
  der Client nicht, ob es gelöscht, zusammengeführt oder neu zugeordnet wurde.
* **Folge für den Client:** Er übernimmt die neue Lieferung als Ganzes. Einzelne Ressourcen über die Register-IDs
  fortzuschreiben ist nicht verlässlich (siehe [Identifikatoren](#identifikatoren)).

### Herkunft der Angaben {#herkunft}

Die Herkunft soll Teil der Rückmeldung sein. Das Schema sieht dafür `Menge_Meldung` an den einzelnen Ereignissen vor
(Diagnose, OP und die übrigen Meldeanlässe), nicht am Tumor (Abstimmung vom 15.12.2026):

* `Menge_Meldung` enthält beliebig viele `Meldung` mit den optionalen Attributen `Meldung_ID` und `Melder_ID`, beide
  als Freitext-ID. `Melder_ID` verweist auf einen Eintrag in `Menge_Melder`.
* Was ein Register dort einträgt, richtet sich nach dem Landesrecht: den Namen der beitragenden Einrichtung, eine
  Kennung oder eine Pseudo-ID im Sinne von „anderer Melder“. Wie weit die Herkunft offengelegt wird, ist zwischen den
  Ländern nicht einheitlich geregelt.
* Die Herkunft gilt je Ereignis, nicht je einzelner Angabe: Aus welcher Meldung ein bestimmter Wert des Best-of
  stammt, lässt sich daraus nicht ablesen.

### Datenmenge

Die Datenmenge einer Lieferung kann im Einzelfall erheblich sein (teilweise 500 MB und mehr). Das betrifft Transport,
Verschlüsselung und Verarbeitung auf beiden Seiten, siehe [API](api.html). Anträge ohne Patientenfilter, also der
Abzug aller Patienten einer Meldestelle, sind ausdrücklich nicht ausgeschlossen.

### Offene Punkte

{% capture op_ids %}
Nach der Abstimmung mit den Autoren der XML-Spezifikation sind die Register-IDs fachliche Kennungen, aber nicht
garantiert stabil, und Zusammenführungen werden nicht signalisiert (siehe [Identifikatoren](daten.html#identifikatoren)). Für
die FHIR-Abbildung heißt das, noch nicht entschieden:

* `Register_*_ID` (Patient, Tumor, OP, ST, SYST, Verlauf, Tumorkonferenz, Tod) werden als `identifier` mit einem
  System je Register und Typ geführt. Der Leitfaden muss dazusagen, dass sie sich zwischen Lieferungen ändern können.
* `Empfaenger_*_ID` sind die Kennungen des Kliniksystems: ebenfalls `identifier`, mit dem System des Empfängers,
  soweit geliefert.
* `Absender_ID`, `Antrag_ID` und `Melder/@ID` sind Identifier anderer Ressourcen (Organization, Task) und erscheinen
  als Referenzen.
* **Diagnose:** Die `Register_Tumor_ID` wird als fachlicher `identifier` an der Condition geführt (1:1 je Tumor).
* **Pathologie und Vitalstatus:** ohne eigenen Identifier; zugeordnet über die Referenz auf Tumor bzw. Patient und
  mit jeder Lieferung ersetzt.
* Technische IDs (`Resource.id`) werden nicht aus fachlichen IDs abgeleitet und tragen keine Fachlogik; innerhalb
  einer Lieferung genügen `urn:uuid`-Referenzen.
* Die bisher erwogenen Signale für Zusammenführungen (`Patient.link`, Provenance mit `entity.role = revision`,
  `identifier` mit `use = old`) entfallen, weil die Register die Information dafür nicht liefern.

Im Termin kam die Frage auf, ob Register bei einer geänderten Tumor-ID auf die frühere ID zurückverweisen sollten.
Zu klären ist, ob das Projekt das als Empfehlung in seinen Abschlussbericht aufnimmt.
{% endcapture %}
{% include open-item.html titel="Register-IDs als Identifier trotz fehlender Stabilität" rueckfrage="projektteam" text=op_ids %}

{% capture op_delta %}
Eine neue Lieferung ersetzt die alte vollständig; eine Änderungshistorie gibt es nicht (siehe
[Aktualisierung zwischen Lieferungen](daten.html#aktualisierung)). Der bisherige Vorschlag, Änderungen je Ressource als
Provenance mit `CREATE`, `UPDATE` und `DELETE` auszuliefern, entfällt damit. Für den Leitfaden bleibt festzulegen, was
„ersetzen“ beim Empfänger heißt:

* Worauf bezieht sich die Ersetzung, wenn zwei Anträge unterschiedliche Filter haben: auf den Antrag, auf den
  einzelnen Patienten oder auf alles, was der Empfänger von diesem Register hält?
* Wie geht der Empfänger mit einem Patienten um, der in einer früheren Lieferung enthalten war und in der neuen fehlt?
* Soll der Leitfaden dazu Vorgaben machen oder nur Hinweise für die Hersteller geben?
{% endcapture %}
{% include open-item.html titel="Ersetzung früherer Lieferungen beim Empfänger" rueckfrage="projektteam,hersteller" text=op_delta %}

{% capture op_herkunft %}
Die Herkunft wird je Ereignis über `Menge_Meldung` geliefert (siehe [Herkunft der Angaben](daten.html#herkunft)). Für die
FHIR-Abbildung liegt Provenance nahe: `target` ist die Ressource des Ereignisses, `agent` der beitragende Melder. Weil
der Inhalt je Land von einer Kennung über einen Namen bis zur Pseudo-ID reicht, müsste das Profil offen bleiben, etwa
mit `agent.who` als Referenz auf eine Organization oder nur mit `display`. Zu entscheiden ist, ob der Leitfaden ein
solches offenes Provenance-Profil vorsieht und wie er Pseudo-IDs im Sinne von „anderer Melder“ abbildet.
{% endcapture %}
{% include open-item.html titel="Herkunft je Ereignis als Provenance" rueckfrage="projektteam" text=op_herkunft %}
