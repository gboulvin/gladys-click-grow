# Click & Grow

Überwache deine Click & Grow Smart Gardens in Gladys: Wasserstand und Pflanzenlicht.

## Installation

Öffne in Gladys **Integrationen** und den Store für externe Integrationen, suche **Click & Grow** und klicke auf **Installieren**. Warte, bis der Container gestartet ist.

## Konfiguration

Öffne den Tab **Konfiguration** und gib E-Mail und Passwort deines Click & Grow Kontos ein. Optional: das Aktualisierungsintervall (mindestens 60 s, standardmäßig 300 s) und die Schwelle für niedrigen Wasserstand (standardmäßig 20 %). Speichern, dann **Verbindung testen**. Die Integration spricht nur mit der Click & Grow Cloud (keine lokale Verbindung).

## Nutzung

Jeder Garten des Kontos erscheint als Gerät mit zwei Merkmalen: **Wasserstand** (%) und **Pflanzenlicht** (an/aus, nur lesbar). Füge sie deinen Dashboards und Szenen hinzu.

## Szenen und Dashboards

Auslöser: **Wasserstand niedrig** (der Stand hat die Schwelle erreicht) und **Wasser aufgefüllt** (er liegt wieder darüber), mit Gartenname und Stand als Variablen. Aktion: **Gärten aktualisieren**, mit den Ausgaben _gardens_ und _low_water_. Widget: **Gärten**, mit Wasseranzeige und Licht von bis zu 3 Gärten und einem Aktualisieren-Knopf.

## Hilfe

Eine Frage oder ein Problem? Frag im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-click-grow/issues).
