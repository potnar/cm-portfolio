// The hero's WebGL scene in plain three.js: an island of terraced, low-poly
// terrain, coloured in height bands like a topographic map, with a running
// route that draws itself across it, a runner at its head and the season's
// weather falling over it.
// Browser only, and loaded on demand (see HeroScene), so three.js never
// reaches the first bundle.

import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import type { SceneTier } from "@/lib/scene-tier";
import type { Season } from "@/lib/season";

export type TerrainColors = {
  background: string;
  ink: string;
  low: string;
  high: string;
  route: string;
  snow: string;
  petal: string;
  firefly: string;
};

export type TerrainOptions = {
  quality: Exclude<SceneTier, "static">;
  /** The season whose weather falls, or null for none. */
  season: Season | null;
  /** Draw everything in its final state, with no motion. */
  still: boolean;
};

export type TerrainScene = {
  setColors(colors: TerrainColors): void;
  setSeason(season: Season | null): void;
  setRunning(running: boolean): void;
  dispose(): void;
};

const QUALITY = {
  full: { columns: 110, rows: 80, flakes: 700, pixelRatio: 2, tube: 600 },
  lite: { columns: 64, rows: 46, flakes: 260, pixelRatio: 1.5, tube: 300 },
} as const;

/** How long the route takes to draw, in milliseconds. */
const DRAW_TIME = 4200;

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Distance from the island's centre; the island is wider than it is deep. */
const fromCentre = (x: number, z: number) => Math.hypot(x, z * 1.35);

/** Rolling hills from a few crossed waves: cheap, smooth and the same on
    every visit, so the route can be laid on them. */
const hills = (x: number, z: number) =>
  6 * Math.sin(x * 0.06) * Math.cos(z * 0.08) +
  3.5 * Math.sin(x * 0.13 + z * 0.07) +
  2 * Math.cos(z * 0.19 - x * 0.05) +
  0.8 * Math.sin(x * 0.4) * Math.sin(z * 0.37);

/** The hills, flattening out towards the island's edge. */
const height = (x: number, z: number) =>
  (1 - smoothstep(34, 60, fromCentre(x, z))) * hills(x, z);

const routeZ = (x: number) =>
  14 * Math.sin(x * 0.045) + 6 * Math.sin(x * 0.12 + 1);

/** A blossom petal: a pointed oval, white so the material tints it, a
    little darker at the base than at the tip. */
function petalTexture() {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(4, 26, 28, 6);
    gradient.addColorStop(0, "rgb(205 205 205)");
    gradient.addColorStop(1, "#fff");
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(4, 26);
    context.quadraticCurveTo(4, 6, 28, 6);
    context.quadraticCurveTo(28, 26, 4, 26);
    context.fill();
  }
  return new CanvasTexture(canvas);
}

/** A firefly or a grain of pollen: a soft round glow, white so the
    material tints it. */
