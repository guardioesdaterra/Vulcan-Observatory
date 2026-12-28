/* Word: abre um .docx no editor do SuperDoc, tudo no navegador, e devolve o .docx. */
import { SuperDoc } from 'superdoc';
import 'superdoc/style.css';

const $ = (s) => document.querySelector(s);
let sd = null;

export async function abrirDocx(file) {
  if (!file) return;
  const status = $('#docxStatus');
  status.textContent = 'Abrindo…';
  $('#docxCard').hidden = false;
  const alvo = $('#docxEditor');
  alvo.innerHTML = '';
  try {
    if (sd && typeof sd.destroy === 'function') { try { sd.destroy(); } catch (_) {} }
    sd = new SuperDoc({
      selector: '#docxEditor',
      document: file,
      documentMode: 'editing',
      onReady: () => {
        status.textContent = `${file.name} · pronto para editar`;
        $('#docxSave').disabled = false;
      },
    });
  } catch (e) {
    status.textContent = `Não deu certo: ${e && e.message ? e.message : e}`;
  }
}

export async function salvarDocx() {
  const status = $('#docxStatus');
  if (!sd) return;
  try {
    const blob = await sd.export({ exportType: 'docx', triggerDownload: true });
    if (blob && blob.size) status.textContent = `Pronto: ${(blob.size / 1024).toFixed(0)} KB`;
  } catch (e) {
    status.textContent = `Não deu certo ao salvar: ${e && e.message ? e.message : e}`;
  }
}
