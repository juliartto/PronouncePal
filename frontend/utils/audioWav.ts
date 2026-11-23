const TAXA_AMOSTRAGEM = 16000;
const DURACAO_MINIMA_SEGUNDOS = 0.3;

function escreverTexto(view: DataView, posicao: number, texto: string) {
  for (let i = 0; i < texto.length; i++) {
    view.setUint8(posicao + i, texto.charCodeAt(i));
  }
}

// WAV PCM 16 bits mono: cabeçalho de 44 bytes seguido das amostras
function codificarWav(amostras: Float32Array): ArrayBuffer {
  const tamanhoDados = amostras.length * 2;
  const buffer = new ArrayBuffer(44 + tamanhoDados);
  const view = new DataView(buffer);

  escreverTexto(view, 0, "RIFF");
  view.setUint32(4, 36 + tamanhoDados, true);
  escreverTexto(view, 8, "WAVE");
  escreverTexto(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, TAXA_AMOSTRAGEM, true);
  view.setUint32(28, TAXA_AMOSTRAGEM * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  escreverTexto(view, 36, "data");
  view.setUint32(40, tamanhoDados, true);

  for (let i = 0; i < amostras.length; i++) {
    const valor = Math.max(-1, Math.min(1, amostras[i]));
    view.setInt16(44 + i * 2, valor < 0 ? valor * 0x8000 : valor * 0x7fff, true);
  }

  return buffer;
}

export async function converterParaWav16kHzMono(gravacao: Blob): Promise<Blob> {
  const contexto = new AudioContext();
  let audio: AudioBuffer;
  try {
    audio = await contexto.decodeAudioData(await gravacao.arrayBuffer());
  } catch {
    throw new Error("Não foi possível processar o áudio gravado. Tente gravar novamente.");
  } finally {
    await contexto.close();
  }

  if (audio.duration < DURACAO_MINIMA_SEGUNDOS) {
    throw new Error("A gravação ficou muito curta. Leia a frase em voz alta antes de parar.");
  }

  // O OfflineAudioContext com 1 canal a 16 kHz já mistura para mono e reamostra
  const offline = new OfflineAudioContext(1, Math.ceil(audio.duration * TAXA_AMOSTRAGEM), TAXA_AMOSTRAGEM);
  const fonte = offline.createBufferSource();
  fonte.buffer = audio;
  fonte.connect(offline.destination);
  fonte.start();

  const convertido = await offline.startRendering();
  return new Blob([codificarWav(convertido.getChannelData(0))], { type: "audio/wav" });
}
