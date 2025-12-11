import "./style.css";
import { startGame } from "./game/engine.js";

const app = document.querySelector("#app");

if (!app) {
  throw new Error("Missing #app container");
}

const canvas = document.createElement("canvas");
app.appendChild(canvas);

const resizeCanvas = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
};

window.addEventListener("resize", resizeCanvas, { passive: true });
resizeCanvas();

// Ensure the page stays focused on the playfield with no scrollbars.
document.body.style.margin = "0";
document.body.style.padding = "0";
document.body.style.overflow = "hidden";
document.body.style.background = "#050711";

startGame(canvas);
