import accessibility from "p5/accessibility";
import color from "p5/color";
import p5 from "p5/core";
import math from "p5/math";
import shape from "p5/shape";
import { sketch } from "./sketch.js";
import { renderIcons } from "./ui/icons.js";
import "./ui/SliderField.js";

for (const addon of [accessibility, color, math, shape]) addon(p5);

renderIcons();
new p5(sketch, document.getElementById("stage"));
