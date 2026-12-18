# Datenmodell - Best of Datensatz Krebsregister v0.1.0

## Datenmodell

Die Best-of-Schnittstelle tauscht drei Datenobjekte aus. Die Seiten dieses Kapitels beschreiben sie auf Grundlage der XML-Schemata der Plattform § 65c (Vorabversion 0.1.0). Die FHIR-Profile für diese Datenobjekte entstehen im weiteren Verlauf der Spezifikationsphase; bis dahin dokumentieren die Seiten Struktur, Kardinalitäten und offene Punkte der Ausgangsspezifikation.

| | | | |
| :--- | :--- | :--- | :--- |
| [Best-of-Antrag](antrag.md) | Einrichtung → Krebsregister | Anforderung von Best-of-Daten mit einschränkenden Parametern | `Antrag` |
| [Best-of-Antragstatus](antragstatus.md) | Krebsregister → Einrichtung | Bearbeitungsstand eines oder mehrerer Anträge | `Menge_Antrag_Status` |
| [Best-of-Daten](daten.md) | Krebsregister → Einrichtung | Konsolidierte Daten zu Patient, Tumor und Ereignissen | `BestOf_Daten` |

| | |
| :--- | :--- |
| `oBDS_BestOf_Antrag_0.1.0.xsd` | `http://www.basisdatensatz.de/oBDS/XML/BestOf/Antrag` |
| `oBDS_BestOf_Menge_Antrag_Status_0.1.0.xsd` | `http://www.basisdatensatz.de/oBDS/XML/BestOf/MengeAntragStatus` |
| `oBDS_BO_2021.07_3.0.5_v0.1.0.xsd` | `http://www.basisdatensatz.de/oBDS/XML/BestOf/Daten` |

Alle drei Datenobjekte werden in der Plattform-Spezifikation Ende-zu-Ende-verschlüsselt übertragen, siehe [Authentifizierung und Verschlüsselung](sicherheit.md).

