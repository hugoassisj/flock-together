# Flock Together

[![Live demo](https://img.shields.io/website?url=https%3A%2F%2Fhugoassisj.github.io%2Fflock-together%2F&label=live%20demo&up_message=online&up_color=4f46e5&style=flat-square)](https://hugoassisj.github.io/flock-together/)
[![CI](https://img.shields.io/github/actions/workflow/status/hugoassisj/flock-together/ci.yml?branch=master&label=tests&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/hugoassisj/flock-together/actions/workflows/ci.yml)
[![p5.js version](https://img.shields.io/github/package-json/dependency-version/hugoassisj/flock-together/p5?label=p5.js&logo=p5dotjs&logoColor=white&color=ed225d&style=flat-square)](https://p5js.org)
[![License](https://img.shields.io/github/license/hugoassisj/flock-together?color=04844d&style=flat-square)](LICENSE)

Watch hundreds of birds find each other, form flocks, split up and merge again. No bird leads: each one follows three simple rules about the neighbors it can see.

**[Open it in your browser](https://hugoassisj.github.io/flock-together/)**, on a computer or a phone.

![Flocks of different colors bend around an obstacle and circle a goal](docs/boids.gif)

## Play with it

Drop a goal and nearby flocks start circling it. Put an obstacle in their way and they bend around it. Each flock has its own color, and when two meet you can watch the larger one's color spread through the other.

The three rules are sliders, so you can find out what each one does by breaking it:

- Turn separation down to zero and the birds pile up on top of each other.
- Turn alignment down to zero and the flocks fall apart into small groups heading every way.
- Turn cohesion down to zero and there are more flocks, because less holds them together.

Reset settings brings everything back. `Space` pauses, and `A`, `W` and `Q` switch between placing boids, goals and obstacles.

![The dark theme, with the controls, a goal, an obstacle and the view of a single boid](docs/app-dark.png)

Under Overlays you can follow a single boid and see how far each rule reaches, or see the grid that helps every boid find its neighbors quickly. There is a light theme too.

![The light theme, with the grid that divides the space](docs/app-light.png)

## How it works

On every step a boid looks around and does three things. It moves away from neighbors that are too close, turns to fly the way the others fly, and turns towards the middle of the group. Craig Reynolds described these rules in 1987 and called the birds boids.

Boids have a size, so the push between two of them grows as their bodies get closer. With the default settings about 3% touch another boid at any moment. Goals and obstacles pull and push gently, and only inside the circle drawn around them, which lets a flock turn as a group.

Comparing every boid with every other gets slow quickly. A quadtree splits crowded areas into smaller cells so that each boid only checks the ones around it, which makes 5,000 boids about nine times faster to simulate.

The [results](results/README.md) have the measurements behind these numbers, including what happens when each rule is removed.

## Run it yourself

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/hugoassisj/flock-together.git
cd flock-together
npm ci
npm run dev
```

Then open the address it prints, usually <http://localhost:5173>.

## Work on the code

The simulation in `src/controllers`, `src/entities` and `src/spatial` does not depend on p5.js or the page. `src/rendering` draws it and `src/ui` holds the controls, so the tests and experiments run the same simulation as the app. Default values and colors are in `src/config`.

`npm test` and `npm run lint` check the code. `npm run experiment` and `npm run benchmark` measure it again and update the results.

## Credits

Based on Craig Reynolds' [Flocks, Herds, and Schools](https://www.red3d.com/cwr/papers/1987/boids.html) and Daniel Shiffman's [The Nature of Code](https://natureofcode.com/autonomous-agents/). Built with [p5.js](https://p5js.org), [Lucide](https://lucide.dev) icons and [Geist](https://vercel.com/font).

[MIT license](LICENSE)
