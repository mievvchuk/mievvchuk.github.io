import { useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { pause } from './warmUp';
import {
  CompressedCubeTexture,
  DataUtils,
  HalfFloatType,
  ImageBitmapLoader,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  NoColorSpace,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  Texture,
} from 'three';

interface Options {
  file: string;
  /** Колір, а не дані: нормалі, шорсткість і затінення читаються без перетворення. */
  color?: boolean;
  repeat?: [number, number];
  sharp?: boolean;
  /** Координати V у моделі йдуть згори вниз, у вбудованої площини навпаки. */
  flip?: boolean;
}

const list = {
  wood: { file: 'wood-color', color: true, sharp: true },
  woodRough: { file: 'wood-rough', sharp: true },
  woodNormal: { file: 'wood-normal', sharp: true },
  grain: { file: 'plastic-normal', repeat: [1, 1], flip: true },
  keys: { file: 'keys', color: true, sharp: true },
  paper: { file: 'paper', color: true, flip: true },
  wall: { file: 'wall-color', color: true, repeat: [5, 3], flip: true },
  wallNormal: { file: 'wall-normal', repeat: [5, 3], flip: true },
  deskAo: { file: 'desk-ao' },
} satisfies Record<string, Options>;

type Name = keyof typeof list;
const names = Object.keys(list) as Name[];
const path = (file: string) => `/textures/${file}.webp`;
const upright = names.filter((name) => !(list[name] as Options).flip);
const flipped = names.filter((name) => (list[name] as Options).flip);

function createTexture(image: ImageBitmap, { color, repeat, sharp }: Options) {
  const texture = new Texture(image);
  texture.flipY = false;
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  if (sharp) texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  texture.needsUpdate = true;
  return texture;
}

/** Збирає відбиття з атласу scripts/assets/build-environment.mjs: рівні йдуть згори вниз, грані зліва направо. */
function createEnvironment(atlas: ImageBitmap) {
  const canvas = document.createElement('canvas');
  canvas.width = atlas.width;
  canvas.height = atlas.height;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(atlas, 0, 0);
  const decode = Uint16Array.from({ length: 256 }, (_, value) => DataUtils.toHalfFloat(4 * (value / 255) ** 2));
  const opaque = DataUtils.toHalfFloat(1);

  const base = atlas.width / 6;
  const faces = Array.from({ length: 6 }, () => ({ width: base, height: base, mipmaps: [] as { data: Uint16Array; width: number; height: number }[] }));
  for (let top = 0, size = base; top < atlas.height; top += size, size /= 2) {
    faces.forEach((face, index) => {
      const { data } = context.getImageData(index * size, top, size, size);
      const half = new Uint16Array(data.length);
      for (let i = 0; i < half.length; i++) half[i] = i % 4 === 3 ? opaque : decode[data[i]!]!;
      face.mipmaps.push({ data: half, width: size, height: size });
    });
  }
  // Цей клас приймає готові рівні, навіть якщо дані не стиснуто.
  const texture = new CompressedCubeTexture(faces as never, RGBAFormat as never, HalfFloatType);
  texture.colorSpace = LinearSRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.isPMREMTexture = true;
  texture.needsUpdate = true;
  return texture;
}

const bitmap = (imageOrientation: ImageOrientation) => (loader: ImageBitmapLoader) =>
  loader.setOptions({ imageOrientation, premultiplyAlpha: 'none', colorSpaceConversion: 'none' });

/** Зображення декодуються поза головним потоком, тому завантаження не гальмує сторінку. */
export function useRoomTextures() {
  const gl = useThree((state) => state.gl);
  const straight = useLoader(ImageBitmapLoader, [...upright.map((name) => path(list[name].file)), path('environment')], bitmap('from-image'));
  const turned = useLoader(ImageBitmapLoader, flipped.map((name) => path(list[name].file)), bitmap('flipY'));

  const textures = useMemo(() => {
    const maps = {} as Record<Name, Texture>;
    upright.forEach((name, index) => (maps[name] = createTexture(straight[index]!, list[name])));
    flipped.forEach((name, index) => (maps[name] = createTexture(turned[index]!, list[name])));
    return { ...maps, environment: createEnvironment(straight.at(-1)!) };
  }, [straight, turned]);

  useEffect(
    () => () => {
      for (const texture of Object.values(textures)) texture.dispose();
    },
    [textures],
  );

  /** Передає текстури у відеопам'ять по одній, лишаючи браузеру час між ними. */
  const upload = useMemo(
    () => async () => {
      for (const texture of Object.values(textures)) {
        gl.initTexture(texture);
        await pause();
      }
    },
    [gl, textures],
  );
  return { textures, upload };
}
