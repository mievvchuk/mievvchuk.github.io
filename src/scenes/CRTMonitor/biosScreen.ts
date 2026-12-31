import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { biosLines } from '@/data/system';
import { drawLogo } from '@/utils/logo';

const W = 1024;
const H = 768;
const LINE = 42;
const LEFT = 62;
const TOP = 92;
const CHAR_DELAY = 14;
const FONT = '31px "IBM Plex Mono", "Lucida Console", monospace';

/** Рядок про запуск системи з'являється лише тоді, коли відвідувач почав рух. */
const LAST = biosLines.length - 1;

interface Cue {
  line: number;
  chars: number;
}

/** Скільки тексту видно через `elapsed` мілісекунд після ввімкнення. */
export function cueAt(elapsed: number): Cue {
  let time = 500;
  for (let line = 0; line < LAST; line++) {
    const { text, pause = 40 } = biosLines[line]!;
    // Рядки перевірок друкуються цілими словами, як справжній вивід BIOS.
    const duration = text.length * CHAR_DELAY;
    if (elapsed < time + duration) return { line, chars: Math.max(0, Math.floor((elapsed - time) / CHAR_DELAY)) };
    time += duration + pause;
    if (elapsed < time) return { line, chars: text.length };
  }
  return { line: LAST, chars: 0 };
}

/** Малює екран BIOS на canvas і оновлює текстуру лише тоді, коли змінився вміст. */
export class BiosScreen {
  readonly texture: CanvasTexture;
  private readonly context: CanvasRenderingContext2D;
  private signature = '';

  constructor(anisotropy: number) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    this.context = canvas.getContext('2d')!;
    this.texture = new CanvasTexture(canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.anisotropy = anisotropy;
    this.update(0, false);
  }

  /** Повертає true, якщо щойно надруковано символ. */
  update(elapsed: number, booting: boolean): boolean {
    const cue = cueAt(elapsed);
    const done = cue.line === LAST;
    if (done && booting) cue.chars = biosLines[LAST]!.text.length;
    const cursor = Math.floor(elapsed / 480) % 2 === 0;
    const signature = `${cue.line}:${cue.chars}:${cursor}`;
    if (signature === this.signature) return false;
    const typed = !done && !this.signature.startsWith(`${cue.line}:${cue.chars}:`);
    this.signature = signature;
    this.draw(cue, cursor);
    this.texture.needsUpdate = true;
    return typed;
  }

  private draw({ line, chars }: Cue, cursor: boolean) {
    const c = this.context;
    c.fillStyle = '#04070a';
    c.fillRect(0, 0, W, H);
    c.font = FONT;
    c.textBaseline = 'top';
    if (line > 0) drawLogo(c, W - 190, 78, 112);

    biosLines.slice(0, line + 1).forEach(({ text }, index) => {
      const visible = index === line ? text.slice(0, chars) : text;
      const y = TOP + index * LINE;
      c.fillStyle = index < 2 ? '#f4f7f8' : index === 11 ? '#ffe27a' : '#b9c6c9';
      const ok = visible.endsWith('OK') ? visible.length - 2 : visible.length;
      c.fillText(visible.slice(0, ok), LEFT, y);
      if (ok < visible.length) {
        const width = c.measureText(visible.slice(0, ok)).width;
        c.fillStyle = '#7df09a';
        c.fillText('OK', LEFT + width, y);
      }
    });

    if (cursor) {
      const text = biosLines[line]!.text.slice(0, chars);
      c.fillStyle = '#dfe9ea';
      c.fillRect(LEFT + c.measureText(text).width + 4, TOP + line * LINE + 31, 18, 5);
    }
  }

  dispose() {
    this.texture.dispose();
  }
}
