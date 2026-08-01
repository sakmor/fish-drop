# Fish Drop

Stable slug: `fish-drop`

Status: first generated-art portrait H5 playable, responsive pass complete

Core action: cast the hook, choose when to pull it back through the fish, then
use the resulting elastic launch to land the catch in the moving fishbowl.

Formal client entry:

```text
client/index.html
```

Commands:

```text
npm run dev
npm run check
npm run test
npm run build
```

Current release targets: portrait mobile H5 and desktop browser, running as a
standalone local client. Mobile uses full-viewport cover scaling with safe
zones; desktop keeps the complete `720 x 1280` stage visible with contain
scaling.

Local document order:

1. `AGENTS.md`
2. `docs/SPEC.md`
3. `docs/STATUS.md`
