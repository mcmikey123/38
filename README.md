# 38-0 · Multiplayer Draft

A multiplayer take on the viral **38-0** football squad-draft game. Up to **4 players**
share a lobby, draft an all-time English top-flight XI *at the same time*, then watch
their teams play a full league against each other with a **live-updating table**.

**Win the league three times to win the session.**

## How it works

1. **Create or join a lobby** — share the 4-character code. Up to 4 players (fill empty
   seats with CPUs).
2. **Simultaneous draft** — 11 rounds, one per position in a 4-3-3. Each round the wheel
   lands on the *same* real club-season for everyone, and all players pick a player from
   that squad at the same time. Picks are revealed to everyone after each round.
3. **The league plays out live** — every player's drafted XI faces every other team home
   and away (double round-robin). Fixtures are simulated one at a time and the table
   re-sorts after each game.
4. **League winner** = top of the final table → **+1 title**.
5. **Session standings** — a titles board tracks how many leagues each player has won.
   **First to 3 titles wins the session.** Otherwise everyone re-drafts and plays again.

## Run it

```bash
npm install
npm start
# open http://localhost:3000  (open multiple tabs to play multiplayer locally)
```

To play across devices on your network, open `http://<your-ip>:3000`.

## Tech

- **Backend:** Node + Express + Socket.IO. All lobby/game state is held in memory and
  driven by a server-side state machine (`server/index.js`), with draft/simulation logic
  in `server/game.js` and the player dataset in `server/data/players.js`.
- **Frontend:** vanilla HTML/CSS/JS (`public/`) — no build step.

### Tunable timings (env vars)

| Var | Default | Meaning |
|-----|---------|---------|
| `PORT` | `3000` | HTTP port |
| `DRAFT_SECONDS` | `25` | Pick timer per draft round |
| `MATCH_DELAY` | `1100` | ms between simulated league games |
| `REVEAL_DELAY` | `2200` | ms a draft reveal is shown before the next round |
| `CPU_MIN` / `CPU_MAX` | `1500` / `4500` | CPU pick-delay range (ms) |

## Notes

This is an independent fan project for fun and is not affiliated with, endorsed by, or
sponsored by any football league, competition, club, or governing body. Player ratings
are hand-curated approximations.
