import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  NearestFilter,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { elevation, sceneAspect, sceneResolution } from './floorPlan';

// Draw below the in-world cursor. The native dialog owns focus and clicks.
export function createNotice(width: number, dialog: HTMLDialogElement) {
  const button = dialog.querySelector('button')!;
  const canvas = document.createElement('canvas');
  canvas.width = sceneResolution.width;
  canvas.height = sceneResolution.height;
  const ctx = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  const root = new Mesh(
    new PlaneGeometry(width, width / sceneAspect),
    new MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  root.rotation.x = -elevation;
  root.renderOrder = 90;

  let previous = '';
  function update() {
    root.visible = dialog.open;
    if (!dialog.open) return;
    const active = button.matches(':hover, :focus-visible');
    const label = button.textContent.trim();
    const key = label + active + document.fonts.status;
    if (previous === key) return;
    previous = key;

    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0008';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#101010';
    ctx.fillRect(119, 80, 290, 137);
    ctx.strokeStyle = '#bdbdbd';
    ctx.lineWidth = 2;
    ctx.strokeRect(123, 84, 282, 129);
    ctx.fillStyle = '#2c2c2c';
    ctx.fillRect(127, 88, 274, 121);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '34px "Jersey 10", monospace';
    ctx.fillText(dialog.querySelector('p')!.textContent, w / 2, 137, 256);

    // Use the actual hit area, including after a viewport resize.
    const rect = dialog.getBoundingClientRect();
    const target = button.getBoundingClientRect();
    const x = Math.round(((target.left - rect.left) * w) / rect.width);
    const y = Math.round(((target.top - rect.top) * h) / rect.height);
    const bw = Math.round((target.width * w) / rect.width);
    const bh = Math.round((target.height * h) / rect.height);
    ctx.fillStyle = active ? '#838383' : '#494949';
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = active ? '#ffffff' : '#aaaaaa';
    ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = '#ffffff';
    ctx.font = '21px "Jersey 10", monospace';
    ctx.fillText(label, w / 2, y + bh / 2 + 6, bw - 6);
    texture.needsUpdate = true;
  }
  return { root, update, dispose: () => texture.dispose() };
}
