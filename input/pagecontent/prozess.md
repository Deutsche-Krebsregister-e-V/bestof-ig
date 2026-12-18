{% comment %}
Quellen: docs/Prozessbeschreibung.md, docs/Best-of Spezifikation.md, docs/API-Endpunkte.md;
Rollenverteilung Server/Client aus dem Projektkonzept vom 27.10.2026.
Prozessgrafik: docs/Antragsprozess-2026-06-16.af (Affinity), neu gezeichnet als input/images-source/antragsprozess.plantuml.
{% endcomment %}

### Akteure

| Akteur | Technische Rolle | Aufgabe |
| --- | --- | --- |
| Meldende Einrichtung (Klinik, Tumordokumentationssystem) | Client | stellt Anträge, fragt den Status ab und lädt die Best-of-Daten herunter |
| Landeskrebsregister (LKR) | Server | prüft Anträge, stellt den Antragsstatus bereit und exportiert die Best-of-Daten |
{: .grid}

### Ablauf

<div>{% include antragsprozess.svg %}</div>

Die Grafik der Plattform beschreibt den Ablauf über das Melderportal. Für die direkte Anbindung, die dieser Leitfaden
spezifiziert, gilt derselbe fachliche Ablauf; der Antrag kommt dann aus dem Tumordokumentationssystem.

Die erste Version der Plattform-Schnittstelle ist für den Weg über das Melderportal gedacht: Sie wird in den Backends
der Melderportale eingesetzt und über deren Weboberfläche bedient. Die Öffnung für externe Systeme sieht die Plattform
erst für eine zweite Version vor (Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026). Einige Lücken der
Quelle, auf die dieser Leitfaden stößt, erklären sich daraus.

Die Antragsprüfung hat zwei mögliche Ergebnisse: Der Antrag wird genehmigt oder abgelehnt. Nur nach einer Genehmigung
folgen Export und Download.

