// Entrada de biblioteca do Corta: o Estúdio de legendas (/ferramentas/legendas/)
// carrega este arquivo para transcrever no próprio aparelho com o mesmo Whisper,
// sem duplicar modelo nem código. O build publica dist/assets/studio-entry-*.js e
// o scripts/build-corta.mjs escreve studio-entry.json ao lado do app.
import { openLocal, analyze } from './media.js';
import { phrases } from './planner.mjs';

/** @returns {Promise<{start:number,end:number,text:string,words?:{text:string,start:number,end:number}[]}[]>} */
export async function transcribeFile(file, { signal, language, onProgress, onBackend } = {}) {
  const media = await openLocal(file);
  try {
    if (!media.audio) throw Error('Este arquivo não tem faixa de áudio.');
    const out = await analyze(media, {
      language: language || 'portuguese',
      level: -38,
      transcribe: true,
      signal,
      onProgress,
      onBackend,
      // o modelo e o runtime ficam dentro do app do Corta: /ferramentas/reels/app/model|runtime/
      modelBase: new URL('/ferramentas/reels/app/', location.href).href,
    });
    return phrases(out.words).map((c) => ({ start: c.start, end: c.end, text: c.text, words: c.words }));
  } finally {
    try { media.input.dispose(); } catch { /* já liberado */ }
  }
}
