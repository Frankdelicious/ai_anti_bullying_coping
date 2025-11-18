
# School Town Open-World Starter (for Cursor)

Included:
- `map_school_town.json` – tile map (16px tiles), zones, portals, colliders.
- `npcs.json` – NPC spawns, mini-schedules, LLM profiles (Smallville-lite).
- `quests/math_conflict_quest.json` – branching quest matching the latest storyline.
- `prompts/llm_system_prompt.txt` – safe system prompt for NPC dialogues.

## Build Notes
- Use Phaser (preferred) or Pixi for rendering/movement.
- WASD movement, E to talk, TAB to open quest log.
- Dialogue UI: top text box + 2–4 buttons; open-text field on nodes with `openText.enabled`.
- Score bars: Empathy and Safety start at 50 each; Good ending if Emp>=75 && Safe>=60.
- Risk words (e.g., push, hit, threaten) should trigger a 'Find an adult' suggestion.

## Minimal Phaser Tasks
1. Load tilemap JSON and render layers; add collision to border rectangles.
2. Add player sprite with arcade physics, velocity from WASD keys.
3. Spawn NPCs from `npcs.json`; give simple wander AI within their zone.
4. Interaction circle around player; press E to open dialogue for nearest NPC.
5. Quest runner that watches `enter_zone` and `choices`, applies deltas, and routes to endings.

This is intended as a thin, working prototype; replace placeholder graphics/audio later.
