// Розкладка 104 клавіш. Одиниця дорівнює ширині звичайної клавіші.
const row = (y, x, keys) =>
  keys.map((key) => {
    const [label, w = 1, dark = false, gap = 0] = Array.isArray(key) ? key : [key];
    x += gap;
    const item = { label, x: x + w / 2, y, w, h: 1, dark };
    x += w;
    return item;
  });
const D = (label, w = 1, gap = 0) => [label, w, true, gap];

export const keys = [
  ...row(0, 0, [D('Esc'), ['F1', 1, false, 1], 'F2', 'F3', 'F4', ['F5', 1, false, 0.5], 'F6', 'F7', 'F8', ['F9', 1, false, 0.5], 'F10', 'F11', 'F12', D('PrtSc', 1, 0.25), D('ScrLk'), D('Pause')]),
  ...row(1.35, 0, ['~|`', '!|1', '@|2', '#|3', '$|4', '%|5', '^|6', '&|7', '*|8', '(|9', ')|0', '_|-', '+|=', D('← Backspace', 2), D('Ins', 1, 0.25), D('Home'), D('PgUp'), D('Num', 1, 0.25), D('/'), D('*'), D('-')]),
  ...row(2.35, 0, [D('Tab', 1.5), ...'QWERTYUIOP', '{|[', '}|]', ['||\\', 1.5], D('Del', 1, 0.25), D('End'), D('PgDn'), ['7', 1, false, 0.25], '8', '9']),
  ...row(3.35, 0, [D('Caps Lock', 1.75), ...'ASDFGHJKL', ':|;', '"|\'', D('Enter', 2.25), ['4', 1, false, 3.5], '5', '6']),
  ...row(4.35, 0, [D('Shift', 2.25), ...'ZXCVBNM', '<|,', '>|.', '?|/', D('Shift', 2.75), D('↑', 1, 1.25), ['1', 1, false, 1.25], '2', '3']),
  ...row(5.35, 0, [D('Ctrl', 1.25), D('Alt', 1.25, 1.25), ['', 6.25], D('Alt', 1.25), D('Ctrl', 1.25, 2.5), D('←', 1, 0.25), D('↓'), D('→'), ['0', 2, false, 0.25], '.']),
  { label: '+', x: 22, y: 2.85, w: 1, h: 2, dark: true },
  { label: 'Enter', x: 22, y: 4.85, w: 1, h: 2, dark: true },
];

export const LAYOUT = { w: 22.5, h: 6.35 };
