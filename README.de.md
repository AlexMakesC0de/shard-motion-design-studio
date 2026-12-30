<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**Ein kostenloses Studio, um Filme mit KI-Videomodellen zu machen. Es läuft auf deinem Computer und zeigt den Preis, bevor es etwas erzeugt.**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS](https://img.shields.io/badge/platform-macOS-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · **Deutsch**

<sub>Dies ist eine Übersetzung. Bei Abweichungen gilt die englische Fassung, <a href="README.md">README.md</a>.</sub>

[Website](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [Kostenlos ausprobieren](#kostenlos-ausprobieren) · [Was kostenlos ist und was Geld kostet](#was-kostenlos-ist-und-was-geld-kostet) · [Schnellstart](#schnellstart) · [Stand der Funktionen (Englisch)](README.md#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="Der Shard-Trailer: Eine Malerin auf einer Wiese, ein Ninja, ein Schmied und ein Pilot sprechen je einen Teil eines Satzes, dann erscheint das Shard-Logo über den Wolken" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">Mit Ton ansehen (19 Sekunden).</a></b> In Shard aus vier Einstellungen mit Seedance 2.5 gemacht. Die vier Takes im Schnitt haben 4,48 $ gekostet, mit den weggelassenen Entwürfen 6,72 $.</sub></p>

Shard ist ein Web-Studio, ein Kommandozeilenwerkzeug und ein MCP-Server, die sich dieselben Filme, dieselbe Bibliothek und dieselben Ausgabenlimits teilen. Du planst einen Film Einstellung für Einstellung, erzeugst ihn und schneidest ihn selbst, oder du lässt das Claude Code oder Codex machen.

Shard schickt die Aufträge an [kie.ai](https://kie.ai). Dort erreichst du mit einem API-Schlüssel Seedance, Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno und weitere. Viele dieser Modelle gibt es auch über [WaveSpeed](https://wavespeed.ai) und [OpenRouter](https://openrouter.ai). Ein Schlüssel reicht für den Anfang. Am bequemsten ist es mit allen, denn dann schickt Shard jeden Auftrag an den günstigsten Dienst und nimmt den nächsten, wenn einer einen Auftrag nicht annimmt. Shard ist kostenlos. Zum Erzeugen brauchst du Guthaben bei mindestens einem dieser Dienste und bezahlst ihn für das, was du machst.

Entwickelt wird es auf macOS. Die Tests laufen auch unter Linux und, bis auf einige, die Unix-Werkzeuge oder Dateilinks brauchen, unter Windows, aber bisher hat niemand gemeldet, dort einen ganzen Film gemacht zu haben.

## Kostenlos ausprobieren

Ein Befehl fügt Shards Skill für Launch-Videos zu Claude Code, Codex oder einem anderen Agenten hinzu. Du brauchst Node 22 oder neuer und git. Es gibt keinen API-Schlüssel, und es kostet nichts.

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

Öffne dein Projekt im Agenten und schreib:

> Mach ein Launch-Video für dieses Projekt.

Der Agent liest das Projekt, schreibt die Szenen, zeigt dir von jeder ein Bild und rendert ein MP4 auf deinem Computer. Wörter, Zahlen, Screenshots und Logo werden im Code gezeichnet und erscheinen deshalb genau so, wie du sie angegeben hast.

<p align="center"><img src="docs/images/product/launch-video.webp" alt="Ein Launch-Video für Shard, mit dem Skill gemacht" width="100%"><br><sub>Shards eigenes Launch-Video, mit diesem Skill aus sechs Szenen gemacht. Es hat nichts gekostet.</sub></p>

Beim ersten Mal wird der Renderer heruntergeladen. Das dauert ein paar Minuten und braucht etwa 700 MB. Er nutzt [Remotion](https://www.remotion.dev/docs/license), das für Einzelpersonen und Firmen mit bis zu drei Personen kostenlos ist.

Wenn du auch Filme mit KI-Videomodellen machen willst, richte [das ganze Studio](#schnellstart) ein.

## Ein Rundgang

<p align="center"><img src="docs/images/product/demo.gif" alt="Ein Rundgang durch das Shard-Studio" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video"><br><b>Video.</b> Wähle einen Look, füge Referenzen aus deiner Bibliothek hinzu und sieh den Preis, bevor du erzeugst.</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers"><br><b>AI Influencers.</b> Baue ein Gesicht aus wenigen Angaben und dann ein Figurenblatt, das die Person in jeder Einstellung gleich hält.</td>
  </tr>
</table>

- **Films.** Schreib ein Briefing, plane die Einstellungen, mach ein Storyboard aus Standbildern, erzeuge jede Einstellung, prüfe die Takes und schneide das Ergebnis.
- **Library.** Speichere Figuren, Produkte und Orte und verwende sie in jeder Einstellung wieder.
- **Openjutsu** (Beta). Tausche eine Person, ein Outfit, einen Gegenstand oder den Hintergrund in einem Clip aus.
- **Skills.** Bewahre deine liebsten Agent-Skills an einem Ort auf und nutze sie als Slash-Befehle, als MCP-Prompts oder im Studio.
- **Grafik.** Titel, Logos und Zahlen werden mit Remotion im Code gezeichnet und erscheinen genau wie geschrieben.

Es gibt 17 Looks. Jeder legt Kamera, Licht, Farbe, Tempo und Ton einer Einstellung fest, für jedes Videomodell.

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel" width="24%">
</p>

[Alle 17 Vorschaubilder ansehen](docs/images/looks). Shard enthält außerdem zehn Anzeigenvorlagen aus Chases ursprünglichem Skill, für die [eigene Bedingungen](#lizenz) gelten.

## Was kostenlos ist und was Geld kostet

Bilder, Videos, Musik und ElevenLabs-Stimmen kommen von kostenpflichtigen Modellen über kie. Shard berechnet den Preis jedes Auftrags vor dem Senden und prüft ihn gegen dein Tageslimit und dein optionales Limit pro Auftrag. Das gilt im Studio, in der Kommandozeile und wenn ein Agent darum bittet.

Diese Teile kosten nichts:

- **Planen.** Briefings, Einstellungspläne, die Prüfung, Szenen-Prompts und Preisangaben.
- **Die Planungs-KI des Studios.** Nutze dein ChatGPT-Abo über Codex oder ein Modell auf deinem Computer über Ollama oder LM Studio. Mit einem API-Schlüssel berechnet dir der Anbieter jede Nachricht.
- **Figurenblätter.** Die Bibliothek schreibt einen ChatGPT-Prompt. Du machst das Bild dort und legst es wieder ab.
- **Stimmen für Figuren.** Nimm deine eigene Aufnahme oder [VoiceStudio](https://github.com/debpalash/VoiceStudio), eine kostenlose App, die auf deinem Computer läuft.
- **Fertigstellen.** Einstellungen verbinden, Musik mischen, Untertitel, Lautheit, andere Seitenverhältnisse und im Code gezeichnete Grafik, mit ffmpeg und Remotion.

## Schnellstart

Du brauchst **Node 22 oder neuer**. Einen **kie.ai-API-Schlüssel** brauchst du nur zum Erzeugen und ffmpeg nur zum Fertigstellen. Die erste Seite des Studios zeigt, was noch fehlt und wie du es hinzufügst. [docs/setup.md](docs/setup.md) (Englisch) erklärt jeden Schritt, auch mit den Befehlen für Windows.

1. **Hol dir den Code und installiere die Werkzeuge.** Der Installer legt `kie` in deinen PATH, verlinkt die Skills in Claude Code, Codex und Kimi, sofern installiert, und registriert den MCP-Server.

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run zeigt vorab, was geändert würde
   ```

2. **Öffne das Studio.** Es läuft auf http://127.0.0.1:4317 und antwortet nur deinem eigenen Rechner. Ohne Schlüssel kannst du dich umsehen und einen Film planen. **Open the sample film** legt einen kleinen fertigen Film mit vier Takes an, die du abspielen und schneiden kannst.

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. **Füge deinen kie.ai-Schlüssel hinzu**, wenn du etwas erzeugen willst, und prüfe ihn. `kie doctor` macht eine kostenlose Guthabenabfrage und erzeugt nichts.

   ```bash
   mkdir -p ~/.config/kie
   printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   kie doctor
   ```

4. **Lege ein Budget fest.** Zum Beispiel höchstens 25 $ pro Tag und 2 $ pro Auftrag:

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **Oder frag einen Agenten.** Starte Claude Code oder Codex neu und probiere: *"Plane einen 15-sekündigen Produktfilm für meine App, zeig mir den Preis und erzeuge noch nichts."* Die MCP-Seite im Studio zeigt den genauen Einrichtungsbefehl für jede App.

Deine Filme, Takes und Ausgabenprotokolle bleiben in `runs/`, gespeicherte Referenzen in `library/`. Git ignoriert beide. Die [Anleitung zur Kommandozeile](cli/README.md#examples) (Englisch) hat Beispiele, die nichts kosten.

Dein Coding-Agent kann die Einrichtung übernehmen: Der [englische README](README.md#quick-start) enthält einen fertigen Prompt dafür.

## Danksagung

- **Chase ([@cth9191](https://github.com/cth9191))** hat den ursprünglichen [motion-design](https://github.com/cth9191/motion-design)-Skill gemacht, aus dem dieses Projekt entstanden ist: die zehn Anzeigenvorlagen, ihre Quell-Prompts und die Anpassungsleitfäden. Wenn sie dir gefallen, gib seinem Repo einen Stern.
- Die Quell-Prompts der Anzeigenvorlagen erschienen zuerst in einem [Artikel zum Higgsfield Marketing Studio](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day).
- **[Cinetic](https://github.com/Leonxlnx/cinetic) von Leonxlnx** (MIT) liefert die Text-, Übergangs- und Hintergrundteile hinter fünf Grafikvorlagen: `highlight-line`, `focus-type`, `bar-stack`, `title-cards` und `launch-film`.
- Die Symbole für Claude und OpenAI auf der MCP-Seite stammen von [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT).

[ATTRIBUTION.md](ATTRIBUTION.md) listet genau auf, welche Dateien aus Chases Repo und aus Cinetic stammen.

## Lizenz

Shards eigener Code und die Dokumentation stehen unter der [MIT-Lizenz](LICENSE).

Die Anzeigenvorlagen und die übrigen Dateien aus Chases Repo sind **nicht** von der MIT-Lizenz abgedeckt. Sein Repo hat keine Lizenz, also gehören sie ihm. Sie sind hier mit Namensnennung enthalten, bis er die Erlaubnis gibt oder sie ersetzt werden. Wenn du Shard weitergibst, lass sie weg oder frag ihn vorher.

`kie render` nutzt [Remotion](https://www.remotion.dev), das du separat installierst und das eine eigene Lizenz hat. Firmen mit mehr als drei Personen brauchen eine [kostenpflichtige Remotion-Lizenz](https://www.remotion.dev/docs/license).
