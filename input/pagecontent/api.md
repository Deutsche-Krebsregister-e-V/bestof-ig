{% comment %}
Quellen: docs/Webservice.md, docs/API-Endpunkte.md, docs/Authentifizierung und Verschlüsselung.md, docs/openapi.yaml
{% endcomment %}

Die Best-of-Schnittstelle der Plattform § 65c ist als REST-API konzipiert. Dieses Kapitel beschreibt die
Ausgangsspezifikation und hält fest, was für eine FHIR-konforme API zu klären ist.

| Seite | Inhalt |
| --- | --- |
| [API-Endpunkte](endpunkte.html) | Antragstellung, Antragseinsicht, Antragsstatus, Datenabruf, Fehlerfälle |
| [Authentifizierung und Verschlüsselung](sicherheit.html) | Zugangsdaten, TOTP, Ende-zu-Ende-Verschlüsselung |
{: .grid}

### Allgemeine Festlegungen der Plattform-Spezifikation

* **Ende-zu-Ende-Verschlüsselung:** Sämtliche Payloads in Requests und Responses werden Ende-zu-Ende-verschlüsselt
  (`Content-Type: application/octet-stream`), siehe [Authentifizierung und Verschlüsselung](sicherheit.html).
* **Schemaprüfung:** Sender vor dem Verschlüsseln und Empfänger nach dem Entschlüsseln sollen den Payload gegen das
  Schema prüfen. Serverseitig ist die Prüfung Pflicht. Scheitert serverseitig die Entschlüsselung oder die
  Schemaprüfung, antwortet der Server mit `400 BAD REQUEST` und einem `X-Cause`-Header (siehe
  [Fehlerfälle](endpunkte.html#fehlerfaelle)).
* **Antrags-IDs** sind zufallsgenerierte UUIDv4 (RFC 9562).
* **Fehlercodes** in Headern verwenden die vereinbarten Fehlertexte. Dynamische Teile sind kurz zu halten, weil
  Webserver die Länge von HTTP-Headern begrenzen.
* **Überlastschutz:** Registerseitige Implementierungen sollen Vorkehrungen wie Rate Limiting gegen versehentliche oder
  vorsätzliche Überlastung treffen, zumal einzelne Datenlieferungen 500 MB und mehr umfassen können.
* **Versionierung:** Die Basis-URL enthält die API-Version: `https://<Krebsregister-URL>/bestof/<API-Version>`,
  Beispiel `v1`.

### Offene Punkte

{% capture op_fhirapi %}
Die Plattform-Spezifikation überträgt verschlüsselte XML-Dokumente als `application/octet-stream`. Eine FHIR-API
arbeitet mit `application/fhir+json` bzw. `application/fhir+xml` und Transportverschlüsselung (TLS). Zu entscheiden ist,
ob die FHIR-API die zusätzliche Payload-Verschlüsselung übernimmt, wie sie dann mit FHIR-Content-Types und
Validierung zusammenspielt, oder ob die Transportsicherheit sie ersetzt.

**Stand der Plattform (Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026):**

* Die Ende-zu-Ende-Verschlüsselung für Antrag und Daten soll bleiben. Das Verfahren ist in Arbeit und nicht
  festgelegt (siehe [Authentifizierung und Verschlüsselung](sicherheit.html#stand)).
* Landesrechtliche Vorgaben zur Trennung von Datenbeständen spielen für diese Schnittstelle keine Rolle.
* Was die Einrichtung hinter ihrem Endpunkt mit den Daten macht, liegt in ihrer Verantwortung.

**Option für die Pilotumsetzung:** zwei FHIR-Endpunkte. Ein von außen erreichbarer Endpunkt nimmt die verschlüsselte
Lieferung als `Binary` entgegen; nach dem Entschlüsseln stehen die einzelnen Ressourcen auf einem internen FHIR-Server
der Einrichtung bereit. Validierung und FHIR-Content-Types greifen dann erst intern. Dazu soll ein Konzept als
Empfehlung für die Pilotumsetzung entstehen.
{% endcapture %}
{% include open-item.html titel="Ende-zu-Ende-Verschlüsselung und FHIR" rueckfrage="projektteam" text=op_fhirapi %}

{% capture op_gross %}
Die Größe „500 MB und mehr“ stammt aus der Plattform-Spezifikation (Webservice-Beschreibung und OpenAPI) und begründet
dort die Empfehlung zum Rate Limiting. Nach der Abstimmung mit den Autoren der XML-Spezifikation am 15.12.2026 steht
fest:

* Anträge ohne Patientenfilter sind nicht ausgeschlossen. Der Abzug aller Patienten einer Meldestelle gehört damit
  zum Umfang der Schnittstelle.
* Für große Lieferungen denkt die Plattform an eine asynchrone Übertragung bzw. an Streaming.

Ein Hinweis auf Paging genügt im Leitfaden also nicht. FHIR setzt keine Größengrenze für Bundles; die Grenzen sind
praktisch (Speicher beim Parsen, Validierung, Timeouts, Proxies). Etablierte Muster sind Paging (`Bundle.link` mit
`next`, `_count`), der Abruf je Patient (z. B. `$everything`) und der asynchrone Export nach dem Muster von FHIR Bulk
Data mit NDJSON. Beim asynchronen Export verweist das Manifest auf mehrere NDJSON-Dateien; zugleich gibt der Server
über `Retry-After` das Abfrageintervall vor (siehe [Prozess und Akteure](prozess.html), Kasten zu Abfrage oder
Benachrichtigung).

Zu entscheiden ist, ob der Leitfaden den asynchronen Export für alle Abrufe vorsieht oder nur oberhalb einer
Schwelle, und wie er sich mit der Ende-zu-Ende-Verschlüsselung verträgt.
{% endcapture %}
{% include open-item.html titel="Große Datenlieferungen" rueckfrage="projektteam" text=op_gross %}

{% capture op_version %}
Die Plattform versioniert die API im Pfad (`…/bestof/v1`) und die Payloads über `Schema_Version`. In FHIR übernehmen
das vorhandene Mechanismen; ein `/v1` im Pfad entfällt:

* **API-Version:** FHIR-Version (R4) und Version dieses Leitfadens, ausgewiesen im CapabilityStatement des Registers
  (`fhirVersion`, `implementationGuide`), optional zusätzlich im MIME-Typ (`fhirVersion=4.0`).
* **Schema_Version:** wird zur Profilversion, angegeben über `meta.profile` mit versionierter Canonical (`…|0.1.0`).

Offen ist nur, ob eine Lieferung erkennbar machen muss, auf welchem oBDS-Stand sie beruht (derzeit 3.0.5). Falls ja,
gehört das in die Version bzw. die Profilbeschreibung dieses Leitfadens, sonst entfällt es.
{% endcapture %}
{% include open-item.html titel="Versionierung in FHIR" rueckfrage="projektteam" text=op_version %}
