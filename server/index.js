import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

import {
  FORMATION,
  TITLES_TO_WIN,
  pickRandomClub,
  teamStrength,
  makeFixtures,
  simulateMatch,
  emptyTableRow,
  applyResult,
  rankTable
} from "./game.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.static(join(__dirname, "..", "public")));

const httpServer = createServer(app);
const io = new Server(httpServer);

const PORT = process.env.PORT || 3000;

// Tunables (env-overridable, mainly for tests)
const num = (v, d) => (v !== undefined ? Number(v) : d);
const DRAFT_SECONDS = num(process.env.DRAFT_SECONDS, 25);
const CPU_PICK_DELAY = [num(process.env.CPU_MIN, 1500), num(process.env.CPU_MAX, 4500)]; // ms range
const MATCH_DELAY = num(process.env.MATCH_DELAY, 1100); // ms between simulated games
const REVEAL_DELAY = num(process.env.REVEAL_DELAY, 2200); // ms to show each round's reveal before next round

/** @type {Map<string, Lobby>} */
const lobbies = new Map();

function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  } while (lobbies.has(code));
  return code;
}

function makePlayer(id, name, isCPU = false) {
  return { id, name, isCPU, connected: true, titles: 0, team: [] };
}

function lobbyView(lobby) {
  return {
    code: lobby.code,
    hostId: lobby.hostId,
    state: lobby.state,
    league: lobby.league,
    titlesToWin: TITLES_TO_WIN,
    players: lobby.order.map((id) => {
      const p = lobby.players.get(id);
      return {
        id: p.id,
        name: p.name,
        isCPU: p.isCPU,
        connected: p.connected,
        titles: p.titles,
        teamSize: p.team.length
      };
    })
  };
}

function broadcastLobby(lobby) {
  io.to(lobby.code).emit("lobby:update", lobbyView(lobby));
}

function activePlayers(lobby) {
  return lobby.order.map((id) => lobby.players.get(id));
}

// Squad players this drafter hasn't already used (by name).
function availableFor(player, squad) {
  const used = new Set(player.team.map((s) => s.player.name));
  return squad.filter((sq) => !used.has(sq.name));
}

// ---------------------------------------------------------------- Draft loop

function startDraftRound(lobby, index) {
  lobby.state = "drafting";
  const slot = FORMATION[index];
  const club = pickRandomClub();
  lobby.round = { index, slot, club, picks: new Map(), timer: null };

  const deadline = Date.now() + DRAFT_SECONDS * 1000;
  io.to(lobby.code).emit("draft:round", {
    index,
    total: FORMATION.length,
    slot,
    club,
    deadline
  });
  broadcastLobby(lobby);

  // CPU players pick after a short, human-like delay.
  for (const p of activePlayers(lobby)) {
    if (p.isCPU) {
      const delay = CPU_PICK_DELAY[0] + Math.random() * (CPU_PICK_DELAY[1] - CPU_PICK_DELAY[0]);
      setTimeout(() => {
        if (lobby.state !== "drafting" || lobby.round.index !== index) return;
        if (lobby.round.picks.has(p.id)) return;
        const avail = availableFor(p, club.players);
        // CPU favours the better players, with some randomness.
        avail.sort((a, b) => b.rating - a.rating);
        const choice = avail[Math.floor(Math.random() * Math.min(4, avail.length))] || avail[0];
        recordPick(lobby, p.id, choice.id);
      }, delay);
    }
  }

  lobby.round.timer = setTimeout(() => finishDraftRound(lobby), DRAFT_SECONDS * 1000 + 500);
}

function recordPick(lobby, playerId, squadPlayerId) {
  if (lobby.state !== "drafting") return false;
  const round = lobby.round;
  if (round.picks.has(playerId)) return false;
  const player = lobby.players.get(playerId);
  if (!player) return false;
  const nack = (reason) => io.to(playerId).emit("draft:rejected", { reason });
  const chosen = round.club.players.find((sq) => sq.id === squadPlayerId);
  if (!chosen) { nack("That player isn't in this squad."); return false; }
  if (player.team.some((s) => s.player.name === chosen.name)) { // no dupes
    nack(`${chosen.name} is already in your XI — pick someone else.`);
    return false;
  }

  round.picks.set(playerId, chosen);
  io.to(lobby.code).emit("draft:locked", {
    playerId,
    lockedCount: round.picks.size,
    totalPlayers: lobby.order.length
  });

  if (round.picks.size >= lobby.order.length) {
    clearTimeout(round.timer);
    finishDraftRound(lobby);
  }
  return true;
}

