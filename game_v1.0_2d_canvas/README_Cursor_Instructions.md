
# Cursor Drop-in Pack — Bystander MVP

This folder contains a ready-to-use **scene JSON** and an **audio manifest** for your AI coping game.
Designed for a React + PixiJS HUD setup (or any engine that can read JSON scenes).

## Files
- `scenes/scene_math_conflict.json` — Three-round scenario (Classroom → Hallway → Confrontation) with 5D-aligned options.
- `audio/sound_manifest.json` — IDs for BGM + SFX. Replace file names with your actual audio assets.

## Suggested Project Structure
```
/assets
  /sprites
  /bg
  /lottie
  /audio          # put your .mp3/.wav here
/scenes
  scene_math_conflict.json
/audio
  sound_manifest.json
/src
  SpriteStage.jsx
  HUD.jsx
  engine/sceneManager.ts
```

## Minimal Loader Example (PixiJS + pixi/sound)
```ts
import { sound } from "@pixi/sound";
import scene from "/scenes/scene_math_conflict.json";
import sounds from "/audio/sound_manifest.json";

export async function initAudio() {
  sounds.bgm.forEach(b => sound.add(b.id, `/assets/audio/${b.file}`));
  sounds.sfx.forEach(s => sound.add(s.id, `/assets/audio/${s.file}`));
  sound.play(scene.meta.musicCue, { loop: true, volume: 0.35 });
}

export function playSfx(ids: string[]) {
  ids?.forEach(id => sound.play(id));
}
```

## Scene Runner Pseudocode
```ts
state = { empathy: 50, safety: 50, roundIndex: 0 };

function applyOption(opt) {
  state.empathy = Math.min(100, Math.max(0, state.empathy + opt.emp));
  state.safety  = Math.min(100, Math.max(0, state.safety  + opt.safe));
  playSfx(opt.sfx);
  // show AI cue → map to one-line script via templates or LLM (few-shot)
  nextRound();
}

function ending() {
  const e = state.empathy, s = state.safety;
  const endings = scene.rounds[2].endings;
  // find first that matches condition
}
```

## LLM Hook (safe & short-form)
- Map free text → intent classes → 5D.
- Generate 1–2 sentence scripts using templates + few-shot; filter sensitive words.


## Audio Tips
- Keep BGM light and non-intrusive (120–140 BPM max or ambient).
- Normalize SFX; keep school-safe and non-violent.
- Fade in/out BGM; never hard-stop during dialogue.

## Teacher Mode
- Use `scene.meta.teacherModeHints` to surface prompts on projector.
- Do not log identifiable data; only aggregate choice counts.

Good luck & have fun! 🎮
