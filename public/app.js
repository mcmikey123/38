/* global io */
const socket = io();

const $ = (id) => document.getElementById(id);
const state = { youId: null, lobby: null, mySquadLocked: false, timerInt: null };

// ---------------------------------------------------------------- navigation
function showScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(`screen-${name}`).classList.add("active");
}
function showPhase(name) {
  document.querySelectorAll(".phase").forEach((p) => p.classList.add("hidden"));
  $(`phase-${name}`).classList.remove("hidden");
}

// ----------------------------------------------------------------- home
$("createBtn").onclick = () => {
  const name = $("nameInput").value.trim() || "Player";
  socket.emit("lobby:create", { name }, (res) => {
    if (res?.ok) { state.youId = res.youId; showScreen("lobby"); }
  });
};
$("joinBtn").onclick = () => {
  const name = $("nameInput").value.trim() || "Player";
  const code = $("joinCode").value.trim().toUpperCase();
  if (!code) return;
  socket.emit("lobby:join", { code, name }, (res) => {
    if (res?.ok) { state.youId = res.youId; showScreen("lobby"); }
    else $("homeError").textContent = res?.error || "Could not join.";
  });
};

// ----------------------------------------------------------------- lobby
$("copyCode").onclick = () => navigator.clipboard?.writeText(state.lobby?.code || "");
$("addCpuBtn").onclick = () => socket.emit("lobby:addCPU");
$("startBtn").onclick = () => socket.emit("game:start");
$("continueBtn").onclick = () => socket.emit("game:continue");
$("playAgainBtn").onclick = () => location.reload();

const isHost = () => state.lobby && state.lobby.hostId === state.youId;

socket.on("lobby:update", (lobby) => {
  state.lobby = lobby;
  $("lobbyCode").textContent = lobby.code;
  $("ttw").textContent = lobby.titlesToWin;
  $("ttw2").textContent = lobby.titlesToWin;
  $("leagueNo").textContent = lobby.league;

  // lobby player list
  const ul = $("lobbyPlayers");
  ul.innerHTML = "";
  lobby.players.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="dot ${p.connected ? "" : "off"}"></span>
      <span>${escapeHtml(p.name)}</span>
      ${p.id === state.youId ? '<span class="you-badge">YOU</span>' : ""}
      <span class="tag">${p.isCPU ? "CPU" : ""}${p.id === lobby.hostId ? " · host" : ""}</span>`;
    ul.appendChild(li);
  });

  // host controls
  $("hostControls").classList.toggle("hidden", !isHost() || lobby.state !== "lobby");
  $("waitMsg").classList.toggle("hidden", isHost() || lobby.state !== "lobby");
  $("addCpuBtn").disabled = lobby.players.length >= 4;
  $("startBtn").disabled = lobby.players.length < 2;

  renderSessionStandings();
  renderMyTeam();

  // continue button visibility on round end
  if (lobby.state === "roundEnd") {
    $("continueBtn").classList.toggle("hidden", !isHost());
    $("continueWait").classList.toggle("hidden", isHost());
  }
});

function renderSessionStandings() {
  if (!state.lobby) return;
  const ul = $("sessionStandings");
  ul.innerHTML = "";
  const sorted = [...state.lobby.players].sort((a, b) => b.titles - a.titles);
  sorted.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${escapeHtml(p.name)} ${p.id === state.youId ? '<span class="you-badge">YOU</span>' : ""}</span>
      <span class="stars">${"★".repeat(p.titles)}${"☆".repeat(Math.max(0, state.lobby.titlesToWin - p.titles))}</span>`;
    ul.appendChild(li);
  });
}

// the running "my XI" sidebar — rebuilt from reveal events
let myTeam = [];
function renderMyTeam() {
  const ul = $("myTeam");
  ul.innerHTML = "";
  myTeam.forEach((s) => {
    const li = document.createElement("li");
    li.innerHTML = `<span><span class="slot">${s.slot}</span> ${escapeHtml(s.name)}</span><span class="rt">${s.rating}</span>`;
    ul.appendChild(li);
  });
}

// ----------------------------------------------------------------- draft
socket.on("draft:round", (data) => {
  showScreen("game");
  showPhase("draft");
  state.mySquadLocked = false;
  $("roundNo").textContent = data.index + 1;
  $("slotLabel").textContent = data.slot.label;
  $("clubName").textContent = data.club.name;
  $("clubSeason").textContent = data.club.season;
  $("pickStatus").textContent = "Pick a player for this position.";
  $("pickStatus").className = "pick-status";

  state.currentSquad = data.club.players;
  renderSquad();
  renderLockBoard(0);
  startTimer(data.deadline);
});

// (Re)build the squad grid for the current round. Used players are disabled,
// and we can call this again to re-enable picks if the server rejects one.
function renderSquad() {
  const grid = $("squadGrid");
  grid.innerHTML = "";
  const usedNames = new Set(myTeam.map((s) => s.name));
  state.currentSquad.forEach((pl) => {
    const taken = usedNames.has(pl.name);
    const card = document.createElement("div");
    card.className = "pcard" + (taken ? " disabled" : "");
    card.innerHTML = `<div class="pname">${escapeHtml(pl.name)}</div>
      <div class="pmeta"><span>${pl.pos}</span><span class="rating-pill">${pl.rating}</span></div>`;
    if (!taken) {
      card.onclick = () => {
        if (state.mySquadLocked) return;
        socket.emit("draft:pick", { squadPlayerId: pl.id });
        state.mySquadLocked = true;
        $("pickStatus").textContent = `Locked in: ${pl.name}. Waiting for others…`;
        $("pickStatus").className = "pick-status locked";
        [...grid.children].forEach((c) => c.classList.add("disabled"));
      };
    }
    grid.appendChild(card);
  });
}

