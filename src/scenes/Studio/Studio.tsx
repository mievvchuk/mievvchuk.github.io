import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { type BufferGeometry, CanvasTexture, type Group, type Mesh } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { monitorTurn } from '@/scenes/CameraTransition/cameraPose';
import { introState } from '@/scenes/CameraTransition/introState';
import { CRTMonitor } from '@/scenes/CRTMonitor/CRTMonitor';
import { useStudioTextures } from './textures';
import { warmUp } from './warmUp';

const PARTS = ['plastic', 'metal', 'paper', 'bulb', 'glass'] as const;
type Part = (typeof PARTS)[number];

/** Вісь оберту проходить крізь центр підставки. */
const AXIS_Z = -1.3;

/** М'яка тінь під підставкою: без неї монітор ніби висить у білому. */
function useContactShadow() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d')!;
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(18,22,30,.62)');
    gradient.addColorStop(0.34, 'rgba(18,22,30,.46)');
    gradient.addColorStop(0.5, 'rgba(18,22,30,.17)');
    gradient.addColorStop(0.75, 'rgba(18,22,30,.045)');
    gradient.addColorStop(1, 'rgba(18,22,30,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Монітор на білому. Тло прозоре, тому білий колір задає сторінка і межі сцени не видно. */
export function Studio({ shadowSize, onReady }: { shadowSize: number; onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const gltf = useLoader(GLTFLoader, '/models/monitor.glb', (loader) => loader.setMeshoptDecoder(MeshoptDecoder));
  const { textures, upload } = useStudioTextures();
  const contact = useContactShadow();
  const monitor = useRef<Group>(null);

  const nodes = useMemo(() => {
    const found = {} as Record<Part, Mesh>;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((object) => {
      const name = PARTS.find((part) => part === object.name);
      if (name && (object as Mesh).isMesh) found[name] = object as Mesh;
    });
    return found;
  }, [gltf]);

  /** Після квантування геометрія має власне перетворення, його треба зберегти. */
  const place = (part: Part) => {
    const mesh = nodes[part];
    return { geometry: mesh.geometry as BufferGeometry, position: mesh.position, quaternion: mesh.quaternion, scale: mesh.scale };
  };

  const glass = useMemo(() => {
    const { geometry, matrixWorld } = nodes.glass;
    const copy = geometry.clone();
    // Повертаємо координати зі стиснутого формату до звичайних.
    for (const name of ['position', 'normal', 'uv'] as const) {
      const source = geometry.getAttribute(name);
      const plain = copy.getAttribute(name).clone();
      const array = new Float32Array(source.count * source.itemSize);
      for (let i = 0; i < source.count; i++) for (let k = 0; k < source.itemSize; k++) array[i * source.itemSize + k] = source.getComponent(i, k);
      copy.setAttribute(name, Object.assign(plain, { array, normalized: false, itemSize: source.itemSize }));
    }
    copy.applyMatrix4(matrixWorld);
    const uv = copy.getAttribute('uv');
    copy.computeBoundingBox();
    const { min, max } = copy.boundingBox!;
    const position = copy.getAttribute('position');
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (position.getX(i) - min.x) / (max.x - min.x), (position.getY(i) - min.y) / (max.y - min.y));
    }
    return copy;
  }, [nodes]);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    // Шейдери компілюються у фоні, щоб сторінка весь час відповідала на дії.
    let mounted = true;
    const prepare = async () => {
      await upload();
      if (mounted) await warmUp(gl, scene, camera);
      if (mounted) onReady();
    };
    void prepare();
    return () => {
      mounted = false;
      glass.dispose();
    };
  }, [gl, scene, camera, glass, upload, onReady]);

  useFrame(() => {
    const angle = monitorTurn(introState.progress);
    if (!monitor.current || monitor.current.rotation.y === angle) return;
    monitor.current.rotation.y = angle;
    // Тінь перераховуємо лише тоді, коли монітор справді повернувся.
    gl.shadowMap.needsUpdate = true;
  });

  return (
    <>
      <primitive attach="environment" object={textures.environment} />

      <group ref={monitor} position-z={AXIS_Z}>
        <group position-z={-AXIS_Z}>
          <mesh {...place('plastic')} castShadow receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.46} normalMap={textures.grain} normalScale={[0.12, 0.12]} />
          </mesh>
          <mesh {...place('metal')} castShadow receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh {...place('paper')} receiveShadow>
            <meshStandardMaterial vertexColors map={textures.label} roughness={0.55} />
          </mesh>
          <mesh {...place('bulb')}>
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <CRTMonitor glass={glass} />
        </group>
      </group>

      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, AXIS_Z]} scale={[6.4, 5.9, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={contact} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial transparent opacity={0.13} color="#1b2230" depthWrite={false} />
      </mesh>

      <directionalLight
        position={[-4.5, 8.5, 7]}
        intensity={1.5}
        color="#fffaf2"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
    </>
  );
}
