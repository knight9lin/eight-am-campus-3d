# GAOKAO 05:30 · 高三最后五天 (120fps 3D Chinese Senior High Survival Sandbox)

> Built from scratch after kickoff during **Larpathon (Dec 22, 2026)** · Live 3D Browser Game: https://knight9lin.github.io/eight-am-campus-3d/

## What It Does
**GAOKAO 05:30** is a native **120fps+ Three.js 3D survival action sandbox** that opens like a dreamy Makoto Shinkai Japanese anime high school—then slams you at **05:30 AM** into the brutal, surprising, darkly hilarious final 5 days of **Chinese Senior High (`高三`)**. No boring multiple-choice quizzes: survive the exhausting schedule, outsmart the **Head Teacher’s crimson Death Stare**, parry **3D WuSan Homework Bombs**, survive **23:30 no-bathroom dorm flashlight checks**, and ring the **Final Gaokao Bell** for a golden sunset graduation finale.

## The Twist (Shinkai Anime Fake-Out → Surprising, Exhausting High-School Action)
- **🎬 Real-Time In-Engine 3D Opening Cinematic (`src/cinematics.js`)**: Opens on sunlit sakura & golden ginkgo petals, animated Lotus Fountain water jets, and gentle anime piano—then **SLAMS** with a record scratch and 05:30 school alarm: **"WAKE UP. NOT TOKYO. CHINESE SENIOR HIGH."** Camera swoops seamlessly into playable 45° 3D gameplay with zero cut!
- **🧭 Interactive 4-Step Live Tutorial + 3D Golden Objective Arrow (`src/tutorial.js`)**: Zero reading wall! A glowing 3D golden arrow at your feet guides new players live through: ① **05:30 Morning Sprint** → ② **Grabbing 3D Golden Key-Points** → ③ **`[SPACE]` Perfect-Parry & Fake-Studying** → ④ **5-Day Gaokao Survival Loop** (replayable anytime via `? 教程 Tutorial`).
- **👀 Surprising, Playable Chinese High-School Mechanics (Not Passive Paper Grinding!)**:
  - **Head Teacher’s Back-Window Death Stare**: When the crimson 3D gaze cone locks onto the courtyard, **FREEZE or hold `[SPACE]` to "Fake Studying"** inside the beam for **`🎭 FAKE STUDY PASSED! +125`**—get caught running and lose Conduct!
  - **PE Teacher "Fell Sick" Ambush**: Tempting green "Free PE Period" beacons snap into a Math Pop-Quiz ambush unless you see through the trap!
  - **Active 3D Golden Key-Points & WuSan Homework Parries**: Sprint (`[SHIFT]`), ride your tubular **Campus Bike (`[B]`)**, Jump (`[J]`) over midnight bell shockwaves, and Perfect-Parry (`[SPACE]`) flying red Homework orbs with `48ms` hit-stop slow-mo!
  - **12:00 Canteen Auntie Hot-Tray Rush & 17:30 Mom’s Hot Soup at South Gate**: Rush to **1st Canteen** before lunch runs out, and sprint to the **South Gate iron fence** when Mom arrives with homemade hot soup (`+36 Sanity, +28 Energy`).
  - **💬 42-Quote Suffocating Chinese Family, Teacher & Campus PA WeChat Bombardment (`src/familyMessages.js`)**: Pause to catch your breath (`idle >= 1.45s`) or wait on a cooldown, and up to **3 stacked authentic WeChat / Parent-Group / Relative-Group / Campus PA notifications** slam into the bottom-right corner with real WeChat chimes (*“The whole family’s hopes rest on your shoulders!”*, *“You are the worst class I have ever taught!”*, *“One point beats a thousand rivals!”*, *“Study until you drop!”*). Let 3 pile up unread and suffer **Mental Overload**—or press **`[G]`** (`Reply "Got it, studying"`) to swallow the guilt and convert pressure into **`+4–6% Readiness` & Sprint Resolve**!
  - **🔦 23:30 Sharp Lights-Out (`十一点半熄灯 · 严禁上厕所 · 宿管手电查寝`)**: Dorm 402 windows snap pitch-black while Dorm Aunty’s volumetric yellow 3D flashlight sweeps the courtyard—make real 3-choice stealth decisions and freeze if caught in the beam!
- **🌅 Real-Time 3D Graduation Sunset Finale**: Ringing the Final Gaokao Bell triggers a warm Makoto Shinkai sunset orbit around your student cruising campus as **swirling white Gaokao draft-paper confetti** and golden ginkgo leaves rain across the sky!

