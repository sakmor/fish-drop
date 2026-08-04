const WIDTH = 720;
const HEIGHT = 1280;
const WATER_LINE = 342;
const BASKET_CAPACITY = 6;
const FISHER_BOAT_WIDTH = 310;
const ROD_TIP_SOURCE = { x: 536 / 600, y: 18 / 596 };
const MOBILE_COVER_BREAKPOINT = 768;
const PHONE_PATTERN = /Android.*Mobile|iPhone|iPod|Mobi|Windows Phone/i;
const VIEWPORT_SETTLE_DELAYS = [0, 60, 160, 320, 640, 1200, 2200, 4000];

const root = document.documentElement;
const canvas = document.querySelector("#gameCanvas");
const context = canvas.getContext("2d", { alpha: false });
const stage = document.querySelector("#stage");
const orientationGate = document.querySelector("#rotateDevice");
const loading = document.querySelector("#loading");
const loadingText = document.querySelector("#loadingText");
const intro = document.querySelector("#intro");
const hud = document.querySelector("#hud");
const scoreText = document.querySelector("#score");
const prompt = document.querySelector("#prompt");
const pauseButton = document.querySelector("#pauseButton");
const pauseScreen = document.querySelector("#pauseScreen");
const gameOverScreen = document.querySelector("#gameOverScreen");
const gameOverReason = document.querySelector("#gameOverReason");
const gameOverScore = document.querySelector("#gameOverScore");
const gameOverRestartButton = document.querySelector("#gameOverRestartButton");
const restartButton = document.querySelector("#restartButton");
const resumeButton = document.querySelector("#resumeButton");
const toast = document.querySelector("#toast");
const embedded = window.self !== window.top;
const coarsePointer = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
const screenShortSide = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
const phoneViewport = PHONE_PATTERN.test(navigator.userAgent) || (coarsePointer && screenShortSide <= 600);

let committedLayout = null;
let layoutRequest = 0;
let viewportSettleGeneration = 0;
let orientationBlocked = false;

function readSafeArea() {
  const styles = getComputedStyle(root);
  const read = (name) => Math.max(0, Number.parseFloat(styles.getPropertyValue(name)) || 0);
  return {
    top: read("--safe-area-top"),
    right: read("--safe-area-right"),
    bottom: read("--safe-area-bottom"),
    left: read("--safe-area-left")
  };
}

function readViewportLayout() {
  const layoutWidth = Math.max(1, window.innerWidth || root.clientWidth || 1);
  const layoutHeight = Math.max(1, window.innerHeight || root.clientHeight || 1);
  const viewport = window.visualViewport;
  const visibleLeft = Math.max(0, viewport?.offsetLeft || 0);
  const visibleTop = Math.max(0, viewport?.offsetTop || 0);
  const visibleWidth = Math.max(1, Math.min(layoutWidth - visibleLeft, Math.max(1, viewport?.width || layoutWidth)));
  const availableHeight = Math.max(1, window.screen?.availHeight || layoutHeight);
  const embeddedHeight = embedded && phoneViewport ? Math.min(layoutHeight, availableHeight) : layoutHeight;
  const visibleHeight = Math.max(1, Math.min(embeddedHeight - visibleTop, Math.max(1, viewport?.height || embeddedHeight)));
  const safe = readSafeArea();
  const safeLeft = visibleLeft + safe.left;
  const safeTop = visibleTop + safe.top;
  const safeWidth = Math.max(1, visibleWidth - safe.left - safe.right);
  const safeHeight = Math.max(1, visibleHeight - safe.top - safe.bottom);
  return { layoutWidth, layoutHeight, safeLeft, safeTop, safeWidth, safeHeight };
}

function syncOrientationGate(viewport) {
  const blocked = phoneViewport && viewport.layoutWidth > viewport.layoutHeight;
  if (blocked === orientationBlocked) return;
  orientationBlocked = blocked;
  root.classList.toggle("orientation-blocked", blocked);
  orientationGate.setAttribute("aria-hidden", String(!blocked));
}

