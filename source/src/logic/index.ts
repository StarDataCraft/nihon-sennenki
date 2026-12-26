import { makeRestore } from './restore'; import { obsidian } from './obsidian'; import { water } from './water'; import { makeOrder } from './order'; import { tower } from './tower'; import { motif } from './motif'; import { kasane } from './kasane'; import { waka } from './waka'; import { makeCompose } from './compose'; import { makeArrange } from './arrange'; import { wall } from './wall'; import { print } from './print'; import { edo } from './edo'; import { wasan } from './wasan'; import { gears } from './gears'; import { camera } from './camera'; import { season } from './season'; import { shops } from './shops'; import { taiko } from './taiko'; import { town } from './town'; import { kumiko } from './kumiko';
import type { Logic } from './types';
/** レベルIDとロジックの対応表。新しいレベルはここへ一行足す */
export const LOGIC: Record<string, Logic<any, any>> = {
  kaen: makeRestore([4, 6, 9], (m) => m > 0, false), kokuyo: obsidian, suiro: water, dotaku: makeOrder([3, 4, 5]), gojuto: tower, shosoin: motif,
  emaki: makeOrder([4, 5, 6]), kasane, waka,
  yohaku: makeCompose([3, 5, 7], 1, 'paper', [{ k: 'mountain', x: 0.7, y: 0.3, z: 1, tone: 0 }, { k: 'boat', x: 0.28, y: 0.72, z: 0, tone: 2 }, { k: 'bird', x: 0.42, y: 0.2, z: 0, tone: 1 }]),
  shakkei: makeArrange([['hedge', 'stone', 'ground'], ['seat', 'hedge', 'pillar', 'stone', 'ground'], ['seat', 'hedge', 'pillar', 'stone', 'ground', 'tree']], { seat: 1, hedge: 0, pillar: 1, stone: 0, ground: 0, tree: 0 }, { seat: 1, hedge: 3, pillar: 2, stone: 1, ground: 1, tree: 1 }, 2),
  ishigaki: wall, kintsugi: makeRestore([4, 6, 8], () => false, true),
  ippuku: makeArrange([['guest', 'kake', 'hana', 'wan'], ['guest', 'kake', 'hana', 'wan', 'kashi'], ['guest', 'kake', 'hana', 'wan', 'kashi', 'tana']], { guest: 0, kake: 0, hana: 0, wan: 0, kashi: 0, tana: 0 }, { guest: 1, kake: 2, hana: 1, wan: 1, kashi: 2, tana: 1 }, 6),
  ukiyoe: print, edo, wasan, karakuri: gears,
  rinpa: makeCompose([9, 12, 16], 3, 'gold', [{ k: 'stream', x: 0.5, y: 0.72, z: 2, tone: 1 }, { k: 'iris', x: 0.18, y: 0.55, z: 1, tone: 1 }, { k: 'iris', x: 0.35, y: 0.5, z: 1, tone: 1 }, { k: 'moon', x: 0.78, y: 0.24, z: 1, tone: 0 }]),
  anbako: camera, shichijuni: season, shotengai: shops, bon: taiko, machi: town, kumiko,
};
