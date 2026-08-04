import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const game = await readFile(path.join(root, "client", "src", "game.js"), "utf8");
const spec = await readFile(path.join(root, "docs", "SPEC.md"), "utf8");
const errors = [];

const states = ["ready", "airborne", "sinking", "pulling", "recovering", "paused", "gameover"];
for (const state of states) {
  if (!game.includes(`"${state}"`)) errors.push(`Missing game state: ${state}`);
}

const behaviors = ["castHook", "beginPull", "catchNearbyFish", "releaseCatch", "scoreFish", "addCatchToBasket", "triggerGameOver", "pauseGame", "resumeGame", "resetRound"];
for (const behavior of behaviors) {
  if (!game.includes(`function ${behavior}`)) errors.push(`Missing gameplay behavior: ${behavior}`);
}

if (!game.includes("fish.type.score")) errors.push("Fish-size scoring is missing");
if (!game.includes("basketLeft") || !game.includes("basketRight")) errors.push("Moving-basket scoring collision is missing");
if (!game.includes("pullDepth")) errors.push("Depth-based launch tuning is missing");
if (!game.includes("hookRingPoint") || !game.includes("fishingLineSurfacePoint") || !game.includes("images.fishingLine")) errors.push("Fishing line, hook-ring, and bobber alignment are missing");
if (!game.includes("ROD_TIP_SOURCE") || !game.includes("FISHER_BOAT_WIDTH * ROD_TIP_SOURCE.x")) errors.push("Fishing line is not anchored to the generated rod tip");
if (game.includes('state === "ready" || state === "recovering"') || game.includes('state !== "ready" && state !== "recovering"')) errors.push("Fishing line or hook disappears during recovery");
if (!game.includes("hangingPoint") || !game.includes("retractRate")) errors.push("Smooth visible line recovery is missing");
if (!game.includes("BASKET_CAPACITY = 6") || !game.includes("basketFish.push")) errors.push("Visible container capacity is missing");
if (!game.includes("images.fishbowl")) errors.push("Transparent fishbowl rendering is missing");
if (!game.includes("const catchRadius = clamp") || !game.includes("basket.x - 58")) errors.push("Tighter skill-based catch tuning is missing");
if (!game.includes("catchCrab") || !game.includes("catchChest") || !game.includes("catchCan")) errors.push("Funny catch variety is missing");
if (!game.includes("mergeTo") || !game.includes("mergeCount")) errors.push("Fish fusion progression is missing");
if (!game.includes('state === "gameover"') || !game.includes("gameOverScreen")) errors.push("Stack-based game-over screen is missing");
if (game.includes("basketClearTimer") || game.includes("awards a 200-point full-container bonus")) errors.push("Fishbowl still clears on a timer");
if (!game.includes("MOBILE_COVER_BREAKPOINT") || !game.includes("stageSafeLeft") || !game.includes("stageSafeTop")) errors.push("Mobile cover and safe-zone layout are missing");
if (game.includes("if (hook.y >= 1132) beginPull")) errors.push("The required second-tap pull action was bypassed");
if (!spec.includes("720 x 1280")) errors.push("Portrait design coordinates are missing from the product spec");

if (errors.length) {
  process.stderr.write(`${errors.join("\n")}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write("Validated cast, sink, pull, catch, fusion, stack game over, basket scoring, pause, and restart contracts\n");
}