function commitStageLayout() {
  layoutRequest = 0;
  const viewport = readViewportLayout();
  syncOrientationGate(viewport);
  if (committedLayout && Object.keys(viewport).every((key) => Math.abs(committedLayout[key] - viewport[key]) <= 1)) return;
  const usePortraitCover = viewport.layoutWidth < MOBILE_COVER_BREAKPOINT && viewport.layoutWidth <= viewport.layoutHeight;
  const widthScale = viewport.safeWidth / WIDTH;
  const heightScale = viewport.safeHeight / HEIGHT;
  const scale = usePortraitCover ? Math.max(widthScale, heightScale) : Math.min(widthScale, heightScale);
  const stageX = viewport.safeLeft + (viewport.safeWidth - WIDTH * scale) / 2;
  const stageY = viewport.safeTop + (viewport.safeHeight - HEIGHT * scale) / 2;
  const visibleStageWidth = Math.min(WIDTH, viewport.safeWidth / scale);
  const visibleStageHeight = Math.min(HEIGHT, viewport.safeHeight / scale);
  const stageSafeLeft = (WIDTH - visibleStageWidth) / 2;
  const stageSafeTop = (HEIGHT - visibleStageHeight) / 2;
  committedLayout = viewport;
  root.dataset.stageFit = usePortraitCover ? "cover" : "contain";
  root.style.setProperty("--app-viewport-width", `${viewport.layoutWidth}px`);
  root.style.setProperty("--app-viewport-height", `${viewport.layoutHeight}px`);
  root.style.setProperty("--stage-scale", String(scale));
  root.style.setProperty("--stage-x", `${stageX}px`);
  root.style.setProperty("--stage-y", `${stageY}px`);
  root.style.setProperty("--stage-safe-left", `${stageSafeLeft}px`);
  root.style.setProperty("--stage-safe-right", `${stageSafeLeft}px`);
  root.style.setProperty("--stage-safe-top", `${stageSafeTop}px`);
  root.style.setProperty("--stage-safe-bottom", `${stageSafeTop}px`);
}

function requestStageLayout() {
  if (!layoutRequest) layoutRequest = requestAnimationFrame(commitStageLayout);
}

function settleStageLayout() {
  const generation = ++viewportSettleGeneration;
  VIEWPORT_SETTLE_DELAYS.forEach((delay) => {
    window.setTimeout(() => {
      if (generation === viewportSettleGeneration) requestStageLayout();
    }, delay);
  });
}

function startStageLayout() {
  commitStageLayout();
  settleStageLayout();
  window.addEventListener("load", settleStageLayout);
  window.addEventListener("resize", settleStageLayout);
  window.addEventListener("orientationchange", settleStageLayout);
  window.screen?.orientation?.addEventListener?.("change", settleStageLayout);
  window.visualViewport?.addEventListener("resize", settleStageLayout);
  window.visualViewport?.addEventListener("scroll", requestStageLayout);
  window.addEventListener("pageshow", settleStageLayout);
  window.addEventListener("focus", settleStageLayout);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) settleStageLayout();
  });
  if (typeof ResizeObserver === "function") new ResizeObserver(requestStageLayout).observe(root);
}

startStageLayout();

const fishTypes = [
  { name: "紅魚", asset: "fishRed", width: 96, basketWidth: 44, score: 20, gravity: 0.36, mergeTo: 1 },
  { name: "金魚", asset: "fishGold", width: 104, basketWidth: 46, score: 20, gravity: 0.36, mergeTo: 2 },
  { name: "藍魚", asset: "fishBlue", width: 100, basketWidth: 45, score: 20, gravity: 0.34, mergeTo: 3 },
  { name: "紫魚", asset: "fishPurple", width: 118, basketWidth: 48, score: 20, gravity: 0.4, mergeTo: 4 },
  { name: "河豚", asset: "fishPuffer", width: 142, basketWidth: 48, score: 100, gravity: 0.5, mergeTo: 5 },
  { name: "鮟鱇魚", asset: "fishAngler", width: 150, basketWidth: 50, score: 100, gravity: 0.54, mergeTo: null },
  { name: "螃蟹", asset: "catchCrab", width: 116, basketWidth: 48, score: 50, gravity: 0.46, mergeTo: null },
  { name: "鴨子", asset: "catchDuck", width: 104, basketWidth: 44, score: 40, gravity: 0.38, mergeTo: null },
  { name: "靴子", asset: "catchBoot", width: 112, basketWidth: 44, score: 80, gravity: 0.52, mergeTo: null },
  { name: "章魚", asset: "catchOctopus", width: 126, basketWidth: 48, score: 80, gravity: 0.44, mergeTo: null },
  { name: "寶箱", asset: "catchChest", width: 124, basketWidth: 48, score: 150, gravity: 0.6, mergeTo: null },
  { name: "魚罐頭", asset: "catchCan", width: 110, basketWidth: 46, score: 60, gravity: 0.48, mergeTo: null }
];

