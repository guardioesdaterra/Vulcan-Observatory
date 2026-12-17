# Corta! | Prévia para computador

O Corta transforma um vídeo em reels verticais. Escolha, ajuste e salve cada reel na pasta que você apontar. Os arquivos não são enviados ao site e não há ZIP de saída.

## Abrir esta prévia

1. Extraia a pasta inteira. Esta é uma cópia privada da ferramenta, não um instalador. Requer Python 3 e Chrome ou Edge no computador.
2. Windows: abra `Iniciar-Corta.bat`. macOS: abra `Iniciar-Corta.command`. Linux: nesta pasta, rode `python3 Iniciar-Corta.py`. Se o navegador padrão for outro, copie o endereço `127.0.0.1` exibido para o Chrome ou Edge. Mantenha a janela que mostra o endereço aberta enquanto usa a ferramenta.
3. Na primeira vez, a prévia prepara cerca de 80 MB para CPU. Quando há WebGPU com FP16, a GPU usa uma cópia diferente do modelo (cerca de 146 MB), buscada na primeira análise com GPU. No site publicado, só a versão usada é buscada, exceto se a GPU falhar e a ferramenta precisar da CPU. O vídeo, o áudio extraído, as legendas e as fotos ficam no navegador. Para entrar sem buscar o modelo, use `python3 Iniciar-Corta.py --sem-modelo`; nesse modo, faça cortes manuais ou importe um SRT.
4. Escolha o vídeo, clique em **Detectar temas e legendas** ou em **+ Novo corte**, revise cada trecho e clique em **Escolher pasta e salvar**. Se preferir, experimente com o vídeo sintético incluído.

A linha **Transcrição** mostra GPU (WebGPU + FP16) ou CPU (WebAssembly). Se a GPU não estiver disponível ou falhar, o mesmo trecho é analisado localmente na CPU.

## Sobre a edição

- Os temas são sugestões do modelo, baseadas no vocabulário e nas mudanças de assunto. O tema, os limites do corte e as palavras da legenda podem sair errados; confira cada trecho antes de salvar.
- **Aparar pausas** preserva margens de fala e protege palavras reconhecidas. Só uma pausa quase digital, confirmada pelo áudio, pode corrigir o tempo de uma palavra que o modelo espalhou pelo silêncio. Para desligar, desmarque a opção. Pode importar um SRT se preferir corrigir a transcrição fora do editor.
- O visual do primeiro template usa tons verdes, cartão serifado, legendas em vidro fosco, fotos opcionais e chamada em papel rasgado. A composição não carrega os materiais, nomes ou fotos de um vídeo anterior.
- O app tenta salvar MP4 H.264/AAC. Quando o navegador não tem um codificador de H.264, salva WebM em navegadores compatíveis. Cada arquivo salvo aparece com seu nome na tela.
- Sem seletor de pasta no navegador, a ferramenta avisa e não faz download como alternativa. O seletor só abre em contexto seguro (HTTPS ou localhost), numa janela própria, a partir de um clique.

## Desenvolvimento

Use Node 22: `npm ci --ignore-scripts`, `npm test`, `npm run build`. O resultado é estático em `dist/`, pronto para ser servido sobre HTTPS em um caminho com `/` no fim. Arquivos de voz e runtime ficam no mesmo site; não há API de mídia, login, anúncios ou telemetria. O navegador usa acesso ao arquivo local, WebCodecs, Canvas, WebAssembly e File System Access.

- Modelo: [Xenova/whisper-base](https://huggingface.co/Xenova/whisper-base), Apache 2.0. O estágio de build verifica o SHA-256 antes de separar os pesos em arquivos de até 8 MiB.
- Código de mídia: [Mediabunny](https://mediabunny.dev/) e extensão AAC, MPL 2.0; a extensão utiliza bibliotecas FFmpeg. Código-fonte e instruções: [Mediabunny AAC Encoder](https://github.com/Vanilagy/mediabunny/tree/main/packages/aac-encoder).
- Whisper em JavaScript: [Transformers.js](https://huggingface.co/docs/transformers.js/) (Apache 2.0) com [ONNX Runtime](https://onnxruntime.ai/) (MIT).
- Interface com Instrument Serif, Inter Tight e Oswald, a tipografia do Observatório. Os reels usam Noto Sans e Noto Serif Display. As fontes usam SIL Open Font License.
