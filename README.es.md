<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**Un estudio gratuito para hacer películas con modelos de vídeo con IA. Funciona en tu ordenador y muestra el precio antes de generar nada.**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS](https://img.shields.io/badge/platform-macOS-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

[English](README.md) · [简体中文](README.zh-CN.md) · **Español** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md)

<sub>Esto es una traducción. Si hay diferencias, vale la versión en inglés, <a href="README.md">README.md</a>.</sub>

[Web](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [Pruébalo gratis](#pruébalo-gratis) · [Qué es gratis y qué cuesta dinero](#qué-es-gratis-y-qué-cuesta-dinero) · [Inicio rápido](#inicio-rápido) · [Estado de las funciones (inglés)](README.md#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="El tráiler de Shard: una pintora en un prado, un ninja, un herrero y un piloto dicen cada uno parte de una frase, y después aparece el logo de Shard sobre las nubes" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">Míralo con sonido (19 segundos).</a></b> Hecho en Shard con cuatro planos de Seedance 2.5. Las cuatro tomas del montaje costaron 4,48 $, o 6,72 $ con los borradores descartados.</sub></p>

Shard es un estudio web, una herramienta de línea de comandos y un servidor MCP que comparten las mismas películas, la misma Biblioteca y los mismos límites de gasto. Planificas una película plano a plano, la generas y la montas tú, o le pides a Claude Code o Codex que lo haga.

Shard envía los trabajos a [kie.ai](https://kie.ai), donde una sola clave de API da acceso a Seedance, Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno y otros. Muchos de esos modelos también están en [WaveSpeed](https://wavespeed.ai) y [OpenRouter](https://openrouter.ai). Con una clave basta para empezar. Lo más cómodo es añadirlas todas, porque así Shard envía cada trabajo al servicio más barato y pasa al siguiente cuando uno no acepta un trabajo. Shard es gratis. Para generar necesitas saldo en al menos uno de ellos, y le pagas por lo que haces.

Se desarrolla en macOS. Las pruebas se ejecutan también en Linux y, salvo algunas que necesitan herramientas de Unix o enlaces a archivos, en Windows, pero nadie ha contado todavía que haya hecho una película entera allí.

## Pruébalo gratis

Un comando añade a Claude Code, Codex u otro agente la skill de Shard para vídeos de lanzamiento. Necesita Node 22 o posterior y git. No hace falta ninguna clave de API y no cuesta nada.

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

Abre tu proyecto en el agente y pídele:

> Haz un vídeo de lanzamiento para este proyecto.

El agente lee el proyecto, escribe las escenas, te enseña una imagen de cada una y renderiza un MP4 en tu ordenador. Las palabras, los números, las capturas y el logo se dibujan con código, así que salen exactamente como los diste.

<p align="center"><img src="docs/images/product/launch-video.webp" alt="Un vídeo de lanzamiento de Shard hecho con la skill" width="100%"><br><sub>El vídeo de lanzamiento de Shard, hecho con esta skill a partir de seis escenas. No costó nada.</sub></p>

La primera vez se descarga el renderizador, que tarda unos minutos y ocupa unos 700 MB. Usa [Remotion](https://www.remotion.dev/docs/license), gratuito para particulares y empresas de hasta tres personas.

Para hacer también películas con modelos de vídeo con IA, instala [el estudio completo](#inicio-rápido).

## Un vistazo

<p align="center"><img src="docs/images/product/demo.gif" alt="Un recorrido por el estudio de Shard" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video"><br><b>Video.</b> Elige un look, añade referencias de tu Biblioteca y mira el precio antes de generar.</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers"><br><b>AI Influencers.</b> Crea una cara con unas pocas opciones y después una hoja de personaje que mantiene a la misma persona en todos los planos.</td>
  </tr>
</table>

- **Films.** Escribe un brief, planifica los planos, haz un storyboard con imágenes fijas, genera cada plano, revisa las tomas y monta el resultado.
- **Library.** Guarda personajes, productos y lugares, y reutilízalos en cualquier plano.
- **Openjutsu** (beta). Cambia una persona, la ropa, un objeto o el fondo de un clip.
- **Skills.** Ten tus skills de agente favoritas en un solo sitio y úsalas como comandos con barra, como prompts MCP o en el estudio.
- **Gráficos.** Los títulos, logos y números se dibujan con código usando Remotion, así que salen tal como están escritos.

Hay 17 Looks. Cada uno define la cámara, la luz, el color, el ritmo y el sonido de un plano, en cualquier modelo de vídeo.

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel" width="24%">
</p>

[Ver las 17 muestras](docs/images/looks). Shard incluye además diez plantillas de anuncios de la skill original de Chase, que tienen [sus propias condiciones](#licencia).

## Qué es gratis y qué cuesta dinero

Las imágenes, los vídeos, la música y las voces de ElevenLabs los hacen modelos de pago a través de kie. Shard calcula el precio de cada trabajo antes de enviarlo y lo compara con tu tope diario y con tu límite opcional por trabajo. Esto vale en el estudio, en la línea de comandos y cuando lo pide un agente.

Estas partes no cuestan nada:

- **Planificar.** Briefs, planes de rodaje, la revisión, los prompts de las escenas y los presupuestos.
- **La IA de planificación del estudio.** Usa tu suscripción a ChatGPT mediante Codex, o un modelo en tu ordenador con Ollama o LM Studio. Si usas una clave de API, ese proveedor te cobra cada mensaje.
- **Hojas de personaje.** La Biblioteca escribe un prompt para ChatGPT. Haces la imagen allí y la traes de vuelta.
- **Voces de personajes.** Usa tu propia grabación o [VoiceStudio](https://github.com/debpalash/VoiceStudio), una aplicación de voz gratuita que funciona en tu ordenador.
- **Acabado.** Unir planos, mezclar música, subtítulos, volumen, otras proporciones y gráficos dibujados con código, con ffmpeg y Remotion.

## Inicio rápido

Necesitas **Node 22 o posterior**. La **clave de API de kie.ai** solo hace falta para generar, y ffmpeg solo para terminar películas. La primera página del estudio dice qué falta y cómo añadirlo. [docs/setup.md](docs/setup.md) (en inglés) explica cada paso, con los comandos para Windows.

1. **Descarga el código e instala las herramientas.** El instalador pone `kie` en tu PATH, enlaza las skills en Claude Code, Codex y Kimi si están instalados, y registra el servidor MCP.

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run muestra antes qué cambiaría
   ```

2. **Abre el estudio.** Funciona en http://127.0.0.1:4317 y solo responde a tu propio equipo. Sin clave puedes mirar y planificar una película. **Open the sample film** añade una pequeña película terminada, con cuatro tomas para reproducir y montar.

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. **Añade tu clave de kie.ai** cuando quieras generar, y compruébala. `kie doctor` hace una consulta de saldo gratuita y no genera nada.

   ```bash
   mkdir -p ~/.config/kie
   printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   kie doctor
   ```

4. **Fija un presupuesto.** Por ejemplo, 25 $ al día y 2 $ por trabajo como máximo:

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **O pídeselo a un agente.** Reinicia Claude Code o Codex y prueba: *"Planifica una película de producto de 15 segundos para mi app, enséñame el precio y no generes nada todavía."* La página MCP del estudio tiene el comando exacto para cada aplicación.

Tus películas, tomas y registros de gasto se quedan en `runs/`, y las referencias guardadas en `library/`. Git ignora las dos carpetas. La [guía de la línea de comandos](cli/README.md#examples) (en inglés) tiene ejemplos que no gastan nada.

Tu agente de programación puede hacer la instalación: el [README en inglés](README.md#quick-start) incluye un prompt listo para pegar.

## Créditos

- **Chase ([@cth9191](https://github.com/cth9191))** hizo la skill original [motion-design](https://github.com/cth9191/motion-design), de la que nació este proyecto: las diez plantillas de anuncios, sus prompts de origen y las guías de adaptación. Si te gustan, dale una estrella a su repositorio.
- Los prompts de origen de las plantillas de anuncios aparecieron primero en un [artículo de Higgsfield Marketing Studio](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day).
- **[Cinetic](https://github.com/Leonxlnx/cinetic) de Leonxlnx** (MIT) hizo las piezas de texto, transición y fondo de cinco plantillas gráficas: `highlight-line`, `focus-type`, `bar-stack`, `title-cards` y `launch-film`.
- Los iconos de Claude y OpenAI de la página MCP son de [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT).

[ATTRIBUTION.md](ATTRIBUTION.md) indica qué archivos vienen del repositorio de Chase y de Cinetic.

## Licencia

El código y la documentación propios de Shard están bajo la [licencia MIT](LICENSE).

Las plantillas de anuncios y los demás archivos del repositorio de Chase **no** están cubiertos por la licencia MIT. Su repositorio no tiene licencia, así que son suyos. Se incluyen aquí citando al autor hasta que dé permiso o se sustituyan. Si redistribuyes Shard, quítalos o pregúntale antes.

`kie render` usa [Remotion](https://www.remotion.dev), que se instala aparte y tiene su propia licencia. Las empresas de más de tres personas necesitan una [licencia de pago de Remotion](https://www.remotion.dev/docs/license).
