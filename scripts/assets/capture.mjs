// Знімає зі справжньої 3D-сцени постери для завантаження, режиму без WebGL і картку для соцмереж.
// Потрібен запущений dev-сервер: npm run dev
import sharp from 'sharp';
import { PerspectiveCamera, Vector3 } from 'three';
import { launch } from './browser.mjs';

const url = process.env.CAPTURE_URL ?? 'http://localhost:5180/';
const HIDE_UI = 'body *:not(canvas):not(:has(canvas)) { visibility: hidden !important } canvas { visibility: visible !important }';
const jobs = [
  { size: [1280, 720], scale: 1.5, blank: 'textures/monitor', bios: 'textures/monitor-bios', focus: 'landscape' },
  { size: [390, 844], scale: 2, blank: 'textures/monitor-portrait', bios: 'textures/monitor-portrait-bios', focus: 'portrait' },
  { size: [1200, 630], scale: 1, og: 'og.jpg' },
];

const browser = await launch();
for (const job of jobs) {
  const [width, height] = job.size;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: job.scale });
  await page.addInitScript(() => {
    // Час екрана спиняємо: спершу кінескоп ще темний, потім текст BIOS надруковано повністю.
    window.__time = 1000;
    performance.now = () => window.__time;
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 16 });
  });
  await page.goto(url);
  await page.waitForSelector('[data-ready] canvas', { timeout: 40000, state: 'attached' });
  await page.addStyleTag({ content: HIDE_UI });
  await page.waitForTimeout(1500);
  if (job.blank) await sharp(await page.screenshot()).webp({ quality: 74 }).toFile(`public/${job.blank}.webp`);
  await page.evaluate(() => (window.__time = 13100));
  await page.waitForTimeout(700);
  const bios = sharp(await page.screenshot());
  if (job.bios) await bios.webp({ quality: 78 }).toFile(`public/${job.bios}.webp`);
  if (job.og) await bios.jpeg({ quality: 84, mozjpeg: true }).toFile(`public/${job.og}`);

  if (job.focus) {
    const { pose, center } = await page.evaluate(async (aspect) => {
      const [{ cameraPose }, { SCREEN_CENTER }] = await Promise.all([
        import('/src/scenes/CameraTransition/cameraPose.ts'),
        import('/src/scenes/CRTMonitor/screen.ts'),
      ]);
      return { pose: cameraPose(0, aspect), center: [...SCREEN_CENTER] };
    }, width / height);
    const camera = new PerspectiveCamera(pose.fov, width / height, 0.05, 60);
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
    camera.updateMatrixWorld();
    const point = new Vector3(...center).project(camera);
    console.log(`FOCUS.${job.focus}: [${((point.x + 1) / 2).toFixed(3)}, ${((1 - point.y) / 2).toFixed(3)}]`);
  }
  await page.close();
}
await browser.close();
