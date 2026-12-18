{% comment %}
Diese Seite darf selbst keine Kästen enthalten: open-item-summary.html überspringt die aufrufende Seite.
{% endcomment %}

Offene Punkte und Annahmen stehen im Leitfaden als Kasten an der Stelle, an der sie wirken. Diese Seite sammelt alle
Kästen beim Build automatisch; jeder Eintrag verlinkt auf seine Fundstelle.

Ein **offener Punkt** (roter Kasten) ist eine Frage, die vor einer Festlegung zu klären ist. Eine **Annahme** (gelber
Kasten) ist eine Festlegung, mit der der Leitfaden arbeitet, die aber noch nicht bestätigt ist. Jeder Kasten wird als
Issue geführt; fehlt die Nummer, ist das Issue noch nicht angelegt.

{% include open-item-summary.html %}
