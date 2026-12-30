<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**Um estúdio gratuito para fazer filmes com modelos de vídeo com IA. Ele roda no seu computador e mostra o preço antes de gerar qualquer coisa.**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS](https://img.shields.io/badge/platform-macOS-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Português (Brasil)** · [Deutsch](README.de.md)

<sub>Esta é uma tradução. Se houver diferenças, vale a versão em inglês, <a href="README.md">README.md</a>.</sub>

[Site](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [Experimente de graça](#experimente-de-graça) · [O que é grátis e o que custa dinheiro](#o-que-é-grátis-e-o-que-custa-dinheiro) · [Início rápido](#início-rápido) · [Situação dos recursos (inglês)](README.md#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="O trailer do Shard: uma pintora em um campo, um ninja, um ferreiro e um piloto dizem cada um parte de uma frase, e depois o logo do Shard aparece sobre as nuvens" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">Assista com som (19 segundos).</a></b> Feito no Shard com quatro planos do Seedance 2.5. As quatro tomadas da montagem custaram US$ 4,48, ou US$ 6,72 com os rascunhos que ficaram de fora.</sub></p>

O Shard é um estúdio web, uma ferramenta de linha de comando e um servidor MCP que compartilham os mesmos filmes, a mesma Biblioteca e os mesmos limites de gasto. Você planeja um filme plano a plano, gera e monta por conta própria, ou pede ao Claude Code ou ao Codex para fazer isso.

O Shard envia os trabalhos para o [kie.ai](https://kie.ai), onde uma única chave de API dá acesso a Seedance, Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno e outros. Muitos desses modelos também estão no [WaveSpeed](https://wavespeed.ai) e no [OpenRouter](https://openrouter.ai). Uma chave basta para começar. O mais prático é adicionar todas, porque assim o Shard envia cada trabalho para o serviço mais barato e passa para o próximo quando um não aceita um trabalho. O Shard é gratuito. Para gerar, você precisa de saldo em pelo menos um deles e paga a ele pelo que fizer.

Ele é desenvolvido no macOS. Os testes também rodam no Linux e, exceto alguns que precisam de ferramentas Unix ou links de arquivo, no Windows, mas ninguém relatou ainda ter feito um filme inteiro neles.

## Experimente de graça

Um comando adiciona ao Claude Code, ao Codex ou a outro agente a skill do Shard para vídeos de lançamento. Ela precisa do Node 22 ou mais novo e do git. Não há chave de API e não custa nada.

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

Abra seu projeto no agente e peça:

> Faça um vídeo de lançamento para este projeto.

O agente lê o projeto, escreve as cenas, mostra uma imagem de cada uma e renderiza um MP4 no seu computador. As palavras, os números, as capturas de tela e o logo são desenhados em código, então saem exatamente como você informou.

<p align="center"><img src="docs/images/product/launch-video.webp" alt="Um vídeo de lançamento do Shard feito com a skill" width="100%"><br><sub>O vídeo de lançamento do próprio Shard, feito com esta skill a partir de seis cenas. Não custou nada.</sub></p>

Na primeira vez, o renderizador é baixado, o que leva alguns minutos e ocupa cerca de 700 MB. Ele usa o [Remotion](https://www.remotion.dev/docs/license), gratuito para pessoas físicas e empresas de até três pessoas.

Para fazer também filmes com modelos de vídeo com IA, configure [o estúdio completo](#início-rápido).

## Conheça o estúdio

<p align="center"><img src="docs/images/product/demo.gif" alt="Um passeio pelo estúdio do Shard" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video"><br><b>Video.</b> Escolha um look, adicione referências da sua Biblioteca e veja o preço antes de gerar.</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers"><br><b>AI Influencers.</b> Crie um rosto com poucas escolhas e depois uma ficha de personagem que mantém a mesma pessoa em todos os planos.</td>
  </tr>
</table>

- **Films.** Escreva um briefing, planeje os planos, faça um storyboard com imagens, gere cada plano, revise as tomadas e monte o resultado.
- **Library.** Salve personagens, produtos e lugares e reutilize-os em qualquer plano.
- **Openjutsu** (beta). Troque uma pessoa, uma roupa, um objeto ou o fundo de um clipe.
- **Skills.** Guarde suas skills de agente favoritas em um só lugar e use-as como comandos de barra, como prompts MCP ou no estúdio.
- **Gráficos.** Títulos, logos e números são desenhados em código com o Remotion, então saem exatamente como foram escritos.

Há 17 Looks. Cada um define a câmera, a luz, a cor, o ritmo e o som de um plano, em qualquer modelo de vídeo.

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel" width="24%">
</p>

[Veja as 17 prévias](docs/images/looks). O Shard também inclui dez modelos de anúncio da skill original do Chase, que têm [condições próprias](#licença).

## O que é grátis e o que custa dinheiro

Imagens, vídeos, música e vozes do ElevenLabs são feitos por modelos pagos por meio do kie. O Shard calcula o preço de cada trabalho antes de enviá-lo e compara com o seu teto diário e com o seu limite opcional por trabalho. Isso vale no estúdio, na linha de comando e quando um agente pede.

Estas partes não custam nada:

- **Planejar.** Briefings, planos de filmagem, a verificação, os prompts das cenas e as cotações de preço.
- **A IA de planejamento do estúdio.** Use sua assinatura do ChatGPT pelo Codex ou um modelo no seu computador com Ollama ou LM Studio. Com uma chave de API, esse provedor cobra por mensagem.
- **Fichas de personagem.** A Biblioteca escreve um prompt para o ChatGPT. Você faz a imagem lá e traz de volta.
- **Vozes de personagens.** Use sua própria gravação ou o [VoiceStudio](https://github.com/debpalash/VoiceStudio), um aplicativo de voz gratuito que roda no seu computador.
- **Finalização.** Juntar planos, mixar música, legendas, volume, outras proporções e gráficos desenhados em código, com ffmpeg e Remotion.

## Início rápido

Você precisa do **Node 22 ou mais novo**. A **chave de API do kie.ai** só é necessária para gerar, e o ffmpeg só para finalizar filmes. A primeira página do estúdio mostra o que falta e como adicionar. [docs/setup.md](docs/setup.md) (em inglês) explica cada passo, com os comandos para Windows.

1. **Baixe o código e instale as ferramentas.** O instalador coloca o `kie` no seu PATH, vincula as skills ao Claude Code, ao Codex e ao Kimi quando estão instalados e registra o servidor MCP.

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run mostra antes o que mudaria
   ```

2. **Abra o estúdio.** Ele roda em http://127.0.0.1:4317 e só responde ao seu próprio computador. Sem chave, você pode explorar e planejar um filme. **Open the sample film** adiciona um pequeno filme pronto, com quatro tomadas para reproduzir e montar.

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. **Adicione sua chave do kie.ai** quando quiser gerar e verifique-a. `kie doctor` faz uma consulta de saldo gratuita e não gera nada.

   ```bash
   mkdir -p ~/.config/kie
   printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   kie doctor
   ```

4. **Defina um orçamento.** Por exemplo, no máximo US$ 25 por dia e US$ 2 por trabalho:

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **Ou peça a um agente.** Reinicie o Claude Code ou o Codex e tente: *"Planeje um filme de produto de 15 segundos para o meu app, me mostre o preço e não gere nada ainda."* A página MCP do estúdio tem o comando exato para cada aplicativo.

Seus filmes, tomadas e registros de gasto ficam em `runs/`, e as referências salvas em `library/`. O Git ignora as duas pastas. O [guia da linha de comando](cli/README.md#examples) (em inglês) tem exemplos que não gastam nada.

Seu agente de programação pode fazer a instalação: o [README em inglês](README.md#quick-start) traz um prompt pronto para colar.

## Créditos

- **Chase ([@cth9191](https://github.com/cth9191))** fez a skill original [motion-design](https://github.com/cth9191/motion-design), da qual este projeto nasceu: os dez modelos de anúncio, os prompts de origem e os guias de adaptação. Se gostar deles, dê uma estrela ao repositório dele.
- Os prompts de origem dos modelos de anúncio apareceram primeiro em um [artigo do Higgsfield Marketing Studio](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day).
- **[Cinetic](https://github.com/Leonxlnx/cinetic), de Leonxlnx** (MIT), fez as peças de texto, transição e fundo de cinco modelos gráficos: `highlight-line`, `focus-type`, `bar-stack`, `title-cards` e `launch-film`.
- Os ícones do Claude e da OpenAI na página MCP são do [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT).

[ATTRIBUTION.md](ATTRIBUTION.md) lista exatamente quais arquivos vieram do repositório do Chase e do Cinetic.

## Licença

O código e a documentação do próprio Shard estão sob a [licença MIT](LICENSE).

Os modelos de anúncio e os outros arquivos do repositório do Chase **não** são cobertos pela licença MIT. O repositório dele não tem licença, então eles são dele. Estão incluídos aqui com crédito até que ele dê permissão ou sejam substituídos. Se você redistribuir o Shard, retire-os ou pergunte a ele antes.

`kie render` usa o [Remotion](https://www.remotion.dev), que você instala à parte e que tem licença própria. Empresas com mais de três pessoas precisam de uma [licença paga do Remotion](https://www.remotion.dev/docs/license).
