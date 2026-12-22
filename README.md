# GAOKAO 05:30 · 高三录像带 (Analog Horror × Shinkai Anime 3D Chinese Senior High Simulator)

> Built from scratch after kickoff during **Larpathon (Dec 22, 2026)** · Live 120fps 3D Browser Game: https://knight9lin.github.io/eight-am-campus-3d/

## What It Does
**GAOKAO 05:30 · 高三录像带** is a native **120fps+ Three.js 3D high-school survival & life-sim** built around **extreme tonal contrast (`极致的反差`)**: it opens like a dreamy Makoto Shinkai sunny anime campus, then slams you into a haunting **VHS / CCTV Analog Horror** tape of China’s Senior Year (`高三`) across a **3-Stage × 5-Period Daily Schedule** (*100 Days Left → 30 Days Left → Gaokao Day*), blending *《中国式家长》* Family Face (`家长面子`) & daily schedule planning with real 3D gameplay—before shattering all VHS static into a radiant golden sunset graduation finale.

## The Twist (Sunny Makoto Shinkai Anime ↔ VHS Analog Horror Extreme Contrast)
- **🎬 Real-Time In-Engine 3D Opening Cinematic (`src/cinematics.js`)**: Opens with sunlit sakura & ginkgo petals, animated Lotus Fountain water jets, and soft anime piano—then **SLAMS** with a record scratch, VHS static, and 05:30 school bell: **"WAKE UP. NOT TOKYO. CHINESE SENIOR HIGH."** Camera swoops seamlessly into playable 45° 3D gameplay.
- **🗓️ Extended 3-Stage × 5-Period High-School Timetable (`src/gameEngine.js` & `src/classroom3d.js`)**: Every stage (`Day 1: 距高考 100 天` → `Day 2: 距高考 30 天` → `Day 3: 高考决战日`) plays out five distinct 3D scenes & mechanics:
  1. **`① 05:30 早读冲刺` (Outdoor 3D Campus Sprint)**: Sprint from Dorm 402 to Teaching Hall, grab 3D Golden Key-Points, and Perfect-Parry (`[SPACE]`) flying WuSan Homework orbs. Entering Teaching Hall seamlessly cuts indoors!
  2. **`② 08:00 教室自习` (True 3D Indoor Classroom Desk View)**: Sit behind towering desk stacks of *五年高考·三年模拟* facing the green chalkboard & red slogan banner. Hold `[SPACE]`/`[E]` to bow your head and study for your 750-pt exam; release to recover Sanity—but when the chalk stops and ceiling fluorescent tubes flicker sickly hospital-green, the **3D Head Teacher snaps 180° around with glowing crimson pinhole eyes** under `CAM-04` VHS scanlines!
  3. **`③ 10:00 广播体操` (3D Red Track 12-Classmate Formation)**: Perform the 10-beat Ninth Broadcast Calisthenics rhythm (`W/A/S/D/SPACE`) in unison with 12 uniformed 3D classmates as `CAM-07` subtly escalates from sunny morning drills into eerie robotic synchronization.
  4. **`④ 14:30 放榜训话` (3D Low-Angle Classroom Podium View)**: Receive a **recorded 750-pt Mock Exam Transcript** (`语文 / 数学 / 英语 / 理综 + 年级排名`, tracked across Days 1–3) while the towering 3D Head Teacher publicly scolds you from the podium based on your exact performance—choosing your response shapes Conduct, Sanity, and **`家长面子` (Family Face)**.
  5. **`⑤ 23:30 熄灯查寝` (`NV-CAM 402` Night-Vision Analog Horror)**: **`【高三宿舍守则】`** 23:30 lights-out, strictly no bathroom allowed. Dorm 402 snaps pitch-black under green night-vision grain as Dorm Aunty’s volumetric 3D flashlight sweeps the courtyard—make real 3-choice stealth decisions before planning tomorrow’s **`《中国式家长》` Daily Schedule** (`极限刷题` / `均衡作息` / `摸鱼保命`).
- **💬 42-Quote Authentic Chinese Parent, Teacher & Relative WeChat Bombardment (`src/familyMessages.js`)**: Pause (`idle >= 1.45s`) or wait on cooldowns, and up to **3 overlapping WeChat / Parent-Group / Relative-Group / Campus PA notifications** stack into the bottom-right corner with real WeChat chimes (*“全家的希望都在你身上”*, *“你们是我带过最差的一届”*, *“考不上重点大学怎么见亲戚”*, *“提高一分干掉千人”*). Three unread cards trigger **Mental Overload** sanity drain; press **`[G]`** (`回复“知道了在学”`) to swallow the guilt into readiness!
- **🌅 Extreme-Contrast Sunset Graduation Finale**: Surviving Stage 3 shatters ALL VHS scanlines and horror static into a warm Makoto Shinkai golden sunset orbit as **swirling white Gaokao draft-paper confetti** and ginkgo leaves rain across campus!