let images = {};
let state = "loading";
let stateBeforePause = "ready";
let score = 0;
let started = false;
let lastFrame = performance.now();
let toastTimer = 0;
let recoverTimer = 0;
let pullDepth = WATER_LINE;
let nextFishId = 1;

const player = { x: 175, direction: 1, speed: 0.72, y: 300 };
const basket = { x: 580, y: 300 };
const hook = { x: 270, y: 200, vx: 0, vy: 0, angle: 0, caughtFish: null };
const fishes = [];
const effects = [];
const basketFish = [];

class AudioFeedback {
  constructor() {
    this.context = null;
  }

  play(frequency, duration, type = "sine", gain = 0.05) {
    if (!this.context) this.context = new AudioContext();
    if (this.context.state === "suspended") this.context.resume();
    const oscillator = this.context.createOscillator();
    const volume = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    volume.gain.setValueAtTime(gain, this.context.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(volume).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }
}

const audio = new AudioFeedback();

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function imageHeight(image, width) {
  return width * image.naturalHeight / image.naturalWidth;
}

function rodAnchor() {
  const height = imageHeight(images.fisherBoat, FISHER_BOAT_WIDTH);
  return {
    x: player.x - FISHER_BOAT_WIDTH / 2 + FISHER_BOAT_WIDTH * ROD_TIP_SOURCE.x,
    y: player.y - height / 2 + height * ROD_TIP_SOURCE.y
  };
}

function hookRingPoint() {
  const hookHeight = imageHeight(images.hook, 54);
  const localX = 5;
  const localY = -hookHeight * 0.4;
  return {
    x: hook.x + Math.cos(hook.angle) * localX - Math.sin(hook.angle) * localY,
    y: hook.y + Math.sin(hook.angle) * localX + Math.cos(hook.angle) * localY
  };
}

function fishingLineSurfacePoint() {
  const anchor = rodAnchor();
  const ring = hookRingPoint();
  const t = clamp((WATER_LINE - anchor.y) / (ring.y - anchor.y), 0, 1);
  return {
    x: anchor.x + (ring.x - anchor.x) * t,
    y: WATER_LINE
  };
}

function setState(nextState) {
  state = nextState;
  stage.dataset.state = state;
  prompt.classList.toggle("visible", state === "sinking");
  prompt.textContent = state === "sinking" ? "現在拉線！" : "";
}

function triggerGameOver(reason = "魚缸堆太滿了！") {
  if (state === "gameover") return;
  setState("gameover");
  gameOverReason.textContent = reason;
  gameOverScore.textContent = `本局分數 ${score}`;
  gameOverScreen.classList.add("visible");
  pauseButton.disabled = true;
  hideToast();
  audio.play(180, 0.28, "sawtooth", 0.035);
}

function showToast(message, seconds = 1.15) {
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimer = seconds * 60;
}

function hideToast() {
  toast.classList.remove("visible");
  toast.textContent = "";
  toastTimer = 0;
}

function createFish(typeIndex, x, y, direction = 1) {
  const type = fishTypes[typeIndex];
  const image = images[type.asset];
  const height = imageHeight(image, type.width);
  return {
    id: nextFishId++,
    typeIndex,
    type,
    x,
    y,
    width: type.width,
    height,
    direction,
    speed: 0.55 + Math.random() * 0.85,
    phase: Math.random() * Math.PI * 2,
    state: "swimming",
    vx: 0,
    vy: 0,
    rotation: 0
  };
}

function seedFish() {
  fishes.length = 0;
  const startingTypes = [1, 6, 0, 7, 2, 8, 3, 9, 10];
  startingTypes.forEach((typeIndex, index) => {
    const direction = index % 2 === 0 ? -1 : 1;
    const x = direction > 0 ? 105 + index * 54 : 650 - index * 42;
    fishes.push(createFish(typeIndex, x, 470 + index * 86, direction));
  });
}

function addEffect(asset, x, y, size, life = 40, rotation = 0) {
  effects.push({ asset, x, y, size, life, maxLife: life, rotation });
}

function resetRound(resetScore = false) {
  if (resetScore) score = 0;
  scoreText.textContent = String(score);
  stage.dataset.score = String(score);
  player.x = 175;
  player.direction = 1;
  basket.x = 580;
  basketFish.length = 0;
  stage.dataset.basketCount = "0";
  hook.caughtFish = null;
  const anchor = rodAnchor();
  hook.x = anchor.x;
  hook.y = anchor.y;
  hook.vx = 0;
  hook.vy = 0;
  recoverTimer = 0;
  effects.length = 0;
  gameOverScreen.classList.remove("visible");
  pauseScreen.classList.remove("visible");
  pauseButton.disabled = false;
  pauseButton.setAttribute("aria-pressed", "false");
  seedFish();
  hideToast();
  setState("ready");
}

function castHook() {
  const anchor = rodAnchor();
  hook.x = anchor.x;
  hook.y = anchor.y;
  hook.vx = 4.8 + player.direction * 0.75;
  hook.vy = -9.6;
  hook.angle = 0;
  setState("airborne");
  audio.play(320, 0.12, "triangle", 0.045);
}

function beginPull() {
  pullDepth = hook.y;
  setState("pulling");
  catchNearbyFish();
  addEffect("impact", hook.x, hook.y, 92, 18);
  audio.play(520, 0.1, "square", 0.035);
}

function releaseCatch() {
  const depthFactor = clamp((pullDepth - WATER_LINE) / (1130 - WATER_LINE), 0, 1);
  if (hook.caughtFish) {
    const fish = hook.caughtFish;
    const launchVelocityY = -10.5 - depthFactor * 7.2;
    const targetY = basket.y - 30;
    const verticalDistance = WATER_LINE - 6 - targetY;
    const discriminant = launchVelocityY * launchVelocityY - 2 * fish.type.gravity * verticalDistance;
    const flightTime = (-launchVelocityY + Math.sqrt(Math.max(1, discriminant))) / fish.type.gravity;
    fish.state = "flying";
    fish.x = hook.x;
    fish.y = WATER_LINE - 6;
    fish.vx = (basket.x - fish.x) / flightTime + (depthFactor - 0.58) * 2.4 + player.direction * 0.18;
    fish.vy = launchVelocityY;
    fish.direction = 1;
    fish.rotation = -0.25;
    addEffect("splash", fish.x, WATER_LINE + 8, 165, 34);
    addEffect("launchSwoosh", fish.x + 20, WATER_LINE - 35, 145, 28, -0.2);
    audio.play(680, 0.2, "sawtooth", 0.04);
    showToast(depthFactor > 0.68 ? "超強彈射！" : "飛吧！", 0.85);
  } else {
    addEffect("waterRipple", hook.x, WATER_LINE + 6, 120, 28);
    showToast("差一點，下一鉤！", 0.9);
  }
  hook.caughtFish = null;
  hook.vx = 0;
  hook.vy = 0;
  recoverTimer = 42;
  setState("recovering");
}

function catchNearbyFish() {
  if (hook.caughtFish) return;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const fish of fishes) {
    if (fish.state !== "swimming") continue;
    const distance = Math.hypot(fish.x - hook.x, fish.y - hook.y);
    const catchRadius = clamp(fish.width * 0.34 + 16, 52, 70);
    if (distance < catchRadius && distance < nearestDistance) {
      nearest = fish;
      nearestDistance = distance;
    }
  }
  if (!nearest) return;
  nearest.state = "hooked";
  hook.caughtFish = nearest;
  addEffect("impact", hook.x, hook.y, 105, 22);
  audio.play(760, 0.1, "square", 0.045);
  showToast(nearest.type.score === 100 ? "大魚上鉤！" : "上鉤了！", 0.75);
}