// Server rejected our pick (e.g. duplicate) — let the player choose again.
socket.on("draft:rejected", ({ reason }) => {
  state.mySquadLocked = false;
  $("pickStatus").textContent = reason || "Pick rejected — choose again.";
  $("pickStatus").className = "pick-status";
  renderSquad();
});

function renderLockBoard(lockedCount) {
  const board = $("lockBoard");
  board.innerHTML = "";
  if (!state.lobby) return;
  state.lobby.players.forEach((p, i) => {
    const chip = document.createElement("span");
    chip.className = "lock-chip" + (i < lockedCount ? " in" : "");
    chip.textContent = p.name;
    board.appendChild(chip);
  });
}

socket.on("draft:locked", ({ lockedCount, totalPlayers }) => {
  // mark that many chips as locked (order-agnostic count display)
  const board = $("lockBoard");
  [...board.children].forEach((c, i) => c.classList.toggle("in", i < lockedCount));
  $("pickStatus").textContent = state.mySquadLocked
    ? `Locked in. ${lockedCount}/${totalPlayers} ready…`
    : `${lockedCount}/${totalPlayers} players have picked. Hurry!`;
});

function startTimer(deadline) {
  clearInterval(state.timerInt);
  const tick = () => {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    $("timer").textContent = left;
    $("timer").classList.toggle("warn", left <= 5);
    if (left <= 0) clearInterval(state.timerInt);
  };
  tick();
  state.timerInt = setInterval(tick, 250);
}

socket.on("draft:reveal", ({ slot, reveal }) => {
  clearInterval(state.timerInt);
  showPhase("reveal");
  $("revealTitle").textContent = `${slot.label} — the picks are in`;
  const grid = $("revealGrid");
  grid.innerHTML = "";
  reveal.forEach((r) => {
    if (r.playerId === state.youId) {
      myTeam.push({ slot: slot.key, name: r.pick.name, rating: r.pick.rating });
      renderMyTeam();
    }
    const card = document.createElement("div");
    card.className = "reveal-card";
    card.innerHTML = `<div class="who">${escapeHtml(r.playerName)}${r.playerId === state.youId ? " (you)" : ""}</div>
      <div class="pk">${escapeHtml(r.pick.name)} <span class="rating-pill">${r.pick.rating}</span></div>
      <div class="frm">${escapeHtml(r.from)}</div>`;
    grid.appendChild(card);
  });
});

// ----------------------------------------------------------------- sim
let teamNames = {};
socket.on("sim:start", ({ teams }) => {
  showPhase("sim");
  teamNames = {};
  teams.forEach((t) => (teamNames[t.id] = t.name));
  $("matchTicker").textContent = "Season kicking off…";
  $("matchBar").style.width = "0%";
  renderTable($("leagueBody"), teams.map((t) => ({
    id: t.id, name: t.name, P: 0, W: 0, D: 0, L: 0, GD: 0, Pts: 0
  })));
});

socket.on("sim:match", (m) => {
  $("matchTicker").innerHTML =
    `${escapeHtml(m.homeName)} <b>${m.gh} - ${m.ga}</b> ${escapeHtml(m.awayName)}`;
  $("matchBar").style.width = `${Math.round((m.matchNo / m.total) * 100)}%`;
  renderTable($("leagueBody"), m.standings);
});

socket.on("sim:final", ({ standings, winnerName, league }) => {
  showPhase("roundend");
  $("champName").textContent = winnerName;
  $("champLeague").textContent = league;
  renderTable($("finalBody"), standings, true);
});

socket.on("round:end", () => {
  // host/non-host continue UI handled by lobby:update; ensure phase shown
  showPhase("roundend");
});

function renderTable(tbody, standings, isFinal) {
  tbody.innerHTML = "";
  standings.forEach((row, i) => {
    const tr = document.createElement("tr");
    if (row.id === state.youId) tr.classList.add("me");
    if (i === 0) tr.classList.add("lead");
    tr.innerHTML = `<td>${i + 1}</td><td>${escapeHtml(row.name)}</td>
      <td>${row.P}</td><td>${row.W}</td><td>${row.D}</td><td>${row.L}</td>
      <td>${row.GD > 0 ? "+" : ""}${row.GD}</td><td><b>${row.Pts}</b></td>`;
    tbody.appendChild(tr);
  });
}

// reset per-league team tracker when a new draft starts
socket.on("draft:round", (d) => { if (d.index === 0) { myTeam = []; renderMyTeam(); } });

// ----------------------------------------------------------------- game over
socket.on("game:over", ({ winnerName, standings }) => {
  showPhase("over");
  $("overWinner").textContent = `${winnerName} 🏆`;
  const ul = $("overStandings");
  ul.innerHTML = "";
  standings.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${escapeHtml(p.name)}</span><span class="stars">${"★".repeat(p.titles)}</span>`;
    ul.appendChild(li);
  });
});

socket.on("error:msg", (msg) => alert(msg));

// ----------------------------------------------------------------- util
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
