import { flushSync } from 'react-dom';
import { sweepFrom, sweepPage } from '../glass/glass-sweep';
import { useThemeStore } from './themeStore';

// The kit's theme turn (a wave from the top with the new theme behind it), shortened: it is clicked often.
const TURN = { gather: 320, hold: 1, strike: 1, snap: 220, release: 180, run: 1100, tight: 28, curve: 0.12, soft: 1.2, dusk: 0.06 };

/**
 * Switches light and dark with a wave that sweeps down the page from the control you clicked.
 * Where no wave can play (reduced motion, no WebGL, no view transitions) it just switches.
 *   <Switch checked={dark} onCheckedChange={(_, e) => turnTheme(e.currentTarget)} />
 */
export function turnTheme(control: Element) {
  const change = () => flushSync(() => useThemeStore.getState().toggleTheme());
  if (!sweepPage({ ...sweepFrom(control, 'top'), tune: TURN, work: Promise.resolve(), change })) change();
}
