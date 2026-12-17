import {
  Bird,
  ChevronDown,
  Crosshair,
  createElement,
  createIcons,
  Info,
  Layers,
  Moon,
  Navigation,
  OctagonX,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Target,
  Trash2,
  X,
} from "lucide";

const ICONS = {
  Bird,
  ChevronDown,
  Crosshair,
  Info,
  Layers,
  Moon,
  Navigation,
  OctagonX,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Target,
  Trash2,
  X,
};

export const renderIcons = () => createIcons({ icons: ICONS });

export const createIcon = (name) => createElement(ICONS[name], { class: "lucide" });