function createBasketItem(typeIndex) {
  const type = fishTypes[typeIndex];
  return { typeIndex, asset: type.asset, width: type.basketWidth };
}

function addCatchToBasket(typeIndex) {
  let currentTypeIndex = typeIndex;
  let mergeCount = 0;

  while (true) {
    const currentType = fishTypes[currentTypeIndex];
    const matchIndex = basketFish.findIndex((item) => item.typeIndex === currentTypeIndex);
    if (matchIndex < 0 || currentType.mergeTo === null) {
      if (basketFish.length >= BASKET_CAPACITY) {
        return { accepted: false, mergeCount, finalTypeIndex: currentTypeIndex };
      }
      basketFish.push(createBasketItem(currentTypeIndex));
      return { accepted: true, mergeCount, finalTypeIndex: currentTypeIndex };
    }
    basketFish.splice(matchIndex, 1);
    currentTypeIndex = currentType.mergeTo;
    mergeCount += 1;
  }
}

function scoreFish(index) {
  const fish = fishes[index];
  const merge = addCatchToBasket(fish.typeIndex);
  fishes.splice(index, 1);
  if (!merge.accepted) {
    addEffect("impact", fish.x, basket.y - 28, 145, 30);
    stage.dataset.basketCount = String(basketFish.length);
    triggerGameOver("魚缸堆太滿，沒有空位了！");
    return;
  }
  const finalType = fishTypes[merge.finalTypeIndex];
  const earned = fish.type.score + merge.mergeCount * finalType.score;
  score += earned;
  scoreText.textContent = String(score);
  stage.dataset.score = String(score);
  stage.dataset.basketCount = String(basketFish.length);
  addEffect("scoreSparkle", fish.x, basket.y - 10, merge.mergeCount > 0 ? 220 : 185, 45);
  addEffect("impact", fish.x, basket.y + 12, 110, 24);
  audio.play(880, 0.12, "triangle", 0.055);
  window.setTimeout(() => audio.play(1180, 0.16, "triangle", 0.045), 70);
  if (merge.mergeCount > 0) {
    showToast(`融合成${finalType.name}！+${earned}`, 1.35);
  } else {
    showToast(`漂亮！+${fish.type.score}　${basketFish.length}/${BASKET_CAPACITY}`, 1.15);
  }
  if (basketFish.length >= BASKET_CAPACITY) triggerGameOver("魚缸堆太滿了！");
}

