# Italienisch A1 – Karteikarten

Eine kleine, werbefreie Karteikarten-App zum Lernen der wichtigsten italienischen A1-Vokabeln. Läuft komplett offline im Browser, kein Build-Schritt, keine Abhängigkeiten.

## Inhalt

- 100 Kernvokabeln: 35 Nomen, 35 Verben (mit Presente-Konjugation), 30 Adjektive
- Wochentage (7)
- Zahlen 1–100
- Begrüßung & Höflichkeit (16)
- Familie & Personen (16)
- Fragewörter (8)
- Monate & Jahreszeiten (16)

Vorderseite = deutscher Begriff, Rückseite (nach Antippen) = italienischer Begriff. Bei Verben lässt sich zusätzlich die Presente-Konjugation (io/tu/lui-lei/noi/voi/loro) einblenden.

## Auf dem iPad/iPhone benutzen

Diese App ist eine PWA (Progressive Web App) und muss über `http://` oder `https://` geladen werden (nicht per Doppelklick auf die Datei), damit Offline-Caching und "Zum Home-Bildschirm" funktionieren.

**Option A – GitHub Pages (empfohlen, dauerhaft erreichbar):**

Die App wird bei jedem Push auf `main` automatisch per GitHub Actions deployt:

**https://uevin-h.github.io/italienisch-a1-flashcards/**

**Option B – lokal im selben WLAN testen:**
```bash
python3 -m http.server 8000
```
Dann auf dem iPad/iPhone im selben WLAN `http://<IP-des-Rechners>:8000` in Safari öffnen.

**Zum Home-Bildschirm hinzufügen:**
1. Seite in Safari öffnen.
2. Teilen-Symbol → "Zum Home-Bildschirm".
3. Ab jetzt startet die App im Vollbild wie eine native App, inkl. Offline-Nutzung.

## Bedienung

- **Karte antippen** → dreht sie um und zeigt die italienische Übersetzung.
- **Bei Verben**: Button "Konjugation anzeigen" zeigt die Presente-Formen.
- **✓ Gewusst / ✗ Nochmal üben**: merkt den Lernstand pro Karte (lokal auf dem Gerät gespeichert).
- **⚙️-Symbol**: Kategorien filtern, Modus "Alle Karten" vs. "Nur zu übende" wählen, Zufallsreihenfolge an/aus, Fortschritt zurücksetzen.
- **🔀**: mischt den aktuellen Kartenstapel neu.
