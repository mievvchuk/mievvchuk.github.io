import { useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, type BufferGeometry, CanvasTexture, type Mesh, Object3D, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { CRTMonitor } from '@/scenes/CRTMonitor/CRTMonitor';
import { useRoomTextures } from './textures';

const LAMP_BULB = [3.83, 3.99, 1.14] as const;
const PARTS = ['plastic', 'keys', 'metal', 'enamel', 'cable', 'paper', 'desk', 'bulb', 'glass'] as const;
type Part = (typeof PARTS)[number];

/** М'який ореол навколо лампи замість важкого bloom на весь кадр. */
function useHalo() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const context = canvas.getContext('2d')!;
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,214,150,.75)');
    gradient.addColorStop(0.25, 'rgba(255,176,92,.24)');
    gradient.addColorStop(1, 'rgba(255,150,60,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function Room({ shadowSize, onReady }: { shadowSize: number; onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const gltf = useLoader(GLTFLoader, '/models/room.glb', (loader) => loader.setMeshoptDecoder(MeshoptDecoder));
  const { textures, upload } = useRoomTextures();
  const halo = useHalo();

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

  const lampTarget = useMemo(() => {
    const object = new Object3D();
    object.position.set(1.95, 0, 1.35);
    return object;
  }, []);

  useEffect(() => {
    // Предмети нерухомі, тому карту тіней достатньо порахувати один раз.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    // Шейдери компілюються у фоні, щоб сторінка весь час відповідала на дії.
    let mounted = true;
    const prepare = async () => {
      await upload();
      if (mounted) await gl.compileAsync(scene, camera);
      if (mounted) onReady();
    };
    void prepare();
    return () => {
      mounted = false;
      glass.dispose();
    };
  }, [gl, scene, camera, glass, upload, onReady]);

  return (
    <>
      <color attach="background" args={['#0b0806']} />
      <primitive attach="environment" object={textures.environment} />
      <fog attach="fog" args={['#0b0806', 15, 30]} />

      <mesh {...place('plastic')} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.5} normalMap={textures.grain} normalScale={[0.16, 0.16]} envMapIntensity={0.8} />
      </mesh>
      <mesh {...place('keys')} castShadow receiveShadow>
        <meshStandardMaterial vertexColors map={textures.keys} roughness={0.46} envMapIntensity={0.7} />
      </mesh>
      <mesh {...place('metal')} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.3} metalness={0.9} />
      </mesh>
      <mesh {...place('enamel')} castShadow receiveShadow>
        <meshPhysicalMaterial vertexColors roughness={0.3} clearcoat={0.7} clearcoatRoughness={0.18} />
      </mesh>
      <mesh {...place('cable')} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.78} envMapIntensity={0.4} />
      </mesh>
      <mesh {...place('paper')} receiveShadow castShadow>
        <meshStandardMaterial vertexColors map={textures.paper} roughness={0.92} side={2} />
      </mesh>
      <mesh {...place('desk')} receiveShadow>
        <meshStandardMaterial
          map={textures.wood}
          roughnessMap={textures.woodRough}
          normalMap={textures.woodNormal}
          normalScale={[0.45, 0.45]}
          aoMap={textures.deskAo}
          aoMapIntensity={1}
          color="#bcc4ae"
        />
      </mesh>
      <mesh {...place('bulb')}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <mesh position={[0, 7, -4.82]} receiveShadow>
        <planeGeometry args={[44, 24]} />
        <meshStandardMaterial map={textures.wall} normalMap={textures.wallNormal} normalScale={[0.5, 0.5]} roughness={0.93} envMapIntensity={0.35} />
      </mesh>

      <CRTMonitor glass={glass} />

      <primitive object={lampTarget} />
      <spotLight
        position={LAMP_BULB}
        target={lampTarget}
        color="#ffc487"
        intensity={330}
        angle={1.02}
        penumbra={0.75}
        decay={2}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0012}
        shadow-normalBias={0.035}
        shadow-radius={5}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
      />
      {/* Світло, що просочується крізь плафон на стіну. */}
      <pointLight position={[4.6, 4.6, -2.4]} color="#ffa85c" intensity={16} decay={2} distance={11} />
      {/* Відбите від столу світло підсвічує корпуси спереду. */}
      <hemisphereLight args={['#ffcb98', '#c9753a', 0.62]} />
      <sprite position={LAMP_BULB} scale={2.6}>
        <spriteMaterial map={halo} blending={AdditiveBlending} depthWrite={false} transparent opacity={0.8} toneMapped={false} />
      </sprite>

    </>
  );
}
