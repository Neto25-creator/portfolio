---
name: imersive-skill
description: >-
  Reverse-engineered blueprint and strict engineering rules from Awwwards Site of the Year/Day
  benchmarks (igloo.inc, lusion.co, activetheory.net, landonorris.com). Use when building
  high-craft, 60fps immersive websites combining kinetic editorial typography, GSAP ScrollTrigger
  choreography, Lenis inertial scroll, DOM-to-WebGL shader synchronization, particle/vertex
  morphing, and bold visual transitions without heavy laggy 3D dioramas.
---

# Imersive Skill — Arquitetura Awwwards (Igloo × Lusion × Active Theory × Lando Norris)

Esta skill sintetiza os padrões reais que tornam **igloo.inc**, **lusion.co**, **activetheory.net** e **landonorris.com** experiências memoráveis, fluidas (60–120fps) e visualmente profissionais — e bloqueia os erros que fazem sites WebGL parecerem lentos, vazios ou "amadores".

---

## 1. Engenharia Reversa das 4 Referências

| Site | Prêmio / Assinatura | Como Funciona por Baixo dos Panos | O Que Extrair |
| :--- | :--- | :--- | :--- |
| **igloo.inc** *(Abeto & Bureaux)* | Awwwards SOTY | Câmera presa a trilho (`CatmullRomCurve3`) com inércia (*lerp*), formas procedurais esculturais + shaders GLSL (cristais, glitch de UI, aberração sutil) e nuvem de partículas volumétricas no rodapé. Pacing testado em *previs* antes do polimento. | Ritmo contínuo de câmera, transições sem cortes secos, shaders matemáticos no lugar de modelos pesados e encerramento orgânico. |
| **lusion.co** *(Lusion v3)* | Awwwards SOTY | **1 único canvas WebGL full-screen** sincronizado com coordenadas do DOM (*DOM-to-WebGL Scroll Sync*), loop **Zero-GC** (zero alocações no `rAF`), física leve customizada (molas/Verlet) + deformação de vértices na GPU reagindo ao cursor e FBO transitions. | Mistura perfeita entre tipografia editorial gigante + WebGL orgânico/tátil rodando a 60–120fps sem drift entre HTML e Canvas. |
| **activetheory.net** *(Active Theory)* | Developer SOTY | Runtime **Zero-Allocation** (`Float32Array` pré-alocado), partículas e fluidos calculados na GPU (vertex/fragment shaders ou GPGPU ping-pong), máquina de estados entre cenas (sem remontar canvas) e UI híbrida (tipografia nítida no DOM + micro-HUD/efeitos no WebGL). | Estética escura atmosférica de altíssimo contraste, fluidez absoluta em qualquer monitor (delta-time) e foco interativo em projetos. |
| **landonorris.com** *(OFF+BRAND)* | Awwwards SOTD | **Densidade extrema de movimento 2D + 3D cirúrgico**: GSAP `ScrollTrigger` com `pin: true` + `scrub`, tipografia cinética (*split text*, sólido ↔ outline, `skew` por velocidade), SVGs que se desenham no scroll (`stroke-dashoffset`), máscaras `clip-path`, marquees reativos à velocidade e apenas **1 ativo 3D icônico** (nunca um cenário inteiro de caixinhas). | Densidade de movimento, mudanças bruscas de ritmo e contraste (escuro ↔ claro), seções travadas que mudam de direção (vertical → horizontal) e microinterações viciantes. |

---

## 2. Escolha de Arquétipo (Obrigatório Antes de Codar)

Antes de escrever código, escolha **um** arquétipo e comprometa-se 100% com ele:

1. **Editorial Cinético + WebGL DOM-Synced *(Estilo Lando Norris × Lusion — Padrão Recomendado sem `.glb`)***
   - Página longa de altíssima densidade de movimento (GSAP ScrollTrigger + Lenis).
   - 1 canvas WebGL fixo ao fundo renderizando **shader fluido/topográfico/partículas orgânicas** + **planos WebGL sincronizados às imagens dos projetos** com distorção por velocidade de scroll e mouse.
   - Alternância deliberada de ritmo: Hero monumental → Marquee invertido → Manifesto travado (palavra por palavra) → Galeria horizontal travada (`pin`) → Lista interativa com inversão de cor → Contato em corte de tema.

