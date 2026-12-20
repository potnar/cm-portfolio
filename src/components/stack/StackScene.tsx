// The hero's WebGL layer stack: four plates in a lit scene, with glowing edges
// in the dark color scheme. It explodes as the visitor scrolls through the
// story beside it and highlights the layer being described. Client only:
// HeroStage loads it with next/dynamic and ssr: false, and only on devices
// that run it well and for visitors who have not asked for reduced motion.

import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { layerById, type LayerId } from "@/content/layers";
import type { Scheme } from "@/lib/color-scheme";
import type { SceneTier } from "@/lib/scene-tier";
import { PLATE, STACK_ORDER } from "./geometry";

/** lite drops what costs the most and shows the least: the clear-coated glass
    shader and bloom, and renders at a lower pixel ratio. It keeps the
    image-based lighting, without which the plates turn dull and dark. */
export type SceneQuality = Exclude<SceneTier, "static">;

export type StackSceneProps = {
  /** The layer the story is describing, or null in the hero. */
  active: LayerId | null;
  /** Scroll progress through the story, 0 to 1, updated outside React. */
  progress: { readonly current: number };
  quality: SceneQuality;
  running: boolean;
  scheme: Scheme;
  /** True once the shaders are compiled and frames can be drawn without a
      stall; false again when the scene unmounts. */
  onReadyChange: (ready: boolean) => void;
  /** Called when the browser has no hardware WebGL 2 for the scene. */
  onUnsupported: () => void;
};

const CONTEXT: WebGLContextAttributes = {
  alpha: true,
  antialias: true,
  powerPreference: "high-performance",
  // Refused when the browser would render in software (no GPU, a blocklisted
  // driver), where the scene would crawl and block the page.
  failIfMajorPerformanceCaveat: true,
};

/** Never settles. R3F waits on it while the parent unmounts the scene. */
const NO_RENDERER = new Promise<never>(() => {});
const { damp, lerp, smoothstep } = THREE.MathUtils;
const T = PLATE.thickness / 2;
const GAP_HERO = 1.05;
const GAP_STORY = 1.6;
const LIFT = 0.3;
const DIMMED = 0.22;
const FLOOR_Y = -(GAP_STORY * 1.5) - 1.1;
const FOV = 30;
/** Radius of a sphere that holds the fully exploded stack. */
const RADIUS = 3.7;
const TARGET = new THREE.Vector3(0, 0.35, 0);
const VIEW_DIRECTION = new THREE.Vector3(1, 0.78, 1).normalize();
const PACKETS_PER_SIDE = 3;
const RAIL_CORNERS: [number, number][] = [
  [-PLATE.size / 2, PLATE.size / 2],
  [PLATE.size / 2, -PLATE.size / 2],
];
const noRaycast = () => null;

function storyGap(progress: number) {
  return lerp(GAP_HERO, GAP_STORY, smoothstep(progress, 0.02, 0.22));
}

/** A color brighter than white, so the bloom pass picks it up. */
function glow(color: string, strength: number) {
  return new THREE.Color(color).multiplyScalar(strength);
}

/** Everything in the scene that differs between the color schemes. In the
    dark one, colors scaled above white make the bloom pass glow; the light
    one has no bloom, so its strengths stay at 1. The plates take their colors
    from layers.ts; these are the scene's own details. */
type Palette = {
  scheme: Scheme;
  /** The page's background, so the canvas meets the gradients over it
      without a seam. Read from the page's CSS, not kept here. */
  background: string;
  grid: [center: string, lines: string];
  floor: { color: string; clear: string; blending: THREE.Blending };
  light: { ambient: number; key: number; under: number };
  env: number;
  glass: { opacity: number; env: number };
  edge: number;
  activeEdge: (edge: string) => THREE.Color;
  cell: string;
  ring: [string, number];
  rail: string;
  node: [string, number];
  block: string;
  soft: string;
  shape: [string, number];
  packet: [string, number];
  wire: string;
};

