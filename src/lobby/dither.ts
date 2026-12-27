import { crtShader } from '../projects/crt';
import { display } from '../projects/displayLayout';
import {
  type Texture,
  Mesh,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import {
  sceneResolution,
  tileSize,
  type FloorPlan,
  type Point,
} from './floorPlan';

function exposure(seconds: number) {
  const pulse = (t: number) => Math.exp(-t * t);
  const phase = seconds % 11.7;
  const flicker =
    0.13 * pulse((phase - 2.8) / 0.095) +
    0.075 * pulse((phase - 3.08) / 0.08) +
    0.1 * pulse((phase - 8.3) / 0.16);
  return (
    1 +
    0.026 * Math.sin(seconds * 1.7) +
    0.012 * Math.sin(seconds * 4.1) -
    flicker
  );
}

// Quantize after lighting so the same pixel grid covers the floor, shadows and figure.
export function createDither(renderer: WebGLRenderer, terminal?: Texture) {
  // One 2x2 block per logical pixel keeps the small lift lettering sharp.
  const labelScale = 2;
  const width = sceneResolution.width * labelScale;
  const height = sceneResolution.height * labelScale;
  // Only the final composite needs extra samples. Keep the 3D target fixed.
  const outputScale = terminal ? 2 : 1;
  renderer.setSize(width * outputScale, height * outputScale, false);
  const target = new WebGLRenderTarget(width, height, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });
  const screen = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    terminal: { value: terminal ?? null },
    power: { value: 0 },
    clockTime: { value: 0 },
    glassCenter: { value: new Vector2() },
    glassFraction: { value: new Vector2() },
    frame: { value: target.texture },
    tileCount: { value: new Vector2() },
    hover: { value: new Vector2(-10, -10) },
    brightness: { value: 1 },
    lobbyShade: { value: 1 },
  };
  const material = new ShaderMaterial({
    uniforms,
    defines: { LABEL_SCALE: labelScale, OUTPUT_SCALE: outputScale },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D frame;
      float stoneLevel(float value, float threshold) {
        return floor(clamp(value, 0.0, 1.0) * 11.0 + threshold) / 11.0;
      }
      ${crtShader}
      uniform vec2 tileCount;
      uniform vec2 hover;
      uniform float brightness;
      uniform float lobbyShade;
      varying vec2 vUv;
      const float bayer[16] = float[16](
         0.,  8.,  2., 10.,
        12.,  4., 14.,  6.,
         3., 11.,  1.,  9.,
        15.,  7., 13.,  5.
      );

      void main() {
        // Preserve the coarse pixel grid except for the engraved strokes.
        vec2 pixel = floor(gl_FragCoord.xy / float(LABEL_SCALE * OUTPUT_SCALE));
        ivec2 cell = ivec2(mod(pixel, 4.0));
        float threshold = (bayer[cell.y * 4 + cell.x] + 0.5) / 16.0;
        vec3 coarse = texelFetch(frame, ivec2(pixel) * LABEL_SCALE, 0).rgb;
        vec3 fine = texture2D(frame, vUv).rgb;
        bool engraving = coarse.g > coarse.b || fine.g > fine.b;
        float value = pow(engraving ? fine.r : coarse.r, 1.0 / 2.2);
        float radius = length((vUv - vec2(0.48, 0.54)) * vec2(1.0, 0.95));
        float pool = 1.0 - smoothstep(0.05, 0.69, radius);
        // Keep the pale figure readable even as it walks through the vignette.
        float light = mix(0.64, 0.12 + 0.74 * pool, lobbyShade);
        value *= mix(light, 1.0, smoothstep(0.39, 0.56, value)) * brightness;

        if (fine.g > 0.9 && fine.r < 0.3 && fine.b < 0.01) {
          vec2 uv = (vUv - glassCenter) / glassFraction + 0.5;
          gl_FragColor = vec4(vec3(phosphor(uv, threshold, value)), 1.0);
          return;
        }

        vec2 delta = abs(vUv - hover) * tileCount;
        float face = 1.0 - smoothstep(0.45, 0.49, max(delta.x, delta.y));
        value += face * (0.085 - 0.045 * length(delta));
        float level = stoneLevel(value, threshold);
        gl_FragColor = vec4(vec3(level), 1.0);
      }
    `,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  screen.add(quad);

  // The orthographic projection maps the floor to UVs with Z pointing down.
  function render(
    scene: Scene,
    view: OrthographicCamera,
    plan: FloorPlan,
    center: Point,
    time: number,
    hover?: Point,
    power = 0,
  ) {
    const { width, depth } = plan;
    uniforms.lobbyShade.value =
      plan.room === 'lobby'
        ? Math.max(0, 1 - Math.hypot(center.x, center.z) / (6 * tileSize))
        : 0;
    uniforms.power.value = power;
    uniforms.clockTime.value = time;
    uniforms.glassCenter.value.set(
      0.5 - center.x / width,
      0.5 + (center.z - display.centerZ) / depth,
    );
    uniforms.glassFraction.value.set(
      display.worldWidth / width,
      display.worldDepth / depth,
    );
    uniforms.tileCount.value.set(width / tileSize, depth / tileSize);

    if (hover) {
      uniforms.hover.value.set(
        0.5 + (hover.x - center.x) / width,
        0.5 - (hover.z - center.z) / depth,
      );
    } else {
      uniforms.hover.value.set(-10, -10);
    }
    renderer.setRenderTarget(target);
    renderer.render(scene, view);
    renderer.setRenderTarget(null);
    uniforms.brightness.value = time ? exposure(time) : 1;
    renderer.render(screen, camera);
  }

  function dispose() {
    target.dispose();
    quad.geometry.dispose();
    material.dispose();
  }

  return { render, dispose };
}
