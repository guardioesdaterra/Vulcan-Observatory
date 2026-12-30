# Codificadores MP3 e OGG do editor do Vulcão

`WasmMediaEncoder.min.js`, `mp3.wasm` e `ogg.wasm` vêm do projeto **wasm-media-encoders**
(https://github.com/arseneyr/wasm-encoders), licença MIT, copyright (c) 2020-2024 arseneyr.
O texto da licença está em `LICENSE-wasm-media-encoders.txt`, ao lado destes arquivos.

Eles rodam no aparelho do usuário: o áudio não sai do navegador. O MP3 usa o LAME compilado
para WebAssembly e o OGG usa o libvorbis, ambos sob suas próprias licenças (LGPL / BSD), dentro
do binário do projeto acima.