Ob für die Antragsparameter Daten vorliegen, ist kein Ergebnis der Prüfung. Es ist keine Eigenschaft des Antrags,
sondern des einzelnen Downloads, und kann sich mit jedem neuen Datenstand ändern. Liegen keine Daten vor, wird der
Antrag trotzdem genehmigt, und der Download liefert ein leeres Ergebnis (siehe
[Antragsstatus](antragstatus.html#statusuebergaenge)). Die Grafik weicht darin von der Grafik der Plattform ab, die
„keine Daten“ noch als drittes Prüfergebnis zeigt; sie folgt der Abstimmung vom 15.12.2026.

#### 1. Antragstellung

Die Einrichtung stellt beim zuständigen Landeskrebsregister einen [Antrag](antrag.html) auf Best-of-Daten. Als
Antragsparameter übermittelt sie unter anderem die Meldestellen und die Patienten-IDs, für die Daten angefordert werden.
Die Anfrage lässt sich über ICD-10-Codes und den Diagnosezeitraum weiter einschränken. Je nach Landesrecht wird ein
Antragstext angehängt, der den Antrag begründet.

#### 2. Antragsprüfung

Das LKR prüft, ob der Antrag genehmigt werden kann. Je nach Landesrecht geschieht das automatisiert oder manuell. Bei
automatisierter Prüfung liegt das Ergebnis in der Regel unmittelbar nach der Antragstellung vor. Den Fortschritt
verfolgt die Einrichtung über den [Antragsstatus](antragstatus.html).

Teil der Prüfung ist der **Behandlungskontext**. Er gilt als gegeben, wenn die Einrichtung
Meldungen zu der Person beigetragen hat. Nach der Abstimmung vom 15.12.2026 gilt dafür:

* **Automatisierte Prüfung:** Die große Mehrheit der Register prüft automatisiert. Aus Melder-ID und Patienten-ID des
  Melders lässt sich im Register die Person zuordnen; damit ist der Kontext hergestellt.
* **Manuelle Prüfung:** Einzelne Länder prüfen teilautomatisiert oder manuell. Dort trägt der Antragstext die
  Begründung.
* **Je Patient, nicht je Tumor:** Der Kontext betrifft immer die ganze Person. Ist er gegeben, liefert das Register
  alle Tumoren der Person, auch solche, zu denen die Einrichtung selbst nicht gemeldet hat. Ein Register, das einzelne
  Tumoren ausschließt, ist den Autoren nicht bekannt.
* **`Nur_bei_Fremdmeldung`** gehört nicht zu dieser Prüfung. Der Parameter filtert nur, für welche Patienten Daten
  geliefert werden (siehe [Best-of-Antrag](antrag.html#meldestellen-und-fremdmeldungen)).

#### 3. Datenexport

Wurde der Antrag genehmigt, exportiert das LKR die [Best-of-Daten](daten.html) für die Antragsparameter.

#### 4. Download

Nach der Genehmigung lädt die Einrichtung die Daten herunter. Liegen zum Datenstand des Downloads keine Daten für die
Antragsparameter vor, ist das Ergebnis leer. Die Daten sind bis zu einem festen Zeitpunkt verfügbar, den der
Antragsstatus nennt (`Datenabruf_moeglich_bis`). Bis dahin kann die Einrichtung mehrfach herunterladen; dabei sind
unterschiedliche Datenstände möglich.

Einen bestimmten Datenstand kann der Client nicht anfordern (Abstimmung vom 15.12.2026). Die Register arbeiten
unterschiedlich: Manche liefern tagesaktuell, andere berechnen den Best-of in festen Abständen, etwa monatlich oder
vierteljährlich, und liefern diesen Stand aus. Jeder Abruf liefert den dann aktuellen Stand als vollständige Sicht
(siehe [Best-of-Daten](daten.html#aktualisierung)). Das Element `Datenstand` nennt, wie aktuell die Datenbasis ist; ob
sich für einzelne Patienten etwas geändert hat, sagt es nicht.

{% capture op_landesrecht %}
Mehrere Schritte hängen vom Landesrecht ab: ob ein Antragstext Pflicht ist, ob die Prüfung automatisiert oder manuell
erfolgt und welche landesrechtlichen Hinweise mit dem Status kommen. Offen ist, wie ein Client vorab erfährt, was im
jeweiligen Land gilt, statt es erst an einer Fehlermeldung zu erkennen.

**Ergebnis der Abstimmung mit den Autoren der XML-Spezifikation (15.12.2026):**

* Einen eigenen Endpunkt zur Abfrage der landesspezifischen Regeln hat die Plattform für die erste Version bewusst
  verworfen. Die Schnittstelle wird zunächst nur in den Melderportalen eingesetzt; dort kennt die Oberfläche die
  Regeln des Landes.
* Die Unterschiede sind nicht fest. Sie können sich mit der Rechtslage ändern.
* Eine verbindliche Übersicht, welches Land was verlangt, gibt es nicht. Ob die Plattform dem Projekt vorhandene
  Unterlagen dazu bereitstellen kann, ist angefragt.

**Stand:** Wenn die Unterschiede maschinenlesbar werden, dann über das **CapabilityStatement** des Registers
(`GET /metadata`): ein Basis-CapabilityStatement im Leitfaden, das jedes Register über `imports`/`instantiates`
übernimmt, plus ein Landesprofil des Antrags in `supportedProfile` (z. B. mit `Antragstext` 1..1). Weil sich die
Regeln ändern können, muss ein Client sie zur Laufzeit abfragen können. ServiceRequest, `$validate` und
Activity-/PlanDefinition verfolgen wir nicht weiter; ein Questionnaire kommt nur für strukturierte Angaben zum
Antragstext in Betracht (siehe [Best-of-Antrag](antrag.html)).

**Noch offen:** Welche Angaben sich tatsächlich zwischen den Ländern unterscheiden. Bisher bekannt: Antragstext
Pflicht ja/nein, automatisierte oder manuelle Prüfung, Inhalt der landesrechtlichen Hinweise. Wir klären das anhand
der Unterlagen der Plattform, sobald sie vorliegen, und sonst mit den beiden am Projekt beteiligten Registern.

**Rückfallebene:** Lassen sich die Unterschiede nicht sauber im CapabilityStatement ausdrücken, beschreiben wir sie
nur in Prosa im Leitfaden. Die betroffenen Elemente (z. B. `Antragstext`) sind dann im Profil global optional, und das
Register meldet ein fehlendes Pflichtfeld über den Fehler `Fehlender Antragstext` (siehe
[Endpunkte](endpunkte.html)).
{% endcapture %}
{% include open-item.html titel="Landesrechtliche Unterschiede für den Client erkennbar machen" rueckfrage="xml-spec,projektteam" text=op_landesrecht %}

{% capture op_benachrichtigung %}
Bei manueller Prüfung kann zwischen Antrag und Genehmigung Zeit vergehen. Die Plattform-Spezifikation sieht dafür nur
das Abfragen des Status vor. Offen ist, ob der Leitfaden Vorgaben zum Abfrageintervall macht oder einen
Benachrichtigungsmechanismus vorsieht.

Mögliche Option, noch nicht entschieden: das **FHIR Asynchronous Request Pattern** (bekannt aus Bulk Data). Der Client
startet mit `Prefer: respond-async` und erhält `202 Accepted` mit `Content-Location` auf einen Status-Endpunkt. Beim
Abfragen antwortet der Server mit `202` und `Retry-After`, gibt also das Intervall vor; am Ende kommt `200` mit dem
Ergebnis bzw. einem Manifest. Einschränkungen:

* Das Muster ist für Minuten bis Stunden gedacht. Bei tagelanger manueller Prüfung liegt eine `Task` mit
  `businessStatus` als dauerhaftes Antragsobjekt näher.
* Fachliche Ausgänge passen nur bedingt: `ABGELEHNT` wäre ein Fehler (`4xx` mit `OperationOutcome`), `ABGELAUFEN`
  etwa `404` bzw. `410` auf der Status-URL.

Denkbarer Zuschnitt: `Task` für Antrag und Prüfung; nach `GENEHMIGT` läuft der Datenexport über das asynchrone Muster,
und `Task.output` verweist auf die Status-URL (siehe auch [Große Datenlieferungen](api.html)).

**Frage für den Workshop an die Hersteller:** Was ist in den Primärsystemen realistisch?

* Fragt das System den Status automatisch im Hintergrund ab, sodass ein vom Server vorgegebenes `Retry-After`
  überhaupt ausgewertet wird?
* Oder wird Antrag, Statusabfrage und Download ohnehin manuell durch einen Benutzer ausgelöst? Dann bringen
  `Retry-After` und ein Benachrichtigungsmechanismus wenig, und eine einfache Statusabfrage der `Task` genügt.
{% endcapture %}
{% include open-item.html titel="Abfrage oder Benachrichtigung bei Statusänderung" rueckfrage="hersteller" text=op_benachrichtigung %}
