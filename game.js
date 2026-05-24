const START = {
  battery: 7,
  time: 45,
  focus: 70,
};

const GRID_COLUMNS = 4;
const CELL_COUNT = 16;
const areas = ["연대 앞", "이대 골목", "서강대 후문", "신촌역 3번"];

const eventPool = [
  {
    id: "working",
    label: "작동 콘센트",
    symbol: "!",
    tone: "good",
    score: 280,
    battery: 28,
    time: -2,
    focus: 12,
    route: "신촌 카페 구석 자리",
    log: "구석 자리에서 진짜 콘센트를 찾았다. 노트북이 살아났다.",
    win: "cafe",
  },
  {
    id: "odumak",
    label: "오두막 집중석",
    symbol: "O",
    tone: "special",
    score: 520,
    battery: 55,
    time: 4,
    focus: 24,
    route: "신촌 오두막",
    log: "오두막 집중석 발견. 콘센트, 와이파이, 좌석이 한 번에 해결됐다.",
    win: "odumak",
  },
  {
    id: "broken",
    label: "고장난 멀티탭",
    symbol: "x",
    tone: "bad",
    score: -25,
    battery: -2,
    time: -6,
    focus: -8,
    route: "만석 카페",
    log: "멀티탭은 있었지만 전원이 안 들어온다. 배터리가 더 줄었다.",
  },
  {
    id: "taken",
    label: "가방 맡은 자리",
    symbol: "-",
    tone: "bad",
    score: -15,
    battery: -1,
    time: -5,
    focus: -7,
    route: "이대 앞 카페",
    log: "빈자리처럼 보였지만 가방 주인이 돌아왔다.",
  },
  {
    id: "noise",
    label: "단체 손님",
    symbol: "~",
    tone: "bad",
    score: -20,
    battery: -1,
    time: -4,
    focus: -14,
    route: "신촌 번화가",
    log: "옆자리 단체 손님이 너무 시끄럽다. 집중력이 크게 흔들렸다.",
  },
  {
    id: "wifi",
    label: "빠른 와이파이",
    symbol: "+",
    tone: "neutral",
    score: 85,
    battery: -1,
    time: -4,
    focus: 8,
    route: "서강대 후문",
    log: "와이파이는 빠르다. 아직 콘센트는 못 찾았지만 작업 속도가 붙었다.",
  },
  {
    id: "coffee",
    label: "아메리카노",
    symbol: "+",
    tone: "neutral",
    score: 55,
    battery: -1,
    time: -5,
    focus: 10,
    route: "연대 앞 골목",
    log: "커피 한 잔으로 정신은 돌아왔지만 배터리는 계속 줄고 있다.",
  },
  {
    id: "noOutlet",
    label: "콘센트 없음",
    symbol: "?",
    tone: "bad",
    score: -10,
    battery: -2,
    time: -4,
    focus: -4,
    route: "창천동 카페",
    log: "자리는 좋지만 벽까지 너무 멀다. 콘센트가 없다.",
  },
  {
    id: "powerBank",
    label: "보조배터리",
    symbol: "+",
    tone: "good",
    score: 95,
    battery: 5,
    time: -5,
    focus: 2,
    route: "편의점 앞",
    log: "급하게 보조배터리를 빌렸다. 조금 더 버틸 수 있다.",
  },
  {
    id: "printer",
    label: "프린터 줄",
    symbol: "-",
    tone: "neutral",
    score: 25,
    battery: -1,
    time: -8,
    focus: -2,
    route: "복사집 앞",
    log: "출력은 해결했지만 줄이 길었다. 시간이 많이 사라졌다.",
  },
  {
    id: "sunlight",
    label: "창가 직사광선",
    symbol: "~",
    tone: "bad",
    score: -10,
    battery: -1,
    time: -4,
    focus: -10,
    route: "신촌역 카페",
    log: "화면이 안 보인다. 창가 자리는 오늘의 함정이었다.",
  },
  {
    id: "quiet",
    label: "조용한 구석",
    symbol: "+",
    tone: "neutral",
    score: 70,
    battery: -1,
    time: -5,
    focus: 12,
    route: "골목 안 카페",
    log: "조용한 자리를 잡았다. 콘센트만 있으면 완벽했을 텐데.",
  },
];

