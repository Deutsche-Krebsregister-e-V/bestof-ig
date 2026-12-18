# Offene Punkte - Best of Datensatz Krebsregister v0.1.0

## Offene Punkte

Offene Punkte und Annahmen stehen im Leitfaden als Kasten an der Stelle, an der sie wirken. Diese Seite sammelt alle Kästen beim Build automatisch; jeder Eintrag verlinkt auf seine Fundstelle.

Ein **offener Punkt** (roter Kasten) ist eine Frage, die vor einer Festlegung zu klären ist. Eine **Annahme** (gelber Kasten) ist eine Festlegung, mit der der Leitfaden arbeitet, die aber noch nicht bestätigt ist. Jeder Kasten wird als Issue geführt; fehlt die Nummer, ist das Issue noch nicht angelegt.

**17** offene Punkte und **2** Annahmen auf **8** Seiten, automatisch beim Build gesammelt (Stand Fri, Dec 18, 2026 10:18+0000).

### Offene Punkte

Fundstelle:
[Prozess und Akteure](prozess.md#op-landesrechtliche-unterschiede-für-den-client-erkennbar-machen)

Offener Punkt
Issue noch nicht angelegt
Landesrechtliche Unterschiede für den Client erkennbar machen
Rückfrage XML Spec
Rückfrage Projektteam

Mehrere Schritte hängen vom Landesrecht ab: ob ein Antragstext Pflicht ist, ob die Prüfung automatisiert oder manuell erfolgt und welche landesrechtlichen Hinweise mit dem Status kommen. Offen ist, wie ein Client vorab erfährt, was im jeweiligen Land gilt, statt es erst an einer Fehlermeldung zu erkennen.

**Ergebnis der Abstimmung mit den Autoren der XML-Spezifikation (15.12.2026):**

* Einen eigenen Endpunkt zur Abfrage der landesspezifischen Regeln hat die Plattform für die erste Version bewusst verworfen. Die Schnittstelle wird zunächst nur in den Melderportalen eingesetzt; dort kennt die Oberfläche die Regeln des Landes.
* Die Unterschiede sind nicht fest. Sie können sich mit der Rechtslage ändern.
* Eine verbindliche Übersicht, welches Land was verlangt, gibt es nicht. Ob die Plattform dem Projekt vorhandene Unterlagen dazu bereitstellen kann, ist angefragt.

**Stand:** Wenn die Unterschiede maschinenlesbar werden, dann über das **CapabilityStatement** des Registers (`GET /metadata`): ein Basis-CapabilityStatement im Leitfaden, das jedes Register über `imports`/`instantiates` übernimmt, plus ein Landesprofil des Antrags in `supportedProfile` (z. B. mit `Antragstext` 1..1). Weil sich die Regeln ändern können, muss ein Client sie zur Laufzeit abfragen können. ServiceRequest, `$validate` und Activity-/PlanDefinition verfolgen wir nicht weiter; ein Questionnaire kommt nur für strukturierte Angaben zum Antragstext in Betracht (siehe [Best-of-Antrag](antrag.md)).

**Noch offen:** Welche Angaben sich tatsächlich zwischen den Ländern unterscheiden. Bisher bekannt: Antragstext Pflicht ja/nein, automatisierte oder manuelle Prüfung, Inhalt der landesrechtlichen Hinweise. Wir klären das anhand der Unterlagen der Plattform, sobald sie vorliegen, und sonst mit den beiden am Projekt beteiligten Registern.

**Rückfallebene:** Lassen sich die Unterschiede nicht sauber im CapabilityStatement ausdrücken, beschreiben wir sie nur in Prosa im Leitfaden. Die betroffenen Elemente (z. B. `Antragstext`) sind dann im Profil global optional, und das Register meldet ein fehlendes Pflichtfeld über den Fehler `Fehlender Antragstext` (siehe [Endpunkte](endpunkte.md)).

Fundstelle:
[Prozess und Akteure](prozess.md#op-abfrage-oder-benachrichtigung-bei-statusänderung)

Offener Punkt
Issue noch nicht angelegt
Abfrage oder Benachrichtigung bei Statusänderung
Rückfrage Hersteller

Bei manueller Prüfung kann zwischen Antrag und Genehmigung Zeit vergehen. Die Plattform-Spezifikation sieht dafür nur das Abfragen des Status vor. Offen ist, ob der Leitfaden Vorgaben zum Abfrageintervall macht oder einen Benachrichtigungsmechanismus vorsieht.

Mögliche Option, noch nicht entschieden: das **FHIR Asynchronous Request Pattern** (bekannt aus Bulk Data). Der Client startet mit `Prefer: respond-async` und erhält `202 Accepted` mit `Content-Location` auf einen Status-Endpunkt. Beim Abfragen antwortet der Server mit `202` und `Retry-After`, gibt also das Intervall vor; am Ende kommt `200` mit dem Ergebnis bzw. einem Manifest. Einschränkungen:

* Das Muster ist für Minuten bis Stunden gedacht. Bei tagelanger manueller Prüfung liegt eine `Task` mit `businessStatus` als dauerhaftes Antragsobjekt näher.
* Fachliche Ausgänge passen nur bedingt: `ABGELEHNT` wäre ein Fehler (`4xx` mit `OperationOutcome`), `ABGELAUFEN` etwa `404` bzw. `410` auf der Status-URL.

Denkbarer Zuschnitt: `Task` für Antrag und Prüfung; nach `GENEHMIGT` läuft der Datenexport über das asynchrone Muster, und `Task.output` verweist auf die Status-URL (siehe auch [Große Datenlieferungen](api.md)).

**Frage für den Workshop an die Hersteller:** Was ist in den Primärsystemen realistisch?

* Fragt das System den Status automatisch im Hintergrund ab, sodass ein vom Server vorgegebenes `Retry-After` überhaupt ausgewertet wird?
* Oder wird Antrag, Statusabfrage und Download ohnehin manuell durch einen Benutzer ausgelöst? Dann bringen `Retry-After` und ein Benachrichtigungsmechanismus wenig, und eine einfache Statusabfrage der `Task` genügt.

Fundstelle:
[Best-of-Antrag](antrag.md#op-abgrenzung-von-einrichtung-und-meldestelle)

Offener Punkt
Issue noch nicht angelegt
Abgrenzung von Einrichtung und Meldestelle
Rückfrage Projektteam

Die Autoren der XML-Spezifikation haben geklärt, dass `Nur_bei_Fremdmeldung` einrichtungsfremde Datensätze meint (siehe [Meldestellen und Fremdmeldungen](antrag.md#meldestellen-und-fremdmeldungen)). Offen bleibt, was dabei als Einrichtung gilt:

* Die Register schneiden Meldestellen unterschiedlich zu. Ein Krankenhaus kann je nach Land eine einzige oder viele Meldestellen haben, etwa eine je Abteilung.
* Woran erkennt das Register, welche Meldestellen zu derselben Einrichtung gehören? Davon hängt ab, welche Meldungen als fremd zählen.
* Dass der Filter je Patient greift, ist bisher nur für einzelne Register bestätigt; andere können es anders handhaben.

Zu klären mit den beiden am Projekt beteiligten Registern.

Fundstelle:
[Best-of-Antrag](antrag.md#op-form-des-antragstexts)

Offener Punkt
Issue noch nicht angelegt
Form des Antragstexts
Rückfrage Projektteam

**Ergebnis der Abstimmung mit den Autoren der XML-Spezifikation (15.12.2026):**

* Der Antragstext bleibt in der ersten Version der Plattform ein Freitext. Die Obergrenze von 10.000 Zeichen ist eine technische Grenze.
* Register können im Freitext strukturierte Angaben verlangen. Eine gemeinsame Struktur gibt es nicht; ein Versuch, den Inhalt unter den Registern abzustimmen, kam nicht zum Abschluss.
* Ein Schlüssel-Wert-Format ist für die erste Version nicht vorgesehen und frühestens für eine spätere zu erwarten.
* Bei manueller Prüfung stützen sich Register häufig auf schriftliche Nachweise außerhalb der Schnittstelle. Wie viel ein formalisierter Fragebogen dort nützt, ist deshalb offen.

**Offen für den Leitfaden:** Für eine maschinelle Antragstellung aus dem Tumordokumentationssystem ist ein Freitext, dessen Inhalt je Land variiert, schwer zu befüllen. In FHIR wäre der Antragstext ein String-Input des Antrags. Zu entscheiden ist, ob der Leitfaden daneben optional eine QuestionnaireResponse vorsieht, deren Questionnaire das jeweilige Register festlegt. Im Termin wurde diese Option befürwortet; die Beratung im Projektteam steht aus (siehe auch den Kasten zu landesrechtlichen Unterschieden auf der Seite [Prozess](prozess.md)).

Fundstelle:
[Best-of-Antragstatus](antragstatus.md#op-verhalten-nach-ablauf)

Offener Punkt
Issue noch nicht angelegt
Verhalten nach Ablauf
Rückfrage Projektteam

Nach Ablauf ist für den Client nur das Verhalten der FHIR-Schnittstelle relevant; was das Register intern mit den exportierten Daten macht, ist nicht Gegenstand dieses Leitfadens. Festzulegen ist:

* wie der Abruf des Ergebnisses nach Ablauf antwortet; naheliegend ist `410 Gone` für das Ergebnis, während der Antrag mit dem Status `ABGELAUFEN` lesbar bleibt;
* dass für einen erneuten Abruf ein neuer Antrag nötig ist; eine Verlängerung sieht die Plattform nicht vor;
* wie lange Antrag und Status nach `ABGELAUFEN` abrufbar bleiben.

Fundstelle:
[Best-of-Daten](daten.md#op-register-ids-als-identifier-trotz-fehlender-stabilität)

Offener Punkt
Issue noch nicht angelegt
Register-IDs als Identifier trotz fehlender Stabilität
Rückfrage Projektteam

Nach der Abstimmung mit den Autoren der XML-Spezifikation sind die Register-IDs fachliche Kennungen, aber nicht garantiert stabil, und Zusammenführungen werden nicht signalisiert (siehe [Identifikatoren](daten.md#identifikatoren)). Für die FHIR-Abbildung heißt das, noch nicht entschieden:

* `Register_*_ID` (Patient, Tumor, OP, ST, SYST, Verlauf, Tumorkonferenz, Tod) werden als `identifier` mit einem System je Register und Typ geführt. Der Leitfaden muss dazusagen, dass sie sich zwischen Lieferungen ändern können.
* `Empfaenger_*_ID` sind die Kennungen des Kliniksystems: ebenfalls `identifier`, mit dem System des Empfängers, soweit geliefert.
* `Absender_ID`, `Antrag_ID` und `Melder/@ID` sind Identifier anderer Ressourcen (Organization, Task) und erscheinen als Referenzen.
* **Diagnose:** Die `Register_Tumor_ID` wird als fachlicher `identifier` an der Condition geführt (1:1 je Tumor).
* **Pathologie und Vitalstatus:** ohne eigenen Identifier; zugeordnet über die Referenz auf Tumor bzw. Patient und mit jeder Lieferung ersetzt.
* Technische IDs (`Resource.id`) werden nicht aus fachlichen IDs abgeleitet und tragen keine Fachlogik; innerhalb einer Lieferung genügen `urn:uuid`-Referenzen.
* Die bisher erwogenen Signale für Zusammenführungen (`Patient.link`, Provenance mit `entity.role = revision`, `identifier` mit `use = old`) entfallen, weil die Register die Information dafür nicht liefern.

Im Termin kam die Frage auf, ob Register bei einer geänderten Tumor-ID auf die frühere ID zurückverweisen sollten. Zu klären ist, ob das Projekt das als Empfehlung in seinen Abschlussbericht aufnimmt.

Fundstelle:
[Best-of-Daten](daten.md#op-ersetzung-früherer-lieferungen-beim-empfänger)

Offener Punkt
Issue noch nicht angelegt
Ersetzung früherer Lieferungen beim Empfänger
Rückfrage Projektteam
Rückfrage Hersteller

Eine neue Lieferung ersetzt die alte vollständig; eine Änderungshistorie gibt es nicht (siehe [Aktualisierung zwischen Lieferungen](daten.md#aktualisierung)). Der bisherige Vorschlag, Änderungen je Ressource als Provenance mit `CREATE`, `UPDATE` und `DELETE` auszuliefern, entfällt damit. Für den Leitfaden bleibt festzulegen, was „ersetzen“ beim Empfänger heißt:

* Worauf bezieht sich die Ersetzung, wenn zwei Anträge unterschiedliche Filter haben: auf den Antrag, auf den einzelnen Patienten oder auf alles, was der Empfänger von diesem Register hält?
* Wie geht der Empfänger mit einem Patienten um, der in einer früheren Lieferung enthalten war und in der neuen fehlt?
* Soll der Leitfaden dazu Vorgaben machen oder nur Hinweise für die Hersteller geben?

Fundstelle:
[Best-of-Daten](daten.md#op-herkunft-je-ereignis-als-provenance)

Offener Punkt
Issue noch nicht angelegt
Herkunft je Ereignis als Provenance
Rückfrage Projektteam

Die Herkunft wird je Ereignis über `Menge_Meldung` geliefert (siehe [Herkunft der Angaben](daten.md#herkunft)). Für die FHIR-Abbildung liegt Provenance nahe: `target` ist die Ressource des Ereignisses, `agent` der beitragende Melder. Weil der Inhalt je Land von einer Kennung über einen Namen bis zur Pseudo-ID reicht, müsste das Profil offen bleiben, etwa mit `agent.who` als Referenz auf eine Organization oder nur mit `display`. Zu entscheiden ist, ob der Leitfaden ein solches offenes Provenance-Profil vorsieht und wie er Pseudo-IDs im Sinne von „anderer Melder“ abbildet.

Fundstelle:
[API](api.md#op-ende-zu-ende-verschlüsselung-und-fhir)

Offener Punkt
Issue noch nicht angelegt
Ende-zu-Ende-Verschlüsselung und FHIR
Rückfrage Projektteam

Die Plattform-Spezifikation überträgt verschlüsselte XML-Dokumente als `application/octet-stream`. Eine FHIR-API arbeitet mit `application/fhir+json` bzw. `application/fhir+xml` und Transportverschlüsselung (TLS). Zu entscheiden ist, ob die FHIR-API die zusätzliche Payload-Verschlüsselung übernimmt, wie sie dann mit FHIR-Content-Types und Validierung zusammenspielt, oder ob die Transportsicherheit sie ersetzt.

**Stand der Plattform (Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026):**

* Die Ende-zu-Ende-Verschlüsselung für Antrag und Daten soll bleiben. Das Verfahren ist in Arbeit und nicht festgelegt (siehe [Authentifizierung und Verschlüsselung](sicherheit.md#stand)).
* Landesrechtliche Vorgaben zur Trennung von Datenbeständen spielen für diese Schnittstelle keine Rolle.
* Was die Einrichtung hinter ihrem Endpunkt mit den Daten macht, liegt in ihrer Verantwortung.

**Option für die Pilotumsetzung:** zwei FHIR-Endpunkte. Ein von außen erreichbarer Endpunkt nimmt die verschlüsselte Lieferung als `Binary` entgegen; nach dem Entschlüsseln stehen die einzelnen Ressourcen auf einem internen FHIR-Server der Einrichtung bereit. Validierung und FHIR-Content-Types greifen dann erst intern. Dazu soll ein Konzept als Empfehlung für die Pilotumsetzung entstehen.

Fundstelle:
[API](api.md#op-große-datenlieferungen)

Offener Punkt
Issue noch nicht angelegt
Große Datenlieferungen
Rückfrage Projektteam

Die Größe „500 MB und mehr“ stammt aus der Plattform-Spezifikation (Webservice-Beschreibung und OpenAPI) und begründet dort die Empfehlung zum Rate Limiting. Nach der Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026 steht fest:

* Anträge ohne Patientenfilter sind nicht ausgeschlossen. Der Abzug aller Patienten einer Meldestelle gehört damit zum Umfang der Schnittstelle.
* Für große Lieferungen denkt die Plattform an eine asynchrone Übertragung bzw. an Streaming.

Ein Hinweis auf Paging genügt im Leitfaden also nicht. FHIR setzt keine Größengrenze für Bundles; die Grenzen sind praktisch (Speicher beim Parsen, Validierung, Timeouts, Proxies). Etablierte Muster sind Paging (`Bundle.link` mit `next`, `_count`), der Abruf je Patient (z. B. `$everything`) und der asynchrone Export nach dem Muster von FHIR Bulk Data mit NDJSON. Beim asynchronen Export verweist das Manifest auf mehrere NDJSON-Dateien; zugleich gibt der Server über `Retry-After` das Abfrageintervall vor (siehe [Prozess und Akteure](prozess.md), Kasten zu Abfrage oder Benachrichtigung).

Zu entscheiden ist, ob der Leitfaden den asynchronen Export für alle Abrufe vorsieht oder nur oberhalb einer Schwelle, und wie er sich mit der Ende-zu-Ende-Verschlüsselung verträgt.

Fundstelle:
[API](api.md#op-versionierung-in-fhir)

Offener Punkt
Issue noch nicht angelegt
Versionierung in FHIR
Rückfrage Projektteam

Die Plattform versioniert die API im Pfad (`…/bestof/v1`) und die Payloads über `Schema_Version`. In FHIR übernehmen das vorhandene Mechanismen; ein `/v1` im Pfad entfällt:

* **API-Version:** FHIR-Version (R4) und Version dieses Leitfadens, ausgewiesen im CapabilityStatement des Registers (`fhirVersion`, `implementationGuide`), optional zusätzlich im MIME-Typ (`fhirVersion=4.0`).
* **Schema_Version:** wird zur Profilversion, angegeben über `meta.profile` mit versionierter Canonical (`…|0.1.0`).

Offen ist nur, ob eine Lieferung erkennbar machen muss, auf welchem oBDS-Stand sie beruht (derzeit 3.0.5). Falls ja, gehört das in die Version bzw. die Profilbeschreibung dieses Leitfadens, sonst entfällt es.

Fundstelle:
[API-Endpunkte](endpunkte.md#op-abbildung-der-endpunkte-auf-fhir-interaktionen)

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

Fundstelle:
[API-Endpunkte](endpunkte.md#op-fehlermeldungen-als-operationoutcome)

Offener Punkt
Issue noch nicht angelegt
Fehlermeldungen als OperationOutcome
Rückfrage Projektteam

Die Plattform meldet Fehler über HTTP-Status und den Header `X-Cause` mit festen deutschen Fehlertexten. In FHIR übernimmt das `OperationOutcome` im Body; `X-Cause` entfällt.

Zu klären ist, wie verbindlich die Fehlertexte sind. Vorschlag: Maßgeblich ist der Code, nicht der Text. Der Leitfaden legt HTTP-Status und `OperationOutcome.issue.code` fest (FHIR-Standard, z. B. `invalid`, `not-found`, `processing`); wo der Client fachliche Fälle unterscheiden muss (z. B. negatives Zeitfenster, unbekannter Status), zusätzlich einen Code in `issue.details.coding`. `issue.details.text` und `issue.diagnostics` bleiben dem Server überlassen, etwa die Standardmeldungen seiner FHIR-Implementierung. Offen ist, für welche Fälle eigene Codes nötig sind und welche Fehler bei der FHIR-Abbildung wegfallen (etwa Entschlüsselungsfehler, falls die Payload-Verschlüsselung entfällt).

Dazu gehört der Abruf ohne Treffer: Weil `KEINE_DATEN` als Status entfallen soll (siehe [Statusübergänge](antragstatus.md#statusuebergaenge)), ist festzulegen, ob der Abruf dann ein leeres Bundle liefert oder ein `OperationOutcome` mit eigenem Code.

Fundstelle:
[Authentifizierung und Verschlüsselung](sicherheit.md#op-authentifizierung-benutzer-und-melder-erkennbar-machen)

Offener Punkt
Issue noch nicht angelegt
Authentifizierung: Benutzer und Melder erkennbar machen
Rückfrage Projektteam

Das Konzept der Plattform (API-Key, Melder-ID, TOTP-Token) ist ausführlich nur für den Deeplink beschrieben; für die REST-API sieht die OpenAPI lediglich einen Platzhalter vor. Für diesen Leitfaden ist das unerheblich, wenn die FHIR-Schnittstelle ein etabliertes Verfahren nutzt (siehe Kasten zur Transportsicherheit). Aus der Quelle bleibt dann nur eine fachliche Anforderung, die das Verfahren erfüllen muss: Jeder Aufruf muss erkennen lassen, welcher **Benutzer** (bisher API-Key) für welchen **Melder** (bisher Melder-ID) handelt, denn davon hängen Zugriff auf Anträge und Prüfung des Behandlungskontexts ab. Bei OAuth 2.0 wäre zu klären, ob der Melder als eigener Client, über Scopes oder als Claim im Token abgebildet wird.

Fundstelle:
[Authentifizierung und Verschlüsselung](sicherheit.md#op-payload-verschlüsselung-der-plattform)

Offener Punkt
Issue noch nicht angelegt
Payload-Verschlüsselung der Plattform
Rückfrage XML Spec
Rückfrage Projektteam

Ob die Plattform symmetrisch mit dem Portalschlüssel oder hybrid mit einem `RandomKey` verschlüsselt, ist zwischen Konzept und OpenAPI widersprüchlich. Der Widerspruch erklärt sich daraus, dass das Verfahren überarbeitet wird (siehe [Stand der Arbeiten an der Plattform](sicherheit.md#stand)); welche der beiden Fassungen gilt, ist damit nicht mehr die Frage.

Von den Autoren der XML-Spezifikation noch nicht beantwortet:

* Wie übergibt ein REST-Client Melder-ID und Authentifizierungs-Token?
* Wann wird das Konzept veröffentlicht, mit Verfahren und Schlüsselverteilung?

Für das Projektteam: FHIR kennt keine solche Payload-Verschlüsselung. Ob und wie die FHIR-Schnittstelle sie übernimmt, ist im Kasten „Ende-zu-Ende-Verschlüsselung und FHIR“ auf der Seite [API](api.md) zu entscheiden. Bis dahin prüfen alle Beteiligten HPKE als mögliches gemeinsames Verfahren und beobachten, welche Vorgaben zu Verschlüsselungsstandards von anderer Stelle kommen, etwa vom GKV-Spitzenverband.

Fundstelle:
[Authentifizierung und Verschlüsselung](sicherheit.md#op-empfehlung-zur-transportsicherheit)

Offener Punkt
Issue noch nicht angelegt
Empfehlung zur Transportsicherheit
Rückfrage Projektteam

Der Leitfaden soll mindestens eine Empfehlung zur Transportsicherheit geben. Zu entscheiden ist, ob er das Konzept der Melderportal-API übernimmt oder für die direkte Anbindung etablierte Verfahren empfiehlt, etwa TLS mit gegenseitiger Zertifikatsprüfung oder OAuth 2.0 (z. B. SMART Backend Services), und wie sich das mit dem Schlüsselmanagement der Register verträgt.

Fundstelle:
[Abgleich mit anderen Spezifikationen](abgleich.md#op-basis-der-fhir-profile)

Offener Punkt
Issue noch nicht angelegt
Basis der FHIR-Profile
Rückfrage Projektteam

Vor dem ersten Profil ist zu prüfen, ob die Profile dieses Leitfadens auf bestehenden FHIR-Repräsentationen des oBDS aufbauen, etwa dem Modul Onkologie des Kerndatensatzes der Medizininformatik-Initiative oder Mappings wie obds-to-fhir.

### Annahmen

Fundstelle:
[Best-of-Antrag](antrag.md#op-icd-10-gm-mit-version)

Annahme (nicht bestätigt)
Issue noch nicht angelegt
ICD-10-GM mit Version
Rückfrage Projektteam

Im Antragsfilter werden ICD-10-Codes ohne Version übertragen und nur per Muster geprüft; ungültige Codes werden stillschweigend ignoriert. In den [Best-of-Daten](daten.md) trägt dagegen jeder Primärtumor Code **und** Version, und das Schema erlaubt dort ICD-10-GM wie ICD-10-WHO (`10 20xx GM`, `10 20xx WHO` oder `Sonstige`).

**Entscheidung für FHIR:** Binding auf `http://fhir.de/CodeSystem/bfarm/icd-10-gm`, `Coding.system` und `Coding.version` jeweils 1..1. Das gilt für den Antragsfilter wie für die Diagnose in den Best-of-Daten und passt zum Modul Onkologie der Medizininformatik-Initiative.

**Annahme:** Zu jedem Tumor sind immer ein ICD-10-GM-Code und seine Version bekannt. Kodierungen in ICD-10-WHO oder `Sonstige` berücksichtigt der Leitfaden nicht.

Fundstelle:
[Best-of-Antrag](antrag.md#op-wiederholte-antragstellung)

Annahme (nicht bestätigt)
Issue noch nicht angelegt
Wiederholte Antragstellung
Rückfrage Projektteam

Die Antrags-ID vergibt das Register. Sendet ein Client einen Antrag nach einem Timeout erneut, entstünde ein zweiter Antrag. Die Plattform sieht dagegen keinen Schutz vor (Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026): Ein Client kann denselben Antrag beliebig oft senden, auch nach einer Ablehnung, und erhält jedes Mal eine neue Antrags-ID. Die Autoren wollen eine Empfehlung zum Schutz vor massenhaft gestellten Anträgen in ihre Spezifikation aufnehmen. Der Leitfaden arbeitet bis zur Abstimmung im Projektteam mit folgender Annahme:

* **Client-Kennung:** Der Client vergibt je Antrag eine eigene UUIDv4 als zusätzlichen Identifier (in FHIR z. B. `Task.identifier` mit dem System des Clients). Die Antrags-ID des Registers bleibt die führende ID.
* **Idempotente Anlage:** Antragstellung als Conditional Create (`If-None-Exist: identifier=<system>|<uuid>`). Kommt dieselbe Kennung vom selben Benutzer erneut, legt das Register keinen zweiten Antrag an und antwortet mit `200` und dem bestehenden Antrag samt aktuellem Status statt mit `201`.
* **Abweichender Inhalt:** Gleiche Kennung mit anderen Parametern führt zu `422` mit eigenem Fehlertext, z. B. `Kennung bereits mit anderem Antrag verwendet`.
* **Aufbewahrung:** Das Register kennt die Kennung mindestens so lange, wie der Antrag abrufbar ist.