2. **Escultura / Partículas em Morphing + Narrativa Pinned *(Estilo Active Theory × Lusion)***
   - Um único protagonista abstrato/matemático de altíssima qualidade na GPU (ex.: malha deformada por Simplex/Curl noise ou nuvem de 15k–40k partículas fazendo **morphing entre 3–4 formas** no vertex shader) enquanto seções editoriais coreografadas envolvem e respondem ao progresso do scroll.

3. **Jornada Espacial em Câmaras 3D *(Estilo Igloo Inc — EXIGE assets `.glb` reais com bake ou escultura pura em shaders)***
   - Câmera percorrendo um trilho `CatmullRomCurve3` através de câmaras distintas que surgem e se transformam no scroll.
   - **Só usar este arquétipo se houver modelos `.glb` profissionais (Blender/Draco/baked lighting) ou superfícies puramente esculturais/SDF/shader.** Nunca tentar simular móveis ou hardware complexo com primitivas básicas.

---

## 3. As 7 Leis Obrigatórias de Execução

### Lei 1 — Densidade de Movimento (Regra dos 15%)
- O usuário **nunca** deve rolar mais de 15% da página vendo o mesmo layout estático ou a mesma câmera presa.
- Cada bloco precisa introduzir uma mudança clara de ritmo:
  - Direção (scroll vertical → trilho horizontal travado com `pin: true`).
  - Contraste (fundo `#060608` → faixa ou seção inteira `#F4F4F2` invertida → retorno ao escuro).
  - Escala tipográfica (display monumental `10vw` → micro-telemetria mono `10px`).
  - Velocidade (marquees e `skewY` acoplados à `velocity` real do Lenis).

### Lei 2 — Proibição de "Diorama de Caixinhas" (3D Honesto)
- **NUNCA** construir objetos realistas complexos (computadores, notebooks, carros, móveis, rostos, escritórios) empilhando `BoxGeometry` e `CylinderGeometry` em código. O resultado sempre parece um brinquedo low-poly amador perto do padrão Awwwards.
- Sem arquivos `.glb` feitos em 3D profissional, use exclusivamente o que **GLSL + Three.js** entregam com qualidade cinematográfica real:
  - **Superfícies líquidas / metálicas / topográficas deformadas em Vertex Shader** (com normais recalculadas e reflexo de estúdio/Fresnel).
  - **Campos de partículas em BufferGeometry** com morphing na GPU entre distribuições matemáticas.
  - **Planos de mídia sincronizados ao DOM (DOM-to-WebGL)** com shaders de distorção por velocidade de scroll, onda no hover e aberração cromática sutil nas bordas.

### Lei 3 — Coreografia GSAP ScrollTrigger + Lenis (Zero Drift)
- **Lenis** controla 100% da rolagem inercial. **Remover** `scroll-behavior: smooth` do CSS.
- Conectar Lenis diretamente ao ticker do GSAP:
  ```ts
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  ```
- Usar `gsap.context()` (ou `@gsap/react` `useGSAP`) para cleanup limpo no unmount.
- Expor `scrollVelocity` (amortecida por lerp) para dirigir `skew`, velocidade de marquees e intensidade de deformação nos shaders WebGL.

### Lei 4 — Tipografia Cinética & Vetores Vivos (DNA Lando Norris)
- **Tipografia como arquitetura:** títulos monumentais (`clamp(3.2rem, 10.5vw, 9.5rem)`), `line-height: 0.86–0.94`, `letter-spacing: -0.04em`, contrastados com rótulos monoespaçados (`10–11px`, `tracking: 0.2em`).
- **Revelações obrigatórias (nunca usar `fade-in` genérico):**
  - Texto saindo de máscara (`overflow-hidden` + `translateY(110%) → 0%`) com stagger curto (`0.03–0.05s`).
  - Manifesto sincronizado ao scroll (*scrub* acendendo palavra por palavra de `opacity: 0.15 → 1.0`).
  - Revelação de mídia/cards por `clip-path: inset(...)` sincronizada ao scroll.
  - Linhas e divisórias **SVG desenhadas no scroll** via `stroke-dasharray` / `stroke-dashoffset`.

