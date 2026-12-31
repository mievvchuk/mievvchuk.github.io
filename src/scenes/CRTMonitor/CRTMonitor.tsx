import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, type BufferGeometry, type ShaderMaterial } from 'three';
import { introState, range, STAGE } from '@/scenes/CameraTransition/introState';
import { useSystem } from '@/stores/useSystem';
import { sound } from '@/utils/sound';
import { BiosScreen } from './biosScreen';
import { crtFragment, crtVertex } from './crtShader';
import { SCREEN_CENTER } from './screen';

/** Екран: люмінофор і скло з відбиттями студії. */
export function CRTMonitor({ glass }: { glass: BufferGeometry }) {
  const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const bootCount = useSystem((state) => state.bootCount);
  const bios = useMemo(() => new BiosScreen(anisotropy), [anisotropy]);
  const material = useRef<ShaderMaterial>(null);
  const started = useRef(0);
  const uniforms = useMemo(
    () => ({ uMap: { value: bios.texture }, uTime: { value: 0 }, uPower: { value: 0 }, uPass: { value: 0 }, uMotion: { value: 1 } }),
    [bios],
  );

  useEffect(() => () => bios.dispose(), [bios]);
  useEffect(() => {
    started.current = performance.now();
  }, [bootCount]);

  useFrame(() => {
    if (!material.current) return;
    const elapsed = performance.now() - started.current;
    const { uTime, uPower, uPass } = material.current.uniforms as typeof uniforms;
    if (bios.update(elapsed, introState.progress > 0.03)) sound.tick();
    // Кінескоп розігрівається близько секунди.
    const warmUp = Math.min(1, elapsed / 900);
    uTime.value = elapsed / 1000;
    uPower.value = warmUp * warmUp;
    uPass.value = range(introState.progress, STAGE.pass);
  });

  return (
    <>
      <mesh geometry={glass}>
        <shaderMaterial ref={material} vertexShader={crtVertex} fragmentShader={crtFragment} uniforms={uniforms} toneMapped={false} />
      </mesh>
      {/* Трохи менше за екран, щоб край скла не світився з-під рамки. */}
      <mesh geometry={glass} scale={0.97} position={[0, SCREEN_CENTER[1] * 0.03, 0.012]} renderOrder={2}>
        <meshStandardMaterial color="#000" roughness={0.06} metalness={0} envMapIntensity={0.3} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
    </>
  );
}
