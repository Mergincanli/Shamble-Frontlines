// The look test page's ink: the tones, the hatching strokes, the scene pass and the line pass, in three's node language.
// It is part of row 6 Look's ink, built early here and moved into src/render/ at change-set 6 (the plan's revision 2,
// A2): it imports only three, takes every value as an argument (the page's values live in values.ts, which stays with
// the page), and holds no state at module scope, no DOM and no page layout.
import * as THREE from "three/webgpu";
import {
  abs,
  attribute,
  clamp,
  dFdx,
  dFdy,
  unpackRGBToNormal,
  packNormalToRGB,
  dot,
  float,
  fract,
  getViewPosition,
  length,
  max,
  min,
  mix,
  mrt,
  normalize,
  normalLocal,
  normalView,
  normalWorld,
  output,
  positionLocal,
  select,
  smoothstep,
  step,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from "three/tsl";

type Linear = readonly [number, number, number];

/** How a unit's hatching is placed: by the light (the engine's way), or by its paint weight (the painted way). */
export type HatchWay = "engine" | "painted";

/** Everything the unit's paint needs, all of it given by the caller. Colours are linear. */
export interface InkLook {
  /** Per colour (the stand-in's `lookTone` 0, 1, 2), its four tones: lit, mid, shadow, deepest. */
  readonly tones: readonly (readonly Linear[])[];
  /** N·L edges between lit and mid, mid and shadow, shadow and deepest. */
  readonly toneEdges: readonly [number, number, number];
  readonly sunToward: Linear;
  readonly strokeColour: Linear;
  readonly strokeSpacingM: number;
  readonly strokeShare: number;
  readonly strokeAngleDeg: number;
  /** The engine's hatching sits where N·L is under this. */
  readonly hatchBelowNdotL: number;
}

/** The line pass's controls, as uniforms the page sets without a new shader (G9). */
export interface LineControls {
  readonly outlinePx: THREE.UniformNode<"float", number>;
  readonly insidePx: THREE.UniformNode<"float", number>;
  /** 1 draws the engine's inside lines, 0 leaves them out. */
  readonly insideOn: THREE.UniformNode<"float", number>;
}

export function lineControls(outlinePx: number, insidePx: number): LineControls {
  return { outlinePx: uniform(outlinePx), insidePx: uniform(insidePx), insideOn: uniform(1) };
}

/**
 * A unit's material: flat tones with hard edges by N·L, and the hatching strokes laid on the unit's own positions
 * (one space for all its parts, since its geometry is one), anti-aliased by their screen rate and faded where a stroke
 * period spans under about two pixels (G7). It marks the unit in the scene pass's `normal` target (alpha 1), so only
 * units get lines (G6).
 */
export function unitMaterial(way: HatchWay, look: InkLook): THREE.MeshBasicNodeMaterial {
  const sun = normalize(vec3(...look.sunToward));
  const ndl = dot(normalize(normalWorld), sun);
  const toneId = attribute("lookTone", "float");
  const paint = attribute("lookPaint", "float");
  const toneOf = (band: number) => {
    const of = (id: number) => vec3(...(look.tones[id]?.[band] ?? [1, 0, 1]));
    return select(toneId.lessThan(0.5), of(0), select(toneId.lessThan(1.5), of(1), of(2)));
  };
  const [lit, mid, shadow] = look.toneEdges;
  const tone = select(ndl.greaterThan(lit), toneOf(0), select(ndl.greaterThan(mid), toneOf(1), select(ndl.greaterThan(shadow), toneOf(2), toneOf(3))));
  const facing = abs(normalLocal);
  const plane = select(facing.y.greaterThan(max(facing.x, facing.z)), positionLocal.xz, select(facing.x.greaterThan(facing.z), positionLocal.zy, positionLocal.xy));
  const turn = (look.strokeAngleDeg * Math.PI) / 180;
  const along = plane.x.mul(Math.cos(turn)).add(plane.y.mul(Math.sin(turn))).div(look.strokeSpacingM);
  // The stroke rate is the length of its screen derivative; where a period spans under about 2 px the strokes fade to
  // their mean ink, not to none, so both halves keep the strokes' share (GE-R1).
  const rate = length(vec2(dFdx(along), dFdy(along)));
  const fromMiddle = abs(fract(along.add(0.5)).sub(0.5));
  const half = look.strokeShare / 2;
  const sharp = float(1).sub(smoothstep(rate.negate().add(half), rate.add(half), fromMiddle));
  const stroke = mix(sharp, float(look.strokeShare), smoothstep(0.25, 0.5, rate));
  const where = way === "engine" ? float(1).sub(step(look.hatchBelowNdotL, ndl)) : step(0.5, paint);
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = mix(tone, vec3(...look.strokeColour), stroke.mul(where));
  material.mrtNode = mrt({ normal: vec4(packNormalToRGB(normalView), float(1)) });
  return material;
}

/** The ground's material: one flat colour, no unit mark, so it never gets a line. */
export function groundMaterial(colour: Linear): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = vec3(...colour);
  return material;
}

