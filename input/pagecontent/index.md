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
und noch nicht freigegeben. Inhalte können sich jederzeit ändern. Der Entwurf steht bis zum **15.02.2027** zur
[Kommentierung](#kommentierung); die eingegangenen Kommentare fließen in eine neue Version ein.
Änderungen zwischen den Versionen stehen in den [Release Notes](ReleaseNotes.html).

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

### Kommentierung und Rückmeldungen {#kommentierung}

Der Leitfaden wird öffentlich auf GitHub entwickelt:
[github.com/Deutsche-Krebsregister-e-V/bestof-ig](https://github.com/Deutsche-Krebsregister-e-V/bestof-ig). Dort liegen
die Quellen dieses Leitfadens, und dort werden Kommentare gesammelt.

**Kommentare zum Entwurf erbitten wir bis zum 15.02.2027.** Kommentieren kann jede und jeder mit einem GitHub-Konto:

1. Unter [Issues](https://github.com/Deutsche-Krebsregister-e-V/bestof-ig/issues) nachsehen, ob es zum Thema schon
   einen Eintrag gibt, und dort ergänzen.
2. Andernfalls ein [neues Issue anlegen](https://github.com/Deutsche-Krebsregister-e-V/bestof-ig/issues/new), je
   Anmerkung eines.
3. Im Issue die betroffene Seite und den Abschnitt nennen, das Anliegen beschreiben und nach Möglichkeit einen
   Änderungsvorschlag machen.

Die Issues sind öffentlich einsehbar; sie dürfen keine personenbezogenen Daten von Patientinnen und Patienten
enthalten. Die Kästen zu offenen Punkten und Annahmen in diesem Leitfaden verweisen, soweit vorhanden, auf das
zugehörige Issue; Antworten auf die dort gestellten Fragen sind ausdrücklich erwünscht.

Auch nach Ablauf der Kommentierungsfrist werden Fehler, Verbesserungs- und Erweiterungsvorschläge über alle
Projektphasen als Issues erfasst und in überarbeiteten Versionen der Spezifikation umgesetzt.
{: #feedback}

### Abhängigkeiten {#abhaengigkeiten}

Dieser IG baut auf den folgenden FHIR-Paketen auf. Die Tabelle erzeugt der IG Publisher beim Build aus den
Paketabhängigkeiten des IG.

{% include dependency-table.xhtml %}

### Rechtliches {#rechtliches}

Hinweise zur Verarbeitung personenbezogener Daten beim Aufruf dieses Leitfadens stehen unter
[Datenschutz](datenschutz.html).

{% include ip-statements.xhtml %}