function respawnFish(fish) {
  fish.state = "swimming";
  fish.y = WATER_LINE + 180 + Math.random() * 700;
  fish.x = fish.direction > 0 ? -fish.width : WIDTH + fish.width;
  fish.vx = 0;
  fish.vy = 0;
  fish.rotation = 0;
}

function updateSurface(delta) {
  player.x += player.speed * player.direction * delta;
  if (player.x < 158) {
    player.x = 158;
    player.direction = 1;
  }
  if (player.x > 322) {
    player.x = 322;
    player.direction = -1;
  }
  const basketTarget = 610 - (player.x - 158) * 0.72;
  basket.x += (basketTarget - basket.x) * 0.035 * delta;
}

function updateHook(delta) {
  if (state === "ready") {
    const anchor = rodAnchor();
    hook.x = anchor.x;
    hook.y = anchor.y;
    return;
  }

  if (state === "airborne") {
    hook.x += hook.vx * delta;
    hook.y += hook.vy * delta;
    hook.vy += 0.48 * delta;
    hook.angle += 0.11 * delta;
    if (hook.y >= WATER_LINE) {
      hook.y = WATER_LINE;
      hook.vx *= 0.45;
      hook.vy = 3.8;
      hook.angle = 0;
      addEffect("splash", hook.x, WATER_LINE + 6, 110, 26);
      setState("sinking");
      audio.play(210, 0.16, "sine", 0.04);
    }
    return;
  }

  if (state === "sinking") {
    const drift = (player.x - hook.x) * 0.0025 - player.direction * 0.16;
    hook.vx = hook.vx * 0.96 + drift;
    hook.x = clamp(hook.x + hook.vx * delta, 70, WIDTH - 70);
    hook.y = Math.min(1132, hook.y + hook.vy * delta);
    hook.vy = Math.min(5.8, hook.vy + 0.035 * delta);
    hook.angle *= Math.pow(0.84, delta);
    return;
  }

  if (state === "pulling") {
    const anchor = rodAnchor();
    const pullRate = 1 - Math.pow(0.875, delta);
    hook.x += (anchor.x - hook.x) * pullRate;
    hook.y += (anchor.y - hook.y) * pullRate;
    hook.angle *= Math.pow(0.72, delta);
    catchNearbyFish();
    if (hook.caughtFish) {
      hook.caughtFish.x = hook.x + 3;
      hook.caughtFish.y = hook.y + 38;
      hook.caughtFish.rotation = -0.4;
    }
    if (hook.y <= WATER_LINE - 8 || Math.hypot(anchor.x - hook.x, anchor.y - hook.y) < 45) releaseCatch();
    return;
  }

  if (state === "recovering") {
    const anchor = rodAnchor();
    const hangingPoint = { x: anchor.x + 18, y: anchor.y + 82 };
    const retractRate = 1 - Math.pow(0.86, delta);
    hook.x += (hangingPoint.x - hook.x) * retractRate;
    hook.y += (hangingPoint.y - hook.y) * retractRate;
    hook.angle *= Math.pow(0.78, delta);
    recoverTimer -= delta;
    if (recoverTimer <= 0) castHook();
  }
}

