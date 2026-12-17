/* =====================================================================
   qualidade-3d.js: níveis de qualidade do 3D com rebaixamento automático
   ---------------------------------------------------------------------
   O que pesa no celular é o BORRÃO DE MOVIMENTO em resolução cheia, MSAA e SOMBRA 2048,
   não a nitidez. Então o celular começa no nível 2 e o PC no 3; se os quadros caírem,
   desce sozinho. Nunca sobe de volta (trocar no meio do scroll aparece).
   ?q=0..3 no link força um nível (para comparar e para capturas no Playwright).
   ===================================================================== */
export const NIVEIS = [
  { dpr: 1.25, borrao: false, escalaBorrao: 0,   msaa: 0, sombra: 0 },    // 0 mínimo (DPR < 1,25 fica serrilhado)
  { dpr: 1.35, borrao: false, escalaBorrao: 0,   msaa: 0, sombra: 512 },  // 1 celular fraco
  { dpr: 1.5,  borrao: true,  escalaBorrao: 0.7, msaa: 0, sombra: 1024 }, // 2 celular (início)
  { dpr: 2,    borrao: true,  escalaBorrao: 1,   msaa: 4, sombra: 2048 }, // 3 PC
];

export function nivelInicial(limiteCelular = 960) {
  const q = new URLSearchParams(location.search).get('q');
  if (q !== null && NIVEIS[+q]) return { nivel: +q, travado: true };
  return { nivel: innerWidth < limiteCelular ? 2 : 3, travado: false };
}

/* Chame medir(dt) a cada quadro RENDERIZADO. aoBaixar(novoNivel) aplica o nível.
   Ao ligar/desligar sombra: material.needsUpdate = true em todos os materiais.
   Ao mudar DPR: compare com o DPR aplicado (não zere canvas.width: pisca branco). */
export function criarMonitor({ nivel, travado, aoBaixar }) {
  let aquecimento = 2.5, soma = 0, quadros = 0, janela = 0;
  return {
    get nivel() { return nivel; },
    medir(dt) {
      if (travado || dt > 0.25) return;            // ignora pausas (aba escondida etc.)
      if (aquecimento > 0) { aquecimento -= dt; return; }
      soma += dt; quadros++; janela += dt;
      if (janela < 1.5) return;
      const media = soma / quadros;
      soma = 0; quadros = 0; janela = 0;
      // < 45 fps desce um nível; para o 0 só se < 26 fps (economia de bateria trava em 30 fps)
      if (nivel > 1 && media > 1 / 45) { nivel--; aoBaixar(nivel); }
      else if (nivel === 1 && media > 1 / 26) { nivel = 0; aoBaixar(nivel); }
    },
  };
}
