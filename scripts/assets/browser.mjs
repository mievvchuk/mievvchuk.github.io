// Спільний запуск Chrome для рендерів і перевірок.
import { chromium } from '@playwright/test';

export const launch = () => chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