function updateFish(delta) {
  for (let index = fishes.length - 1; index >= 0; index--) {
    const fish = fishes[index];
    fish.phase += 0.025 * delta;
    if (fish.state === "swimming") {
      fish.x += fish.speed * fish.direction * delta;
      fish.y += Math.sin(fish.phase) * 0.22 * delta;
      if (fish.direction > 0 && fish.x > WIDTH + fish.width) fish.x = -fish.width;
      if (fish.direction < 0 && fish.x < -fish.width) fish.x = WIDTH + fish.width;
      continue;
    }
    if (fish.state === "flying") {
      fish.x += fish.vx * delta;
      fish.y += fish.vy * delta;
      fish.vy += fish.type.gravity * delta;
      fish.rotation += 0.035 * delta;
      const basketLeft = basket.x - 58;
      const basketRight = basket.x + 58;
      if (fish.vy > 0 && fish.x > basketLeft && fish.x < basketRight && fish.y > basket.y - 72 && fish.y < basket.y + 18) {
        scoreFish(index);
        continue;
      }
      if (fish.vy > 0 && fish.y > WATER_LINE + 24) {
        addEffect("splash", fish.x, WATER_LINE + 10, 125, 26);
        respawnFish(fish);
      }
      if (fish.x > WIDTH + 180 || fish.x < -180) respawnFish(fish);
    }
  }
  while (fishes.length < 9) {
    const typeIndex = Math.floor(Math.random() * fishTypes.length);
    const direction = Math.random() > 0.5 ? 1 : -1;
    fishes.push(createFish(typeIndex, direction > 0 ? -120 : WIDTH + 120, WATER_LINE + 160 + Math.random() * 720, direction));
  }
}

function updateEffects(delta) {
  for (let index = effects.length - 1; index >= 0; index--) {
    effects[index].life -= delta;
    if (effects[index].life <= 0) effects.splice(index, 1);
  }
}

function update(delta) {
  if (state === "loading" || state === "paused" || state === "gameover") return;
  if (toastTimer > 0) {
    toastTimer -= delta;
    if (toastTimer <= 0) hideToast();
  }
  updateSurface(delta);
  if (started) {
    updateHook(delta);
    updateFish(delta);
    updateEffects(delta);
  }
}

function drawImageCentered(image, x, y, width, rotation = 0, flip = false, alpha = 1) {
  const height = imageHeight(image, width);
  context.save();
  context.globalAlpha = alpha;
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(flip ? -1 : 1, 1);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  context.restore();
}

function drawFishingLine() {
  if (state === "ready") return;
  const anchor = rodAnchor();
  const ring = hookRingPoint();
  const distance = Math.hypot(ring.x - anchor.x, ring.y - anchor.y);
  const segmentCount = Math.max(3, Math.ceil(distance / 26));
  let previous = anchor;
  for (let index = 1; index <= segmentCount; index++) {
    const t = index / segmentCount;
    const point = {
      x: anchor.x + (ring.x - anchor.x) * t,
      y: anchor.y + (ring.y - anchor.y) * t
    };
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const length = Math.hypot(dx, dy) + 3;
    context.save();
    context.translate((point.x + previous.x) / 2, (point.y + previous.y) / 2);
    context.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    context.drawImage(images.fishingLine, -2.5, -length / 2, 5, length);
    context.restore();
    previous = point;
  }
}

function drawBasketFish() {
  const positions = [
    { x: -43, y: 12, rotation: -0.2 },
    { x: 0, y: 14, rotation: 0.14 },
    { x: 43, y: 12, rotation: 0.24 },
    { x: -24, y: -18, rotation: -0.12 },
    { x: 24, y: -20, rotation: 0.16 },
    { x: 0, y: -49, rotation: -0.04 }
  ];
  basketFish.slice(0, BASKET_CAPACITY).forEach((fish, index) => {
    const position = positions[index];
    drawImageCentered(images[fish.asset], basket.x + position.x, basket.y + position.y, fish.width, position.rotation, index % 2 === 1);
  });
}