const PALETTES: Record<Scheme, Omit<Palette, "background">> = {
  dark: {
    scheme: "dark",
    grid: ["#28347e", "#151d4a"],
    floor: {
      color: "rgba(61, 85, 255, 0.32)",
      clear: "rgba(61, 85, 255, 0)",
      blending: THREE.AdditiveBlending,
    },
    light: { ambient: 0.12, key: 0.75, under: 14 },
    env: 0.45,
    glass: { opacity: 0.3, env: 1.6 },
    edge: 2.2,
    activeEdge: (edge) => glow(edge, 5),
    cell: "#262f6e",
    ring: ["#5d74ff", 2.2],
    rail: "#bcc4ee",
    node: ["#6f86ff", 2.6],
    block: "#c3cbf2",
    soft: "#6276ff",
    shape: ["#8a9bff", 2.6],
    packet: ["#8a9bff", 4],
    wire: "#2e3866",
  },
  light: {
    scheme: "light",
    grid: ["#c3cadf", "#dde2ee"],
    floor: {
      color: "rgba(12, 18, 48, 0.12)",
      clear: "rgba(12, 18, 48, 0)",
      blending: THREE.NormalBlending,
    },
    light: { ambient: 0.65, key: 1.4, under: 3 },
    env: 0.6,
    glass: { opacity: 0.55, env: 1.2 },
    edge: 1,
    activeEdge: () => new THREE.Color("#2b44ff"),
    cell: "#2a3570",
    ring: ["#93a2ff", 1],
    rail: "#ffffff",
    node: ["#2b44ff", 1],
    block: "#ffffff",
    soft: "#5c70ff",
    shape: ["#2b44ff", 1],
    packet: ["#2b44ff", 1],
    wire: "#b5bdd3",
  },
};

/** The background-color the page renders in now, as the body's computed
    style resolves the background token for the current scheme. */
function pageBackground() {
  return getComputedStyle(document.body).backgroundColor;
}

// Always provided by StackScene; the default is never read.
const PaletteContext = createContext<Palette>(null!);
const usePalette = () => useContext(PaletteContext);

/** When the intro started, in seconds on the page clock. It plays once per
    page load, not again when the scene is rebuilt for the other scheme. */
const intro = { start: null as number | null };

/** Every material keeps its resting opacity and color so the plate can fade
    and brighten from there. */
function remember<M extends THREE.Material & { color?: THREE.Color }>(m: M) {
  m.transparent = true;
  m.userData.opacity = m.opacity;
  m.userData.color = m.color?.clone();
  return m;
}

function standard(
  color: string,
  extra: THREE.MeshStandardMaterialParameters = {},
) {
  return remember(
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.38,
      metalness: 0.15,
      ...extra,
    }),
  );
}

function basic(color: THREE.Color | string, opacity = 1) {
  return remember(
    new THREE.MeshBasicMaterial({ color, opacity, depthWrite: opacity === 1 }),
  );
}

function line(color: THREE.Color | string, opacity = 1) {
  return remember(new THREE.LineBasicMaterial({ color, opacity }));
}

/** A box resting on the plate's top face, centred at (x, z). */
function Block({
  size: [w, h, d],
  at: [x, z],
  material,
}: {
  size: [number, number, number];
  at: [number, number];
  material: THREE.Material;
}) {
  return (
    <mesh position={[x, T + h / 2, z]} material={material}>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
}

function DataDetails() {
  const palette = usePalette();
  const cell = useMemo(
    () =>
      standard(palette.cell, { roughness: 0.25, envMapIntensity: palette.env }),
    [palette],
  );
  const ring = useMemo(() => basic(glow(...palette.ring)), [palette]);
  const cells = [-0.9, 0, 0.9].flatMap((x) =>
    [-0.9, 0, 0.9].map((z) => [x, z] as const),
  );
  return cells.map(([x, z]) => (
    <group key={`${x}${z}`} position={[x, T, z]}>
      <mesh position-y={0.09} material={cell}>
        <cylinderGeometry args={[0.3, 0.3, 0.18, 40]} />
      </mesh>
      <mesh position-y={0.181} rotation-x={-Math.PI / 2} material={ring}>
        <ringGeometry args={[0.2, 0.25, 40]} />
      </mesh>
    </group>
  ));
}

function ApiDetails() {
  const palette = usePalette();
  const rail = useMemo(
    () =>
      standard(palette.rail, { roughness: 0.55, envMapIntensity: palette.env }),
    [palette],
  );
  const node = useMemo(() => basic(glow(...palette.node)), [palette]);
  return [-0.85, 0, 0.85].map((z) => (
    <group key={z}>
      <Block size={[2.3, 0.07, 0.24]} at={[0.15, z]} material={rail} />
      <Block size={[0.3, 0.18, 0.3]} at={[-1.05, z]} material={node} />
    </group>
  ));
}

function UiDetails() {
  const palette = usePalette();
  const white = useMemo(
    () =>
      standard(palette.block, { roughness: 0.6, envMapIntensity: palette.env }),
    [palette],
  );
  const soft = useMemo(
    () =>
      standard(palette.soft, { roughness: 0.4, envMapIntensity: palette.env }),
    [palette],
  );
  return (
    <>
      <Block size={[2.5, 0.05, 0.36]} at={[0, -1.02]} material={white} />
      <Block size={[0.54, 0.05, 1.88]} at={[-0.98, 0.22]} material={soft} />
      <Block size={[0.82, 0.05, 0.86]} at={[-0.14, -0.29]} material={white} />
      <Block size={[0.82, 0.05, 0.86]} at={[0.84, -0.29]} material={white} />
      <Block size={[0.82, 0.05, 0.86]} at={[-0.14, 0.73]} material={white} />
      <Block size={[0.82, 0.05, 0.86]} at={[0.84, 0.73]} material={soft} />
    </>
  );
}

function MotionDetails() {
  const shape = useRef<THREE.Group>(null!);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.42, 0), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);
  const palette = usePalette();
  const fill = useMemo(() => basic(palette.shape[0], 0.12), [palette]);
  const wire = useMemo(() => line(glow(...palette.shape)), [palette]);

  useFrame((_, dt) => {
    shape.current.rotation.y += dt * 0.35;
    shape.current.rotation.x += dt * 0.12;
  });

  return (
    <group ref={shape} position={[0, T + 0.8, 0]} rotation={[0.4, 0.3, 0]}>
      <mesh geometry={geometry} material={fill} />
      <lineSegments geometry={edges} material={wire} />
    </group>
  );
}

