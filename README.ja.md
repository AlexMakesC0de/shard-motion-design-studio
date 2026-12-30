<div align="center">

<img src="web/public/brand/shard-icon.svg" width="88" height="88" alt="Shard logo">

# Shard

**AI 動画モデルで映像作品を作るための無料スタジオです。自分のパソコンで動き、何かを生成する前に必ず料金を表示します。**

[![CI](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexMakesC0de/shard-motion-design-studio/actions/workflows/ci.yml)
[![AlexMakesC0de/shard-motion-design-studio MCP server](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio/badges/score.svg)](https://glama.ai/mcp/servers/AlexMakesC0de/shard-motion-design-studio)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=node.js&logoColor=white)
![macOS](https://img.shields.io/badge/platform-macOS-555)
![Claude Code | Codex](https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-B4471C)

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · **日本語** · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md)

<sub>これは翻訳です。内容に違いがある場合は、英語版の <a href="README.md">README.md</a> が優先されます。</sub>

[ウェブサイト](https://alexmakesc0de.github.io/shard-motion-design-studio/) · [無料で試す](#無料で試す) · [無料のものと有料のもの](#無料のものと有料のもの) · [クイックスタート](#クイックスタート) · [機能の状況（英語）](README.md#feature-status)

</div>

<p align="center"><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer"><img src="docs/images/product/trailer.webp" alt="Shard の予告編。草原の画家、忍者、鍛冶職人、パイロットが一つの文を少しずつ話し、最後に雲の上に Shard のロゴが現れる" width="100%"></a><br><sub><b><a href="https://alexmakesc0de.github.io/shard-motion-design-studio/#trailer">音声付きで見る（19 秒）。</a></b> Shard で、Seedance 2.5 の 4 つのショットから作りました。使用した 4 テイクの費用は 4.48 ドル、使わなかった下書きを含めると 6.72 ドルです。</sub></p>

Shard は、ウェブスタジオ、コマンドラインツール、MCP サーバーの 3 つで、作品、ライブラリ、支出の上限を共有します。ショットごとに計画し、生成し、編集する作業を自分で行うことも、Claude Code や Codex に頼むこともできます。

Shard は生成ジョブを [kie.ai](https://kie.ai) に送ります。API キー 1 つで Seedance, Kling, Veo, Wan, MiniMax, GPT Image, Nano Banana, ElevenLabs, Suno などを使えます。同じモデルの多くは [WaveSpeed](https://wavespeed.ai) と [OpenRouter](https://openrouter.ai) でも使えます。キーは 1 つあれば始められますが、すべて追加しておくのが一番便利です。Shard が各ジョブを一番安いサービスに送り、受け付けられないときは次のサービスを使うからです。Shard 自体は無料です。生成には少なくとも 1 つのサービスの残高が必要で、作った分の料金をそのサービスに支払います。

開発は macOS で行っています。テストは Linux でも実行し、Unix のツールやファイルリンクが必要な一部を除いて Windows でも実行していますが、これらの環境で作品を最後まで作ったという報告はまだありません。

## 無料で試す

コマンド 1 つで、ローンチ動画を作る Shard のスキルを Claude Code、Codex、その他のエージェントに追加できます。必要なのは Node 22 以降と git です。API キーは不要で、費用もかかりません。

```bash
npx skills add AlexMakesC0de/shard-motion-design-studio --skill launch-video
```

エージェントでプロジェクトを開き、次のように頼みます。

> このプロジェクトのローンチ動画を作って。

エージェントはプロジェクトを読み、シーンを書き、各シーンの画像を見せてから、あなたのパソコンで MP4 をレンダリングします。文字、数字、スクリーンショット、ロゴはコードで描かれるので、指定したとおりに表示されます。

<p align="center"><img src="docs/images/product/launch-video.webp" alt="このスキルで作った Shard のローンチ動画" width="100%"><br><sub>Shard 自身のローンチ動画です。このスキルで 6 つのシーンから作りました。費用はかかっていません。</sub></p>

初回はレンダラーのダウンロードに数分かかり、約 700 MB を使います。レンダラーは [Remotion](https://www.remotion.dev/docs/license) を使っており、個人と 3 人以下の会社は無料です。

AI 動画モデルでも作品を作りたい場合は、[スタジオ全体](#クイックスタート)をセットアップしてください。

## スタジオの紹介

<p align="center"><img src="docs/images/product/demo.gif" alt="Shard スタジオの紹介" width="100%"></p>

<table>
  <tr>
    <td width="50%"><img src="docs/images/product/video.jpg" alt="Video"><br><b>Video。</b>ルックを選び、ライブラリから参照を追加し、生成する前に料金を確認できます。</td>
    <td width="50%"><img src="docs/images/product/ai-influencers.jpg" alt="AI Influencers"><br><b>AI Influencers。</b>いくつかの選択肢から顔を作り、次にキャラクターシートを作ると、どのショットでも同じ人物になります。</td>
  </tr>
</table>

- **Films。** 企画を書き、ショットを計画し、静止画で絵コンテを作り、各ショットを生成し、テイクを確認して編集します。
- **Library。** キャラクター、商品、場所を保存し、どのショットでも再利用できます。
- **Openjutsu**（ベータ）。クリップの中の人物、服装、物、背景を差し替えます。
- **Skills。** お気に入りのエージェントスキルを 1 か所にまとめ、スラッシュコマンド、MCP プロンプト、スタジオのいずれでも使えます。
- **グラフィック。** タイトル、ロゴ、数字は Remotion を使ってコードで描かれるので、書いたとおりに表示されます。

ルックは 17 種類あります。それぞれがショットのカメラ、光、色、テンポ、音を決め、どの動画モデルでも使えます。

<p align="center">
  <img src="docs/images/looks/fashion-editorial.jpg" alt="Fashion editorial" width="24%">
  <img src="docs/images/looks/claymation.jpg" alt="Claymation" width="24%">
  <img src="docs/images/looks/golden-hour-drama.jpg" alt="Golden hour drama" width="24%">
  <img src="docs/images/looks/anime-cel.jpg" alt="Anime cel" width="24%">
</p>

[17 種類のプレビューを見る](docs/images/looks)。Shard には Chase の元のスキルに含まれる 10 個の広告テンプレートも入っていますが、これらには[別の条件](#ライセンス)があります。

## 無料のものと有料のもの

画像、動画、音楽、ElevenLabs の音声は、kie を通じて有料モデルが作ります。Shard はジョブを送る前に毎回料金を計算し、1 日の上限と、任意で設定できるジョブごとの上限に照らして確認します。スタジオ、コマンドライン、エージェントからの依頼のどれでも同じです。

次の部分は無料です。

- **計画。** 企画、ショット計画、チェック、シーンのプロンプト、料金の見積もり。
- **スタジオの計画用 AI。** Codex 経由で ChatGPT のサブスクリプションを使うか、Ollama や LM Studio でパソコン上のモデルを使えます。API キーを使う場合は、その提供元からメッセージごとに請求されます。
- **キャラクターシート。** ライブラリが ChatGPT 用のプロンプトを書きます。そこで画像を作り、ライブラリに戻します。
- **キャラクターの声。** 自分の録音か、パソコンで動く無料の音声アプリ [VoiceStudio](https://github.com/debpalash/VoiceStudio) を使えます。
- **仕上げ。** ショットの結合、音楽のミックス、字幕、音量、別の縦横比、コードで描くグラフィック。ffmpeg と Remotion を使います。

## クイックスタート

**Node 22 以降**が必要です。**kie.ai の API キー**は生成するときだけ、ffmpeg は仕上げのときだけ必要です。スタジオの最初のページに、足りないものと追加方法が表示されます。[docs/setup.md](docs/setup.md)（英語）は各手順を説明しており、Windows 用のコマンドもあります。

1. **コードを入手し、ツールをインストールします。** インストーラーは `kie` を PATH に追加し、インストール済みの Claude Code、Codex、Kimi にスキルをリンクし、MCP サーバーを登録します。

   ```bash
   git clone https://github.com/AlexMakesC0de/shard-motion-design-studio.git
   cd shard-motion-design-studio
   node install.mjs            # --dry-run で変更内容を先に確認できます
   ```

2. **スタジオを開きます。** http://127.0.0.1:4317 で動き、自分のパソコンからのアクセスにだけ応答します。キーがなくても、中を見たり作品を計画したりできます。**Open the sample film** を押すと、完成済みの短い作品が追加され、4 つのテイクを再生、編集できます。

   ```bash
   npm --prefix web install
   npm run studio
   ```

3. 生成したくなったら **kie.ai のキーを追加**し、確認します。`kie doctor` は無料の残高確認を 1 回行うだけで、何も生成しません。

   ```bash
   mkdir -p ~/.config/kie
   printf '%s' 'YOUR_KIE_KEY' > ~/.config/kie/key && chmod 600 ~/.config/kie/key
   kie doctor
   ```

4. **予算を設定します。** たとえば 1 日 25 ドル、1 ジョブ 2 ドルまでにする場合:

   ```bash
   kie limits --daily 25 --per-job 2
   ```

5. **またはエージェントに頼みます。** Claude Code か Codex を再起動して、次のように頼んでみてください。*「私のアプリの 15 秒の商品映像を計画して、料金を見せて。まだ何も生成しないで。」* スタジオの MCP ページに、アプリごとの設定コマンドがあります。

作品、テイク、支出の記録は `runs/` に、保存した参照は `library/` に残ります。どちらも Git の対象外です。[コマンドラインガイド](cli/README.md#examples)（英語）に、費用をかけずに実行できる例があります。

セットアップはコーディングエージェントに任せることもできます。[英語版 README](README.md#quick-start) に、そのまま貼り付けられるプロンプトがあります。

## クレジット

- **Chase（[@cth9191](https://github.com/cth9191)）** さんは、このプロジェクトの出発点となった [motion-design](https://github.com/cth9191/motion-design) スキルの作者です。10 個の広告テンプレート、その元のプロンプト、調整ガイドを作りました。気に入ったら、リポジトリにスターを付けてください。
- 広告テンプレートの元のプロンプトは、[Higgsfield Marketing Studio の記事](https://higgsfield.ai/@adilinthewildtempo/blogs/claude-fable-5-1-higgsfield-marketing-studio-300-day)で最初に公開されました。
- **Leonxlnx さんの [Cinetic](https://github.com/Leonxlnx/cinetic)**（MIT）は、5 つのグラフィックテンプレート（`highlight-line`, `focus-type`, `bar-stack`, `title-cards`、`launch-film`）の文字、トランジション、背景の部品です。
- MCP ページの Claude と OpenAI のアイコンは [LobeHub Icons](https://github.com/lobehub/lobe-icons)（MIT）のものです。

[ATTRIBUTION.md](ATTRIBUTION.md) に、Chase さんのリポジトリと Cinetic から来たファイルの一覧があります。

## ライセンス

Shard 独自のコードとドキュメントは [MIT ライセンス](LICENSE)です。

広告テンプレートと、Chase さんのリポジトリから来たその他のファイルは、MIT ライセンスの**対象外**です。元のリポジトリにはライセンスがないため、権利は Chase さんにあります。許可が得られるか置き換えられるまで、出典を示したうえで含めています。Shard を再配布する場合は、これらを除くか、先に Chase さんに確認してください。

`kie render` は [Remotion](https://www.remotion.dev) を使います。別途インストールが必要で、独自のライセンスがあります。4 人以上の会社には[有料の Remotion ライセンス](https://www.remotion.dev/docs/license)が必要です。
