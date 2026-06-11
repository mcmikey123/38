import { CLUBS } from "./data/players.js";

// 4-3-3 — the 11 slots every player drafts, one per round.
export const FORMATION = [
  { key: "GK", label: "Goalkeeper" },
  { key: "RB", label: "Right Back" },
  { key: "CB1", label: "Centre Back" },
  { key: "CB2", label: "Centre Back" },
  { key: "LB", label: "Left Back" },
  { key: "CM1", label: "Central Mid" },
  { key: "CM2", label: "Central Mid" },
  { key: "CM3", label: "Central Mid" },
  { key: "RW", label: "Right Wing" },
  { key: "ST", label: "Striker" },
  { key: "LW", label: "Left Wing" }
];

export const TITLES_TO_WIN = 3;

// Map a formation slot to the natural position it rewards, for a small fit bonus.
function slotBaseRole(slotKey) {
  if (slotKey.startsWith("CB")) return "CB";
  if (slotKey.startsWith("CM")) return "CM";
  return slotKey;
}

// A player drafted into a slot they don't naturally play loses a little rating.
export function effectiveRating(player, slotKey) {
  const role = slotBaseRole(slotKey);
  if (player.pos === role) return player.rating;

  const groups = {
    DEF: ["RB", "CB", "LB"],
    MID: ["CM", "RW", "LW"],
    ATT: ["ST", "RW", "LW"],
    GK: ["GK"]
  };
  const groupOf = (p) =>
    Object.keys(groups).find((g) => groups[g].includes(p)) || "MID";

  if (groupOf(player.pos) === groupOf(role)) return player.rating - 3;
  if (player.pos === "GK" || role === "GK") return Math.round(player.rating * 0.6);
  return player.rating - 7;
}

export function pickRandomClub() {
  const c = CLUBS[Math.floor(Math.random() * CLUBS.length)];
  // Give each squad player a stable id for this club reference.
  return {
    name: c.name,
    season: c.season,
    players: c.players.map((p, i) => ({ ...p, id: `${c.name}-${c.season}-${i}` }))
  };
}

// Overall team strength = average effective rating of the XI.
export function teamStrength(team) {
  if (!team.length) return 0;
  const total = team.reduce(
    (sum, slot) => sum + effectiveRating(slot.player, slot.slotKey),
    0
  );
  return total / team.length;
}

// Generate a double round-robin fixture list (home & away) for the given team ids.
export function makeFixtures(ids) {
  const fixtures = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = 0; j < ids.length; j++) {
      if (i !== j) fixtures.push({ home: ids[i], away: ids[j] });
    }
  }
  // Shuffle so the schedule isn't predictable.
  for (let i = fixtures.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [fixtures[i], fixtures[k]] = [fixtures[k], fixtures[i]];
  }
  return fixtures;
}

function poisson(lambda) {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

// Simulate one match from the two strengths. Stronger side gets a higher xG.
export function simulateMatch(strHome, strAway) {
  const diff = strHome - strAway;
  const HOME_ADV = 0.15;
  const lambdaHome = Math.max(0.15, 1.35 + diff * 0.07 + HOME_ADV);
  const lambdaAway = Math.max(0.15, 1.35 - diff * 0.07);
  return { home: poisson(lambdaHome), away: poisson(lambdaAway) };
}

export function emptyTableRow(id, name) {
  return { id, name, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, GD: 0, Pts: 0 };
}

export function applyResult(table, homeId, awayId, gh, ga) {
  const h = table[homeId];
  const a = table[awayId];
  h.P++; a.P++;
  h.GF += gh; h.GA += ga;
  a.GF += ga; a.GA += gh;
  h.GD = h.GF - h.GA;
  a.GD = a.GF - a.GA;
  if (gh > ga) { h.W++; a.L++; h.Pts += 3; }
  else if (gh < ga) { a.W++; h.L++; a.Pts += 3; }
  else { h.D++; a.D++; h.Pts++; a.Pts++; }
}

// Sort into a standings array: points, then goal difference, then goals for.
export function rankTable(table) {
  return Object.values(table).sort(
    (x, y) => y.Pts - x.Pts || y.GD - x.GD || y.GF - x.GF || x.name.localeCompare(y.name)
  );
}