function Plate({
  id,
  index,
  active,
  dimmed,
  progress,
  quality,
}: {
  id: LayerId;
  index: number;
  active: boolean;
  dimmed: boolean;
  progress: StackSceneProps["progress"];
  quality: SceneQuality;
}) {
  const palette = usePalette();
  const colors = layerById[id].color[palette.scheme];
  const group = useRef<THREE.Group>(null!);
  const details = useRef<THREE.Group>(null!);
  const geometry = useMemo(
    () => new THREE.BoxGeometry(PLATE.size, PLATE.thickness, PLATE.size),
    [],
  );
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);
  const surface = useMemo(() => {
    if (id !== "motion") {
      return standard(colors.top, { envMapIntensity: palette.env });
    }
    const glass = {
      color: colors.top,
      opacity: palette.glass.opacity,
      roughness: 0.08,
      metalness: 0,
      envMapIntensity: palette.glass.env,
      depthWrite: false,
    };
    // The clear coat is the scene's most expensive shader; lite does without.
    return quality === "full"
      ? remember(new THREE.MeshPhysicalMaterial({ ...glass, clearcoat: 1 }))
      : standard(colors.top, glass);
  }, [id, colors, palette, quality]);
  const edge = useMemo(
    () => line(glow(colors.edge, palette.edge)),
    [colors, palette],
  );
  const brightEdge = useMemo(
    () => palette.activeEdge(colors.edge),
    [colors, palette],
  );

  useFrame((_, dt) => {
    const now = performance.now() / 1000;
    intro.start ??= now;
    const since = now - intro.start;

    // The plates drop in one after another, top first, then their details rise.
    const order = STACK_ORDER.length - 1 - index;
    const fall = smoothstep(since, 0.1 + order * 0.12, 1.1 + order * 0.12);
    const grow = smoothstep(since, 0.9 + index * 0.1, 1.5 + index * 0.1);
    details.current.scale.set(1, Math.max(grow, 0.001), 1);

    const y =
      (index - (STACK_ORDER.length - 1) / 2) * storyGap(progress.current) +
      (active ? LIFT : 0) +
      (1 - fall) * 3;
    group.current.position.y = damp(group.current.position.y, y, 10, dt);

    const fade = (dimmed ? DIMMED : 1) * fall;
    group.current.traverse((object) => {
      const m = (object as THREE.Mesh).material;
      if (!m || Array.isArray(m)) return;
      m.opacity = damp(m.opacity, m.userData.opacity * fade, 9, dt);
    });

    const edgeColor: THREE.Color = active ? brightEdge : edge.userData.color;
    edge.color.lerp(edgeColor, 1 - Math.exp(-8 * dt));
  });

  return (
    <group ref={group} position-y={6}>
      <mesh geometry={geometry} material={surface} raycast={noRaycast} />
      <lineSegments geometry={edges} material={edge} raycast={noRaycast} />
      <group ref={details}>
        {id === "data" && <DataDetails />}
        {id === "api" && <ApiDetails />}
        {id === "ui" && <UiDetails />}
        {id === "motion" && <MotionDetails />}
      </group>
    </group>
  );
}