### Lei 5 — Orçamento Rígido de 60fps & Zero-GC (DNA Lusion + Active Theory)
- **Zero alocações no loop `requestAnimationFrame`:** pré-alocar `Vector2`, `Vector3`, `Matrix4`, `Color` fora da função de render.
- **Zero `setState` do React dentro do `rAF`:** manter estado contínuo (scroll, mouse, velocity) em `refs` ou store mutável fora da reconciliação React; atualizar DOM via GSAP ou `style.transform` direto.
- **Framerate-independent lerp obrigatório:**
  ```ts
  const factor = 1 - Math.pow(1 - ease, delta * 60);
  ```
- **Limitar DPR:** `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))` (ou `2` apenas sem post-processing pesado).
- **Render direto preferencial:** só usar `EffectComposer` se estritamente necessário e **nunca** combinar `HalfFloatType` + MSAA 4x + `UnrealBloomPass` + múltiplos planos transparentes em tela cheia.
- **Proibições absolutas de GPU:**
  - ❌ `MeshPhysicalMaterial` com `transmission > 0` em cenas com scroll contínuo (dobra o render pass da cena inteira).
  - ❌ `backdrop-filter: blur(...)` sobre `<canvas>` WebGL animado (força recomposição cara de GPU todo frame).
  - ❌ `CanvasTexture.needsUpdate = true` contínuo em alta resolução no `rAF`.
  - ❌ Múltiplos planos transparentes de FBM/neblina cobrindo 100% da viewport (overdraw extremo).

### Lei 6 — Acabamento Visual, Cursor e Microinterações
- **Tone mapping obrigatório no WebGL:** `ACESFilmicToneMapping` + `SRGBColorSpace` + `RoomEnvironment` (via `PMREMGenerator`) sempre que houver materiais metálicos.
- **Cursor interativo (desktop `pointer: fine`):** segue o ponteiro com inércia suave, muda de forma/rótulo em mídia e projetos (`VER ↗`, `ARRASTE`, `ABRIR`) e aplica efeito magnético discreto em CTAs principais.
- **Preloader rápido e coreografado (≤ 1.2s):** contador tipográfico `00 → 100%` seguido de abertura em cortina (`clip-path` ou `translateY`) encadeada diretamente na entrada do Hero (sem pausa morta).
- **Inversão de hover tátil:** botões e faixas de lista invertem instantaneamente preenchimento/texto (`preto ↔ branco`) com deslocamento suave de ícone/seta.

### Lei 7 — Responsividade, Mobile e Acessibilidade
- Em `< 768px`: reduzir complexidade de shader/partículas em 50%, desativar cursor customizado, converter trilho horizontal travado em pilha fluida se o espaço horizontal comprometer legibilidade.
- Respeitar `prefers-reduced-motion: reduce` (desligar parallax pesado, marquees rápidos e deformações intensas).

---

## 4. Workflow Obrigatório de Produção (4 Fases)

1. **Fase 1 — Mapa de Ritmo (Previs no Papel):**
   - Definir em tabela as seções (`0% → 100%`), especificando para cada uma: **Tema (Escuro/Claro)**, **Mecânica de Scroll** (`normal`, `pinned scrub`, `horizontal pin`), **Elemento WebGL/Shader ativo** e **Animação Tipográfica/SVG**.
2. **Fase 2 — Fundação 60fps:**
   - Subir Lenis + GSAP ScrollTrigger + `scrollVelocity` + Canvas WebGL único (Zero-GC) antes de empilhar UI.
3. **Fase 3 — Coreografia & Contraste:**
   - Implementar tipografia cinética, seções travadas, inversões P&B (ou paleta da marca), shaders de mídia/fundo e microinterações táteis.
4. **Fase 4 — Auditoria Real no Navegador:**
   - Abrir em desktop (`1440×900`) e mobile (`390×844`), rolar de 0% a 100% verificando:
     - [ ] Zero engasgos (60fps estáveis durante scroll rápido).
     - [ ] Zero erros de console ou shaders WebGL.
     - [ ] Nenhuma seção parece "parada" ou "site genérico de template".
     - [ ] Contraste, hierarquia tipográfica e leitura impecáveis em todas as resoluções.
