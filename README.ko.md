<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**AI 영상 모델로 영화를 만드는 무료 스튜디오입니다. 내 컴퓨터에서 실행되며, 무엇이든 생성하기 전에 가격을 먼저 보여 줍니다.**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS](https://img.shields.io/badge/platform-macOS-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [日本語](README.ja.md) · **한국어** · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md)

<sub>이 문서는 번역본입니다. 내용이 다르면 영어판 <a href="README.md">README.md</a>가 우선합니다.</sub>

[웹사이트](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [무료로 써 보기](#무료로-써-보기) · [무료인 것과 유료인 것](#무료인-것과-유료인-것) · [빠른 시작](#빠른-시작) · [기능 상태(영어)](README.md#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="Shard 예고편: 초원의 화가, 닌자, 대장장이, 조종사가 한 문장을 나누어 말한 뒤 구름 위로 Shard 로고가 나타난다" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">소리와 함께 보기(19초).</a></b> Shard에서 Seedance 2.5 숏 네 개로 만들었습니다. 편집에 쓴 테이크 네 개는 4.48달러, 쓰지 않은 초안까지 합치면 6.72달러가 들었습니다.</sub></p>

Shard는 웹 스튜디오, 명령줄 도구, MCP 서버로 이루어져 있고, 셋이 같은 영화, 같은 라이브러리, 같은 지출 한도를 함께 씁니다. 숏 단위로 직접 계획하고 생성하고 편집할 수도 있고, Claude Code나 Codex에 맡길 수도 있습니다.

Shard는 생성 작업을 [kie.ai](https://kie.ai)로 보냅니다. API 키 하나로 Seedance, Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno 등을 쓸 수 있습니다. 같은 모델 중 다수는 [WaveSpeed](https://wavespeed.ai)와 [OpenRouter](https://openrouter.ai)에서도 쓸 수 있습니다. 키 하나로 시작할 수 있지만 모두 추가하면 가장 편합니다. Shard가 각 작업을 가장 저렴한 서비스로 보내고, 그 서비스가 작업을 받지 않으면 다음 서비스를 쓰기 때문입니다. Shard는 무료입니다. 생성하려면 이 중 적어도 한 곳에 잔액이 있어야 하고, 만든 만큼 그 서비스에 비용을 냅니다.

개발은 macOS에서 합니다. 테스트는 Linux에서도 실행되고, Unix 도구나 파일 링크가 필요한 일부를 빼면 Windows에서도 실행됩니다. 하지만 그곳에서 영화 한 편을 끝까지 만들었다는 소식은 아직 없습니다.

## 무료로 써 보기

명령 하나로 Shard의 출시 영상 스킬을 Claude Code, Codex 또는 다른 에이전트에 추가할 수 있습니다. Node 22 이상과 git이 필요합니다. API 키가 필요 없고 비용도 들지 않습니다.

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

에이전트에서 프로젝트를 열고 이렇게 요청하세요.

> 이 프로젝트의 출시 영상을 만들어 줘.

에이전트가 프로젝트를 읽고, 장면을 쓰고, 장면마다 그림을 보여 준 다음, 내 컴퓨터에서 MP4를 렌더링합니다. 글자, 숫자, 스크린샷, 로고는 코드로 그리기 때문에 알려 준 그대로 나옵니다.

<p align="center"><img src="docs/images/product/launch-video.webp" alt="이 스킬로 만든 Shard 출시 영상" width="100%"><br><sub>Shard의 출시 영상입니다. 이 스킬로 장면 여섯 개를 써서 만들었고, 비용은 들지 않았습니다.</sub></p>

처음 실행할 때 렌더러를 내려받습니다. 몇 분이 걸리고 약 700 MB를 씁니다. 렌더러는 [Remotion](https://www.remotion.dev/docs/license)을 사용하며, 개인과 3명 이하의 회사는 무료입니다.

AI 영상 모델로도 영화를 만들려면 [전체 스튜디오](#빠른-시작)를 설치하세요.

## 둘러보기

<p align="center"><img src="docs/images/product/demo.gif" alt="Shard 스튜디오 둘러보기" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video"><br><b>Video.</b> 룩을 고르고, 라이브러리에서 참조를 추가하고, 생성하기 전에 가격을 확인합니다.</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers"><br><b>AI Influencers.</b> 몇 가지를 골라 얼굴을 만들고, 모든 숏에서 같은 사람이 유지되도록 캐릭터 시트를 만듭니다.</td>
  </tr>
</table>

- **Films.** 브리프를 쓰고, 숏을 계획하고, 스틸로 스토리보드를 만들고, 각 숏을 생성하고, 테이크를 검토해 편집합니다.
- **Library.** 캐릭터, 제품, 장소를 저장해 어떤 숏에서든 다시 씁니다.
- **Openjutsu**(베타). 클립 속 인물, 의상, 물건, 배경을 바꿉니다.
- **Skills.** 자주 쓰는 에이전트 스킬을 한곳에 모아 슬래시 명령, MCP 프롬프트, 스튜디오에서 사용합니다.
- **그래픽.** 제목, 로고, 숫자는 Remotion을 써서 코드로 그리므로 쓴 그대로 나옵니다.

룩은 17가지입니다. 각 룩은 숏의 카메라, 빛, 색, 속도감, 소리를 정하며 어떤 영상 모델에서든 쓸 수 있습니다.

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel" width="24%">
</p>

[17가지 미리보기 모두 보기](docs/images/looks). Shard에는 Chase의 원래 스킬에 있던 광고 템플릿 열 개도 들어 있으며, 여기에는 [별도의 조건](#라이선스)이 있습니다.

## 무료인 것과 유료인 것

이미지, 영상, 음악, ElevenLabs 음성은 kie를 통해 유료 모델이 만듭니다. Shard는 작업을 보내기 전에 매번 가격을 계산하고, 하루 한도와 선택 사항인 작업당 한도에 맞는지 확인합니다. 스튜디오, 명령줄, 에이전트의 요청 모두 마찬가지입니다.

다음은 비용이 들지 않습니다.

- **계획.** 브리프, 숏 계획, 검사, 장면 프롬프트, 가격 견적.
- **스튜디오의 계획용 AI.** Codex를 통해 ChatGPT 구독을 쓰거나, Ollama나 LM Studio로 내 컴퓨터의 모델을 쓸 수 있습니다. API 키를 쓰면 해당 업체가 메시지마다 요금을 청구합니다.
- **캐릭터 시트.** 라이브러리가 ChatGPT용 프롬프트를 써 줍니다. 거기서 이미지를 만든 뒤 다시 가져오면 됩니다.
- **캐릭터 목소리.** 직접 녹음한 파일이나, 내 컴퓨터에서 실행되는 무료 음성 앱 [VoiceStudio](https://github.com/debpalash/VoiceStudio)를 씁니다.
- **마무리.** 숏 잇기, 음악 믹싱, 자막, 음량, 다른 화면 비율, 코드로 그린 그래픽. ffmpeg와 Remotion을 사용합니다.

## 빠른 시작

**Node 22 이상**이 필요합니다. **kie.ai API 키**는 생성할 때만, ffmpeg는 마무리할 때만 필요합니다. 스튜디오 첫 페이지에 아직 없는 것과 추가하는 방법이 나옵니다. [docs/setup.md](docs/setup.md)(영어)는 각 단계를 설명하며 Windows용 명령도 있습니다.

1. **코드를 받고 도구를 설치합니다.** 설치 프로그램은 `kie`를 PATH에 넣고, 설치되어 있는 Claude Code, Codex, Kimi에 스킬을 연결하고, MCP 서버를 등록합니다.

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run은 무엇이 바뀌는지 먼저 보여 줍니다
   ```

2. **스튜디오를 엽니다.** http://127.0.0.1:4317 에서 실행되며 내 컴퓨터에만 응답합니다. 키가 없어도 둘러보고 영화를 계획할 수 있습니다. **Open the sample film**을 누르면 완성된 짧은 영화가 추가되고, 테이크 네 개를 재생하고 편집해 볼 수 있습니다.

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. 생성하고 싶을 때 **kie.ai 키를 추가**하고 확인합니다. `kie doctor`는 무료 잔액 조회를 한 번 할 뿐 아무것도 생성하지 않습니다.

   ```bash
   mkdir -p ~/.config/kie
   printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   kie doctor
   ```

4. **예산을 정합니다.** 예를 들어 하루 최대 25달러, 작업당 최대 2달러로 정하려면:

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **또는 에이전트에 맡깁니다.** Claude Code나 Codex를 다시 시작하고 이렇게 요청해 보세요. *"내 앱을 위한 15초 제품 영상을 계획하고 가격을 보여 줘. 아직 아무것도 생성하지 마."* 스튜디오의 MCP 페이지에 앱별 설정 명령이 있습니다.

영화, 테이크, 지출 기록은 `runs/`에, 저장한 참조는 `library/`에 남습니다. Git은 두 폴더를 모두 무시합니다. [명령줄 안내서](cli/README.md#examples)(영어)에 비용 없이 실행할 수 있는 예제가 있습니다.

코딩 에이전트에 설치를 맡길 수도 있습니다. [영어 README](README.md#quick-start)에 그대로 붙여 넣을 수 있는 프롬프트가 있습니다.

## 크레딧

- **Chase([@cth9191](https://github.com/cth9191))** 님이 이 프로젝트의 출발점인 [motion-design](https://github.com/cth9191/motion-design) 스킬을 만들었습니다. 광고 템플릿 열 개와 원본 프롬프트, 응용 안내서가 여기에 해당합니다. 마음에 들면 그 저장소에 별을 눌러 주세요.
- 광고 템플릿의 원본 프롬프트는 [Higgsfield Marketing Studio 글](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day)에 처음 실렸습니다.
- **Leonxlnx 님의 [Cinetic](https://github.com/Leonxlnx/cinetic)**(MIT)은 그래픽 템플릿 다섯 개(`highlight-line`, `focus-type`, `bar-stack`, `title-cards`, `launch-film`)의 글자, 전환, 배경 요소입니다.
- MCP 페이지의 Claude와 OpenAI 아이콘은 [LobeHub Icons](https://github.com/lobehub/lobe-icons)(MIT)에서 가져왔습니다.

[ATTRIBUTION.md](ATTRIBUTION.md)에 Chase 님의 저장소와 Cinetic에서 온 파일이 모두 나와 있습니다.

## 라이선스

Shard 자체의 코드와 문서는 [MIT 라이선스](LICENSE)를 따릅니다.

광고 템플릿과 Chase 님의 저장소에서 온 다른 파일은 MIT 라이선스에 **포함되지 않습니다**. 원래 저장소에 라이선스가 없으므로 권리는 Chase 님에게 있습니다. 허락을 받거나 교체될 때까지 출처를 밝히고 포함해 둡니다. Shard를 재배포하려면 이 파일들을 빼거나 먼저 Chase 님에게 문의하세요.

`kie render`는 [Remotion](https://www.remotion.dev)을 사용합니다. 따로 설치해야 하고 자체 라이선스가 있습니다. 3명이 넘는 회사는 [유료 Remotion 라이선스](https://www.remotion.dev/docs/license)가 필요합니다.
