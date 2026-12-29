import { Game } from "./core/Game.js";
import { BootScene } from "./scenes/BootScene.js";
import { MenuScene } from "./scenes/MenuScene.js";
import { GameScene } from "./scenes/GameScene.js";
import { PauseScene } from "./scenes/PauseScene.js";
import { GameOverScene } from "./scenes/GameOverScene.js";

const canvas = document.getElementById("game-canvas");
const game = new Game(canvas, { width: 960, height: 540 });

game.scenes.register("boot", new BootScene());
game.scenes.register("menu", new MenuScene());
game.scenes.register("game", new GameScene());
game.scenes.register("pause", new PauseScene());
game.scenes.register("gameover", new GameOverScene());

game.start("boot");
