// Twin Lanterns — the four scenes and their difference tables.
// Each difference: id (the flag panel B applies while painting), centre in
// 600x460 panel space, click radius, and the label revealed once found.
import { drawMarket } from './scene-market.js';
import { drawHarbour } from './scene-harbour.js';
import { drawGreenhouse } from './scene-greenhouse.js';
import { drawObservatory } from './scene-observatory.js';

export const SCENES = [
  {
    id: 'market',
    name: 'Lantern Row Night Market',
    short: 'Night Market',
    tagline: 'Steam, festoon lights and one very smug cat.',
    seconds: 170,
    draw: drawMarket,
    differences: [
      { id: 'moon', x: 518, y: 64, r: 30, label: 'The moon turned crescent' },
      { id: 'clock', x: 55, y: 132, r: 27, label: 'The tower clock tells another time' },
      { id: 'window', x: 492, y: 181, r: 20, label: 'A lit window went dark' },
      { id: 'cat', x: 392, y: 94, r: 26, label: 'The roof cat slipped away' },
      { id: 'bulb', x: 274, y: 128, r: 20, label: 'One festoon bulb is out' },
      { id: 'lantern', x: 150, y: 168, r: 32, label: 'The red lantern turned teal' },
      { id: 'awning', x: 300, y: 252, r: 40, label: 'The tea stall awning changed colour' },
      { id: 'sign', x: 490, y: 210, r: 38, label: 'PLUM became PEAR' },
      { id: 'melon', x: 452, y: 310, r: 24, label: 'A melon is missing from the stack' },
      { id: 'hat', x: 300, y: 385, r: 24, label: "A shopper's hat changed colour" },
    ],
  },
  {
    id: 'harbour',
    name: 'Gullwater Lighthouse Harbour',
    short: 'Lighthouse Harbour',
    tagline: 'Dawn over the water, boats coming home.',
    seconds: 185,
    draw: drawHarbour,
    differences: [
      { id: 'sun', x: 300, y: 300, r: 40, label: 'The sun rose a little larger' },
      { id: 'cloud', x: 540, y: 128, r: 34, label: 'A small cloud drifted off' },
      { id: 'gull', x: 408, y: 96, r: 24, label: 'One gull is missing' },
      { id: 'flag', x: 532, y: 61, r: 24, label: 'The lighthouse flag is gone' },
      { id: 'stripe', x: 521, y: 249, r: 26, label: 'A lighthouse stripe turned teal' },
      { id: 'cottage-window', x: 105, y: 305, r: 22, label: 'A cottage window went dark' },
      { id: 'number', x: 213, y: 317, r: 26, label: 'Sail number 7 became 1' },
      { id: 'sail', x: 362, y: 367, r: 28, label: 'The small boat changed its sail' },
      { id: 'buoy', x: 296, y: 409, r: 24, label: 'The buoy changed colour' },
      { id: 'barrel', x: 154, y: 419, r: 24, label: 'A dock barrel is missing' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Fernery Glasshouse',
    short: 'The Fernery',
    tagline: 'Warm glass, wet leaves, something watching.',
    seconds: 200,
    draw: drawGreenhouse,
    differences: [
      { id: 'crack', x: 128, y: 128, r: 30, label: 'A glass pane cracked' },
      { id: 'sign', x: 300, y: 146, r: 42, label: 'FERNS became HERBS' },
      { id: 'basket', x: 512, y: 84, r: 36, label: 'A hanging basket is gone' },
      { id: 'flowers', x: 410, y: 196, r: 28, label: 'Pink blooms turned orange' },
      { id: 'monstera', x: 62, y: 250, r: 38, label: 'A monstera leaf is missing' },
      { id: 'butterfly', x: 196, y: 300, r: 26, label: 'The violet butterfly left' },
      { id: 'thermo', x: 568, y: 232, r: 26, label: 'The thermometer climbed' },
      { id: 'pot', x: 272, y: 340, r: 28, label: 'A bench pot turned blue' },
      { id: 'can', x: 317, y: 350, r: 28, label: 'The watering can turned red' },
      { id: 'frog', x: 448, y: 422, r: 26, label: 'The frog hopped away' },
      { id: 'toadstool', x: 420, y: 442, r: 22, label: 'An extra toadstool sprouted' },
    ],
  },
  {
    id: 'observatory',
    name: 'Mount Sable Observatory',
    short: 'Mount Sable',
    tagline: 'Aurora, deep snow and twelve quiet changes.',
    seconds: 225,
    draw: drawObservatory,
    differences: [
      { id: 'crater', x: 88, y: 70, r: 30, label: 'A moon crater wandered' },
      { id: 'aurora', x: 248, y: 68, r: 32, label: 'The aurora turned violet' },
      { id: 'constellation', x: 478, y: 82, r: 26, label: 'A constellation star is out' },
      { id: 'satellite', x: 196, y: 118, r: 32, label: 'The satellite passed by' },
      { id: 'star', x: 311, y: 121, r: 22, label: 'One bright star vanished' },
      { id: 'snowcap', x: 300, y: 172, r: 40, label: 'The middle peak lost snow' },
      { id: 'telescope', x: 195, y: 232, r: 34, label: 'The telescope swung higher' },
      { id: 'pine', x: 452, y: 338, r: 30, label: 'A pine was felled to a stump' },
      { id: 'cabin-window', x: 495, y: 381, r: 26, label: 'A cabin window went dark' },
      { id: 'owl', x: 326, y: 378, r: 24, label: 'The owl flew off' },
      { id: 'signpost', x: 356, y: 406, r: 28, label: 'The SUMMIT sign flipped' },
      { id: 'campfire', x: 118, y: 412, r: 32, label: 'The campfire burned lower' },
    ],
  },
];

export function altSet(scene) {
  return new Set(scene.differences.map((d) => d.id));
}

export const TOTAL_DIFFERENCES = SCENES.reduce((n, s) => n + s.differences.length, 0);
