# GAOKAO 05:30 · 高三录像带 (HD-2D Anime × Chinese Rules-Horror × Underground Romance AI Game)

> Built from scratch after kickoff during **Larpathon (Dec 22, 2026)** · Play Live at 120fps in Browser: https://knight9lin.github.io/eight-am-campus-3d/

## What It Does
**GAOKAO 05:30 (高三录像带)** turns the suffocating reality of Chinese Senior High (*Gaokao* / 高三) into a **120fps Hybrid HD-2D browser game** built around **extreme contrast**: it opens like a warm Makoto Shinkai anime campus, then fractures into cold fluorescent **Chinese Rules-Horror VHS** across **3 Gaokao Countdown Stages** (*100 Days Left → 30 Days Left → Gaokao Day*, 5 structured periods/day). Obey the **3 Iron School Rules**, outsmart an **Anti-Romance Double-Feint AI Head Teacher**, navigate **42 real Chinese parent/teacher WeChat messages** (Comply `[G]` vs Set Healthy Boundaries `[H]`), and risk passing **secret underground notes (`[L]`)** to your desk-mate **Lin** to melt the horror and unlock the **True Sunset Ending**.

## The Twist: Rules-Horror VHS ↔ Underground Romance & Shinkai Sunlight
- **Three Iron Rules (`【高三怪谈守则】`)**:
  1. *Never look up when the chalk stops.*
  2. *Underground romance is strictly forbidden — caught notes are confiscated and parents are called.*
  3. *23:30 sharp lights-out — never leave bed or light a phone under the blanket.*
- **Hybrid HD-2D Presentation**:
  - **Outdoor Campus & 12-Classmate Track**: 120fps Three.js sunlit miniature campus (`4× MSAA` `UnsignedByteType` `EffectComposer` + `UnrealBloomPass`, volumetric sunbeams, animated fountain, ginkgo leaves) populated with **transparent HD-2D anime paper-standee sprites** casting real 3D shadows.
  - **2.5D Multi-Layer Parallax Classroom & Podium**: Handcrafted painted anime classroom backdrop layered with animated **Head Teacher** (back-turned chalk writing → sudden 180° crimson-eyed glare under flickering sickly-green fluorescents) and **desk-mate Lin** across the aisle.
  - **Underground Romance Melts the Horror**: Successfully slipping Lin a folded paper note (`[L]` in Classroom), catching her 1-second **Secret Glance** (`[L]` during 10:00 Track Calisthenics), or sending an **Under-Blanket Cipher Reply** (`[2]` during 23:30 Dorm Curfew) temporarily **melts all VHS scanlines into warm golden Makoto Shinkai sunlight** (`+Bond ♥`, `+Sanity`) — **but** spikes **AI Suspicion**, arming the Head Teacher's **Double-Feint Fake-Turn traps**!
- **Real Coping Mechanics + 4 Collectible Endings (`One More Try!`)**:
  - Every WeChat parent/teacher ping lets you choose between **`[G] Comply ("Got it, studying")`** (`+Readiness, +Face, -Sanity`) and **`[H] Mute & Breathe`** (`+12 Sanity, -6 Face`, setting a healthy boundary!).
  - **4 Endings**: 🌅 **True Ending — `SUNSET PROMISE`** (full-screen painted sunset CG + swirling exam draft papers when `Bond ♥ ≥ 55%`), 🏆 **`HOLLOW TOP SCORER`** (high marks, empty youth), 🚨 **`CONFISCATED & EXPELLED`** (Rule #2 caught & parents summoned), and 📼 **`GRADE 13 TAPE LOOP`** (`◀◀ REW 05:30` analog horror rewind back to Day 1).
- **Judge-Friendly Bilingual Toggle**: Defaults to clean English UI while preserving iconic Chinese red countdown banners, chalkboard equations, and bilingual WeChat messages — plus a 1-click **`EN → 中文`** toggle in the HUD.

## AI Mode & Architecture
1. **Online Contextual UCB1 AI Head Teacher (`src/aiDirector.js`)**: Adapts across **6 high-school pressures** using Upper Confidence Bound exploration + live EWMA Q-updates (`α = 0.36`) plotted on a live 4-color Q-Value Oscilloscope.
2. **Psychological Anti-Romance Double-Feint Profiler (`src/gameEngine.js`)**: Tracks your fake-study reflexes and aisle note-passing (`AI SUSPICION 0–100%`), dynamically triggering **Double-Feint Fake-Turns** (`warning → fake relax → instant 180° crimson glare`) and calling out confiscated notes during the 14:30 Podium Exam Critique!
3. **Cross-Run Persistent Memory (`localStorage`)**: Carries damped Q-priors (`42%`) across runs (`LV.1` → `LV.9`) and generates an end-of-run AI Behavioral Coping Debrief.
4. **6-Provider Free Live LLM Co-Director (`src/llmDirector.js`)**: Optional client-side integration for **Gemini 2.5 Flash (Google AI Studio)**, **Groq (Llama 3.3 70B)**, **Cerebras (Llama 3.1 8B)**, **Mistral Small**, **OpenRouter Free**, and zero-key **Local Ollama**.

## Scoring & Automated Verification
- Multi-period scoring across **05:30 Sprint**, **2.5D Classroom Mastery & Underground Notes (`[L]`)**, **10-Beat Track Calisthenics & Secret Glances (`[L]`)**, **Recorded 750-pt Mock Exam Transcripts (Days 1–3)**, and **23:30 Dorm Rules**, balanced across **5 gauges** (`Conduct`, `Family Face`, `♥ Secret Bond`, `Energy`, `Sanity`).
- Verified via **`16/16` automated Node unit & scenario tests** + headless Chrome WebGL verification (`0` console errors across all scenes):
```bash
npm test      # Runs 16/16 automated multi-scene, romance, rules-horror, 4-ending & AI tests
npx serve .   # Play locally at native 120fps+ monitor refresh rate
```

## Free Models & Known Limits
- **Built-In Zero-Cost AI**: Contextual UCB1 RL + Psychological Double-Feint Profiler + Cross-Run Memory runs 100% offline with zero API keys.
- **Optional Free LLM Tiers**: Pre-configured for Gemini, Groq, Cerebras, Mistral, OpenRouter, and Local Ollama. Built after kickoff with **Antigravity**.
- **Known Limits**: Scores, mock exam records & AI memory save locally per browser (`localStorage`); optional free LLM endpoints depend on provider CORS/rate limits; designed keyboard-first (`WASD` + `SHIFT`/`SPACE`/`L`/`G`/`H`/`E`/`V`) with clickable buttons for every action.

## License
MIT License — see [LICENSE](./LICENSE).
