# Enio Neto — Interactive 3D & Kinetic Portfolio

Portfólio interativo construído com **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js (WebGL + GLSL shaders)**, **GSAP ScrollTrigger** e **Lenis**.

## Destaques
- **Motor WebGL Zero-GC (60fps):** escultura metálica fluida em *Vertex Shader* reagindo ao mouse que se fragmenta em 3.200 partículas na GPU durante o scroll e se remonta no encerramento.
- **Coreografia Editorial (GSAP + Lenis):** preloader em cortina, tipografia cinética (sólido ↔ outline), marquee acoplado à velocidade e direção da rolagem, manifesto travado palavra por palavra, trilho horizontal em tela cheia com `skew` por velocidade e inversões de contraste preto ↔ branco.
- **Projetos em destaque:**
  - `machine-learning-soja` — Previsão probabilística (D+1 a D+4 · 72 features · XGBoost · P10–P90)
  - `house-prices-ml` — Kaggle Leaderboard #58 Global (Comitê de 5 modelos · CV 0.1096 RMSLE)
  - `tentacle-agy` — Dynamic Island nativa em Tauri v2 + Rust + React 19 (Windows & macOS)
- **Skill incluída:** [imersiveSkill.md](./imersiveSkill.md) e [.agents/skills/imersive-skill/SKILL.md](./.agents/skills/imersive-skill/SKILL.md).

## Como rodar localmente
```bash
npm install
npm run dev
```

## Build de produção
```bash
npm run build
npm run preview
```
