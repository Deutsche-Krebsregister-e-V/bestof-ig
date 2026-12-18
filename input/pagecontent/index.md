---
title: Best of Datensatz Krebsregister
layout: homepage
---

{% comment %}
Notizen (nicht im IG sichtbar):
Grundlage der Startseite ist das Projektkonzept "Best of Datensatz Krebsregister" vom 27.10.2026 (Ausschreibung 2026-0060).
{% endcomment %}

### Übersicht

Dieser Implementierungsleitfaden (Implementation Guide, IG) beschreibt die FHIR-R4-Spezifikation für den
**Best-of-Datensatz der Krebsregister**. Die Plattform der Krebsregister nach § 65c SGB V hat den Datensatz inhaltlich
und als XML-basierte Repräsentation beschrieben. Dieser IG überträgt ihn in

- ein abstraktes Informationsmodell und ein Prozessmodell mit UML-Diagrammen,
- FHIR-Profile für die Repräsentation der Daten (Datenmodelle) und
- eine FHIR-R4-konforme API-Spezifikation für die erforderlichen Interaktionen (Webservice), einschließlich einer
  Empfehlung zur Transportsicherheit.

Technisch übernehmen die **Landeskrebsregister die Rolle des Servers**, die **Kliniken die Rolle des Clients**. Die
Umsetzung in der Software erfolgt durch die Hersteller der Tumordokumentationssysteme.

### Status {#status}

Dieser Leitfaden ist ein **Arbeitsstand** (Version {{site.data.fhir.ig.version}}, Status *{{site.data.fhir.ig.status}}*)
und noch nicht freigegeben. Inhalte können sich jederzeit ändern. Nach Fertigstellung des Entwurfs folgt ein
Kommentierungsverfahren nach den Regeln des Auftraggebers; die eingegangenen Kommentare fließen in eine neue Version ein.
Änderungen zwischen den Versionen stehen in den [Release Notes](ReleaseNotes.html).

### Aufbau des Leitfadens {#aufbau}

| Kapitel | Inhalt |
| --- | --- |
| [Grundlagen](grundlagen.html) | Hintergrund und Zielsetzung, Begriffe, Prozess und Akteure |
| [Datenmodell](datenmodell.html) | Die drei Datenobjekte [Best-of-Antrag](antrag.html), [Best-of-Antragstatus](antragstatus.html) und [Best-of-Daten](daten.html) |
| [API](api.html) | [API-Endpunkte](endpunkte.html), [Authentifizierung und Verschlüsselung](sicherheit.html) |
| [Abgleich](abgleich.html) | Gegenüberstellung mit anderen Spezifikationen für Krebsregisterdaten in Deutschland und Europa |
| [FHIR-Artefakte](artifacts.html) | Profile und weitere FHIR-Ressourcen dieses Leitfadens |
| Anhang | [Offene Punkte](offene-punkte.html), [Downloads](downloads.html), [Release Notes](ReleaseNotes.html) |
{: .grid}

Grundlage der Kapitel Grundlagen, Datenmodell und API ist die XML-basierte Best-of-Spezifikation der Plattform § 65c
in der Vorabversion 0.1.0. Die FHIR-Profile und die FHIR-API entstehen schrittweise darauf aufbauend.

### Offene Punkte und Annahmen {#offene-punkte}

Was noch zu klären ist, steht als Kasten an der betroffenen Stelle. Rote Kästen sind offene Punkte, gelbe Kästen
unbestätigte Annahmen. Die Seite [Offene Punkte](offene-punkte.html) sammelt alle Kästen.

### Projekt {#projekt}

Der Leitfaden entsteht im Projekt „Best of Datensatz Krebsregister“ (Laufzeit November 2026 bis Juli 2027). Das
Projekt gliedert sich in zwei Phasen:

1. **Spezifikation:** Modellierung und Profilierung des Datensatzes, Erstellung dieses Implementierungsleitfadens mit
   SUSHI (FSH) und dem HL7 IG Publisher, anschließend Kommentierung.
2. **Pilotierung:** Implementierung bei Krebsregistern und Kliniken in zwei regionalen Pilotkonsortien
   (Niedersachsen und Hessen), Tests mit abgestimmten Testdaten (keine Echtdaten) und standortübergreifende Auswertung.

Erkenntnisse aus der Pilotierung fließen als überarbeitete Versionen in diesen Leitfaden ein.

### Projektbeteiligte {#beteiligte}

| Rolle | Organisation |
| --- | --- |
| Bieter | Deutsche Krebsregister e.V. |
| Landeskrebsregister | Klinisches Krebsregister Niedersachsen, Hessisches Krebsregister |
| Kliniken | Universitätsmedizin Göttingen, Universitätsmedizin Frankfurt |
| Softwarehersteller Tumordokumentation | Institut für Medizinische Informatik der Universität Gießen, Bereich Tumordokumentation (GTDS); IT-Choice Software, Karlsruhe |
| FHIR-Expertise | Gefyra GmbH, Münster |
| Projektkoordination | fbeta GmbH, Berlin |
{: .grid}

Weitere Organisationen mit Interesse an der Pilotierung: Universitätsmedizin Mainz und IDG Rheinland-Pfalz.

### Rückmeldungen {#feedback}

Fehler, Verbesserungs- und Erweiterungsvorschläge werden über alle Projektphasen als Issues erfasst und in
überarbeiteten Versionen der Spezifikation umgesetzt.

### Abhängigkeiten {#abhaengigkeiten}

Dieser IG baut auf den folgenden FHIR-Paketen auf. Die Tabelle erzeugt der IG Publisher beim Build aus den
Paketabhängigkeiten des IG.

{% include dependency-table.xhtml %}

### Rechtliches {#rechtliches}

Hinweise zur Verarbeitung personenbezogener Daten beim Aufruf dieses Leitfadens stehen unter
[Datenschutz](datenschutz.html).

{% include ip-statements.xhtml %}
