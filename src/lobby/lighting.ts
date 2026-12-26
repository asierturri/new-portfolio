import { MeshLambertMaterial, Vector2 } from 'three';
import { tileSize, type Point } from './floorPlan';

// A shared light falloff in world space, including instanced floor geometry.
export function createSurfaceLighting() {
  const corner = new Vector2();

  function placeShadow(start: Point) {
    corner.set(start.x, start.z);
  }

  function surface(color = 0xffffff) {
    const material = new MeshLambertMaterial({ color });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.shadowCorner = { value: corner };
      shader.uniforms.tileSize = { value: tileSize };
      shader.vertexShader =
        'varying vec2 worldXZ;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
         worldXZ = (cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz).xz;`,
        );
      shader.fragmentShader =
        `
        varying vec2 worldXZ;
        uniform vec2 shadowCorner;
        uniform float tileSize;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `float radius = distance(worldXZ, shadowCorner) / tileSize;
         float exposure = smoothstep(0.26, 1.65, radius);
         outgoingLight *= mix(0.095, 1.0, exposure);
         #include <opaque_fragment>`,
        );
    };
    return material;
  }

  return { placeShadow, surface };
}

export type Surface = ReturnType<typeof createSurfaceLighting>['surface'];