function finishDraftRound(lobby) {
  if (lobby.state !== "drafting") return;
  const { index, slot, club, picks } = lobby.round;
  clearTimeout(lobby.round.timer);

  const reveal = [];
  for (const p of activePlayers(lobby)) {
    let chosen = picks.get(p.id);
    if (!chosen) {
      // Auto-pick best available for anyone who didn't choose in time.
      const avail = availableFor(p, club.players).sort((a, b) => b.rating - a.rating);
      chosen = avail[0] || club.players[0];
    }
    p.team.push({
      slotKey: slot.key,
      slotLabel: slot.label,
      player: { name: chosen.name, pos: chosen.pos, rating: chosen.rating },
      clubName: club.name,
      clubSeason: club.season
    });
    reveal.push({
      playerId: p.id,
      playerName: p.name,
      slot,
      pick: { name: chosen.name, pos: chosen.pos, rating: chosen.rating },
      from: `${club.name} ${club.season}`
    });
  }

  io.to(lobby.code).emit("draft:reveal", { index, slot, club, reveal });
  broadcastLobby(lobby);

  if (index + 1 < FORMATION.length) {
    setTimeout(() => startDraftRound(lobby, index + 1), REVEAL_DELAY);
  } else {
    setTimeout(() => startSimulation(lobby), REVEAL_DELAY);
  }
}

// ----------------------------------------------------------- Season / league

function startSimulation(lobby) {
  lobby.state = "simulating";

  const teams = activePlayers(lobby).map((p) => ({
    id: p.id,
    name: p.name,
    strength: teamStrength(p.team),
    xi: p.team
  }));

  io.to(lobby.code).emit("sim:start", {
    league: lobby.league,
    teams: teams.map((t) => ({
      id: t.id,
      name: t.name,
      strength: Math.round(t.strength * 10) / 10,
      xi: t.xi
    }))
  });
  broadcastLobby(lobby);

  const strengthById = Object.fromEntries(teams.map((t) => [t.id, t.strength]));
  const table = {};
  for (const t of teams) table[t.id] = emptyTableRow(t.id, t.name);

  const fixtures = makeFixtures(teams.map((t) => t.id));
  let i = 0;

  const playNext = () => {
    if (i >= fixtures.length || lobby.state !== "simulating") {
      return finishSeason(lobby, table);
    }
    const { home, away } = fixtures[i++];
    const { home: gh, away: ga } = simulateMatch(strengthById[home], strengthById[away]);
    applyResult(table, home, away, gh, ga);

    io.to(lobby.code).emit("sim:match", {
      matchNo: i,
      total: fixtures.length,
      home,
      away,
      homeName: table[home].name,
      awayName: table[away].name,
      gh,
      ga,
      standings: rankTable(table)
    });

    lobby.simTimer = setTimeout(playNext, MATCH_DELAY);
  };

  playNext();
}

function finishSeason(lobby, table) {
  const standings = rankTable(table);
  const champ = standings[0];
  const winner = lobby.players.get(champ.id);
  winner.titles++;

  io.to(lobby.code).emit("sim:final", {
    league: lobby.league,
    standings,
    winnerId: champ.id,
    winnerName: champ.name
  });
  broadcastLobby(lobby);

  if (winner.titles >= TITLES_TO_WIN) {
    lobby.state = "finished";
    io.to(lobby.code).emit("game:over", {
      winnerId: winner.id,
      winnerName: winner.name,
      titles: winner.titles,
      standings: lobby.order
        .map((id) => lobby.players.get(id))
        .sort((a, b) => b.titles - a.titles)
        .map((p) => ({ id: p.id, name: p.name, titles: p.titles }))
    });
  } else {
    lobby.state = "roundEnd";
    io.to(lobby.code).emit("round:end", { league: lobby.league });
  }
}

function continueGame(lobby) {
  if (lobby.state !== "roundEnd") return;
  lobby.league++;
  for (const p of activePlayers(lobby)) p.team = [];
  startDraftRound(lobby, 0);
}

// ------------------------------------------------------------------- Sockets