## Handcrafted Stylized 3D Architecture (100% Procedural Three.js — Zero External GLB/CDN!)
Upgraded beyond flat blocks into a refined miniature anime campus:
- **Makoto Shinkai Lighting & Post-Processing**: Real `EffectComposer` + `UnrealBloomPass` + `4× MSAA` soft sunlight halation, volumetric diagonal sunbeams (`丁达尔光束`), distant pastel mountain valley horizon, towering anime cumulonimbus clouds (`积雨云`), and baked ground Contact AO shadows.
- **Beveled & Curved Architecture**: `RoundedBoxGeometry` beveled forms, bump-mapped stucco & ceramic roof tile textures, `ExtrudeGeometry` semicircular arches and sweeping upturned Chinese pagoda roofs, organic `TubeGeometry` curved tree trunks, and `LatheGeometry` stylized anime student avatar on a spoked yellow bike.
- **Dorm 402**: Pitched tiled roof, rooftop **solar water heaters (`太阳能热水器`)**, 2 tiers of balconies with railings, white **outdoor AC compressor units (`空调外机`)**, and hanging laundry.
- **Teaching Hall**: Grand 4-column stone portico & steps, glowing red **`距高考 100 天`** LED banner, pitched roof, and live-hand **Clock Tower Spire**.
- **24h Evening Study**, **1st Canteen** (double-tier sweeping Chinese crimson eaves, red silk lanterns & patio parasols), **South Gate Paifang Archway** (+ vending machine), **Red Track Bleachers & Flags**, **Multi-Tier Lotus Fountain** (animated arcing water jets, lotus pads & park benches), **Smooth Rounded Anime Student Avatar** (sculpted hair, bangs, ahoge, expressive anime face texture & flowing scarf), and **Tubular Diamond-Frame Yellow Bike**.

## AI Mode & Architecture
1. **Online Contextual UCB1 AI Head Teacher (`src/aiDirector.js`)**: Adapts across **6 high-school pressures** (`WuSan Homework Barrage`, `PE Stolen by Math`, `23:30 Bell Shockwave`, `Head Teacher Death Stare`, `Pop-Quiz Siren`, `Mock Ranking Anxiety`) using live EWMA Q-updates (`α = 0.36`) visualized on a live 4-color Q-Value Oscilloscope.
2. **Cross-Run Persistent Memory (`localStorage`)**: Carries damped Q-priors (`42%`) into Run #2–#9 (`LV.1` → `LV.9`) and delivers a personalized AI Behavioral Coping Debrief.
3. **6-Provider Free Live LLM Co-Director (`src/llmDirector.js`)**: Optional client-side integration for **Gemini (Google AI Studio)**, **Groq**, **Cerebras**, **Mistral**, **OpenRouter**, and zero-key **Local Ollama** to dynamically generate bespoke high-school Dilemma Cards live mid-run.

## Scoring & Verification
- **05:30 Morning Roll-Call**: `160 + Streak × 40` pts + `+12%` Gaokao Readiness.
- **Golden Key-Point Dash**: `115 × Flow` pts + `+11%` Readiness; **3D Perfect Parry**: `+140` pts + `+8%` Readiness; **Death Stare Fake-Study Stealth**: `+125` pts + `+6%`; **Mom’s Hot Soup**: `+180` pts; **23:30 Stealth**: `+130`–`+150` pts (`-150` if caught awake in beam!).
- Verified via `20/20` automated Node unit & scenario tests (covering collisions, 120fps physics, Golden Key-Points, Death Stare freeze-stealth, Perfect Parry, 23:30 lights-out, 42-quote family WeChat bombardment & mental overload, 4-step guided tutorial, opening/ending 3D cinematics, UCB1 adaptation, and Daily Seed determinism):
```bash
npm test      # Runs 20/20 automated unit, pressure-stack, tutorial & cinematic tests
npx serve .   # Play locally at native 120fps+ monitor refresh rate
```

## Free Models & Known Limits
- **Built-In Zero-Cost AI**: Contextual UCB1 RL + Persistent Memory works 100% offline with zero API keys.
- **Optional Free LLM Tiers**: Pre-configured for Gemini 2.5 Flash, Groq Llama 3.3 70B, Cerebras Llama 3.1 8B, Mistral Small, OpenRouter Free, and Local Ollama. Built after kickoff with **Antigravity**.
- **Known Limits**: Scores & AI memory save locally per browser (`localStorage`); optional free LLM endpoints depend on provider CORS/rate limits; designed keyboard-first (`WASD` + `SHIFT`/`SPACE`/`J`/`E`/`V`) with clickable HUD buttons for every action.

## License
MIT License — see [LICENSE](./LICENSE).