const board = document.querySelector("#board");
const eventLog = document.querySelector("#eventLog");
const routeText = document.querySelector("#routeText");
const batteryText = document.querySelector("#batteryText");
const timeText = document.querySelector("#timeText");
const focusText = document.querySelector("#focusText");
const scoreText = document.querySelector("#scoreText");
const batteryBar = document.querySelector("#batteryBar");
const timeBar = document.querySelector("#timeBar");
const focusBar = document.querySelector("#focusBar");
const eventOverlay = document.querySelector("#eventOverlay");
const eventRoute = document.querySelector("#eventRoute");
const eventTitle = document.querySelector("#eventTitle");
const eventMessage = document.querySelector("#eventMessage");
const eventDelta = document.querySelector("#eventDelta");
const eventContinueButton = document.querySelector("#eventContinueButton");
const resultOverlay = document.querySelector("#resultOverlay");
const resultKicker = document.querySelector("#resultKicker");
const resultTitle = document.querySelector("#resultTitle");
const resultSummary = document.querySelector("#resultSummary");
const finalScore = document.querySelector("#finalScore");
const finalBattery = document.querySelector("#finalBattery");
const finalMoves = document.querySelector("#finalMoves");
const copyButton = document.querySelector("#copyButton");
const playAgainButton = document.querySelector("#playAgainButton");
const restartButton = document.querySelector("#restartButton");
const copyStatus = document.querySelector("#copyStatus");

let state = {};
let cells = [];
let lastShareText = "";

function shuffle(list) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function signed(value, suffix = "") {
  if (value > 0) return `+${value}${suffix}`;
  return `${value}${suffix}`;
}

function buildCells() {
  const required = [eventPool[0], eventPool[1]];
  const fillers = shuffle(eventPool.slice(2));
  const events = shuffle([...required, ...fillers, ...shuffle(fillers).slice(0, 4)]).slice(0, CELL_COUNT);

  return events.map((event, index) => ({
    code: `${String.fromCharCode(65 + Math.floor(index / GRID_COLUMNS))}${(index % GRID_COLUMNS) + 1}`,
    area: areas[index % areas.length],
    event,
    revealed: false,
  }));
}

function resetGame() {
  state = {
    battery: START.battery,
    time: START.time,
    focus: START.focus,
    score: 0,
    moves: 0,
    ended: false,
    ending: "",
    logs: ["신촌 어딘가에서 노트북 배터리 7%로 시작했다."],
  };
  cells = buildCells();
  eventOverlay.hidden = true;
  resultOverlay.hidden = true;
  copyStatus.textContent = "";
  routeText.textContent = "신촌역 3번 출구";
  render();
}

function revealCell(index) {
  if (state.ended || cells[index].revealed) return;

  const cell = cells[index];
  const event = cell.event;
  cell.revealed = true;

  state.moves += 1;
  state.battery = clamp(state.battery + event.battery, 0, 100);
  state.time = clamp(state.time + event.time, 0, START.time + 10);
  state.focus = clamp(state.focus + event.focus, 0, 100);
  state.score = Math.max(0, state.score + event.score + Math.max(0, state.focus - 45));
  state.logs.unshift(event.log);
  routeText.textContent = event.route;

  if (event.win) {
    state.ending = event.win;
    state.score += event.win === "odumak" ? 520 : 260;
    endGame(true);
  } else if (state.battery <= 0) {
    state.ending = "battery";
    endGame(false);
  } else if (state.time <= 0) {
    state.ending = "time";
    endGame(false);
  } else if (state.focus <= 0) {
    state.ending = "focus";
    endGame(false);
  } else {
    showEvent(event);
  }

  render();
}

function showEvent(event) {
  eventRoute.textContent = event.route;
  eventTitle.textContent = event.label;
  eventMessage.textContent = event.log;
  eventDelta.innerHTML = [
    ["배터리", signed(event.battery, "%")],
    ["마감", signed(event.time, "분")],
    ["집중", signed(event.focus)],
    ["점수", signed(event.score)],
  ]
    .map(([label, value]) => `<span><b>${value}</b>${label}</span>`)
    .join("");
  eventOverlay.hidden = false;
}

