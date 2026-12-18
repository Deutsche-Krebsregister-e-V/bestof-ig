{% comment %}
Quellen: docs/Authentifizierung und Verschlüsselung.md (in der Plattform "im Aufbau"), docs/Webservice.md,
docs/API-Endpunkte.md, docs/openapi.yaml. Das Konzept stammt aus der bundeseinheitlichen Melderportal-API und gilt auch für die
PVS-Deeplink-Spezifikation.
{% endcomment %}

Die Best-of-Schnittstelle der Plattform folgt dem Konzept für Authentifizierung und Verschlüsselung der
bundeseinheitlichen Melderportal-API. Dasselbe Konzept gilt für die PVS-Deeplink-Spezifikation. Die Beschreibung der
Plattform ist noch im Aufbau.

### Zugangsdaten im Quellsystem

Im Quellsystem der meldenden Einrichtung sind folgende Parameter hinterlegt:

| Parameter | Format | Zweck |
| --- | --- | --- |
| API-Key | 256 Bit als Base16-String | identifiziert den Benutzer |
| Melder-ID | alphanumerisch, max. 50 Zeichen | identifiziert den Melder bzw. Leistungserbringer |
| Portalschlüssel | 256 Bit als Base16-String | Zufallsschlüssel des Benutzers, mit dem der Payload verschlüsselt wird |
| Authentifizierungsschlüssel | 256 Bit als Base16-String | Zufallsschlüssel des Melders, aus dem per TOTP ein Einmalpasswort berechnet wird |
{: .grid}

### Authentifizierung

Ein Aufruf trägt ein Credentials-Objekt (JSON) aus API-Key, Melder-ID und Authentifizierungs-Token. Der API-Key
identifiziert den Benutzer, die Melder-ID den Melder; das Token macht die Authentifizierung vollständig.

Das Token wird mit TOTP (RFC 6238, HMAC-SHA-1, Zeitfenster 30 Sekunden, gekürzt auf 6 Zeichen) aus dem
Authentifizierungsschlüssel berechnet.

Beispiel ohne Verschlüsselung und ohne Base64-Kodierung:

```
#/{"apiKey": "8277e0910d750195b448797616e091ad", "melderId": "200221", "authToken": "123456"}
```

Beim Deeplink stehen die Credentials Base64-kodiert und verschlüsselt im ersten Pfadelement (`#/<Base64_Credentials>`).

### Verschlüsselung

Die Plattform setzt AES für die symmetrische und RSA für die asymmetrische Verschlüsselung ein. Bei hybrider
Verschlüsselung wird ein zufälliger AES-Schlüssel erzeugt, die Daten werden damit symmetrisch verschlüsselt und der
Schlüssel asymmetrisch mit dem öffentlichen RSA-Schlüssel der empfangenden Stelle. Es entstehen zwei Datenpakete:
der verschlüsselte Zufallsschlüssel und der damit verschlüsselte Datenblock.

Für die Anbindung eines Arzt-Informationssystems an die REST-Services genügt es laut Konzept, wenn das System die oben
genannten Geheimnisse kennt; dann reicht in der ersten Umsetzungsphase die symmetrische AES-Verschlüsselung.

Sämtliche Payloads der Best-of-Schnittstelle werden Ende-zu-Ende-verschlüsselt (siehe [API](api.html)).

### Stand der Arbeiten an der Plattform {#stand}

Das oben beschriebene Verfahren ist nicht endgültig. Nach der Abstimmung mit den Autoren der XML-Spezifikation am
15.12.2026 gilt:

* **Ende-zu-Ende-Verschlüsselung bleibt Ziel:** Antrag und Daten sollen zusätzlich zum Transport verschlüsselt werden.
* **Verfahren in Diskussion:** eine Containerverschlüsselung auf Basis von HPKE (Hybrid Public Key Encryption,
  RFC 9180), die Verschlüsselung, Authentifizierung und Signatur in einem Standard zusammenfasst. Sie legt sich nicht
  auf einzelne Algorithmen fest und lässt sich später auf andere Verfahren umstellen, etwa auf Post-Quanten-Verfahren.
  Entschieden ist das nicht.
* **Keine Trennung von Datenbeständen:** Landesrechtliche Vorgaben dazu spielen hier keine Rolle.
* **Offene Aufgaben der Umsetzung:** die Verwaltung der Zertifikate, die Verteilung an mehrere hundert Einrichtungen
  und der Nachweis, dass das Verfahren dem Stand der Technik entspricht.

### Offene Punkte

{% capture op_rest_auth %}
Das Konzept der Plattform (API-Key, Melder-ID, TOTP-Token) ist ausführlich nur für den Deeplink beschrieben; für die
REST-API sieht die OpenAPI lediglich einen Platzhalter vor. Für diesen Leitfaden ist das unerheblich, wenn die
FHIR-Schnittstelle ein etabliertes Verfahren nutzt (siehe Kasten zur Transportsicherheit). Aus der Quelle bleibt dann
nur eine fachliche Anforderung, die das Verfahren erfüllen muss: Jeder Aufruf muss erkennen lassen, welcher
**Benutzer** (bisher API-Key) für welchen **Melder** (bisher Melder-ID) handelt, denn davon hängen Zugriff auf
Anträge und Prüfung des Behandlungskontexts ab. Bei OAuth 2.0 wäre zu klären, ob der Melder als eigener Client, über
Scopes oder als Claim im Token abgebildet wird.
{% endcapture %}
{% include open-item.html titel="Authentifizierung: Benutzer und Melder erkennbar machen" rueckfrage="projektteam" text=op_rest_auth %}

{% capture op_hybrid %}
Ob die Plattform symmetrisch mit dem Portalschlüssel oder hybrid mit einem `RandomKey` verschlüsselt, ist zwischen
Konzept und OpenAPI widersprüchlich. Der Widerspruch erklärt sich daraus, dass das Verfahren überarbeitet wird (siehe
[Stand der Arbeiten an der Plattform](sicherheit.html#stand)); welche der beiden Fassungen gilt, ist damit nicht mehr die Frage.

Von den Autoren der XML-Spezifikation noch nicht beantwortet:

* Wie übergibt ein REST-Client Melder-ID und Authentifizierungs-Token?
* Wann wird das Konzept veröffentlicht, mit Verfahren und Schlüsselverteilung?

Für das Projektteam: FHIR kennt keine solche Payload-Verschlüsselung. Ob und wie die FHIR-Schnittstelle sie
übernimmt, ist im Kasten „Ende-zu-Ende-Verschlüsselung und FHIR“ auf der Seite [API](api.html) zu entscheiden. Bis
dahin prüfen alle Beteiligten HPKE als mögliches gemeinsames Verfahren und beobachten, welche Vorgaben zu
Verschlüsselungsstandards von anderer Stelle kommen, etwa vom GKV-Spitzenverband.
{% endcapture %}
{% include open-item.html titel="Payload-Verschlüsselung der Plattform" rueckfrage="xml-spec,projektteam" text=op_hybrid %}

{% capture op_empfehlung %}
Der Leitfaden soll mindestens eine Empfehlung zur Transportsicherheit geben. Zu entscheiden ist, ob er das Konzept
der Melderportal-API übernimmt oder für die direkte Anbindung etablierte Verfahren empfiehlt, etwa TLS mit
gegenseitiger Zertifikatsprüfung oder OAuth 2.0 (z. B. SMART Backend Services), und wie sich das mit dem
Schlüsselmanagement der Register verträgt.
{% endcapture %}
{% include open-item.html titel="Empfehlung zur Transportsicherheit" rueckfrage="projektteam" text=op_empfehlung %}
