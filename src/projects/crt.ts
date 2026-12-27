import { tileGap } from '../lobby/engraving';
import { monitor } from '../lobby/floorPlan';
import { display } from './displayLayout';

// Both the physical edge and the phosphor use the same curved aperture.
export const tubeShape = `
  vec2 curveTube(vec2 p) {
    return p * (1.0 + ${display.curvature} * p.yx * p.yx);
  }

  float tubeInset(vec2 curved) {
    vec2 corner = abs(curved) - 0.91;
    return 0.09 - length(max(corner, 0.0)) - min(max(corner.x, corner.y), 0.0);
  }
`;

// The green channel in the scene marks visible glass and frame. Sample the terminal
// directly here so it can resolve finer lines than the surrounding floor.
export const crtShader = `
  ${tubeShape}
  uniform sampler2D terminal;
  uniform vec2 glassCenter;
  uniform vec2 glassFraction;
  uniform float power;
  uniform float clockTime;

  float phosphor(vec2 uv, float threshold, float frameInk) {
    vec2 p = uv * 2.0 - 1.0;
    float edge = dot(p,p);
    vec2 curved = curveTube(p);
    vec2 sampleUV = curved * 0.5 + 0.5;
    // Signed distance to the rounded inner lip of the tube.
    float inset = tubeInset(curved);
    float shadow = mix(0.65, 1.0, smoothstep(0.0, 0.105, inset));
    float ink = pow(texture2D(terminal, sampleUV).r, 1.0/2.2);
    float rows = 0.5 + 0.5 * cos(sampleUV.y * 6.283185 * 106.0);
    float sweep = fract(sampleUV.y + clockTime * 0.13);
    float beam = exp(-320.0 * (sweep - 0.5) * (sweep - 0.5));
    float reflection = 1.0 - smoothstep(0.0, 0.65, abs(p.x - p.y * 0.48 + 1.0));
    float value = ink * (1.0 - edge * 0.075 - rows * 0.15);
    value += power * (0.028 + 0.042 * reflection + 0.032 * beam);
    value *= shadow;
    float glass = power > 0.0 ? value : ink;
    glass = floor(clamp(glass, 0.0, 1.0) * 31.0 + threshold) / 31.0;

    // Blend in output pixels so neither edge of the joint inherits tile steps.
    vec2 halfSize = vec2(${display.worldWidth / 2}, ${display.worldDepth / 2});
    float inside = inset * halfSize.y;
    float aa = max(fwidth(inside) * 0.85, 0.001);
    float glassCoverage = smoothstep(-aa, aa, inside);
    float frameCoverage = 1.0 - smoothstep(-aa, aa, inside + ${tileGap});
    vec2 margin = vec2(${(monitor.width - tileGap) / 2}, ${(monitor.depth - tileGap) / 2}) - abs(p) * halfSize;
    float outside = min(margin.x, margin.y);
    float outerAA = max(fwidth(outside) * 0.85, 0.001);
    // The thin recessed lip keeps the joint visible through the stone dither.
    frameCoverage *= smoothstep(-outerAA, outerAA, outside - ${tileGap});
    // The bevel faces inward, catching light along the lower and right edges.
    vec2 inward = normalize(vec2(dFdx(inside), dFdy(inside)) + vec2(0.000001));
    float bevel = 1.0 - smoothstep(0.0, 0.16, -inside - ${tileGap});
    float slope = dot(inward, vec2(-0.55, 0.835));
    float rim = frameInk * (1.0 + bevel * (0.55 * slope - 0.08));
    // Resolve coverage before dithering to retain the floor's pixel palette.
    return glass * glassCoverage + stoneLevel(rim * frameCoverage, threshold);
  }
`;
