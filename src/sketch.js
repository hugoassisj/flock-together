import { INITIAL_AGENTS } from "./config/SimulationConfig.js";
import { SimulationController } from "./controllers/SimulationController.js";
import { UIController } from "./controllers/UIController.js";
import { Renderer } from "./rendering/Renderer.js";
import { findFlocks } from "./utils/metrics.js";

const FRAMES_PER_SURVEY = 10;

export function sketch(p) {
  let simulation;
  let renderer;
  let ui;
  let flocks = [];

  p.setup = () => {
    const { elt: canvas } = p.createCanvas(p.windowWidth, p.windowHeight);
    canvas.role = "img";
    canvas.ariaLabel = "Flocks of boids in flight";

    simulation = new SimulationController(p);
    const roomFor = Math.floor((p.width * p.height) / INITIAL_AGENTS.PIXELS_PER_AGENT);
    simulation.scatterAgents(Math.min(roomFor, INITIAL_AGENTS.MAX));
    renderer = new Renderer(p);
    ui = new UIController(simulation, canvas);
  };

  p.draw = () => {
    simulation.update();
    if (p.frameCount % FRAMES_PER_SURVEY === 1) {
      flocks = findFlocks(simulation);
      renderer.colorFlocks(flocks, simulation.quadtree);
    }
    renderer.render(simulation, ui.view);
    ui.render({ flockCount: flocks.length, fps: p.frameRate() });
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    simulation.resize(p);
  };
}