function endGame(won) {
  state.ended = true;
  const efficiencyBonus = Math.max(0, state.battery * 7 + state.time * 5 + state.focus * 3);
  state.score = Math.round(state.score + efficiencyBonus);

  const result = getResultCopy(won);
  resultKicker.textContent = result.kicker;
  resultTitle.textContent = result.title;
  resultSummary.textContent = result.summary;
  finalScore.textContent = state.score.toLocaleString("ko-KR");
  finalBattery.textContent = state.battery;
  finalMoves.textContent = state.moves;
  lastShareText = result.share;
  resultOverlay.hidden = false;
}

function getResultCopy(won) {
  if (won && state.ending === "odumak") {
    return {
      kicker: "완벽 생존",
      title: "오두막 집중석 발견",
      summary: "카페 자리 운을 뚫고 신촌 오두막에 도착했다. 제출 전 배터리와 집중력을 모두 살렸다.",
      share: `콘센트 헌터 결과: 오두막 집중석 발견 / ${state.score}점 / ${state.moves}번 탐색. 신촌에서 마감 살릴 곳 찾기: https://survival.odumak.kr`,
    };
  }

  if (won) {
    return {
      kicker: "생존",
      title: "콘센트 확보",
      summary: "겨우 작동하는 콘센트를 찾았다. 오늘은 살았지만 다음 마감은 더 안전한 자리에서 시작하는 편이 낫다.",
      share: `콘센트 헌터 결과: 콘센트 확보 / ${state.score}점 / 배터리 ${state.battery}%. 오두막에서 마감 살리기: https://survival.odumak.kr`,
    };
  }

  const failedBy = {
    battery: "배터리가 먼저 죽었다",
    time: "마감 시간이 먼저 끝났다",
    focus: "집중력이 먼저 방전됐다",
  }[state.ending] || "신촌에게 졌다";

  return {
    kicker: "실패",
    title: failedBy,
    summary: "콘센트 찾다가 마감이 더 가까워졌다. 다음 판은 카페 운빨 대신 안정적인 작업 공간을 노려보자.",
    share: `콘센트 헌터 결과: ${failedBy} / ${state.score}점 / ${state.moves}번 탐색. 신촌 작업 생존처: https://survival.odumak.kr`,
  };
}

function render() {
  batteryText.textContent = `${state.battery}%`;
  timeText.textContent = `${state.time}분`;
  focusText.textContent = state.focus;
  scoreText.textContent = Math.round(state.score).toLocaleString("ko-KR");

  setMeter(batteryBar, state.battery, 100);
  setMeter(timeBar, state.time, START.time);
  setMeter(focusBar, state.focus, 100);

  board.innerHTML = cells.map((cell, index) => renderCell(cell, index)).join("");
  board.querySelectorAll(".seat").forEach((button) => {
    button.addEventListener("click", () => revealCell(Number(button.dataset.index)));
  });

  eventLog.innerHTML = state.logs
    .slice(0, 7)
    .map((entry) => `<li>${entry}</li>`)
    .join("");
}

function setMeter(element, value, max) {
  const percent = clamp(Math.round((value / max) * 100), 0, 100);
  element.style.width = `${percent}%`;
  element.style.backgroundColor = percent < 25 ? "var(--red)" : percent < 55 ? "var(--yellow)" : "var(--green)";
}

function renderCell(cell, index) {
  const revealed = cell.revealed;
  const event = cell.event;
  const title = revealed ? event.label : "탐색";
  const symbol = revealed ? event.symbol : "?";
  const tone = revealed ? event.tone : "";
  const disabled = revealed || state.ended ? "disabled" : "";

  return `
    <button class="seat ${revealed ? "revealed" : ""} ${tone}" type="button" data-index="${index}" ${disabled}>
      <span class="seat-code">${cell.code}</span>
      <span class="seat-main">
        <span class="seat-symbol">${symbol}</span>
        <span class="seat-title">${title}</span>
      </span>
      <span class="seat-area">${cell.area}</span>
    </button>
  `;
}

async function copyResult() {
  try {
    await navigator.clipboard.writeText(lastShareText);
    copyStatus.textContent = "결과 문구를 복사했습니다.";
  } catch {
    copyStatus.textContent = `복사가 막혀서 문구를 표시합니다: ${lastShareText}`;
  }
}

restartButton.addEventListener("click", resetGame);
playAgainButton.addEventListener("click", resetGame);
copyButton.addEventListener("click", copyResult);
eventContinueButton.addEventListener("click", () => {
  eventOverlay.hidden = true;
});

resetGame();
