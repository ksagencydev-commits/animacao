# A Última Música

Curta publicitário vertical sobre João e a gravação que o liga à memória do avô. A montagem tem 45 segundos, 30 fps e 1.350 quadros. O estojo e os fones TWS são modelos provisórios. Os dados comerciais verificados em `config/product.json` são opcionais, e valores nulos ficam fora da composição.

## Executar

Instale Node.js 18 ou posterior, npm, Google Chrome e FFmpeg com `libx264` ou `libopenh264` e `ffprobe` no PATH. A partir de `project/`:

```sh
npm ci
npm run dev
```

Abra `http://127.0.0.1:4173`. `npm run preview` abre o mesmo painel. Ele permite selecionar a montagem completa ou uma cena, controlar a reprodução quadro a quadro, testar zoom, tremores e iluminação, retimar uma cena e conferir legendas e narração. Os ajustes de duração são feitos em quadros e remapeiam a ação da cena inteira. O botão de renderização exporta a seleção a 540 × 960 com os ajustes atuais. As alterações feitas no painel vivem na sessão. Para reutilizar o formulário comercial, baixe o JSON e substitua `config/product.json`.

### Exportar

```sh
npm run render:scene -- 01
npm run render:scene -- 07
npm run render:all
npm run render:draft
npm run render:final
```

- `render:scene` exporta a cena para `renders/final/scene-NN.mp4`.
- `render:all` e `render:final` exportam as nove cenas para `renders/final/` e concatenam em `output/a-ultima-musica.mp4`.
- `render:draft` gera cenas a 540 × 960 em `renders/draft/` e a montagem `output/a-ultima-musica-previa.mp4`.
- Para capturar quadros de revisão, use `node engine/render.mjs stills 10,75,169,326,467,637,772,960,1113,1320`.

Por padrão o exportador usa o WebGL por software do Chrome. Isso funciona em ambientes sem GPU, mas aumenta o tempo. Se houver aceleração WebGL disponível, use `GL=gpu npm run render:final`. Ajuste o executável com `CHROME=/caminho/do/chrome`. No Linux o padrão é `/usr/bin/google-chrome`. `FAST=1` ignora o pós-processamento para iteração, `LITE=1` mantém gradação e reduz o custo do pós-processamento, `SOFTWARE=1` captura o WebGL em 540 × 960 e usa Lanczos na exportação a 1080 × 1920, e `AO=1` ativa oclusão de ambiente em espaço de tela. Use `RESUME=1` para reaproveitar cenas com os mesmos parâmetros e com número de quadros, dimensões e codec já verificados. Use `CAPTIONS=1` para gravar as legendas guia na imagem. O exportador processa uma cena e um quadro por vez, sem acumular imagens em memória. A cena depende do índice do quadro, da configuração e de uma semente fixa. Para repetir pixels, use as mesmas versões do Chrome, bibliotecas, FFmpeg e o mesmo modo de GPU.

### Narração, legendas e faixas

Coloque a locução externa em `assets/audio/narration.mp3` ou `assets/audio/narration.wav`. No painel você pode selecionar a gravação para conferência. Em `config/audio.json`, edite `sourceStart`/`sourceEnd` para marcar o intervalo na gravação e `start`/`end` para posicioná-lo no filme. Os tempos iniciais são marcações de roteiro. Ajuste-os depois de receber o áudio.

```sh
npm run audio:merge
npm run audio:merge -- --captions
npm run audio:merge -- --stems-only
```

A mesclagem grava `output/a-ultima-musica-com-audio.mp4` e preserva o MP4 visual original. Com `--captions`, também grava `output/legendas.srt` e inclui uma faixa de legenda selecionável. No painel, as legendas guia ficam afastadas das bordas e dos controles laterais. A composição comercial e as legendas podem ser vistas juntas para ajuste antes da publicação.

As cinco faixas sem voz são originais e geradas por `python3 engine/audio/design.py`. Os efeitos e a ambiência já contêm seus tempos de filme. A música entra em 30,1 s pelo deslocamento configurado em `config/audio.json`. O arquivo também lista os pontos de sincronização e ganhos de todos os canais. As faixas ficam em WAV e podem ser substituídas por áudio próprio ou licenciado.

## Montagem

| Cena | Tempo | Quadros |
| :-- | :-- | :-- |
| 01 · O gancho | 00–04 s | 0000–0119 |
| 02 · A lembrança | 04–09 s | 0120–0269 |
| 03 · A ausência | 09–13 s | 0270–0389 |
| 04 · O acidente | 13–18 s | 0390–0539 |
| 05 · A descoberta | 18–23 s | 0540–0689 |
| 06 · A revelação do produto | 23–28 s | 0690–0839 |
| 07 · O primeiro play | 28–34 s | 0840–1019 |
| 08 · O reencontro | 34–39 s | 1020–1169 |
| 09 · Apresentação comercial | 39–45 s | 1170–1349 |

Cada pasta em `scenes/` tem configuração e função de animação próprias. `assets/characters/` e `vendor/human.js` definem os personagens e suas poses. `assets/products/` agrupa o corpo, as cavidades, a dobradiça, a tampa e cada fone. Os arquivos `assets/characters/joao.glb`, `assets/characters/avo.glb` e `assets/products/fones-tws-provisorios.glb` contêm os modelos em poses de referência para edição. A animação usa os modelos e o rig definidos nos módulos JavaScript. Substitua as malhas do produto mantendo as referências `root`, `lid` e `buds` se receber as fotos ou um modelo definitivo. O produto provisório não tem LED comercial configurado. Preencha os dados confirmados no formulário do painel ou em `config/product.json`. As informações preenchidas são tratadas como aprovadas pelo responsável pelo produto.

O rig, os materiais procedurais e os utilitários foram adaptados do exemplo 3D incluído no pacote fornecido. A licença original está em `vendor/animation-skills-LICENSE`. O projeto usa Three.js 0.169.0, curvas GSAP e captura de quadro via Playwright e FFmpeg. [Claude Animation Skills](https://github.com/artemnovitckii/claude-animation-skills)

## Limites da produção

Os modelos são procedurais. As mãos e o encaixe dos fones foram animados por poses, sem captura de movimentos ou simulação anatômica. A passagem da varanda usa uma máscara na cor e textura da coluna. O reencontro dissolve as superfícies do quarto e da varanda com transparência pontilhada. As partículas do comercial convergem para pontos do estojo e dos fones. A névoa usa fog e iluminação de contorno. O desfoque de movimento é uma aproximação no whip pan. O rack focus usa profundidade em espaço de tela nos planos selecionados. Os reflexos vêm de um ambiente de iluminação pré-filtrado. A GTX 1650 não estava disponível para teste. A versão entregue em Full HD usa captura por software a 540 × 960 e ampliação Lanczos.
