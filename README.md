# Tide Post

A five-harbor signal puzzle for the Anna Game Jam 2026. Turn each mirror to route the mint and amber lanterns to the boats with the matching color and shape. The route changes immediately. Open water can carry crossing signals.

Play by opening the `bundle/` directory with a local static server and visiting its `index.html`. Select a mirror with touch, click, or Tab and Enter. Sound is off on arrival and can be enabled in the footer. Reset returns the current harbor to its starting positions. Successful delivery unlocks the next harbor.

The bundle runs locally inside a browser and needs no external services, player sign-up, or AI credits. Anna packaging uses the static SPA manifest and needs no Executa or host API capability. The gameplay, art direction, code, and synthesized tones were produced for this entry with OpenAI Codex. No third-party game assets are included.

## Verify

```sh
node -e 'const {harbors,makeBoard,trace}=require("./bundle/harbors.js"); for (const h of harbors) console.log(h.name, h.lanterns.map(l => trace(h,makeBoard(h),l).arrived));'
anna-app validate --strict
```
