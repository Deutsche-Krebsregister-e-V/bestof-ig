
{% comment %} Die Seiten liegen wegen i18n unter /de, die Download-Dateien im Output-Root (der Publisher kopiert nur assets/ in die Sprachordner). Daher ../ wie z.B. im IPS IG. {% endcomment %}
{% assign excludexml = site.data.info.excludexml | downcase | slice: 0 %}
{% assign excludejson = site.data.info.excludejson | downcase | slice: 0 %}
{% assign excludettl = site.data.info.excludettl | downcase | slice: 0 %}

Die IG-Artefakte stehen zusätzlich zur Dokumentform in maschinenlesbarer, versionierter Fassung bereit:
als NPM-Paket unten und als publizierte IG-Fassung.

### Paketdatei

Die folgende Paketdatei ist ein NPM-Paket, wie es von vielen FHIR-Tools verarbeitet werden kann. Es enthält u.a. alle Terminologien, Profile, Erweiterungen und eine Liste der Seiten und URLs, die in dieser Version des Implementation Guide definiert werden.

- [Package (komprimierter Ordner)](../package.tgz){::download="true"}

### Herunterladbare Kopie des Implementation Guide

Eine Version dieses Implementation Guide, die auch lokal betrachtet werden kann, steht als ZIP-Datei bereit:

- [Herunterladbare Kopie (komprimierter Ordner)](../full-ig.zip){::download="true"}

{% comment %}
Die Abschnitte "Artefakt-Definitionen" und "Beispiele" erst einkommentieren, sobald der IG Profile bzw. Beispiele
enthält. Ohne Ressourcen erzeugt der Publisher die ZIP-Dateien nicht, und der Linkcheck meldet Fehler.

### Artefakt-Definitionen

Alle Profile, Erweiterungen und Terminologien dieses Implementation Guide:

{% unless excludexml == 'y' %}- [XML (komprimierter Ordner)](../definitions.xml.zip)
{% endunless %}{% unless excludejson == 'y' %}- [JSON (komprimierter Ordner)](../definitions.json.zip)
{% endunless %}{% unless excludettl == 'y' %}- [Turtle (komprimierter Ordner)](../definitions.ttl.zip)
{% endunless %}

### Beispiele

Alle Beispiele in diesem Implementation Guide:

{% unless excludexml == 'y' %}- [XML (komprimierter Ordner)](../examples.xml.zip)
{% endunless %}{% unless excludejson == 'y' %}- [JSON (komprimierter Ordner)](../examples.json.zip)
{% endunless %}{% unless excludettl == 'y' %}- [Turtle (komprimierter Ordner)](../examples.ttl.zip)
{% endunless %}

{% endcomment %}

### Konsolidierte CSV- und Excel-Darstellungen der Profile

Alle Profildaten dieses Implementation Guide in einer einzigen CSV- bzw. Excel-Datei, z.B. um Elementeigenschaften profilübergreifend in einer Tabelle zu prüfen:

- [CSV (komprimierter Ordner)](../csvs.zip)
- [Excel (komprimierter Ordner)](../excels.zip)