function moteTexture() {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(0.35, "rgb(255 255 255 / 0.85)");
    gradient.addColorStop(1, "rgb(255 255 255 / 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
}

/** How each season's weather looks and moves. Speeds are in scene units per
    frame; a season without an entry has nothing falling. */
const WEATHER = {
  winter: {
    texture: flakeTexture,
    share: 1,
    size: 0.9,
    opacity: 0.95,
    fall: 0.06,
    wind: 0,
    sway: 0.015,
    spin: 0,
    color: "snow",
  },
  spring: {
    texture: petalTexture,
    share: 0.45,
    size: 1.7,
    opacity: 0.9,
    fall: 0.028,
    wind: 0.04,
    sway: 0.03,
    spin: 0.0005,
    color: "petal",
  },
  summer: {
    texture: moteTexture,
    share: 0.3,
    size: 1.2,
    opacity: 0.9,
    // Negative: fireflies and pollen rise on warm air.
    fall: -0.014,
    wind: 0.008,
    sway: 0.05,
    spin: 0,
    color: "firefly",
  },
} satisfies Partial<
  Record<
    Season,
    {
      texture: () => CanvasTexture;
      /** Share of the particle budget in use. */
      share: number;
      size: number;
      opacity: number;
      fall: number;
      wind: number;
      sway: number;
      /** How fast the texture turns, so petals seem to tumble. */
      spin: number;
      color: keyof TerrainColors;
    }
  >
>;
type Weather = (typeof WEATHER)[keyof typeof WEATHER];

function flakeTexture() {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const half = size / 2;
    const gradient = context.createRadialGradient(
      half,
      half,
      0,
      half,
      half,
      half,
    );
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(0.5, "#fff");
    gradient.addColorStop(1, "rgb(255 255 255 / 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
}

/** Thrown when the device cannot give the scene a hardware WebGL2 context. */
export class WebGLUnavailableError extends Error {
  constructor() {
    super("WebGL2 with hardware acceleration is unavailable");
    this.name = "WebGLUnavailableError";
  }
}

/** Starts the scene on the canvas. Throws WebGLUnavailableError if WebGL2 is
    unavailable or would run in software. */
export function createTerrainScene(
  canvas: HTMLCanvasElement,
  colors: TerrainColors,
  options: TerrainOptions,
): TerrainScene {
  const quality = QUALITY[options.quality];
  // Ask for the context here rather than in WebGLRenderer: when the browser
  // refuses (no GPU, a blocklisted driver, software rendering), three.js logs
  // a console error before it throws, and the SVG drawing is the intended
  // result there, not an error.
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "low-power",
  });
  if (!context) throw new WebGLUnavailableError();
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio, quality.pixelRatio));

  const scene = new Scene();
  const fog = new Fog(colors.background, 80, 170);
  scene.fog = fog;
  const camera = new PerspectiveCamera(36, 1, 1, 400);

  const hemisphere = new HemisphereLight(0xffffff, colors.ink, 1.6);
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(-40, 60, 30);
  scene.add(hemisphere, sun);

  const world = new Group();
  scene.add(world);

  // Terrain: one flat-shaded triangle per face, so each face can carry its
  // own height band; alpha fades the island into the page at its edge.
  const plane = new PlaneGeometry(140, 104, quality.columns, quality.rows);
  plane.rotateX(-Math.PI / 2);
  const planePosition = plane.getAttribute("position");
  for (let i = 0; i < planePosition.count; i++)
    planePosition.setY(i, height(planePosition.getX(i), planePosition.getZ(i)));
  const terrainGeometry = plane.toNonIndexed();
  plane.dispose();
  terrainGeometry.computeVertexNormals();
  const terrainPosition = terrainGeometry.getAttribute("position");
  const terrainColors = new BufferAttribute(
    new Float32Array(terrainPosition.count * 4),
    4,
  );
  terrainGeometry.setAttribute("color", terrainColors);
  const terrainMaterial = new MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.95,
    transparent: true,
    depthWrite: false,
  });
  world.add(new Mesh(terrainGeometry, terrainMaterial));

  // The route, laid just above the ground.
  const points: Vector3[] = [];
  for (let x = -40; x <= 40; x += 2) {
    const z = routeZ(x);
    points.push(new Vector3(x, height(x, z) + 0.7, z));
  }
  const curve = new CatmullRomCurve3(points);
  const radial = 8;
  const routeGeometry = new TubeGeometry(curve, quality.tube, 0.45, radial);
  const routeMaterial = new MeshBasicMaterial();
  world.add(new Mesh(routeGeometry, routeMaterial));

  const runnerMaterial = new MeshBasicMaterial();
  const runner = new Mesh(new SphereGeometry(1.1, 24, 16), runnerMaterial);
  const haloMaterial = new MeshBasicMaterial({
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const halo = new Mesh(new SphereGeometry(2.4, 24, 16), haloMaterial);
  runner.add(halo);
  world.add(runner);

  // Weather: points that fall, ride the wind and wrap round to the top.
  const flakes = new Float32Array(quality.flakes * 3);
  for (let i = 0; i < quality.flakes; i++) {
    flakes[i * 3] = (Math.random() - 0.5) * 160;
    flakes[i * 3 + 1] = Math.random() * 70;
    flakes[i * 3 + 2] = (Math.random() - 0.5) * 110;
  }
  const snowGeometry = new BufferGeometry();
  const snowPosition = new BufferAttribute(flakes, 3);
  snowGeometry.setAttribute("position", snowPosition);
  const snowMaterial = new PointsMaterial({
    transparent: true,
    depthWrite: false,
  });
  const snow = new Points(snowGeometry, snowMaterial);
  scene.add(snow);
  let weather: Weather | null = null;
  let palette = colors;
  const applyWeather = (season: Season | null) => {
    const next =
      season && season in WEATHER && !options.still
        ? WEATHER[season as keyof typeof WEATHER]
        : null;
    snow.visible = next !== null;
    if (next === weather) return;
    weather = next;
    snowMaterial.map?.dispose();
    snowMaterial.map = null;
    if (!next) return;
    snowMaterial.map = next.texture();
    snowMaterial.map.center.set(0.5, 0.5);
    snowMaterial.size = next.size;
    snowMaterial.opacity = next.opacity;
    snowMaterial.color.set(palette[next.color]);
    snowMaterial.needsUpdate = true;
    snowGeometry.setDrawRange(0, Math.round(quality.flakes * next.share));
  };
  applyWeather(options.season);

  const applyColors = (next: TerrainColors) => {
    fog.color.set(next.background);
    // Shade with the accent rather than ink, so slopes turn lilac, not grey.
    hemisphere.groundColor.set(next.high);
    const low = new Color(next.low);
    const high = new Color(next.high);
    const band = new Color();
    for (let f = 0; f < terrainPosition.count; f += 3) {
      const x =
        (terrainPosition.getX(f) +
          terrainPosition.getX(f + 1) +
          terrainPosition.getX(f + 2)) /
        3;
      const y =
        (terrainPosition.getY(f) +
          terrainPosition.getY(f + 1) +
          terrainPosition.getY(f + 2)) /
        3;
      const z =
        (terrainPosition.getZ(f) +
          terrainPosition.getZ(f + 1) +
          terrainPosition.getZ(f + 2)) /
        3;
      // Height bands 2.2 units tall, every other one a shade lighter.
      const step = Math.floor((y + 12) / 2.2);
      band.lerpColors(low, high, Math.min(1, Math.max(0, step / 10)));
      if (step % 2) band.offsetHSL(0, 0, 0.03);
      const alpha = 1 - smoothstep(36, 58, fromCentre(x, z));
      for (let k = 0; k < 3; k++)
        terrainColors.setXYZW(f + k, band.r, band.g, band.b, alpha);
    }
    terrainColors.needsUpdate = true;
    routeMaterial.color.set(next.route);
    haloMaterial.color.set(next.route);
    runnerMaterial.color.set(next.ink);
    palette = next;
    if (weather) snowMaterial.color.set(next[weather.color]);
  };
  applyColors(colors);

  let progress = options.still ? 1 : 0;
  const pointer = { x: 0, y: 0 };
  const onPointer = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };
  if (!options.still)
    window.addEventListener("pointermove", onPointer, { passive: true });

  const draw = (time: number) => {
    // Whole rings of the tube only, so the route never ends in a sliver.
    const ring = radial * 6;
    const index = routeGeometry.index?.count ?? 0;
    routeGeometry.setDrawRange(0, Math.round((index / ring) * progress) * ring);
    runner.position.copy(curve.getPointAt(Math.min(progress, 1)));
    runner.position.y += 0.9;
    if (!options.still) {
      halo.scale.setScalar(1 + 0.18 * Math.sin(time * 0.004));
      const turn = pointer.x * 0.12 + Math.sin(time * 0.00012) * 0.1;
      world.rotation.y += (turn - world.rotation.y) * 0.04;
      world.rotation.x += (pointer.y * 0.04 - world.rotation.x) * 0.04;
    }
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Further back on narrower frames, so the whole island always fits.
    const distance = Math.max(1, 1.55 / camera.aspect);
    camera.position.set(0, 74 * distance, 78 * distance);
    // The fog moves back with the camera, so the island keeps its colour.
    fog.near = 80 * distance;
    fog.far = 170 * distance;
    camera.lookAt(0, -4, 2);
    camera.updateProjectionMatrix();
    draw(performance.now());
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  let frame = 0;
  let start = 0;
  const loop = (time: number) => {
    frame = requestAnimationFrame(loop);
    start ||= time;
    const t = Math.min(1, (time - start) / DRAW_TIME);
    progress = 1 - (1 - t) ** 3;
    if (weather && snow.visible) {
      const { fall, wind, sway, spin } = weather;
      for (let i = 0; i < quality.flakes; i++) {
        let y = flakes[i * 3 + 1] - fall * (1 + (i % 7) * 0.133);
        if (y < -8) y = 70;
        else if (y > 70) y = -8;
        flakes[i * 3 + 1] = y;
        let x = flakes[i * 3] + wind + Math.sin(time * 0.001 + i) * sway;
        if (x > 80) x = -80;
        flakes[i * 3] = x;
      }
      snowPosition.needsUpdate = true;
      if (spin && snowMaterial.map) snowMaterial.map.rotation = time * spin;
    }
    draw(time);
  };

  const setRunning = (running: boolean) => {
    cancelAnimationFrame(frame);
    if (running && !options.still) {
      // Resume where the draw-in left off rather than restarting it.
      const elapsed = start
        ? Math.min(DRAW_TIME, performance.now() - start)
        : 0;
      frame = requestAnimationFrame((time) => {
        start = time - elapsed;
        loop(time);
      });
    }
  };
  resize();
  setRunning(true);

  return {
    setColors(next) {
      applyColors(next);
      draw(performance.now());
    },
    setSeason(season) {
      applyWeather(season);
      draw(performance.now());
    },
    setRunning,
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      resizeObserver.disconnect();
      for (const geometry of [
        terrainGeometry,
        routeGeometry,
        runner.geometry,
        halo.geometry,
        snowGeometry,
      ])
        geometry.dispose();
      for (const material of [
        terrainMaterial,
        routeMaterial,
        runnerMaterial,
        haloMaterial,
        snowMaterial,
      ])
        material.dispose();
      snowMaterial.map?.dispose();
      renderer.dispose();
    },
  };
}
