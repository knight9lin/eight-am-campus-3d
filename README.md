# 8AM Campus 3D · 从高三到大学 (120fps Three.js Chinese Student Survival Sandbox)

> Built from scratch after kickoff during **Larpathon (Dec 22, 2026)** · Live 3D Browser Game: https://knight9lin.github.io/eight-am-campus-3d/

## What It Does
**8AM Campus 3D** is a native **120fps+ Three.js 3D open-campus survival sandbox** that turns the real, grueling, darkly funny journey of a Chinese student—from **Act I: Senior High (`高三`)** straight through to **Act II: University (`大学`)**—into a vivid, Makoto Shinkai-lit 3D world with **6 explorable landmarks**, dynamic **05:30 AM → 23:30 PM** lighting, shared-bike riding, 3D Perfect Parries, real stealth decisions, and an adaptive **Online Contextual UCB1 AI Nemesis**.

## The Twist (Makoto Shinkai Anime Fake-Out → Two-Act Chinese Student Reality)
Most campus games freeze in one flat screen. **8AM Campus 3D** opens and closes with **real-time in-engine 3D cinematics (`src/cinematics.js`)** rendered using the exact same Three.js campus world, sky domes, golden ginkgo leaves, and character models—no pre-rendered video files or static slides:
- **🎬 In-Engine 3D Opening Cinematic**: Opens like a dreamy Makoto Shinkai Japanese anime (*golden ginkgo leaves, azure skies, sweeping fountain crane shot, warm piano arpeggios*)—then **SLAMS** with a record scratch and `05:30 AM` school alarm: **"WAKE UP. NOT TOKYO. CHINESE SENIOR HIGH."** Camera whips past Dorm 402 and Teaching Hall's crimson Death Stare cone before gliding **seamlessly into live 45° gameplay with zero loading screen**!
- **Act I — Senior High (`高三冲刺`)**: Wake at **05:30 AM** in your **blue-and-white school uniform (`蓝白校服`)**, sprint to **Teaching Hall (`教学楼`)** before Morning Reading locks, grind mock math & science papers at the **24h Study Hall**, evade the **Head Teacher’s crimson 3D Death Stare cone (`班主任死亡凝视`)**, and face the **23:30 Lights-Out Flashlight Check (`十一点半熄灯 · 严禁上厕所`)** where Dorm 402 windows snap dark and **Dorm Aunty’s volumetric 3D flashlight** sweeps the dorm—get caught awake and lose points, or choose between *Fake Sleep*, *Blanket Flashlight Grinding*, or *Sneaking Out to the Bathroom*!
- **🎓 Admission Letter Transition (`录取通知书`)**: Clear Act I’s mock exams to unlock your red-and-gold **University Admission Letter**—instantly swapping out of your high-school uniform into a **college streetwear hoodie** and mounting your **3D Yellow Shared Bike (`共享单车`)**!
- **Act II — University Life (`大学期末周 · ¥300 / $42 Budget`)**: Ride across campus at **120fps** (`[B]` Mount Bike, `[SHIFT]` Turbo Dash with FOV kick, `[J]` Jump over 2AM dorm noise waves, `[V]` toggle between **45° Diorama 3D** and **Behind-Bike Chase Cam**), beat **07:45 8AM QR roll-calls**, dodge spinning 3D **$9.50 Milk Tea traps**, eat **$3.50 1st Canteen trays** under glowing red lanterns, jog the **Red Campus Track** for free Sanity, and hustle **+$15 Campus Wall gigs** at **South Gate**!
- **🌅 In-Engine 3D Ending Credits**: Victory triggers a golden-hour Makoto Shinkai sunset 3D orbit around your graduate cruising the Yellow Shared-Bike ring under glowing streetlamps and falling ginkgo leaves with a **"THANK YOU FOR PLAYING"** credits sequence (defeat triggers a `23:30` blackout crane-up over Dorm 402's sweeping flashlight beam).

## AI Mode & Architecture
1. **Online Contextual UCB1 Multi-Armed Bandit AI Director (`src/aiDirector.js`)**: Continuously watches your zone dwell time, parry rate, energy, wallet cushion, and dilemma choices across **6 physical 3D tactics** (`WeChat 99+ Bomb`, `Fence Milk Tea Trap`, `2AM Dorm Noise Wave`, `Head Teacher Death Stare / Patrol NPC`, `Surprise Pop Quiz / Team Flake`, `Campus Micro-Bill`). Updates Q-values live via EWMA (`α = 0.36`) and exposes every weight on a live **4-color RL Q-Value Oscilloscope Sparkline** in the HUD.
2. **Cross-Run Persistent AI Nemesis Memory (`localStorage`)**: Carries damped tactic Q-priors (`40%`) and habit telemetry into Run #2–#9 (`LV.1` → `LV.9`). Mastered parrying in Run #1? Run #2 calls you out and shifts pressure toward Milk Tea traps & Death Stare patrols.
3. **6-Provider Free Live LLM Co-Director (`src/llmDirector.js`)**: Plug in any free-tier key directly from browser memory (zero backend, zero key storage) for **Gemini (Google AI Studio)**, **Groq**, **Cerebras**, **Mistral**, **OpenRouter**, or zero-key **Local Ollama** to dynamically generate brand-new playable Chinese student Dilemma Cards based on your live 3D game state!

## Scoring System
- **Morning Roll-Call Sign-In (05:30 / 07:45)**: `150 + (Streak × 35)` pts + `+15%` paper head-start + `+0.35×` Flow.
- **3D Perfect Parry (`[SPACE]` within `0.65s`)**: `+135` pts + `+8%` paper progress + `48ms` hit-stop shockwave (`+80` standard parry, `+45` `[F]` mute).
- **Jump Over 2AM Noise / Dodging Patrol**: `+45`–`+55` style pts.
- **23:30 Dorm Check & Daily Decisions**: `+110`–`+150` stealth/discipline bonus (or `-150` pts if caught awake inside Dorm Aunty’s 3D flashlight beam!).
- **Budget Discipline & Track**: `+80` per $3.50 1st Canteen tray, `+65` per resisted Boba trap, `+60` per Red Track jog, `+125` per Campus Wall gig.
- **Paper Submission**: `400 + Flow × 105 + Wallet × 4` pts; **Campaign Victory Bonus**: `Wallet × 16 + Sanity × 5 + Energy × 4 + Streak × 90` pts.

## How Simulation & Scenarios Are Verified
All 3D world bounds, solid building/fountain collisions, 120fps `dt = 1/120` physics, Shared Bike & Jump gravity, Act I → Act II Admission Letter progression, 05:30 Roll-Call, 23:30 Lights-Out 3-option check, Perfect Parry Q-value adaptation, Cross-Run Nemesis memory, and Daily Seed determinism are verified via Node’s built-in test runner:
```bash
npm test      # Runs 17/17 automated unit, scenario & 3D cinematic timeline tests
npx serve .   # Play locally at native 120fps+ monitor refresh rate
```

## Free Models & Tech Stack
- **3D Engine**: Vendored local **Three.js (`r170`)** — zero CDN dependency, native uncapped `requestAnimationFrame` (**60 / 120 / 144 / 165 FPS**), 100% procedural stylized 3D architecture & CanvasTextures, procedural Web Audio SFX.
- **Zero-Cost Built-In AI**: Client-side **Contextual UCB1 Reinforcement Learning + Cross-Run Persistent Memory** (works offline with zero API keys).
- **Optional Live LLM Co-Director**: Pre-configured for free tiers of **Gemini 2.5 Flash**, **Groq (`llama-3.3-70b-versatile`)**, **Cerebras (`llama3.1-8b`)**, **Mistral Small**, **OpenRouter Free**, and **Local Ollama**.
- **Coding Agent**: Built from scratch after kickoff using **Antigravity**.

## Known Limits
- **Local Storage Persistence**: High scores and Cross-Run AI Nemesis memory persist per browser via `localStorage` rather than a hosted backend database to keep the experience zero-cost and instant-load.
- **Browser CORS for Optional Live LLMs**: Gemini, Groq, OpenRouter, and CORS-enabled local Ollama work directly from browser memory; some free API tiers enforce per-minute rate limits, while the built-in UCB1 AI Nemesis runs 100% locally without limits.
- **Keyboard-First 3D Controls**: Designed for `WASD`/`Arrows` + `B`/`SHIFT`/`SPACE`/`J`/`E`/`V`, with clickable HUD buttons for every action.

## License
MIT License — see [LICENSE](./LICENSE).