/** A scene pass that keeps its own size whatever the drawing buffer is (a pass resizes to it every frame, G2). */
class SizedPass extends THREE.PassNode {
  private readonly fixedWidth: number;
  private readonly fixedHeight: number;

  constructor(scene: THREE.Scene, camera: THREE.Camera, width: number, height: number) {
    super(THREE.PassNode.COLOR, scene, camera, { samples: 0 });
    this.fixedWidth = width;
    this.fixedHeight = height;
    const targets = mrt({ output, normal: vec4(packNormalToRGB(normalView), float(0)) });
    // The normal target clears to no unit mark, so a pixel nothing covers never reads as a unit (GE-R3).
    targets.setClearColor("normal", 0x000000, 0);
    this.setMRT(targets);
  }

  override setSize(): void {
    super.setSize(this.fixedWidth, this.fixedHeight);
  }
}

/** The scene pass of one half: colour, view normals with the unit mark in alpha, and depth, at the half's size. */
export function scenePass(scene: THREE.Scene, camera: THREE.PerspectiveCamera, width: number, height: number): THREE.PassNode {
  return new SizedPass(scene, camera, width, height);
}

/**
 * The line pass over one half's scene pass, three kinds of line:
 * - the outline, always drawn, where a unit meets what is behind it (the unit mark changes);
 * - inner contours, at the outline's width, where one point stands in front of the other's surface by more than
 *   `planeStepM` (a part in front of another, a frame wall), asked from both points; it trusts outward normals;
 * - creases, at the inside width, where a unit's normal turns by more than `creaseCos` allows, but not on a face seen
 *   nearly edge-on (`edgeOnCos`), whose pixels are slivers.
 * Contours and creases are the engine's inside lines: one switch turns both, so "off" leaves the outline alone (High B).
 * Widths come by distance coverage on whole-pixel taps: a pixel is inked by how far it lies within half the width of the
 * nearest edge, so fractional widths (5.5 px, 2.4 px) come out on average across a straight edge (G5); each line is
 * centred on its edge. Taps reach 4 px for outline-wide lines and 2 px for creases.
 */
export function lineOutput(
  pass: THREE.PassNode,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  controls: LineControls,
  edges: { readonly planeStepM: number; readonly creaseCos: number; readonly edgeOnCos: number; readonly ink: Linear },
): THREE.Node {
  const colour = pass.getTextureNode("output");
  const normals = pass.getTextureNode("normal");
  const depths = pass.getTextureNode("depth");
  const inverse = uniform(camera.projectionMatrixInverse);
  const texel = vec2(1 / width, 1 / height);
  const here = uv();
  const centre = normals.sample(here);
  const centreUnit = centre.a;
  const centreNormal = unpackRGBToNormal(centre.rgb);
  const placeAt = (at: THREE.Node<"vec2">) => getViewPosition(at, depths.sample(at).x, inverse);
  const centrePlace = placeAt(here);
  const creasesHere = abs(centreNormal.z).greaterThan(edges.edgeOnCos);
  const none = float(99);
  let outline: THREE.Node<"float"> = none;
  let contour: THREE.Node<"float"> = none;
  let crease: THREE.Node<"float"> = none;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const reach = Math.hypot(dx, dy);
      if (reach === 0 || reach > 4) continue;
      const at = here.add(texel.mul(vec2(dx, dy)));
      const there = normals.sample(at);
      const bothUnit = centreUnit.mul(there.a).greaterThan(0.5);
      outline = min(outline, select(abs(there.a.sub(centreUnit)).greaterThan(0.5), float(reach), none));
      // One point in front of the other's surface, asked from both: a curved part seen nearly edge-on still inks its own
      // side, and a convex edge, where each point lies behind the other's surface, stays a crease at the inside width;
      // where one of its faces is seen edge-on, that face's sliver gets neither, so a dashed core shows (picture.md).
      const thereNormal = unpackRGBToNormal(there.rgb);
      const apart = placeAt(at).sub(centrePlace);
      const offPlane = max(dot(apart, centreNormal), dot(apart.negate(), thereNormal)).greaterThan(edges.planeStepM);
      contour = min(contour, select(bothUnit.and(offPlane), float(reach), none));
      if (reach <= 2) {
        const turns = bothUnit.and(creasesHere).and(dot(thereNormal, centreNormal).lessThan(edges.creaseCos));
        crease = min(crease, select(turns, float(reach), none));
      }
    }
  }
  const cover = (lineWidth: THREE.Node<"float">, nearest: THREE.Node<"float">) => clamp(lineWidth.mul(0.5).add(1).sub(nearest), 0, 1);
  const inner = max(cover(controls.outlinePx, contour), cover(controls.insidePx, crease)).mul(controls.insideOn);
  return vec4(mix(colour.sample(here).rgb, vec3(...edges.ink), max(cover(controls.outlinePx, outline), inner)), 1);
}