io.on("connection", (socket) => {
  let currentLobbyCode = null;

  const findLobby = () => (currentLobbyCode ? lobbies.get(currentLobbyCode) : null);

  socket.on("lobby:create", ({ name }, cb) => {
    const code = genCode();
    const lobby = {
      code,
      hostId: socket.id,
      state: "lobby",
      league: 1,
      players: new Map(),
      order: [],
      round: null,
      simTimer: null,
      cpuSeq: 0
    };
    const player = makePlayer(socket.id, (name || "Player").slice(0, 16));
    lobby.players.set(socket.id, player);
    lobby.order.push(socket.id);
    lobbies.set(code, lobby);

    socket.join(code);
    currentLobbyCode = code;
    cb?.({ ok: true, code, youId: socket.id });
    broadcastLobby(lobby);
  });

  socket.on("lobby:join", ({ code, name }, cb) => {
    const lobby = lobbies.get((code || "").toUpperCase());
    if (!lobby) return cb?.({ ok: false, error: "Lobby not found." });
    if (lobby.state !== "lobby") return cb?.({ ok: false, error: "Game already in progress." });
    if (lobby.order.length >= 4) return cb?.({ ok: false, error: "Lobby is full (4 max)." });

    const player = makePlayer(socket.id, (name || "Player").slice(0, 16));
    lobby.players.set(socket.id, player);
    lobby.order.push(socket.id);
    socket.join(lobby.code);
    currentLobbyCode = lobby.code;
    cb?.({ ok: true, code: lobby.code, youId: socket.id });
    broadcastLobby(lobby);
  });

  socket.on("lobby:addCPU", () => {
    const lobby = findLobby();
    if (!lobby || lobby.hostId !== socket.id || lobby.state !== "lobby") return;
    if (lobby.order.length >= 4) return;
    const names = ["The Gaffer", "Pep Jr.", "Sir Bot", "Vibe FC", "AI Wenger"];
    const id = `cpu-${lobby.code}-${++lobby.cpuSeq}`;
    const name = names[(lobby.cpuSeq - 1) % names.length];
    lobby.players.set(id, makePlayer(id, name, true));
    lobby.order.push(id);
    broadcastLobby(lobby);
  });

  socket.on("lobby:removePlayer", ({ id }) => {
    const lobby = findLobby();
    if (!lobby || lobby.hostId !== socket.id || lobby.state !== "lobby") return;
    const target = lobby.players.get(id);
    if (!target || (!target.isCPU && id !== socket.id)) return; // host can drop CPUs only
    lobby.players.delete(id);
    lobby.order = lobby.order.filter((x) => x !== id);
    broadcastLobby(lobby);
  });

  socket.on("game:start", () => {
    const lobby = findLobby();
    if (!lobby || lobby.hostId !== socket.id || lobby.state !== "lobby") return;
    if (lobby.order.length < 2) {
      socket.emit("error:msg", "Need at least 2 players (add a CPU to play solo).");
      return;
    }
    startDraftRound(lobby, 0);
  });

  socket.on("draft:pick", ({ squadPlayerId }) => {
    const lobby = findLobby();
    if (!lobby) return;
    recordPick(lobby, socket.id, squadPlayerId);
  });

  socket.on("game:continue", () => {
    const lobby = findLobby();
    if (!lobby || lobby.hostId !== socket.id) return;
    continueGame(lobby);
  });

  socket.on("disconnect", () => {
    const lobby = findLobby();
    if (!lobby) return;
    const player = lobby.players.get(socket.id);

    if (lobby.state === "lobby") {
      // Remove entirely from a pre-game lobby.
      lobby.players.delete(socket.id);
      lobby.order = lobby.order.filter((x) => x !== socket.id);
    } else if (player) {
      // Mid-game: keep their team in play, just flag disconnected.
      player.connected = false;
    }

    // Reassign host if needed.
    if (lobby.hostId === socket.id) {
      const nextHuman = lobby.order.map((id) => lobby.players.get(id)).find((p) => p && !p.isCPU && p.connected);
      lobby.hostId = nextHuman ? nextHuman.id : lobby.order[0] || null;
    }

    // Drop empty lobbies.
    const anyHuman = lobby.order.map((id) => lobby.players.get(id)).some((p) => p && !p.isCPU && p.connected);
    if (!anyHuman) {
      if (lobby.simTimer) clearTimeout(lobby.simTimer);
      if (lobby.round?.timer) clearTimeout(lobby.round.timer);
      lobbies.delete(lobby.code);
    } else {
      broadcastLobby(lobby);
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`38-0 multiplayer running on http://localhost:${PORT}`);
});