## Handcrafted Stylized 3D Architecture (100% Procedural Three.js — Zero External GLB/CDN!)
- **Post-Processing & Lighting**: Real `EffectComposer` + `UnrealBloomPass` with explicit `4× MSAA` `UnsignedByteType` render target (NaN-proof sunlight bloom), volumetric diagonal sunbeams (`丁达尔光束`), distant mountain horizon, towering anime cumulonimbus clouds (`积雨云`), and dynamic warm-daylight ↔ flickering hospital-green ↔ night-vision lighting transitions.
- **Beveled & Curved Campus + Indoor Classroom**: `RoundedBoxGeometry` beveled architecture, procedural stucco & roof-tile bump maps, `ExtrudeGeometry` semicircular arches and sweeping Chinese pagoda roofs, Dorm 402 balconies + outdoor AC units + rooftop solar water heaters, Teaching Hall portico + live clock spire, animated Lotus Fountain jets, organic `TubeGeometry` ginkgo/sakura trees, `LatheGeometry` stylized anime student + spoked yellow bike, **true 3D indoor classroom** (chalkboard, red countdown banner, podium, textbook mountains, 11 seated classmates, flickering fluorescent tubes), and **12-classmate Red Track calisthenics squad**.

## AI Mode & Architecture
1. **Online Contextual UCB1 AI Head Teacher (`src/aiDirector.js`)**: Adapts across **6 high-school pressures** (`WuSan Homework Barrage`, `PE Stolen by Math`, `23:30 Bell Shockwave`, `Head Teacher Death Stare`, `Pop-Quiz Siren`, `Mock Ranking Anxiety`) using live EWMA Q-updates (`α = 0.36`) rendered on a live 4-color Q-Value Oscilloscope.
2. **Cross-Run Persistent Memory (`localStorage`)**: Carries damped Q-priors (`42%`) into Run #2–#9 (`LV.1` → `LV.9`) and delivers a personalized AI Behavioral Coping Debrief.
3. **6-Provider Free Live LLM Co-Director (`src/llmDirector.js`)**: Optional client-side integration for **Gemini (Google AI Studio)**, **Groq**, **Cerebras**, **Mistral**, **OpenRouter**, and zero-key **Local Ollama** to dynamically generate bespoke high-school dilemmas mid-run.

## Scoring & Verification
- **Multi-Period Scoring**: Morning Sprint Golden Key-Points & Perfect Parries (`+115`–`+140`) + Classroom Desk Study progress (`+0–100%` directly boosts your 750-pt Mock Exam score) + 10-Beat Broadcast Calisthenics streak (`+40`–`+85`/beat) + Recorded 750-pt Mock Exam Ranking + 23:30 Dorm Rules stealth (`+130`–`+150`), all balanced across **4 `《中国式家长》` gauges**: Conduct (`操行`), Family Face (`家长面子`), Energy (`体力`), and Sanity (`心态`).
- Verified via `13/13` automated Node multi-scene unit & scenario tests (covering campus collisions, 120fps physics, 5-period schedule progression, 3D Classroom study/stare horror mechanics, 10-beat Calisthenics rhythm, recorded 750-pt Mock Exam history & Podium Critique, 23:30 lights-out rules, Daily Schedule Planner, 42-quote WeChat pressure stack, 3-step live tutorial, opening/ending 3D cinematics, UCB1 adaptation, and Daily Seed determinism):
```bash
npm test      # Runs 13/13 automated multi-scene, horror, exam & AI tests
npx serve .   # Play locally at native 120fps+ monitor refresh rate
```

## Free Models & Known Limits
- **Built-In Zero-Cost AI**: Contextual UCB1 RL + Persistent Memory works 100% offline with zero API keys.
- **Optional Free LLM Tiers**: Pre-configured for Gemini 2.5 Flash, Groq Llama 3.3 70B, Cerebras Llama 3.1 8B, Mistral Small, OpenRouter Free, and Local Ollama. Built after kickoff with **Antigravity**.
- **Known Limits**: Scores, mock exam records & AI memory save locally per browser (`localStorage`); optional free LLM endpoints depend on provider CORS/rate limits; designed keyboard-first (`WASD` + `SHIFT`/`SPACE`/`J`/`E`/`G`/`V`) with clickable HUD buttons for every action and period.

## License
MIT License — see [LICENSE](./LICENSE).
