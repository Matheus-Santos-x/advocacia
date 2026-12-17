# Módulos prontos (testados em site publicado)

Copie o arquivo para `js/` (HTML puro) ou `src/lib/` (React + Vite) e importe. Não reescreva: cada um
resolve uma diferença entre PC e celular explicada em `references/regras-pc-e-celular.md`.

| Arquivo | Para quê | Regra |
|---|---|---|
| `scroll-suave.js` | Inércia do scroll no celular, só para as animações (PC: valor real, pois o Lenis já suaviza) | 2 |
| `mola.js` | Mola criticamente amortecida (câmera e objeto), seguidor com teto de velocidade (seção presa no celular), curvas | 3 e 4 |
| `revelar-palavras.js` | Texto que se escreve com o scroll: blur no PC, versão leve no celular | 6 |
| `qualidade-3d.js` | Níveis de qualidade do 3D e rebaixamento automático; `?q=0..3` | 5 |
| `faixa-viva.js` | Faixa infinita que roda sempre e acelera/volta com o scroll (sem animação CSS) | 8 |
| `seletor-proprio.js` + `.css` | Lista própria no lugar do `<select>` nativo, na paleta do site | 13 |
| `react/SeletorProprio.jsx` | O mesmo seletor em React (`lucide-react`) | 13 |

## Exemplo (HTML puro)

```html
<link rel="stylesheet" href="css/seletor-proprio.css">
<script type="module">
  import { iniciarFaixas } from './js/faixa-viva.js';
  import { iniciarSeletores } from './js/seletor-proprio.js';
  iniciarFaixas();
  iniciarSeletores();
</script>
```

## Exemplo (React)

```jsx
import { criarFaixaViva } from '../lib/faixa-viva.js';
const trilha = useRef(null);
useEffect(() => criarFaixaViva(trilha.current), []);
```