/** Packets of data travelling down the left corner and back up the right. */
function Packets({ progress }: { progress: StackSceneProps["progress"] }) {
  const group = useRef<THREE.Group>(null!);
  const rails = useRef<THREE.LineSegments>(null!);
  const packetGeometry = useMemo(
    () => new THREE.BoxGeometry(0.09, 0.09, 0.09),
    [],
  );
  const palette = usePalette();
  const packetMaterial = useMemo(
    () => basic(glow(...palette.packet)),
    [palette],
  );
  const railMaterial = useMemo(() => line(palette.wire, 0.8), [palette]);
  const railGeometry = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        RAIL_CORNERS.flatMap(([x, z]) => [
          new THREE.Vector3(x, -1, z),
          new THREE.Vector3(x, 1, z),
        ]),
      ),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const gap = storyGap(progress.current);
    const top = gap * 1.5 - T;
    const bottom = -gap * 1.5 + T;
    rails.current.scale.y = (top - bottom) / 2;
    rails.current.position.y = (top + bottom) / 2;
    group.current.visible = t > 1.8;
    group.current.children.forEach((packet, i) => {
      const phase = (t * 0.32 + (i % PACKETS_PER_SIDE) / PACKETS_PER_SIDE) % 1;
      const along = i < PACKETS_PER_SIDE ? 1 - phase : phase;
      packet.position.y = bottom + (top - bottom) * along;
    });
  });

  return (
    <>
      <lineSegments
        ref={rails}
        geometry={railGeometry}
        material={railMaterial}
        raycast={noRaycast}
      />
      <group ref={group} visible={false}>
        {RAIL_CORNERS.flatMap(([x, z], side) =>
          Array.from({ length: PACKETS_PER_SIDE }, (_, i) => (
            <mesh
              key={`${side}-${i}`}
              position={[x, 0, z]}
              geometry={packetGeometry}
              material={packetMaterial}
              raycast={noRaycast}
            />
          )),
        )}
      </group>
    </>
  );
}

function Floor() {
  const palette = usePalette();
  const grid = useMemo(() => {
    const helper = new THREE.GridHelper(60, 60, ...palette.grid);
    const material = helper.material as THREE.LineBasicMaterial;
    material.transparent = true;
    material.opacity = 0.7;
    helper.position.y = FLOOR_Y;
    return helper;
  }, [palette]);

  const glowTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    gradient.addColorStop(0, palette.floor.color);
    gradient.addColorStop(1, palette.floor.clear);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [palette]);

  return (
    <>
      <primitive object={grid} raycast={noRaycast} />
      <mesh
        position-y={FLOOR_Y + 0.01}
        rotation-x={-Math.PI / 2}
        raycast={noRaycast}
      >
        <circleGeometry args={[4.5, 64]} />
        <meshBasicMaterial
          map={glowTexture}
          transparent
          depthWrite={false}
          blending={palette.floor.blending}
          dithering
        />
      </mesh>
    </>
  );
}

/** Image-based lighting from three's built-in room, for soft reflections. */
function Environment() {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const map = generator.fromScene(new RoomEnvironment(), 0.04).texture;
    generator.dispose();
    return map;
  }, [gl]);
  return <primitive object={texture} attach="environment" />;
}

type Framing = { distance: number; shiftX: number; shiftY: number };

/** Where the stack sits: right of the text on wide screens, in the upper part
    of the screen above the story cards on narrow ones. */
function framing(width: number, height: number): Framing {
  const aspect = width / height;
  const wide = width >= 1024;
  const tanV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const regionWidth = wide ? 0.56 : 1;
  const regionHeight = wide ? 0.92 : 0.44;
  const fit = Math.min(tanV * regionHeight, tanV * aspect * regionWidth);
  return {
    distance: (RADIUS / fit) * 1.02,
    shiftX: wide ? 0.21 * width : 0,
    shiftY: wide ? 0 : -0.24 * height,
  };
}

