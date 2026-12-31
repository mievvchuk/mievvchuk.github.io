import type { Camera, Object3D, Scene, WebGLRenderer } from 'three';

/** Повертає керування браузеру, щоб він устиг відповісти на дії відвідувача. */
export const pause = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Готує перший кадр частинами: по одному об'єкту за раз, доки сцену ще закриває постер. */
export async function warmUp(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  await gl.compileAsync(scene, camera);
  const objects: { object: Object3D; culled: boolean }[] = [];
  scene.traverseVisible((object) => {
    if ('material' in object) objects.push({ object, culled: object.frustumCulled });
  });
  for (const { object } of objects) {
    object.visible = false;
    // Початкова камера бачить не все, а підготувати треба кожен об'єкт.
    object.frustumCulled = false;
  }
  try {
    for (const { object } of objects) {
      object.visible = true;
      gl.render(scene, camera);
      object.visible = false;
      await pause();
    }
  } finally {
    for (const { object, culled } of objects) {
      object.visible = true;
      object.frustumCulled = culled;
    }
  }
  // Предмети нерухомі, тому карту тіней достатньо порахувати один раз.
  gl.shadowMap.needsUpdate = true;
  gl.render(scene, camera);
}