function drawFish() {
  for (const fish of fishes) {
    const image = images[fish.type.asset];
    const bob = fish.state === "swimming" ? Math.sin(fish.phase) * 3 : 0;
    drawImageCentered(image, fish.x, fish.y + bob, fish.width, fish.rotation, fish.direction < 0);
  }
}

function drawEffects() {
  for (const effect of effects) {
    const progress = effect.life / effect.maxLife;
    const size = effect.size * (1 + (1 - progress) * 0.18);
    drawImageCentered(images[effect.asset], effect.x, effect.y, size, effect.rotation, false, clamp(progress * 1.7, 0, 1));
  }
}

function draw() {
  context.drawImage(images.background, 0, 0, WIDTH, HEIGHT);
  if (!started) return;
  drawImageCentered(images.bubbles, 105, 680, 98, 0, false, 0.34);
  drawImageCentered(images.bubbles, 625, 945, 84, 0, false, 0.25);
  drawFish();
  drawFishingLine();
  drawEffects();
  const basketWidth = 170;
  const basketHeight = imageHeight(images.fishbowl, basketWidth);
  context.drawImage(images.fishbowl, basket.x - basketWidth / 2, basket.y - 80, basketWidth, basketHeight);
  drawBasketFish();
  const boatWidth = FISHER_BOAT_WIDTH;
  const boatHeight = imageHeight(images.fisherBoat, boatWidth);
  context.drawImage(images.fisherBoat, player.x - boatWidth / 2, player.y - boatHeight / 2, boatWidth, boatHeight);
  if (state !== "ready") drawImageCentered(images.hook, hook.x, hook.y, 54, hook.angle);
  if (state === "sinking") {
    const bobber = fishingLineSurfacePoint();
    drawImageCentered(images.bobber, bobber.x, bobber.y, 42, 0);
  }
}

function loop(now) {
  const delta = clamp((now - lastFrame) / (1000 / 60), 0, 2.2);
  lastFrame = now;
  update(delta);
  draw();
  requestAnimationFrame(loop);
}

function pauseGame() {
  if (!started || state === "paused" || state === "loading" || state === "gameover") return;
  stateBeforePause = state;
  setState("paused");
  pauseScreen.classList.add("visible");
  pauseButton.setAttribute("aria-pressed", "true");
}

function resumeGame() {
  if (state !== "paused") return;
  pauseScreen.classList.remove("visible");
  pauseButton.setAttribute("aria-pressed", "false");
  setState(stateBeforePause);
  lastFrame = performance.now();
}

function handlePrimaryAction(event) {
  if (event.target.closest("button")) return;
  event.preventDefault();
  if (state === "loading" || state === "paused" || state === "gameover") return;
  if (!started) {
    started = true;
    intro.classList.remove("visible");
    hud.classList.add("visible");
    castHook();
    return;
  }
  if (state === "ready") {
    castHook();
    return;
  }
  if (state === "sinking") {
    beginPull();
    return;
  }
  showToast(state === "airborne" ? "等魚鉤入水！" : "正在收線！", 0.7);
}

async function loadAssets() {
  try {
    const response = await fetch("./config/assets.json", { cache: "no-store" });
    if (!response.ok) throw new Error("asset manifest unavailable");
    const manifest = await response.json();
    const entries = Object.entries(manifest);
    let loadedCount = 0;
    await Promise.all(entries.map(([key, source]) => new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener("load", () => {
        images[key] = image;
        loadedCount++;
        loadingText.textContent = `正在準備漁場… ${Math.round(loadedCount / entries.length * 100)}%`;
        resolve();
      }, { once: true });
      image.addEventListener("error", () => reject(new Error(`failed to load ${source}`)), { once: true });
      image.src = source;
    })));
    resetRound(true);
    loading.classList.remove("visible");
    intro.classList.add("visible");
    requestAnimationFrame(loop);
  } catch {
    loadingText.textContent = "素材載入失敗，請重新整理頁面";
  }
}

stage.addEventListener("pointerdown", handlePrimaryAction);
pauseButton.addEventListener("click", pauseGame);
resumeButton.addEventListener("click", resumeGame);
restartButton.addEventListener("click", () => {
  started = true;
  pauseScreen.classList.remove("visible");
  hud.classList.add("visible");
  resetRound(true);
  castHook();
});
gameOverRestartButton.addEventListener("click", () => {
  started = true;
  hud.classList.add("visible");
  resetRound(true);
  castHook();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame();
});

loadAssets();
