import { INITIAL_AGENT_COUNT } from "./config/SimulationConfig.js";
import { SimulationController } from "./controllers/SimulationController.js";
import { UIController } from "./controllers/UIController.js";
import { Renderer } from "./rendering/Renderer.js";

export function sketch(p) {
  let simulation;
  let renderer;
  let ui;

  p.setup = () => {
    const { elt: canvas } = p.createCanvas(p.windowWidth, p.windowHeight);
    canvas.role = "img";
    canvas.ariaLabel = "A flock of boids in flight";

    simulation = new SimulationController(p);
    simulation.scatterAgents(INITIAL_AGENT_COUNT);
    renderer = new Renderer(p);
    ui = new UIController(simulation, canvas);
  };

  p.draw = () => {
    simulation.update();
    renderer.render(simulation, ui.view);
    ui.render(p.frameRate());
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    simulation.resize(p);
  };
}