function Rig({
  active,
  progress,
  quality,
}: Pick<StackSceneProps, "active" | "progress" | "quality">) {
  const palette = usePalette();
  const group = useRef<THREE.Group>(null!);
  const pointer = useRef({ x: 0, fine: false });
  const fitted = useRef("");
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const frame = framing(width, height);

  useEffect(() => {
    pointer.current.fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(({ camera }, dt) => {
    const key = `${width}x${height}`;
    if (fitted.current !== key) {
      fitted.current = key;
      const perspective = camera as THREE.PerspectiveCamera;
      perspective.position
        .copy(VIEW_DIRECTION)
        .multiplyScalar(frame.distance)
        .add(TARGET);
      perspective.lookAt(TARGET);
      perspective.setViewOffset(
        width,
        height,
        -frame.shiftX,
        -frame.shiftY,
        width,
        height,
      );
      perspective.updateProjectionMatrix();
    }

    const { x, fine } = pointer.current;
    const sway = fine ? x * 0.14 : 0;
    const orbit = -0.3 + smoothstep(progress.current, 0.05, 1) * 0.9;
    group.current.rotation.y = damp(
      group.current.rotation.y,
      orbit + sway,
      3,
      dt,
    );
  });

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fog
        attach="fog"
        args={[palette.background, frame.distance * 0.95, frame.distance * 2.1]}
      />
      <Environment />
      <ambientLight intensity={palette.light.ambient} />
      <directionalLight position={[-4, 9, 6]} intensity={palette.light.key} />
      <pointLight
        position={[0, FLOOR_Y + 0.8, 0]}
        color="#3d55ff"
        intensity={palette.light.under}
        distance={8}
      />
      <Floor />
      <group ref={group}>
        <Packets progress={progress} />
        {STACK_ORDER.map((id, index) => (
          <Plate
            key={id}
            id={id}
            index={index}
            active={active === id}
            dimmed={active !== null && active !== id}
            progress={progress}
            quality={quality}
          />
        ))}
      </group>
    </>
  );
}

/** Renders through a bloom pass so the bright edges and packets glow. */
function Bloom() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const sized = useRef("");
  const composer = useMemo(() => {
    const effects = new EffectComposer(gl);
    effects.addPass(new RenderPass(scene, camera));
    effects.addPass(
      new UnrealBloomPass(new THREE.Vector2(256, 256), 0.65, 0.35, 1),
    );
    effects.addPass(new OutputPass());
    return effects;
  }, [gl, scene, camera]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame(({ size }, dt) => {
    const key = `${size.width}x${size.height}`;
    if (sized.current !== key) {
      sized.current = key;
      composer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      composer.setSize(size.width, size.height);
    }
    composer.render(dt);
  }, 1);

  return null;
}

/** Compiles every material's shaders before the first frame. compileAsync
    lets the driver compile in parallel (KHR_parallel_shader_compile) while
    the main thread stays free; a plain first render would compile them all
    synchronously in one long task. */
function Warmup({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera).then(() => {
      if (live) done();
    });
    return () => {
      live = false;
    };
  }, [gl, scene, camera]);

  return null;
}

export default function StackScene({
  active,
  progress,
  quality,
  running,
  scheme,
  onReadyChange,
  onUnsupported,
}: StackSceneProps) {
  // useScheme reports a change after the page has switched, so the computed
  // background is already the new scheme's.
  const palette = useMemo(
    () => ({ ...PALETTES[scheme], background: pageBackground() }),
    [scheme],
  );
  // Frames wait until the current scheme's shaders are compiled. After a
  // scheme change the canvas keeps showing its last frame meanwhile.
  const [compiled, setCompiled] = useState<Scheme | null>(null);
  const ready = compiled !== null;

  useEffect(() => {
    if (!ready) return;
    onReadyChange(true);
    return () => onReadyChange(false);
  }, [ready, onReadyChange]);

  return (
    <Canvas
      flat
      dpr={quality === "full" ? [1, 1.75] : [1, 1.5]}
      frameloop={running && compiled === scheme ? "always" : "never"}
      // The context is created here rather than by three.js, so a refused
      // one is reported to the parent instead of rejecting inside R3F.
      gl={async ({ canvas }) => {
        const context = (canvas as HTMLCanvasElement).getContext(
          "webgl2",
          CONTEXT,
        );
        if (!context) {
          onUnsupported();
          return NO_RENDERER;
        }
        return new THREE.WebGLRenderer({ ...CONTEXT, canvas, context });
      }}
      camera={{ fov: FOV, near: 0.5, far: 80 }}
      onCreated={({ gl }) => {
        // Shader checks only log driver warnings (ANGLE on Windows prints
        // harmless precision notes) and slow down compiling in production.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
      }}
    >
      {/* Rebuilt when the scheme changes; the intro does not replay. */}
      <PaletteContext.Provider key={scheme} value={palette}>
        <Rig active={active} progress={progress} quality={quality} />
        {quality === "full" && scheme === "dark" && <Bloom />}
        <Warmup onDone={() => setCompiled(scheme)} />
      </PaletteContext.Provider>
    </Canvas>
  );
}
