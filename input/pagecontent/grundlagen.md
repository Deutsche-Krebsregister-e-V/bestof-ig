{% comment %}
Quellen: docs/Best-of Spezifikation.md (Stand der Plattform-Spezifikation: "im Aufbau"), docs/Begriffsdefinitionen.md,
docs/Prozessbeschreibung.md
{% endcomment %}

Dieses Kapitel beschreibt, worum es bei der Best-of-Schnittstelle geht und welche Begriffe der Leitfaden verwendet. Den
fachlichen Ablauf zwischen meldender Einrichtung und Krebsregister beschreibt die Seite
[Prozess und Akteure](prozess.html).

### Hintergrund und Zielsetzung {#hintergrund}

#### Auftrag

Das IT-Netzwerk der Krebsregister wurde von der Plattform § 65c beauftragt, eine bundeseinheitliche Spezifikation für
eine Schnittstelle zu entwickeln, über die [Best-of](#best-of)-Informationen an die meldenden
Einrichtungen weitergegeben werden.

#### Ziel der Schnittstelle

Über die Best-of-Schnittstelle rufen meldende Einrichtungen Informationen zu Personen aus dem jeweiligen klinischen
Krebsregister ab, zu denen sie in einem Behandlungskontext stehen. Der Behandlungskontext gilt als gegeben, wenn die
Einrichtung Meldungen zu der Person beigetragen hat.

Die Schnittstelle soll

1. **zunächst über die Melderportale** der klinischen Landeskrebsregister verfügbar sein und
2. **später für die direkte Anbindung** durch die Softwaresysteme der meldenden Einrichtungen geöffnet werden.

Die Spezifikation der Plattform ist deshalb von vornherein als technische Spezifikation ausgearbeitet, an die sich
andere Systeme einfach anbinden können.

**Dieser Leitfaden ist die Spezifikation für den zweiten Schritt:** die direkte Anbindung der
Tumordokumentationssysteme der meldenden Einrichtungen an die Krebsregister über eine FHIR-Schnittstelle. Die
Kliniken sind dabei Client, die Krebsregister Server.

#### Ausgangslage und Rolle dieses Leitfadens

Aus wirtschaftlichen und zeitlichen Gründen hat die Plattform die Schnittstelle zunächst mit den bestehenden
Technologien der Register spezifiziert: XML-Schemata für die Datenobjekte und eine REST-API mit Ende-zu-Ende-verschlüsselten
Payloads. Eine Weiterentwicklung in Richtung FHIR wurde dort diskutiert.

Dieser Leitfaden überträgt die Datensatzbeschreibung der Plattform in ein Informations- und Prozessmodell und in eine
äquivalente Repräsentation nach FHIR R4: FHIR-Profile für die Daten und eine FHIR-konforme API-Spezifikation für die
Interaktionen, einschließlich einer Empfehlung zur Transportsicherheit. Welches Element der Plattform-Spezifikation
wohin in FHIR abgebildet wird, zeigt die Seite [Mapping](mapping.html).

#### Grundlagen der Plattform-Spezifikation

* Die Best-of-Spezifikation der Plattform orientiert sich an der Struktur des **onkologischen Basisdatensatzes
  (oBDS)** und dem zugehörigen Umsetzungsleitfaden.
* Sie ist Teil des Bereichs [Best-of-Spezifikation der Plattform § 65c](https://plattform65c.atlassian.net/wiki/spaces/BestofSN).
  Grundlage dieses Leitfadens ist der Stand der dort beschriebenen Schemata in der Vorabversion 0.1.0
  (Daten: `oBDS_BO_2021.07_3.0.5_v0.1.0`, Stand 17.08.2026, auf Basis oBDS 3.0.5).

### Begriffe {#begriffe}

#### Best-of {#best-of}

Der Best-of ist eine **konsolidierte Sicht des Krebsregisters auf den Erkrankungsfall**. Er entsteht automatisch durch
Zusammenfassungsregeln und/oder durch Tumordokumentare aus den eingegangenen Einzelmeldungen. Dabei werden die aus
Sicht des Registers „besten“ Informationen zu jedem Tumor und Ereignis zusammengefasst.

Der Best-of ist zu unterscheiden von der **Tumorhistorie**, der Liste der Einzelmeldungen zu einem Tumor, die viele
Register ebenfalls über die Melderportale bereitstellen.

#### Hierarchisches Datenmodell {#hierarchisches-modell}

Bei der Entwicklung des Datenmodells für die Best-of-Rückmeldung standen zwei Konzepte zur Wahl:

1. **Ereignisbasiertes Modell:** Elemente, die im oBDS einem Hauptereignis untergeordnet sind, aber ein eigenes Datum
   haben (z. B. TNM), stehen im Best-of als gleichwertige Ereignisse auf derselben Ebene.
2. **Hierarchisches Modell:** Die Ereignisse entsprechen den Meldungstypen des oBDS (Diagnose, Pathologie, OP, ST,
   SYST, Verlauf usw.). Elemente mit eigenem Datum (z. B. TNM, Histologie, weitere Klassifikation) stehen nicht für
   sich allein, sondern sind immer Teil eines dieser Hauptereignisse.

Die Plattform § 65c hat sich per Beschluss für das **hierarchische Modell** entschieden. Die Struktur
Patient → Tumor → Ereignis der [Best-of-Daten](daten.html) folgt diesem Modell.

#### Abkürzungen {#abkuerzungen}

| Abkürzung | Bedeutung |
| --- | --- |
| LKR | Landeskrebsregister |
| oBDS | Onkologischer Basisdatensatz |
| OP | Operation (Meldeanlass) |
| ST | Strahlentherapie (Meldeanlass) |
| SYST | Systemische Therapie (Meldeanlass) |
| TOTP | Time-Based One-Time Password (RFC 6238) |
{: .grid}
