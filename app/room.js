/* RA room: one photo of a room in, one still picture of it furnished out: sofa, tables, lamp, storage, rug, curtains, wall pictures, all products of the shop. The photo never leaves the phone. */
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const MODEL = 'Xenova/detr-resnet-50-panoptic';
const PARTS = { rug: ['rugs', 'سجادة'], curtain: ['curtains', 'ستائر'], cushion: ['cushions', 'مخدات'], bed: ['bed-linen', 'مفرش السرير'], throw: ['blankets', 'بطانية'], stand: ['furniture', 'قطعة'], art: ['wall-decor', 'لوحة أو مرآة'] };

/* How each product picture becomes a surface.
   Rugs: q = the corners of the rug in its picture (clockwise, fractions), m = q|h when one quarter or half is clean and gets mirrored, t = turned; p = a patch to repeat; c = plain colour; o = round. */
const LEFT = [0.55, 0.164, 1.141, 0.316, 0.617, 1.004, -0.092, 0.534];
const RUG = {
  'classic-rug-blue-medallion': { q: [0.53, 0.255, 1.064, 0.368, 0.605, 1.005, -0.17, 0.578], m: 'h', t: 1 },
  'vintage-rug-grey-blue': { q: LEFT, m: 'q', t: 1 }, 'vintage-rug-beige-teal': { q: LEFT, m: 'q', t: 1 }, 'persian-rug-red': { q: LEFT, m: 'q', t: 1 },
  'persian-rug-gold': { q: [1.313, 0.475, 0.322, 1.06, 0.045, 0.45, 0.66, 0.235], m: 'q', t: 1 },
  'persian-rug-orange-navy': { q: [0.385, 0.385, 0.9, 0.395, 1.005, 0.965, 0.025, 0.865], t: 1 },
  'geometric-rug-colorful': { q: [0.557, 0.412, 1.125, 0.594, 0.227, 1.03, -0.031, 0.542] },
  'boho-rug-beige-black': { q: [0.58, 0.4, 0.99, 0.51, 0.7, 0.98, 0.15, 0.66] },
  'beige-wave-rug': { q: [0.03, 0.465, 0.71, 0.375, 1.01, 0.655, 0.15, 0.89] }, 'white-dots-border-rug': { q: [0.03, 0.465, 0.72, 0.375, 1.01, 0.66, 0.175, 0.89] },
  'black-leopard-rug': { p: [0.3, 0.45, 0.75, 0.8] }, 'brown-leopard-rug': { q: [0.47, 0.285, 1.02, 0.69, 0.48, 0.985, 0.055, 0.46] }, 'white-leopard-rug': { q: [0.47, 0.285, 1.02, 0.69, 0.48, 0.985, 0.055, 0.46] },
  'checkerboard-rug': { q: [0.245, 0.4, 0.785, 0.4, 1.005, 0.925, 0.0, 0.925] },
  'plush-rug-grey': { p: [0.42, 0.68, 0.98, 0.98] }, 'plush-rug-blue': { p: [0.42, 0.68, 0.98, 0.98] }, 'plush-rug-sand': { p: [0.42, 0.68, 0.98, 0.98] }, 'plush-rug-dark-grey': { p: [0.42, 0.68, 0.98, 0.98] }, 'plush-rug-pink': { p: [0.42, 0.68, 0.98, 0.98] }, 'plush-rug-brown': { p: [0.42, 0.68, 0.98, 0.98] }, 'plush-rug-rainbow': { p: [0.05, 0.5, 0.95, 0.98] },
  'fluffy-rug-pink': { c: 'f97b84' }, 'fluffy-rug-beige': { c: 'e3bfa3' }, 'fluffy-rug-brown': { c: 'a5341a' }, 'fluffy-rug-white': { c: 'e4e4dd' }, 'fluffy-rug-khaki': { c: 'd6a07b' }, 'fluffy-rug-green': { c: 'c2c674' }, 'fluffy-rug-burgundy': { c: 'bb244c' }, 'fluffy-rug-grey': { c: 'b0b4c6' }, 'fluffy-rug-purple': { c: '9f727b' },
  'round-fur-rug-white': { c: 'e6e3cf', o: 1 }, 'round-fur-rug-pink': { c: 'fbcfcd', o: 1 }, 'round-fur-rug-brown': { c: '4a2d1a', o: 1 }, 'round-fur-rug-grey': { c: '99958a', o: 1 }, 'round-fur-rug-tan': { c: 'a9823f', o: 1 }, 'round-fur-rug-blue': { c: '3faab9', o: 1 }, 'round-fur-rug-green': { c: 'adb645', o: 1 }, 'round-fur-rug-purple': { c: 'cd9dd4', o: 1 }, 'round-fur-rug-rose': { c: 'bb6070', o: 1 }
};
const CURTAIN = {
  'blackout-curtain-grey': 'a7aaa3', 'blackout-curtain-khaki': 'b8a98f', 'blackout-curtain-beige': 'd0c5a5', 'blackout-curtain-coffee': '5f4c26', 'blackout-curtain-navy': '3f5262', 'blackout-curtain-light-blue': '8da7a6',
  'star-curtain-blue': '3667b6', 'star-curtain-green': 'b7ca90', 'star-curtain-cream': 'c9b18e', 'star-curtain-pink': 'd98fa4', 'star-curtain-navy': '242240',
  'sheer-curtain-white': 'f6f5f2', 'sheer-curtain-silver': 'c9c6c3', 'sheer-curtain-black': '39393d', 'sheer-curtain-burgundy': '86283f', 'sheer-curtain-beige': 'cbb591', 'sheer-curtain-gold': 'dcc088', 'sheer-curtain-khaki': '94796a', 'sheer-curtain-brown': '7d5a50', 'sheer-curtain-light-pink': 'f0b4c6', 'sheer-curtain-purple': '8f7fc6', 'sheer-curtain-green': '8cc99f', 'sheer-curtain-sky': '86c3de', 'sheer-curtain-dark-blue': '5f76b6'
};
const CUSHION = { 'tassel-cushion-white': 'e5dfcf', 'tassel-cushion-green': '4f7f69', 'tassel-cushion-yellow': 'd9a94f', 'tassel-cushion-khaki': 'bda588', 'tassel-cushion-dusty-pink': 'd0917f', 'tassel-cushion-black-red': '4a3a3a', 'plush-cushion-white': 'e6e6ea*', 'plush-cushion-navy': '16213c*', 'plush-cushion-light-brown': 'b99a88*', 'plush-cushion-black': '26292d*', 'plush-cushion-green': 'aec2b6*', 'plush-cushion-apricot': 'e6d0b6*', 'plush-cushion-pink': 'e29a88*', 'plush-cushion-grey': '7c7878*', 'plush-cushion-purple': 'c993cf*' };
'cushion-cover-stones cushion-cover-abstract-green cushion-cover-black-leaf cushion-cover-boho-shapes cushion-cover-red-vase cushion-cover-pebbles cushion-cover-gold-lines cushion-cover-green-black cushion-cover-orange-palm cushion-cover-cactus cushion-cover-tree-burgundy cushion-cover-tree-autumn cushion-cover-tree-red-grey cushion-cover-tree-white-teal cushion-cover-tree-purple cushion-cover-tree-white-red'.split(' ').forEach((h) => { CUSHION[h] = /tree/.test(h) ? 'cut' : 'mock'; });
/* Bed linen: a plain colour (~ = satin) or a patch of the picture that shows the pattern. */
const BED = {
  'satin-sheets-sapphire': '2d2e42~', 'satin-sheets-white': 'eeeef2~', 'satin-sheets-black': '1b1b1c~', 'satin-sheets-grey': 'c9ccd8~', 'satin-sheets-burgundy': '720726~', 'satin-sheets-violet': '622667~', 'satin-sheets-camel': 'ae957c~', 'satin-sheets-lilac': 'aba3d3~', 'satin-sheets-jade': 'd79293~',
  'light-quilt-pink': 'dcb6b8', 'light-quilt-lilac': 'bfadd6', 'light-quilt-haze-blue': '96b4ba', 'light-quilt-green': 'acba9a', 'light-quilt-cream': 'e0d9cb', 'light-quilt-coffee': 'd4c8b7',
  'two-tone-bedding-pink-grey': 'a26660', 'two-tone-bedding-green-apricot': '5e614a', 'two-tone-bedding-navy-khaki': '232831', 'two-tone-bedding-apricot-khaki': 'c78c3c', 'two-tone-bedding-blue-grey': '66707c', 'two-tone-bedding-grey-grey': '4e4540', 'two-tone-bedding-denim-khaki': '48556b', 'two-tone-bedding-lightgrey-pink': '88756c',
  'duvet-set-teal': '4f7480', 'duvet-set-mocha': '8d7068',
  'duvet-set-orange-flowers': [0.28, 0.56, 0.72, 0.82], 'duvet-set-grey-stripes': [0.3, 0.62, 0.7, 0.86], 'duvet-set-navy-grid': [0.25, 0.7, 0.72, 0.93], 'duvet-set-marble': [0.25, 0.66, 0.72, 0.94], 'duvet-set-dark-flowers': [0.2, 0.66, 0.78, 0.92], 'duvet-set-starry-navy': [0.25, 0.66, 0.75, 0.9], 'duvet-set-buffalo-check': [0.25, 0.62, 0.72, 0.94], 'duvet-set-tribal-blue': [0.25, 0.68, 0.8, 0.9], 'duvet-set-olive-stripes': [0.2, 0.66, 0.78, 0.9], 'duvet-set-damask': [0.22, 0.62, 0.78, 0.93], 'duvet-set-green-leaves': [0.3, 0.66, 0.8, 0.94], 'duvet-set-small-daisies': [0.22, 0.62, 0.78, 0.92], 'duvet-set-red-blossoms': [0.22, 0.62, 0.78, 0.92], 'duvet-set-tropical': [0.22, 0.66, 0.78, 0.94], 'duvet-set-ink-strokes': [0.3, 0.6, 0.75, 0.9]
};
const THROW = { 'knit-throw-beige': 'cbc6c2', 'knit-throw-emerald': '268380', 'knit-throw-smoky-grey': '84807b', 'knit-throw-turmeric': 'c2a251', 'knit-throw-khaki': 'a69d96', 'knit-throw-lake-blue': '99bdd1', 'knit-throw-pink': 'd3a0a0', 'knit-throw-light-grey': 'bbc3ca', 'knit-throw-lotus-green': 'bbc2ac', 'knit-throw-dark-green': '214b3d', 'cashmere-throw-grey': '817d78', 'cashmere-throw-beige': 'f3ebd8', 'cashmere-throw-khaki': 'c9b6a2', 'cashmere-throw-peacock': '2898b9', 'cashmere-throw-navy': '3c4a62', 'cashmere-throw-green': '64868f', 'cashmere-throw-light-grey': 'b2b1b4', 'cashmere-throw-pink': 'dfaaa9', 'cashmere-throw-yellow': 'e4ac34' };
/* Cut-outs of the shop's own pieces. k kind, s picture, w the width in metres that the picture spans, d depth, n = thin legs or a small foot, o = where it touches the floor: across, back, half width, half depth. */
const FUR = {
  'air-chaise-taupe': { k: 'sofa', s: 'chaise-taupe', w: 1.42, d: 1.12, o: [[-0.12, 0.62, 0.6, 0.45]] }, 'air-sofa-taupe-footstool': { k: 'sofa', s: 'sofa-taupe', w: 1.38, d: 1.5, o: [[-0.2, 1.12, 0.47, 0.34], [0.33, 0.27, 0.34, 0.25]] }, 'air-lounge-red': { k: 'sofa', s: 'lounge-red', w: 1.56, d: 0.9 }, 'air-chair-grey-round': { k: 'sofa', s: 'bean-grey', w: 1.05, d: 0.9 },
  'bamboo-tray-table': { k: 'table', s: 'table-bamboo', w: 0.76, d: 0.45, n: 1 }, 'folding-side-table-white': { k: 'table', s: 'table-white-fold', w: 0.6, d: 0.42, n: 1 },
  'round-table-wood': { k: 'side', s: 'round-wood', w: 0.35, d: 0.3, n: 1 }, 'round-table-yellow': { k: 'side', s: 'round-yellow', w: 0.35, d: 0.3, n: 1 }, 'round-table-white': { k: 'side', s: 'round-white', w: 0.35, d: 0.3, n: 1 },
  'bedside-table-red': { k: 'bedside', s: 'bedside-red', w: 0.44, d: 0.36 }, 'bedside-table-maple': { k: 'bedside', s: 'bedside-maple', w: 0.44, d: 0.36 }, 'bedside-table-white': { k: 'bedside', s: 'bedside-white', w: 0.44, d: 0.36 },
  'storage-ottoman-black': { k: 'stool', s: 'ottoman-black', w: 0.42, d: 0.36 }, 'storage-ottoman-beige': { k: 'stool', s: 'ottoman-beige', w: 0.42, d: 0.36 }, 'storage-ottoman-brown': { k: 'stool', s: 'ottoman-brown', w: 0.42, d: 0.36 }, 'bamboo-folding-stool': { k: 'stool', s: 'stool-bamboo', w: 0.36, d: 0.3, n: 1 },
  'rgb-floor-light': { k: 'lamp', s: 'lamp-rgb', w: 0.235, d: 0.22, n: 1, glow: 1 }, 'floor-lamp-drum-black': { k: 'lamp', s: 'lamp-drum', w: 0.37, d: 0.28, n: 1 }, 'monstera-plant-53': { k: 'plant', s: 'plant-monstera', w: 0.56, d: 0.36, o: [[0.02, 0.12, 0.1, 0.09]] }, 'olive-tree-150': { k: 'plant', s: 'olive', w: 0.64, d: 0.42, n: 1 }, 'storage-cabinet-cream': { k: 'store', s: 'cabinet-cream', w: 0.68, d: 0.42 },
  'wall-mirror-gold-leaves': { k: 'mirror', s: 'mirror-leaves', w: 0.42 }, 'wall-mirror-rattan-flower': { k: 'mirror', s: 'mirror-flower', w: 0.42 }, 'wall-mirror-rattan-sun': { k: 'mirror', s: 'mirror-sun', w: 0.42 }, 'wall-mirror-rattan-daisy': { k: 'mirror', s: 'mirror-daisy', w: 0.42 }, 'wall-mirror-rattan-lace': { k: 'mirror', s: 'mirror-lace', w: 0.42 }
};
'a1 a2 a3 b1 b2 b3 b4 b5 c1 c2 c3 c4 d1 d2 d3 e1 h3 h4 h5 i1 i2 i3 j2 j3 j4 j5 j6'.split(' ').forEach((c) => { FUR[`canvas-${c}`] = { k: 'art', s: `art-${c}` }; });
const NAMES = { sofa: 'كنبة', seat: 'مقعد ثانٍ', table: 'طاولة وسط', side: 'طاولة جانبية', bedside: 'كومودينو', bedside2: 'كومودينو ثانٍ', stool: 'مقعد تخزين', lamp: 'مصباح أرضي', plant: 'نبتة زينة', store: 'خزانة', mirror: 'مرآة', art1: 'لوحة', art2: 'لوحة ثانية', art3: 'لوحة ثالثة', rug: 'سجادة', curtain: 'ستائر', cushion1: 'مخدة', cushion2: 'مخدة ثانية', bed: 'مفرش السرير', throw: 'بطانية' };

/* Furniture of each set below, in the same order: sofa, second seat, table, side table, bedside table, stool, mirror, wall pictures. */
const SETS = [
  ['air-chaise-taupe', 'air-chair-grey-round', 'bamboo-tray-table', 'round-table-wood', 'bedside-table-maple', 'storage-ottoman-beige', 'wall-mirror-rattan-daisy', 'h3 h4 h5'],
  ['air-lounge-red', 'air-sofa-taupe-footstool', 'bamboo-tray-table', 'round-table-wood', 'bedside-table-red', 'storage-ottoman-brown', 'wall-mirror-gold-leaves', 'i1 i3'],
  ['air-sofa-taupe-footstool', 'air-chair-grey-round', 'folding-side-table-white', 'round-table-white', 'bedside-table-white', 'storage-ottoman-black', 'wall-mirror-gold-leaves', 'c3 c4'],
  ['air-chaise-taupe', 'air-chair-grey-round', 'bamboo-tray-table', 'round-table-wood', 'bedside-table-maple', 'bamboo-folding-stool', 'wall-mirror-rattan-flower', 'j5 j3'],
  ['air-chair-grey-round', 'air-sofa-taupe-footstool', 'folding-side-table-white', 'round-table-white', 'bedside-table-white', 'storage-ottoman-black', 'wall-mirror-rattan-sun', 'c2 c3'],
  ['air-chaise-taupe', 'air-chair-grey-round', 'folding-side-table-white', 'round-table-white', 'bedside-table-white', 'storage-ottoman-beige', 'wall-mirror-rattan-flower', 'd1 d2 d3'],
  ['air-chaise-taupe', 'air-chair-grey-round', 'bamboo-tray-table', 'round-table-yellow', 'bedside-table-maple', 'bamboo-folding-stool', 'wall-mirror-rattan-sun', 'j2 j4'],
  ['air-chair-grey-round', 'air-sofa-taupe-footstool', 'folding-side-table-white', 'round-table-white', 'bedside-table-white', 'storage-ottoman-black', 'wall-mirror-rattan-lace', 'c1 c4'],
  ['air-lounge-red', 'air-chaise-taupe', 'bamboo-tray-table', 'round-table-wood', 'bedside-table-red', 'storage-ottoman-brown', 'wall-mirror-gold-leaves', 'j6 j4'],
  ['air-chaise-taupe', 'air-chair-grey-round', 'folding-side-table-white', 'round-table-white', 'bedside-table-white', 'storage-ottoman-beige', 'wall-mirror-rattan-lace', 'b1 b2 b5'],
  ['air-chaise-taupe', 'air-sofa-taupe-footstool', 'bamboo-tray-table', 'round-table-yellow', 'bedside-table-maple', 'storage-ottoman-brown', 'wall-mirror-gold-leaves', 'i1 i2 i3'],
  ['air-sofa-taupe-footstool', 'air-chair-grey-round', 'folding-side-table-white', 'round-table-white', 'bedside-table-white', 'storage-ottoman-beige', 'wall-mirror-rattan-lace', 'd2 d3']
];
const DATA = { rug: RUG, curtain: CURTAIN, cushion: CUSHION, bed: BED, throw: THROW, stand: FUR, art: FUR };

/* Matched sets: rug, curtain, two cushions, bed linen, throw, and the colour that leads the set. */
const LOOKS = [
  ['هادئ', 'd8c7a9', 'boho-rug-beige-black', 'blackout-curtain-khaki', 'cushion-cover-boho-shapes', 'tassel-cushion-khaki', 'light-quilt-cream', 'knit-throw-khaki'],
  ['فخم', 'a02c2c', 'persian-rug-red', 'blackout-curtain-khaki', 'tassel-cushion-yellow', 'cushion-cover-tree-red-grey', 'satin-sheets-burgundy', 'cashmere-throw-yellow'],
  ['بحري', '35507a', 'vintage-rug-grey-blue', 'blackout-curtain-navy', 'plush-cushion-navy', 'cushion-cover-pebbles', 'duvet-set-starry-navy', 'cashmere-throw-navy'],
  ['طبيعي', '5c7f63', 'vintage-rug-beige-teal', 'blackout-curtain-beige', 'tassel-cushion-green', 'cushion-cover-black-leaf', 'duvet-set-green-leaves', 'knit-throw-emerald'],
  ['عصري', '2b2b2e', 'checkerboard-rug', 'blackout-curtain-grey', 'cushion-cover-green-black', 'plush-cushion-black', 'duvet-set-buffalo-check', 'cashmere-throw-grey'],
  ['وردي ناعم', 'dca5ab', 'round-fur-rug-pink', 'sheer-curtain-light-pink', 'plush-cushion-pink', 'tassel-cushion-dusty-pink', 'light-quilt-pink', 'knit-throw-pink'],
  ['بوهيمي', 'c98a3a', 'geometric-rug-colorful', 'blackout-curtain-coffee', 'cushion-cover-gold-lines', 'cushion-cover-orange-palm', 'duvet-set-orange-flowers', 'knit-throw-turmeric'],
  ['رمادي أنيق', '8d97a3', 'plush-rug-grey', 'blackout-curtain-light-blue', 'plush-cushion-grey', 'cushion-cover-tree-purple', 'duvet-set-grey-stripes', 'cashmere-throw-light-grey'],
  ['شرقي', '8a4a34', 'persian-rug-orange-navy', 'star-curtain-navy', 'cushion-cover-red-vase', 'tassel-cushion-yellow', 'duvet-set-tribal-blue', 'cashmere-throw-yellow'],
  ['تركواز', '3f9db4', 'plush-rug-blue', 'sheer-curtain-sky', 'cushion-cover-tree-white-teal', 'cushion-cover-pebbles', 'duvet-set-teal', 'cashmere-throw-peacock'],
  ['ذهبي دافئ', 'b98d43', 'plush-rug-sand', 'sheer-curtain-gold', 'tassel-cushion-yellow', 'cushion-cover-tree-autumn', 'satin-sheets-camel', 'knit-throw-turmeric'],
  ['بنفسجي', '9a83c4', 'fluffy-rug-purple', 'sheer-curtain-purple', 'plush-cushion-purple', 'cushion-cover-tree-purple', 'light-quilt-lilac', 'cashmere-throw-light-grey']
];

/* Colour of the lamp's light in the looks that are not warm. */
const GLOW = { 2: '120,170,255', 5: '255,140,190', 9: '90,222,226', 11: '178,140,255' };

/* Delivery inside the UAE, as in the shop's settings: pieces from abroad by weight [up to grams, USD]; pieces from the UAE stock 20 dirhams together. */
const SHIP = [[50, 3], [100, 3.54], [150, 4.36], [200, 4.91], [250, 5.45], [300, 5.99], [350, 6.81], [400, 7.36], [500, 8.45], [600, 9.81], [700, 10.9], [800, 12.26], [900, 13.35], [1000, 14.71], [1200, 17.16], [1400, 19.61], [1700, 23.15], [2000, 26.96], [2500, 33.22], [3000, 39.21], [3500, 45.48], [4000, 51.47], [5000, 63.72], [6000, 75.97], [7000, 88.23], [8500, 106.74], [10000, 124.99], [12000, 149.49], [14000, 174.27], [17000, 211.03], [20000, 247.79], [24000, 296.8], [29000, 358.07], [35000, 431.59], [42000, 517.64], [0, 615.66]];

/* What is painted, from the back of the room to the front. */
const LAYERS = ['bed', 'throw', 'art', 'rug', 'curtain', 'cushion', 'stand'];

/* Classes the model names, folded into the few the app needs. */
/* The model gives some of them only as COCO numbers: label_190 is a floor, label_199 a wall, label_186 a ceiling. */
const COCO = { 63: 5, 65: 7, 67: 6, 93: 9, 107: 6, 109: 8, 118: 1, 125: 1, 141: 9, 144: 1, 145: 1, 149: 1, 154: 1, 171: 2, 175: 2, 176: 2, 177: 2, 180: 4, 181: 4, 186: 3, 189: 6, 190: 1, 191: 1, 194: 1, 199: 2, 200: 1 };
const KIND = (n) => { const id = /^label_(\d+)/.exec(n); return id ? COCO[id[1]] || 10 : /^(floor|rug|carpet|platform|pavement|road|dirt|sand|playingfield|gravel)/.test(n) ? 1 : /^wall/.test(n) ? 2 : /^ceiling/.test(n) ? 3 : /^window/.test(n) ? 4 : /couch|sofa/.test(n) ? 5 : /table|desk/.test(n) ? 6 : /^bed/.test(n) ? 7 : /curtain/.test(n) ? 8 : /pillow|blanket|cushion/.test(n) ? 9 : 10; };

const dirhams = (cents) => Math.round(cents * 3.6725 / 100);
const rgb = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const picture = (src) => new Promise((done, fail) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => done(i); i.onerror = fail; i.src = src; });
const frame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function box(a, w, h, r) {
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; const k = y * w; for (let x = -r; x < w; x++) { if (x + r < w) { s += a[k + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[k + x - r - 1]; n--; } if (x >= 0) t[k + x] = s / n; } }
  for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = -r; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; n++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; n--; } if (y >= 0) o[y * w + x] = s / n; } }
  return o;
}
/* Pulls the soft edges of a mask onto the real edges of the photo. */
function guided(I, p, w, h, r, e) {
  const n = w * h, Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
  const mI = box(I, w, h, r), mp = box(p, w, h, r), cp = box(Ip, w, h, r), cI = box(II, w, h, r), a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = (cp[i] - mI[i] * mp[i]) / (cI[i] - mI[i] * mI[i] + e); b[i] = mp[i] - a[i] * mI[i]; }
  const ma = box(a, w, h, r), mb = box(b, w, h, r), q = new Float32Array(n);
  for (let i = 0; i < n; i++) q[i] = clamp((ma[i] * I[i] + mb[i] - 0.5) * 1.8 + 0.5, 0, 1);
  return q;
}
/* Unit square to four corners. */
function square(c) {
  const [ax, ay, bx, by, cx, cy, dx, dy] = c, x1 = bx - cx, x2 = dx - cx, x3 = ax - bx + cx - dx, y1 = by - cy, y2 = dy - cy, y3 = ay - by + cy - dy, z = x1 * y2 - x2 * y1;
  const g = (x3 * y2 - x2 * y3) / z, h = (x1 * y3 - x3 * y1) / z;
  return [bx - ax + g * bx, dx - ax + h * dx, ax, by - ay + g * by, dy - ay + h * dy, ay, g, h];
}
const at = (m, u, v) => { const w = m[6] * u + m[7] * v + 1; return [(m[0] * u + m[1] * v + m[2]) / w, (m[3] * u + m[4] * v + m[5]) / w]; };
const undo = (m) => { const [a, b, c, d, e, f, g, h] = m, A = e - f * h, B = c * h - b, C = b * f - c * e, D = f * g - d, E = a - c * g, F = c * d - a * f, G = d * h - e * g, H_ = b * g - a * h, I = a * e - b * d; return (x, y) => { const w = G * x + H_ * y + I; return [(A * x + B * y + C) / w, (D * x + E * y + F) / w]; }; };
const pixels = (img, w, h) => { const c = make(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height); };

/* Long threads of one colour, for rugs and throws that have no pattern. */
function fur(hex, size, len, dark = 0.34) {
  const c = make(size, size), x = c.getContext('2d'), [r, g, b] = rgb(hex); seed = 11;
  x.fillStyle = `rgb(${r * 0.82},${g * 0.82},${b * 0.82})`; x.fillRect(0, 0, size, size); x.lineCap = 'round';
  for (let i = 0; i < size * 14; i++) {
    const k = 1 - dark + rnd() * dark * 1.75, a = rnd() * 6.283, l = len * (0.5 + rnd()), px = rnd() * size, py = rnd() * size;
    x.strokeStyle = `rgba(${clamp(r * k, 0, 255)},${clamp(g * k, 0, 255)},${clamp(b * k, 0, 255)},.62)`; x.lineWidth = 1 + rnd() * 1.6;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5 + 2, px + Math.cos(a + 0.7) * l, py + Math.sin(a + 0.7) * l); x.stroke();
  }
  return x.getImageData(0, 0, size, size);
}

class Room {
  constructor(options) {
    this.o = options; this.pick = {}; this.stock = {}; this.tex = {}; this.layer = {}; this.look = -1;
    this.d = el(`<dialog class="rm" dir="rtl" aria-label="افرش غرفتك">
<div class="rm-top"><button type="button" data-a="close" aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><b>افرش غرفتك</b><button type="button" data-a="new" class="rm-new" hidden>صورة أخرى</button></div>
<div class="rm-start" tabindex="-1" autofocus><div class="rm-pair"><img src="${options.after}" alt="غرفة بعد فرشها من متجر RA"><img src="${options.before}" alt="الغرفة نفسها قبل الفرش"><i></i><em>قبل</em><em>بعد</em></div>
<h2>صوّر غرفتك، ونعيدها لك مفروشة</h2><p>صورة ثابتة لغرفتك فيها كنبة وطاولات وستائر وسجاد وإضاءة ولوحات، وكل قطعة فيها من منتجات المتجر بمقاسها الحقيقي.</p>
<button type="button" class="rm-main" data-a="shoot">صوّر الغرفة الآن</button><button type="button" class="rm-line" data-a="gallery">اختر صورة من هاتفك</button>
<div class="rm-demo"><span>أو جرّب على غرفة جاهزة:</span><button type="button" data-a="demo" data-n="empty"><img src="${options.empty}" alt="">غرفة فارغة</button><button type="button" data-a="demo" data-n="living"><img src="${options.living}" alt="">غرفة جلوس</button><button type="button" data-a="demo" data-n="bed"><img src="${options.bed}" alt="">غرفة نوم</button></div>
<small>أفضل صورة: قف عند الباب، وأظهر الأرض والجدار المقابل. صورتك تبقى في هاتفك، ولا تُرسل إلى أي مكان.</small><small data-old hidden>نسخة التطبيق التي عندك لا تفتح الكاميرا. افتح الموقع من المتصفح، أو حدّث التطبيق.</small></div>
<div class="rm-work" hidden><div class="rm-stage"><canvas hidden></canvas><img class="rm-shot" alt="صورة الغرفة"><div class="rm-wait" hidden><span></span><b></b><u><i></i></u><button type="button" data-a="skip" hidden>تخطَّ التحليل</button></div><button type="button" class="rm-peek" data-a="peek" aria-pressed="false" hidden>قبل</button><button type="button" class="rm-save" data-a="save" hidden>احفظ الصورة</button><p class="rm-tip" hidden></p></div>
<div class="rm-panel"><div class="rm-looks" role="group" aria-label="الجو"></div><p class="rm-why" role="status"></p><ul class="rm-items"></ul><p class="rm-note" hidden>المقاسات في الصورة تقريبية، والأغراض الصغيرة فوق الطاولات للعرض فقط.</p></div>
<div class="rm-foot" hidden><p class="rm-ship"></p><button type="button" class="rm-line" data-a="again">تصميم آخر</button><button type="button" class="rm-main" data-a="order"></button></div></div>
<div class="rm-choose" hidden><div class="rm-top"><button type="button" data-a="back" aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><b></b></div><ul></ul></div>
<input type="file" accept="image/*" capture="environment" hidden data-cam><input type="file" accept="image/*" hidden data-file></dialog>`);
    if (!document.getElementById('rm-css')) { const s = document.createElement('style'); s.id = 'rm-css'; s.textContent = CSS; document.head.append(s); }
    document.body.append(this.d);
    this.q = (s) => this.d.querySelector(s); this.view = this.q('.rm-stage canvas');
    this.d.addEventListener('click', (e) => this.click(e)); this.d.addEventListener('change', (e) => this.change(e));
    this.d.addEventListener('cancel', (e) => { if (!this.q('.rm-choose').hidden) { e.preventDefault(); this.q('.rm-choose').hidden = true; } });
    this.d.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
    const old = /RAStoreApp\/2(?!\.)/.test(navigator.userAgent); if (old) { this.q('[data-old]').hidden = false; this.q('[data-a="shoot"]').hidden = true; this.q('[data-a="gallery"]').hidden = true; }
  }

  open() { this.d.showModal(); document.documentElement.style.overflow = 'hidden'; this.goods(); }

  async goods() {
    if (this.ready) return this.ready;
    this.ready = Promise.all(Object.entries(PARTS).map(async ([k, [handle]]) => {
      const answer = await fetch(`${this.o.root}collections/${handle}?view=room`), list = await answer.json(), map = DATA[k];
      this.stock[k] = list.filter((p) => map[p.h] && p.v.some((v) => v[3])).map((p) => ({ ...p, v: p.v.filter((v) => v[3]) }));
    })).catch((e) => { this.ready = null; throw e; });
    return this.ready;
  }

  click(e) {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'close') this.d.close();
    else if (a === 'shoot') this.q('[data-cam]').click();
    else if (a === 'gallery') this.q('[data-file]').click();
    else if (a === 'new') { this.q('.rm-work').hidden = true; this.q('.rm-start').hidden = false; b.hidden = true; this.job = 0; }
    else if (a === 'demo') this.demo(b.dataset.n);
    else if (a === 'skip') this.skip?.();
    else if (a === 'again') this.suggest(1);
    else if (a === 'look') this.furnish(Number(b.dataset.n));
    else if (a === 'order') this.order(b);
    else if (a === 'peek') { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'بعد' : 'قبل'; this.q('.rm-shot').src = on ? this.shots.before : this.shots.after; }
    else if (a === 'save') this.save();
    else if (a === 'swap') this.choose(b.dataset.k);
    else if (a === 'drop') { const k = b.dataset.k; this.pick[k].off = !this.pick[k].off; this.paint([this.pick[k].part]); this.cards(); }
    else if (a === 'take') { this.q('.rm-choose').hidden = true; this.set(this.choosing, b.dataset.h); if (FUR[b.dataset.h]) this.plot(); this.paint(LAYERS).then(() => this.cards()); }
    else if (a === 'near' || a === 'all') { this.near = a === 'near'; for (const p of Object.values(this.pick)) p.off = this.near && !p.p.c; this.paint(LAYERS); this.cards(); }
    else if (a === 'back') this.q('.rm-choose').hidden = true;
  }

  change(e) {
    const t = e.target;
    if (t.type === 'file' && t.files[0]) { this.photo(t.files[0]); t.value = ''; }
    else if (t.tagName === 'SELECT') { const p = this.pick[t.dataset.k]; p.i = Number(t.value); if (p.part === 'art') this.plot(); if (p.part === 'rug' || p.part === 'art') this.paint([p.part]); this.cards(); }
  }

  async photo(file) {
    let img; try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { try { img = await picture(URL.createObjectURL(file)); } catch { return this.say('لم نستطع فتح هذه الصورة. جرّب صورة أخرى.'); } }
    this.begin(img); this.exact = null; const job = this.job = Date.now();
    try { await this.think(job); } catch (err) { console.warn('room', err); if (this.job === job) this.byHand('لم نقرأ الغرفة بدقة. إن لم تعجبك النتيجة فجرّب صورة تظهر فيها الأرض والجدار.'); if (location.hash.includes('room-ai')) this.q('.rm-why').textContent = String(err?.stack || err).slice(0, 500); }
  }

  async demo(name) {
    const [img, map] = await Promise.all([picture(this.o[name]), picture(this.o[name + 'Map'])]); this.begin(img); const job = this.job = Date.now();
    const { mw, mh } = this, d = pixels(map, mw, mh).data, cls = new Uint8Array(mw * mh), T = [0, 1, 2, 3, 4, 5, 6, 10, 10, 10, 7, 9, 10];
    for (let i = 0; i < cls.length; i++) cls[i] = T[Math.round(d[i * 4] / 20)] ?? 10;
    this.exact = name !== 'bed' ? [0.7222, 1.46, 0.2313, -0.0356] : [0.7222, 1.5, 0.2421, -0.0605];
    this.wait('نقرأ الغرفة…', 0.6); await new Promise((r) => setTimeout(r, 700)); if (this.job !== job) return; this.cls = cls; this.found();
  }

  begin(img) {
    const iw = img.width, ih = img.height, k = Math.min(1, 1280 / Math.max(iw, ih)); this.W = Math.round(iw * k / 2) * 2; this.H = Math.round(ih * k / 2) * 2; this.mw = this.W / 2; this.mh = this.H / 2;
    this.base = make(this.W, this.H); const x = this.base.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, this.W, this.H);
    this.px = x.getImageData(0, 0, this.W, this.H).data; const s = pixels(this.base, this.mw, this.mh).data, n = this.mw * this.mh; this.lum = new Float32Array(n); this.small = s;
    for (let i = 0; i < n; i++) this.lum[i] = (0.3 * s[i * 4] + 0.59 * s[i * 4 + 1] + 0.11 * s[i * 4 + 2]) / 255;
    this.view.width = this.W; this.view.height = this.H; this.layer = {}; this.pick = {}; this.phase = ''; this.lit = this.litWall = this.low = this.sheet = this.hub = this.spot = null; this.blind = this.near = false; this.look = -1; this.ranks = null; for (const u of Object.values(this.shots || {})) URL.revokeObjectURL(u); this.shots = {}; this.q('.rm-shot').src = this.base.toDataURL('image/jpeg', 0.8);
    this.q('.rm-start').hidden = true; this.q('.rm-work').hidden = false; this.q('[data-a="new"]').hidden = false; for (const s_ of ['.rm-looks', '.rm-items']) this.q(s_).innerHTML = ''; this.q('.rm-why').textContent = ''; this.q('.rm-foot').hidden = true; this.q('.rm-peek').hidden = true; this.q('.rm-save').hidden = true; this.q('.rm-note').hidden = true; this.q('.rm-tip').hidden = true;
  }

  wait(text, part, skip) { const w = this.q('.rm-wait'); w.hidden = !text; if (!text) return; w.querySelector('b').textContent = text; w.querySelector('i').style.width = `${Math.round((part || 0) * 100)}%`; w.querySelector('button').hidden = !skip; }
  say(text) { const p = this.q('.rm-tip'); p.textContent = text; p.hidden = !text; }

  async think(job) {
    let out; const stop = new Promise((_, no) => { this.skip = () => no(new Error('skipped')); });
    this.wait('نجهّز الذكاء الاصطناعي في هاتفك…', 0.04, true);
    const work = (async () => {
      if (!Room.model) {
        const lib = Room.lib = await import(LIB); lib.env.allowLocalModels = false; const seen = {};
        Room.model = await lib.pipeline('image-segmentation', MODEL, { dtype: 'q8', progress_callback: (p) => { if (p.status !== 'progress' || !p.total) return; seen[p.file] = [p.loaded, p.total]; let a = 0, b = 0; for (const [l, t] of Object.values(seen)) { a += l; b += t; } if (this.job === job && b > 1e6) this.wait(`أول مرة فقط: ننزّل ${Math.round(b / 1048576)} ميغابايت…`, 0.05 + 0.7 * a / b, true); } });
      }
      const eye = Room.model.processor?.image_processor ?? Room.model.processor?.feature_extractor ?? Room.model.processor; if (eye) eye.size = { shortest_edge: 400, longest_edge: 600 }; /* small enough for a phone's memory */
      if (this.job !== job) return; this.wait('نتعرّف إلى الأرض والنافذة والأثاث…', 0.86, true); await frame(); await frame();
      const k = Math.min(1, 800 / Math.max(this.W, this.H)), c = make(this.W * k, this.H * k); c.getContext('2d').drawImage(this.base, 0, 0, c.width, c.height);
      const pipe = Room.model, seen = await pipe.model(await pipe.processor([await Room.lib.RawImage.read(c.toDataURL('image/jpeg', 0.92))])); out = { logits: seen.logits, masks: seen.pred_masks, boxes: seen.pred_boxes, names: pipe.model.config.id2label };
    })();
    await Promise.race([work, stop]); if (this.job !== job || !out) return;
    /* every part the model found, with its own certainty at every point: a point belongs to the part that is surest of it, inside the box of that part */
    const { mw, mh } = this, cls = new Uint8Array(mw * mh), sure = new Float32Array(mw * mh), [, Q, C] = out.logits.dims, [, , h, w] = out.masks.dims, L = out.logits.data, M = out.masks.data, box4 = out.boxes?.data, parts = [];
    for (let q = 0; q < Q; q++) { let top = -1e9, id = 0, sum = 0; for (let c = 0; c < C; c++) if (L[q * C + c] > top) { top = L[q * C + c]; id = c; } if (id === C - 1) continue; for (let c = 0; c < C; c++) sum += Math.exp(L[q * C + c] - top); if (1 / sum > 0.3) parts.push({ q, score: 1 / sum, label: String(out.names[id] ?? `label_${id}`).toLowerCase() }); }
    const each = (q, tell) => { const o = q * h * w, b4 = box4 ? [0, 1, 2, 3].map((k) => box4[q * 4 + k]) : [0.5, 0.5, 1, 1], xa = Math.floor(clamp(b4[0] - b4[2] / 2 - 0.02, 0, 1) * mw), xb = Math.ceil(clamp(b4[0] + b4[2] / 2 + 0.02, 0, 1) * mw), ya = Math.floor(clamp(b4[1] - b4[3] / 2 - 0.02, 0, 1) * mh), yb = Math.ceil(clamp(b4[1] + b4[3] / 2 + 0.02, 0, 1) * mh); for (let y = ya; y < yb; y++) { const v = clamp((y + 0.5) * h / mh - 0.5, 0, h - 1.001), j = v | 0, b = v - j; for (let x = xa; x < xb; x++) { const u = clamp((x + 0.5) * w / mw - 0.5, 0, w - 1.001), i = u | 0, a = u - i, e = o + j * w + i, z = (M[e] * (1 - a) + M[e + 1] * a) * (1 - b) + (M[e + w] * (1 - a) + M[e + w + 1] * a) * b; if (z > -2.5) tell(y * mw + x, z); } } };
    for (const s of parts) {
      let id = KIND(s.label), n = 0, sum = 0; if (/^door|^label_112$/.test(s.label)) { each(s.q, (i, z) => { if (z > 0) { n++; sum += this.lum[i]; } }); if (n && sum / n > 0.76) id = 4; } /* a bright glass door gets curtains like a window */
      each(s.q, (i, z) => { const p = s.score / (1 + Math.exp(-z)); if (p > sure[i]) { sure[i] = p; cls[i] = id; } });
    }
    /* whatever is still unnamed inside the box of a sofa or a bed belongs to it, the smallest box first */
    if (box4) for (const s of parts.filter((s) => s.score > 0.7 && [5, 7].includes(KIND(s.label))).sort((a, b) => box4[a.q * 4 + 2] * box4[a.q * 4 + 3] - box4[b.q * 4 + 2] * box4[b.q * 4 + 3])) { const [cx, cy, bw, bh] = [0, 1, 2, 3].map((k) => box4[s.q * 4 + k]), id = KIND(s.label); for (let y = Math.max(0, Math.round((cy - bh / 2) * mh)); y < Math.min(mh, (cy + bh / 2) * mh); y++) for (let x = Math.max(0, Math.round((cx - bw / 2) * mw)); x < Math.min(mw, (cx + bw / 2) * mw); x++) if (!cls[y * mw + x]) cls[y * mw + x] = id; }
    if (location.hash.includes('room-ai')) { this.seen = parts.map((s) => `${s.label} ${s.score.toFixed(2)}`).join('، '); this.chart(cls, 0); }
    /* an empty floor is easily taken for a wall: then the colours tell where it ends */
    let known = 0, solid = 0; for (const v of cls) { if (v === 1) known++; if (v === 2) solid++; }
    const line = this.brink(); let right = 0, all = 0; if (line) for (let x = 0; x < mw; x += 2) for (let y = Math.max(0, line[x]); y < mh; y += 2) { const v = cls[y * mw + x]; if (v < 4) { all++; if (v === 1) right++; } }
    if (line && (known < cls.length * 0.025 || this.sure > 28 && right < all * 0.8)) for (let x = 0; x < mw; x++) for (let y = Math.max(0, line[x]); y < mh; y++) { const i = y * mw + x; if (cls[i] < 4 || cls[i] === 10 && known < cls.length * 0.025) cls[i] = 1; }
    /* no wall stands below the floor */
    for (let x = 0; x < mw; x++) { let run = 0, on = false; for (let y = Math.round(mh * 0.3); y < mh; y++) { const i = y * mw + x; if (cls[i] === 1) { if (++run > 5) on = true; } else { run = 0; if (on && (cls[i] === 2 || cls[i] === 3)) cls[i] = 1; } } }
    if (solid < cls.length * 0.02) for (let i = 0; i < mw * Math.round(mh * 0.6); i++) if (!cls[i]) cls[i] = 2;
    /* what is left without a name takes the name of the nearest floor, wall, ceiling or window */
    let edge = []; const plain = [0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0]; for (let i = 0; i < cls.length; i++) if (plain[cls[i]]) { const x = i % mw; if (x > 0 && !cls[i - 1] || x < mw - 1 && !cls[i + 1] || i >= mw && !cls[i - mw] || i + mw < cls.length && !cls[i + mw]) edge.push(i); }
    while (edge.length) { const next = []; for (const i of edge) { const x = i % mw; for (const j of [x > 0 ? i - 1 : -1, x < mw - 1 ? i + 1 : -1, i - mw, i + mw]) if (j >= 0 && j < cls.length && !cls[j]) { cls[j] = cls[i]; next.push(j); } } edge = next; }
    if (this.seen) this.chart(cls, 1);
    this.cls = cls; let floor = 0; for (const v of cls) if (v === 1) floor++;
    if (floor < cls.length * 0.025) return this.byHand('لم نجد الأرض في الصورة. جرّب صورة تظهر فيها الأرض والجدار المقابل.');
    this.found();
  }

  /* check of the picture reading: the classes as colours, before and after the repairs */
  chart(cls, n) { const { mw, mh } = this, c = make(mw, mh), x = c.getContext('2d'), im = x.createImageData(mw, mh), P = ['000000', '3aa655', 'd9c7a0', '8fb7e8', 'ffffff', 'c0392b', '8e44ad', 'e67e22', '16a085', 'f1c40f', '555555'].map(rgb); for (let i = 0; i < cls.length; i++) { const q = P[cls[i]]; im.data.set([q[0], q[1], q[2], 255], i * 4); } x.putImageData(im, 0, 0); c.style.cssText = `position:absolute;z-index:3;bottom:0;width:30%;${n ? 'right' : 'left'}:0;border:2px solid #fff`; this.q('.rm-stage').append(c); }
  /* The line where the floor ends, read from the colours alone: used when the model knows no floor or could not be loaded.
     Returns the row for each column of the map, or null when the photo shows no clear line. */
  brink() {
    const { mw, mh, small } = this, nx = 96, ny = 128, G = new Float32Array(nx * ny * 3), at = (x, y) => (y * nx + x) * 3, back = new Int16Array(nx * ny), cost = new Float32Array(nx * ny), k = 5, y0 = Math.round(ny * 0.34), y1 = Math.round(ny * 0.93);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let r = 0, g = 0, b = 0, n = 0; for (let j = Math.floor(y * mh / ny); j < Math.max(Math.floor(y * mh / ny) + 1, Math.floor((y + 1) * mh / ny)); j++) for (let i = Math.floor(x * mw / nx); i < Math.max(Math.floor(x * mw / nx) + 1, Math.floor((x + 1) * mw / nx)); i++) { const q = (Math.min(mh - 1, j) * mw + Math.min(mw - 1, i)) * 4; r += small[q]; g += small[q + 1]; b += small[q + 2]; n++; } r /= n; g /= n; b /= n; const o = at(x, y); G[o] = (0.3 * r + 0.59 * g + 0.11 * b) * 0.7; G[o + 1] = (r - g) * 1.6; G[o + 2] = ((r + g) / 2 - b) * 1.2; }
    const mean = (x0, x1, a, b) => { const m = [0, 0, 0]; let n = 0; for (let y = Math.max(0, a); y < Math.min(ny, b); y++) for (let x = Math.max(0, x0); x <= Math.min(nx - 1, x1); x++) { const o = at(x, y); m[0] += G[o]; m[1] += G[o + 1]; m[2] += G[o + 2]; n++; } return m.map((v) => v / Math.max(1, n)); }, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const S = new Float32Array(nx * ny).fill(-1e6);
    for (let x = 0; x < nx; x++) { const low = mean(x - 12, x + 12, Math.round(ny * 0.86), ny); for (let y = y0; y < y1; y++) { const up = mean(x - 1, x + 1, y - k, y), dn = mean(x - 1, x + 1, y, y + k), up2 = mean(x - 1, x + 1, y - 3 * k, y - k); S[y * nx + x] = Math.min(60, far(up, dn)) + 0.7 * Math.min(50, far(up2, low)) - 0.9 * Math.min(60, far(dn, low)); } }
    for (let y = y0; y < y1; y++) cost[y * nx] = S[y * nx];
    for (let x = 1; x < nx; x++) for (let y = y0; y < y1; y++) { let best = -1e9, from = y; for (let d = -5; d <= 5; d++) { const j = y + d; if (j < y0 || j >= y1) continue; const v = cost[j * nx + x - 1] - Math.abs(d) * 3.2; if (v > best) { best = v; from = j; } } cost[y * nx + x] = best + S[y * nx + x]; back[y * nx + x] = from; }
    let end = y0; for (let y = y0; y < y1; y++) if (cost[y * nx + nx - 1] > cost[end * nx + nx - 1]) end = y;
    const path = new Int16Array(nx); let sum = 0; for (let x = nx - 1, y = end; x >= 0; x--) { path[x] = y; sum += S[y * nx + x]; y = back[y * nx + x]; }
    this.sure = sum / nx; if (this.sure < 14) return null; const out = new Int16Array(mw); for (let x = 0; x < mw; x++) { const u = clamp((x + 0.5) * nx / mw - 0.5, 0, nx - 1), i = Math.floor(u), t = u - i; out[x] = Math.round((path[i] * (1 - t) + path[Math.min(nx - 1, i + 1)] * t) * mh / ny); } return out;
  }

  byHand(text) { const { mw, mh } = this, line = this.brink(); this.cls = new Uint8Array(mw * mh); for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) this.cls[y * mw + x] = y > (line ? line[x] : mh * 0.62) ? 1 : 2; this.hand = this.blind = true; this.found(); this.say(text); setTimeout(() => this.say(''), 6000); }

  found() {
    this.wait(''); const { mw, mh, cls } = this, n = mw * mh, f = new Float32Array(n), w = new Float32Array(n); if (!this.hand) this.say('');
    for (let i = 0; i < n; i++) { f[i] = cls[i] === 1 ? 1 : 0; w[i] = cls[i] === 2 || cls[i] === 3 || cls[i] === 4 || cls[i] === 8 ? 1 : 0; }
    const r = Math.max(3, Math.round(mw / 110)); this.floor = this.exact ? box(f, mw, mh, 1) : guided(this.lum, f, mw, mh, r, 4e-4); this.wall = this.exact ? box(w, mw, mh, 1) : guided(this.lum, w, mw, mh, r, 4e-4); this.hand = false;
    this.camera(); this.things(); this.phase = 'ask'; this.suggest(0);
  }

  /* Where the camera stands: the far edge of the floor is taken to be about four metres away. */
  camera() {
    const { W, H, mw, mh, cls } = this; let f, h, tilt;
    if (this.exact) { f = this.exact[0] * H; h = this.exact[1]; tilt = this.exact[2]; }
    else {
      f = (H >= W ? 1.06 : 0.74) * W; h = 1.45; const tops = [];
      for (let x = Math.round(mw * 0.05); x < mw * 0.95; x += 2) for (let y = Math.round(mh * 0.2); y < mh; y++) if (cls[y * mw + x] === 1 && cls[Math.min(mh - 1, y + 6) * mw + x] === 1) { tops.push(y); break; }
      tops.sort((a, b) => a - b); const far = (tops[Math.floor(tops.length * 0.1)] ?? mh * 0.6) * 2;
      /* where the ceiling shows, a wall of 2.7 metres tells how far the back of the room is */
      const tall = []; for (let x = Math.round(mw * 0.08); x < mw * 0.92; x += 2) { let a = -1, b = -1; for (let y = 0; y < mh * 0.55; y++) if (cls[y * mw + x] === 3) a = y; if (a < 2) continue; for (let y = Math.max(a, Math.round(mh * 0.2)); y < mh; y++) if (cls[y * mw + x] === 1 && cls[Math.min(mh - 1, y + 6) * mw + x] === 1) { b = y; break; } if (b < 0) continue; let n = 0; for (let y = a + 1; y < b; y++) if (cls[y * mw + x] === 2 || cls[y * mw + x] === 4) n++; if (n > (b - a) * 0.6) tall.push(b - a); }
      tall.sort((a, b) => a - b); this.far = tall.length > mw * 0.04 ? clamp(2.7 * f / (2 * tall[Math.floor(tall.length * 0.15)]), 2.6, 7.5) : 4.5; tilt = clamp(Math.atan(h / this.far) - Math.atan((far - H / 2) / f), -0.12, 0.95);
    }
    this.cam = { f, h, s: Math.sin(tilt), c: Math.cos(tilt), x: W / 2, y: H / 2 }; this.axis = this.exact ? this.exact[3] : this.straight();
  }
  /* The direction of the walls, read from the line where they meet the floor. */
  straight() {
    const { mw, mh, cls } = this, pts = [], bins = new Float32Array(90); for (let x = 2; x < mw - 2; x += 2) for (let y = Math.round(mh * 0.2); y < mh - 6; y++) { if (cls[y * mw + x] !== 1) continue; let w = 0; for (let k = 1; k < 5; k++) if (y - k >= 0 && cls[(y - k) * mw + x] === 2) w++; const g = w > 2 && cls[(y + 5) * mw + x] === 1 ? this.ground(x * 2, y * 2) : null; pts.push(g && g[1] < 6.5 ? g : null); break; }
    for (const gap of [8, 14]) for (let i = gap; i < pts.length; i++) { const a = pts[i - gap], b = pts[i]; if (!a || !b) continue; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.05 || l > 2) continue; const d = ((Math.atan2(dz, dx) * 57.2958 + 405) % 90) | 0; for (let k = -3; k <= 3; k++) bins[(d + k + 90) % 90] += l * (4 - Math.abs(k)); }
    let best = 45; for (let i = 0; i < 90; i++) if (bins[i] > bins[best]) best = i; return bins[best] > 6 ? (best + 0.5 - 45) / 57.2958 : 0;
  }
  ground(px, py, up = 0) { const k = this.cam, y = (py - k.y) / k.f, d = y * k.c + k.s; if (d < 0.02) return null; const t = (k.h - up) / d; return [(px - k.x) / k.f * t, (k.c - y * k.s) * t]; }
  point(X, Z, up = 0) { const k = this.cam, d = k.h - up, z = Math.max(0.15, Z * k.c + d * k.s); return [k.x + k.f * X / z, k.y + k.f * (d * k.c - Z * k.s) / z, k.f / z]; }

  things() {
    const { mw, mh, cls } = this, blobs = (id, least) => {
      const seen = new Uint8Array(mw * mh), out = [], stack = [];
      for (let i = 0; i < cls.length; i++) { if (cls[i] !== id || seen[i]) continue; let n = 0, x0 = mw, x1 = 0, y0 = mh, y1 = 0; stack.push(i); seen[i] = 1; while (stack.length) { const j = stack.pop(), x = j % mw, y = (j - x) / mw; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [x > 0 ? j - 1 : -1, x < mw - 1 ? j + 1 : -1, j - mw, j + mw]) if (q >= 0 && q < cls.length && !seen[q] && cls[q] === id) { seen[q] = 1; stack.push(q); } } if (n > mw * mh * least) out.push({ n, x0: x0 * 2, x1: x1 * 2, y0: y0 * 2, y1: y1 * 2 }); }
      return out.sort((a, b) => b.n - a.n);
    };
    this.windows = blobs(4, 0.008).slice(0, 3); if (!this.windows.length) this.windows = blobs(8, 0.02).slice(0, 1);
    this.couch = blobs(5, 0.015)[0]; this.bed = blobs(7, 0.03)[0];
    /* the open middle of the floor, in metres */
    let sx = 0, sz = 0, n = 0, z1 = 0; const xs = [];
    for (let y = 0; y < mh; y += 4) for (let x = 0; x < mw; x += 4) if (cls[y * mw + x] === 1) { const g = this.ground(x * 2, y * 2); if (!g || g[1] > 5.5) continue; if (g[1] > 1.1) { sx += g[0]; sz += g[1]; n++; xs.push(g[0]); } z1 = Math.max(z1, g[1]); }
    xs.sort((a, b) => a - b); this.mid = n ? [sx / n, sz / n] : [0, 2.2]; this.room = n ? clamp(xs[Math.floor(n * 0.96)] - xs[Math.floor(n * 0.04)], 1.2, 5) : 2.4; this.deep = z1 || 4;
    const big = this.bed || this.couch; this.anchor = null;
    if (big) { const b = this.ground((big.x0 + big.x1) / 2, big.y1), l = this.ground(big.x0, big.y1), r = this.ground(big.x1, big.y1); if (b && l && r) this.anchor = { x: b[0], z: b[1], l: l[0], r: r[0] }; }
    this.spot = null;
    /* colours of the room, to match the set to them */
    const mean = (ids) => { let r = 0, g = 0, b = 0, k = 0; for (let i = 0; i < cls.length; i += 3) if (ids.includes(cls[i])) { r += this.small[i * 4]; g += this.small[i * 4 + 1]; b += this.small[i * 4 + 2]; k++; } return k ? [r / k, g / k, b / k] : null; };
    this.tone = { wall: mean([2]), floor: mean([1]), soft: mean(this.couch ? [5] : [7]) };
  }

  /* Axes of the room: u runs along the back wall, w goes into the room. */
  world(u, w) { const c = Math.cos(this.axis), s = Math.sin(this.axis); return [u * c - w * s, u * s + w * c]; }
  axes(X, Z) { const c = Math.cos(this.axis), s = Math.sin(this.axis); return [X * c + Z * s, Z * c - X * s]; }
  dot(u, w, up = 0) { const [X, Z] = this.world(u, w); return this.point(X, Z, up); }
  edge(px, w) { const k = this.cam, q = (px - k.x) / k.f, c = Math.cos(this.axis), s = Math.sin(this.axis); return (w * s + q * (w * c * k.c + k.h * k.s)) / (c - q * s * k.c); }

  /* The back wall, the side walls, and the stretches of wall with nothing in front of them. */
  walls() {
    const { mw, mh, cls, W } = this, line = new Array(mw).fill(null), bins = {};
    for (let x = 1; x < mw - 1; x++) {
      let y = -1; for (let j = Math.round(mh * 0.2); j < mh - 4; j++) if (cls[j * mw + x] === 1 && cls[(j + 3) * mw + x] === 1) { y = j; break; } if (y < 2) continue;
      let solid = 0, pane = 0; const up = Math.round(mh * 0.06); for (let k = 1; k <= up; k++) { const c = cls[Math.max(0, y - k) * mw + x]; if (c === 2 && k < 7) solid++; if (c === 4 || c === 8) pane++; } if (pane > up * 0.35) solid = 0; else pane = 0;
      const g = this.ground(x * 2, y * 2); if (!g || g[1] > 8) continue; const [u, w] = this.axes(...g); line[x] = { u, w, free: solid > 3, pane: pane > 2 };
      if (solid > 3 || pane > 2) { const b = Math.round(w * 10); bins[b] = (bins[b] || 0) + 1; }
    }
    let best = 0, top = 0; for (const b of Object.keys(bins).map(Number)) { const n = (bins[b] || 0) + (bins[b - 1] || 0) + (bins[b + 1] || 0); if (n > top) { top = n; best = b / 10; } }
    const an = this.anchor ? this.axes((this.anchor.l + this.anchor.r) / 2, this.anchor.z)[1] : 0; let back = best;
    if (top > mw * 0.08 && best > 1.6) { let n = 0, sum = 0; for (const p of line) if (p && (p.free || p.pane) && Math.abs(p.w - best) < 0.16) { n++; sum += p.w; } back = sum / n; } else back = clamp(an ? an + (this.bed ? 2 : 0.95) : this.deep, 2.3, 4.6);
    if (an && this.couch && back < an + 0.6) back = an + 0.9;
    let left = this.edge(W * 0.012, back - 0.5), right = this.edge(W * 0.988, back - 0.5); const L = [], R = [];
    line.forEach((p, x) => { if (p && (p.free || p.pane) && p.w < back - 0.3 && p.w > back - 1.6) (x < mw / 2 ? L : R).push(p.u); }); L.sort((a, b) => b - a); R.sort((a, b) => a - b);
    if (L.length > 6) left = Math.max(left, L[Math.floor(L.length * 0.1)] + 0.05); if (R.length > 6) right = Math.min(right, R[Math.floor(R.length * 0.1)] - 0.05);
    const free = [], panes = []; let run = null, gap = 0;
    for (let u = left; u <= right; u += 0.04) {
      const x = clamp(Math.round(this.dot(u, back)[0] / 2), 1, mw - 2), p = line[x] || line[x - 1] || line[x + 1], ok = p ? p.free && Math.abs(p.w - back) < 0.45 : !!this.blind; if (p?.pane) panes.push(u);
      if (ok) { run ??= [u, u]; run[1] = u; gap = 0; } else if (run && ++gap > 2) { free.push(run); run = null; }
    }
    if (run) free.push(run); return { back, left, right, free: free.length ? free : this.blind ? [[left, right]] : [], panes };
  }

  /* True when a piece this wide can stand here: its front edge is on open floor, inside the picture. */
  clear(u, w, wide) { const { W, H, mw, cls } = this; for (const k of [-0.42, 0, 0.42]) { const [x, y] = this.dot(u + k * wide, w); if (x < W * 0.01 || x > W * 0.99 || y > H * 0.985 || cls[Math.min(this.mh - 1, Math.round(y / 2) + 1) * mw + clamp(Math.round(x / 2), 0, mw - 1)] !== 1) return false; } return true; }
  /* Share of a rectangle on the back wall that really is wall. */
  bare(u0, u1, h0, h1) { const { W, H, mw, mh, cls, plan } = this; let n = 0, ok = 0; for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const [x, y] = this.dot(u0 + (u1 - u0) * i / 10, plan.back, h0 + (h1 - h0) * j / 10); n++; if (x > 2 && x < W - 2 && y > 2 && y < H - 2 && cls[clamp(y >> 1, 0, mh - 1) * mw + clamp(x >> 1, 0, mw - 1)] === 2) ok++; } return ok / n; }

  /* Decides once where every piece stands. Nothing moves afterwards. */
  arrange() {
    const P = this.pick, p = this.plan = this.walls(), B = p.back, F = (k) => FUR[P[k]?.p.h], gone = []; for (const k in P) if (P[k].part === 'stand' || P[k].part === 'art') P[k].at = null;
    const put = (k, u, w, more) => { P[k].at = { u, w, flip: u > (p.left + p.right) / 2 && u > 0.25, ...more }; return true; }, side = p.panes.length ? (p.panes[p.panes.length >> 1] > (p.left + p.right) / 2 ? 1 : -1) : 1; this.side = side;
    const segs = p.free.map(([a, b]) => ({ a, b, n: b - a })).sort((x, y) => y.n - x.n); let hub, front, top;
    const row = (seg, main, extras, order) => {
      const used = main ? [main] : []; let sum = main ? F(main).w : 0; for (const k of extras) { const f = F(k); if (f && P[k].at === null && sum + f.w + 0.07 * used.length <= seg.n + 0.12) { used.push(k); sum += f.w; } }
      const line = order.filter((k) => used.includes(k)), gap = clamp((seg.n - sum) / (line.length + 1), 0.03, 0.2); let u = seg.a + Math.max(0.02, (seg.n - sum - gap * (line.length - 1)) * 0.42); if (side < 0) line.reverse();
      for (const k of line) { const f = F(k); put(k, u + f.w / 2, B - f.d * (k === main ? 1.04 : 0.98)); if (k !== main && !this.blind && !this.clear(u + f.w / 2, B - f.d * 0.98, f.w * (f.n ? 0.5 : 1))) P[k].at = null; u += f.w + gap; }
    };
    if (this.bed && this.anchor) {
      const [ul, wf] = this.axes(this.anchor.l, this.anchor.z), [ur] = this.axes(this.anchor.r, this.anchor.z); hub = (ul + ur) / 2; front = wf; top = 1.28;
      const tables = segs.flatMap((s) => [[s, s.b - ul < 0.7 ? -1 : 0], [s, s.a - ur > -0.7 ? 1 : 0]]).filter(([s, d]) => d && s.n > 0.4 && (d < 0 ? s.b < ul + 0.6 : s.a > ur - 0.6)); let n = 0;
      if (!this.has(6, 0.0025)) for (const [s, d] of tables) { const k = n ? 'bedside2' : 'bedside', f = F(k); if (!f || P[k].at) continue; const u = d < 0 ? s.b - f.w / 2 - 0.03 : s.a + f.w / 2 + 0.03; if (this.clear(u, B - f.d, f.w)) { put(k, u, B - f.d); n++; if (d < 0) s.b = u - f.w / 2; else s.a = u + f.w / 2; s.n = s.b - s.a; } }
      for (const s of segs.sort((x, y) => y.n - x.n)) if (s.n > 0.42) row(s, null, ['lamp', 'plant', 'store'], ['store', 'plant', 'lamp']);
      const k = 'seat', f = F(k); if (f) for (const [u, w] of [[ur + f.w * 0.62, front + 0.35], [ul - f.w * 0.62, front + 0.35], [ur + f.w * 0.6, front - 0.15], [ul - f.w * 0.6, front - 0.15]]) if (this.clear(u, w, f.w) && u - f.w / 2 > p.left - 0.2 && u + f.w / 2 < p.right + 0.35) { put(k, u, w); break; }
      if (F('stool') && !P.seat?.at) for (const u of [hub + 0.45, hub - 0.45]) if (this.clear(u, front - 0.42, 0.42)) { put('stool', u, front - 0.42); break; }
    } else {
      if (this.couch && this.anchor) { const [ul, wf] = this.axes(this.anchor.l, this.anchor.z), [ur] = this.axes(this.anchor.r, this.anchor.z); hub = (ul + ur) / 2; front = wf; top = 0.98; this.reach = [ul, ur]; for (const s of segs) if (s.n > 0.42) row(s, null, ['lamp', 'plant', 'store', 'side'], ['plant', 'store', 'side', 'lamp']); }
      else {
        const s = segs[0], f = F('sofa'); if (s && f && s.n > f.w * 0.92) { row(s, 'sofa', ['lamp', 'plant', 'side', 'store'], ['lamp', 'plant', 'sofa', 'side', 'store']); hub = P.sofa.at.u; front = P.sofa.at.w; top = 1.12; for (const q of segs.slice(1)) if (q.n > 0.45) row(q, null, ['store', 'plant', 'lamp'], ['plant', 'store', 'lamp']); }
        else { if (f) for (const u of [0, -0.4, 0.4]) if (!P.sofa.at && this.clear(u, B - f.d - 0.25, f.w)) put('sofa', u, B - f.d - 0.25); hub = P.sofa?.at?.u ?? this.mid[0]; front = P.sofa?.at?.w ?? B - 1.1; top = 1.12; for (const q of segs) if (q.n > 0.42) row(q, null, ['lamp', 'plant', 'store'], ['plant', 'store', 'lamp']); }
        this.reach = P.sofa?.at ? [hub - f.w / 2, hub + f.w / 2] : [hub - 0.7, hub + 0.7];
      }
      const t = F('table'), z = F('seat'); if (t && !this.has(6)) for (const [du, dw] of [[0.2, 1.02], [-0.1, 1.0], [0.1, 0.82], [0.1, 0.62], [-0.35, 0.7]]) if (this.clear(hub + du * side, front - dw, t.w)) { put('table', hub + du * side, front - dw, { flip: side < 0 }); break; }
      if (z) for (const [d, dw] of [[side, 0.15], [side, 0.55], [-side, 0.35], [side, 0.95], [-side, 0.9]]) { const u = d > 0 ? this.reach[1] + z.w * 0.68 : this.reach[0] - z.w * 0.68, w = front - dw; if (this.clear(u, w, z.w * 0.96) && this.apart(u, w, z, 'seat')) { put('seat', u, w, { flip: d > 0 }); break; } }
      if (F('stool') && !P.side?.at) for (const [d, dw] of [[side * 1.08, 1.35], [side * 0.95, 1.05], [-side * 0.95, 1.2], [side * 0.95, 0.6], [-side * 0.95, 0.6]]) { const u = hub + d, w = front - dw; if (!P.stool.at && this.clear(u, w, 0.5) && this.apart(u, w, F('stool'), 'stool')) put('stool', u, w); }
    }
    this.hub = [hub, front];
    /* wall pictures above the seat or the bed, then the mirror */
    const list = ['art1', 'art2', 'art3'].filter((k) => P[k]), holes = this.windows.map((q) => [this.edge(q.x0, B) - 0.4, this.edge(q.x1, B) + 0.4]).concat(p.panes.length ? [[p.panes[0] - 0.4, p.panes.at(-1) + 0.4]] : []), veil = (a, b) => holes.some(([l, r]) => b > l && a < r); let done = null;
    for (let n = list.length; n > 0 && !done; n--) { const m = list.slice(0, n).map((k) => this.meters(P[k].p.v[P[k].i])), sum = m.reduce((a, v) => a + v[0], 0) + 0.09 * (n - 1), tall = Math.max(...m.map((v) => v[1])), mid = Math.max(1.55, top + 0.16 + tall / 2); for (const d of [0, 0.1, -0.1, 0.22, -0.22, 0.36, -0.36, 0.5, -0.5]) { const c = hub + d; if (mid + tall / 2 < 2.5 && !veil(c - sum / 2, c + sum / 2) && c - sum / 2 > p.left + 0.05 && c + sum / 2 < p.right - 0.05 && this.bare(c - sum / 2 - 0.05, c + sum / 2 + 0.05, mid - tall / 2 - 0.05, mid + tall / 2 + 0.05) > 0.955) { let u = c - sum / 2; list.slice(0, n).forEach((k, i) => { P[k].at = { u: u + m[i][0] / 2, up: mid, w: m[i][0], h: m[i][1] }; u += m[i][0] + 0.09; }); done = [c - sum / 2, c + sum / 2]; break; } } }
    if (P.mirror) { const s = P.store?.at?.u, tries = [s, done && done[0] - 0.42, done && done[1] + 0.42, hub - 1.1, hub + 1.1, done ? null : hub].filter((u) => u !== null && u !== undefined && u > p.left + 0.26 && u < p.right - 0.26 && !veil(u - 0.24, u + 0.24)); for (const u of tries) if (!(done && u > done[0] - 0.28 && u < done[1] + 0.28) && this.bare(u - 0.24, u + 0.24, 1.36, 1.86) > 0.955) { const high = ['plant', 'lamp'].some((k) => P[k]?.at && Math.abs(P[k].at.u - u) < 0.5) ? 1.86 : 1.61; if (this.bare(u - 0.24, u + 0.24, high - 0.25, high + 0.25) > 0.955) { P.mirror.at = { u, up: high, w: 0.42 }; break; } } }
    for (const k in P) if ((P[k].part === 'stand' || P[k].part === 'art') && !P[k].at) gone.push(k); for (const k of gone) delete P[k];
  }
  /* A plan that fails, or a shop without furniture, still gives a picture with the rest. */
  plot() { try { this.arrange(); } catch (e) { console.warn('room plan', e); for (const k in this.pick) if (this.pick[k].part === 'stand' || this.pick[k].part === 'art') delete this.pick[k]; this.hub = null; } }
  has(id, least = 0.008) { const { cls } = this; let n = 0; for (const v of cls) if (v === id) n++; return n > cls.length * least; }
  apart(u, w, f, me) { for (const k in this.pick) { const a = this.pick[k].at; if (!a || k === me || this.pick[k].part !== 'stand') continue; const g = FUR[this.pick[k].p.h]; if (Math.abs(a.u - u) < (g.w + f.w) * 0.42 && Math.abs(a.w - w) < 0.55) return false; } return true; }

  async suggest(step) {
    try { await this.goods(); } catch { this.wait(''); return this.say('تعذّر فتح المنتجات. تأكد من الإنترنت ثم حاول مرة أخرى.'); }
    if (step || this.look >= 0 && this.ranks) { this.rank = ((this.rank || 0) + 1) % this.ranks.length; return this.furnish(this.ranks[this.rank]); }
    const t = this.tone, sat = (c) => c ? Math.max(...c) - Math.min(...c) : 0, lead = sat(t.soft) > 38 ? t.soft : null, warm = t.wall ? t.wall[0] - t.wall[2] : 8;
    this.ranks = LOOKS.map((l, i) => { const c = rgb(l[1]); let s = rnd() * 26; if (lead) s += Math.hypot(c[0] - lead[0], c[1] - lead[1], c[2] - lead[2]) * 0.5; s += Math.abs((c[0] - c[2]) - warm * 2.2) * 0.12; if (!RUG[l[2]].q) s += 14; return [s, i]; }).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    this.rank = 0; await this.furnish(this.ranks[0]);
  }

  set(key, handle) { const part = FUR[handle] ? (FUR[handle].k === 'art' || FUR[handle].k === 'mirror' ? 'art' : 'stand') : key.replace(/\d$/, ''), p = this.stock[part].find((q) => q.h === handle); if (!p) return false; this.pick[key] = { part, p, i: this.size(part, p), off: false }; return true; }
  meters(v) { const m = String(v[1]).match(/(\d+)\s*[×xX*]\s*(\d+)/); if (m) return [m[1] / 100, m[2] / 100]; const d = String(v[1]).match(/(\d{2,3})/); return d ? [d[1] / 100, d[1] / 100] : [1.2, 1.7]; }
  size(part, p) {
    if (part === 'rug') { let best = 0, gap = 9; p.v.forEach((v, i) => { const long = Math.max(...this.meters(v)), want = clamp(this.room * 0.72, 1.2, 2.6), d = Math.abs(long - want) + (v[4] || 0) * 0.00015; if (d < gap) { gap = d; best = i; } }); return best; }
    if (part === 'curtain') { let best = 0, gap = 9; const g = this.windows[0]; const tall = g ? 2.45 : 2.4; p.v.forEach((v, i) => { const d = Math.abs(this.meters(v)[1] - tall); if (d < gap) { gap = d; best = i; } }); return best; }
    if (part === 'art') { const want = this.bed ? 50 : 40; let best = 0, gap = 1e3; p.v.forEach((v, i) => { const d = Math.abs(this.meters(v)[0] * 100 - want); if (d <= gap) { gap = d; best = i; } }); return best; }
    if (part === 'stand') return p.v.length > 1 ? p.v.length - 1 : 0;
    return p.v.length > 2 ? 1 : 0;
  }
  count(k) { const p = this.pick[k]; return p.part === 'curtain' ? 2 * Math.max(1, this.windows.length) : 1; }

  async furnish(n) {
    const l = LOOKS[n], t = SETS[n], old = this.pick; this.look = n; this.pick = {}; const any = (k, h) => this.set(k, h) || this.set(k, this.stock[k.replace(/\d$/, '')][Math.floor(rnd() * this.stock[k.replace(/\d$/, '')].length)]?.h), piece = (k, h, kind) => this.set(k, h) || this.set(k, this.stock.stand.concat(this.stock.art).find((p) => FUR[p.h].k === kind)?.h);
    this.wait('نرتّب الأثاث في غرفتك…', 0.9); await frame(); this.lit = this.litWall = null;
    if (this.bed) { piece('bedside', t[4], 'bedside'); piece('bedside2', t[4], 'bedside'); piece('seat', t[1], 'sofa'); piece('stool', t[5], 'stool'); }
    else { if (!this.couch) piece('sofa', t[0], 'sofa'); piece('seat', t[1], 'sofa'); piece('table', t[2], 'table'); piece('side', t[3], 'side'); piece('stool', t[5], 'stool'); }
    piece('lamp', 'rgb-floor-light', 'lamp'); piece('plant', 'monstera-plant-53', 'plant'); piece('store', 'storage-cabinet-cream', 'store'); piece('mirror', t[6], 'mirror'); t[7].split(' ').forEach((c, i) => piece(`art${i + 1}`, `canvas-${c}`, 'art'));
    this.plot(); any('rug', l[2]); this.spot = null; if (this.windows.length) any('curtain', l[3]); if (this.couch) { any('cushion1', l[4]); any('cushion2', l[5]); } if (this.bed) { any('bed', l[6]); any('throw', l[7]); }
    for (const k in this.pick) this.pick[k].off = this.near ? !this.pick[k].p.c : !!old[k]?.off;
    this.q('.rm-looks').innerHTML = this.ranks.map((i) => `<button type="button" data-a="look" data-n="${i}" aria-pressed="${i === n}"><i style="background:#${LOOKS[i][1]}"></i>${LOOKS[i][0]}</button>`).join('');
    this.q('.rm-looks [aria-pressed="true"]').scrollIntoView({ block: 'nearest', inline: 'center' });
    await this.paint(LAYERS); this.wait(''); this.phase = 'done'; this.q('.rm-foot').hidden = false; this.q('.rm-note').hidden = false; this.q('.rm-peek').hidden = false; this.q('.rm-save').hidden = /RAStoreApp/.test(navigator.userAgent);
    const n_ = Object.keys(this.pick).length; this.q('.rm-why').textContent = `هذه غرفتك بجو «${LOOKS[n][0]}»، وفيها ${n_ > 10 ? `${n_} قطعة` : `${n_} قطع`} من منتجات المتجر.${this.seen ? ` [${this.seen}]` : ''}`; this.cards();
  }

  cards() {
    const order = Object.keys(NAMES), names = NAMES; let sum = 0, n = 0, grams = 0, near = 0, far = 0;
    this.q('.rm-items').innerHTML = Object.entries(this.pick).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, p]) => { const v = p.p.v[p.i], c = this.count(k), price = dirhams(v[2]) * c; if (!p.off) { sum += price; n += c; if (p.p.c) near++; else { far++; grams += (v[4] || 0) * c; } }
      return `<li${p.off ? ' class="off"' : ''}><img src="${p.p.i.replace('width=600', 'width=160')}" alt="" loading="lazy"><div><b>${names[k]}${c > 1 ? ` <bdi>×${c}</bdi>` : ''}</b><span>${esc(p.p.t)}</span><em${p.p.c ? ' class="rm-near"' : ''}>${p.p.c ? 'يوم إلى 4 أيام، والدفع عند الاستلام' : `10 إلى 18 يوماً${v[4] ? ` · <bdi>${(v[4] * c / 1000).toFixed(1)}</bdi> كغ` : ''}`}</em>${p.p.v.length > 1 ? `<select data-k="${k}" aria-label="خيارات ${names[k]}">${p.p.v.map((x, i) => `<option value="${i}"${i === p.i ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select>` : ''}</div><strong><bdi>${price}</bdi> درهم</strong><p><button type="button" data-a="swap" data-k="${k}">غيّر</button><button type="button" data-a="drop" data-k="${k}">${p.off ? 'أعِدها' : 'أزِلها'}</button></p></li>`; }).join('');
    const ship = Math.round((far ? SHIP.find(([m]) => !m || grams <= m)[1] * 3.6725 : 0) + (near ? 20 : 0)), line = this.q('.rm-ship'), all = Object.values(this.pick); line.hidden = !n;
    line.innerHTML = far ? `<span>التوصيل داخل الإمارات نحو <b><bdi>${ship}</bdi> درهم</b> لكل ما اخترته</span>${all.some((p) => p.p.c) ? '<button type="button" data-a="near">قطع مخزون الإمارات فقط</button>' : ''}` : `<span>التوصيل <b><bdi>20</bdi> درهماً</b>، وتدفع عند الاستلام</span>${all.some((p) => p.off) ? '<button type="button" data-a="all">أعِد كل القطع</button>' : ''}`;
    const b = this.q('[data-a="order"]'); b.disabled = !n; b.innerHTML = `أضف الكل إلى السلة · <bdi>${sum}</bdi> درهم`;
  }

  choose(k) {
    this.choosing = k; const part = this.pick[k].part, now = this.pick[k].p.h, kind = FUR[now]?.k, box_ = this.q('.rm-choose'), list = kind ? this.stock[part].filter((p) => FUR[p.h].k === kind) : this.stock[part]; box_.querySelector('b').textContent = `اختر ${NAMES[k]}`;
    box_.querySelector('ul').innerHTML = list.map((p) => `<li><button type="button" data-a="take" data-h="${p.h}"${p.h === now ? ' aria-current="true"' : ''}><img src="${p.i.replace('width=600', 'width=240')}" alt="" loading="lazy"><span>${esc(p.t)}</span><b><bdi>${dirhams(p.v[0][2])}</bdi> درهم</b></button></li>`).join(''); box_.hidden = false; box_.querySelector('ul').scrollTop = 0;
  }

  async order(b) {
    const items = Object.entries(this.pick).filter(([, p]) => !p.off).map(([k, p]) => ({ id: p.p.v[p.i][0], quantity: this.count(k), properties: { 'من': 'تطبيق فرش الغرفة' } })); if (!items.length) return; b.disabled = true; b.textContent = 'نضيفها إلى السلة…';
    try { const a = await fetch(`${this.o.root}cart/add.js`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items }) }); if (!a.ok) throw new Error(a.status); location.assign(`${this.o.root}cart`); } catch { b.disabled = false; this.cards(); this.say('لم تُضف المنتجات. حاول مرة أخرى.'); }
  }

  /* ---------- drawing ---------- */
  show() { const x = this.view.getContext('2d'); x.drawImage(this.base, 0, 0); for (const k of LAYERS) if (this.layer[k]) x.drawImage(this.layer[k], 0, 0); }
  async paint(parts) {
    for (const k of parts) {
      const on = Object.values(this.pick).filter((p) => p.part === k && !p.off); if (!on.length) { this.layer[k] = null; continue; }
      try { this.layer[k] = await this[`draw_${k}`](on); } catch (e) { console.warn('room', k, e); this.layer[k] = null; }
    }
    this.show(); const file = (c) => new Promise((done) => c.toBlob(done, 'image/jpeg', 0.92)); this.shots ??= {}; this.shots.before ??= URL.createObjectURL(await file(this.base)); if (this.shots.after) URL.revokeObjectURL(this.shots.after);
    this.still = await file(this.view); this.shots.after = URL.createObjectURL(this.still); const b = this.q('.rm-peek'); b.setAttribute('aria-pressed', 'false'); b.textContent = 'قبل'; const shot = this.q('.rm-shot'); shot.src = this.shots.after; shot.alt = 'غرفتك مفروشة من منتجات المتجر'; await shot.decode?.().catch(() => {});
  }
  async save() {
    const f = new File([this.still], 'ra-room.jpg', { type: 'image/jpeg' }); try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = this.shots.after; a.download = 'ra-room.jpg'; a.click();
  }
  async sprite(h) { return this.tex[`${h}!`] ??= await picture(this.o.piece(FUR[h].s)); }
  /* The light of the room as a colour that is multiplied onto each piece. */
  air() { const w = this.tone.wall || [205, 200, 192], l = (w[0] + w[1] + w[2]) / 3, g = clamp(0.6 + l / 255 * 0.45, 0.58, 1); return w.map((v) => Math.round(clamp(255 * g * (1 + (v / l - 1) * 0.4), 0, 255))); }
  toned(im, w, h, flip) { const c = make(Math.max(2, w), Math.max(2, h)), x = c.getContext('2d'), put = () => { x.save(); if (flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0, c.width, c.height); x.restore(); }; x.imageSmoothingQuality = 'high'; put(); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${this.air().join(',')})`; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; put(); return c; }

  async draw_art(list) {
    const { W, H, mw, mh, wall } = this, c = make(W, H), x = c.getContext('2d', { willReadFrequently: true }), L = this.litWall ??= this.light(wall, Math.round(mw / 26)), B = this.plan.back - 0.012, d = -this.side, air = this.air();
    for (const p of list) {
      const g = p.at, im = await this.sprite(p.p.h), s = this.dot(g.u, B, g.up); if (!g) continue; x.save(); x.shadowColor = 'rgba(20,13,6,.4)'; x.shadowBlur = 0.045 * s[2]; x.shadowOffsetX = d * 0.012 * s[2]; x.shadowOffsetY = 0.02 * s[2];
      if (FUR[p.p.h].k === 'mirror') { const w = g.w * s[2], h = w * im.height / im.width; x.drawImage(this.toned(im, w, h), s[0] - w / 2, s[1] - h / 2, w, h); x.restore(); continue; }
      const cs = [[-1, 1], [1, 1], [1, -1], [-1, -1]].flatMap(([i, j]) => this.dot(g.u + i * g.w / 2, B, g.up + j * g.h / 2).slice(0, 2)); x.fillStyle = '#6b6258'; x.beginPath(); for (let i = 0; i < 8; i += 2) i ? x.lineTo(cs[i], cs[i + 1]) : x.moveTo(cs[i], cs[i + 1]); x.closePath(); x.fill(); x.restore();
      const xs = [cs[0], cs[2], cs[4], cs[6]], ys = [cs[1], cs[3], cs[5], cs[7]], x0 = clamp(Math.floor(Math.min(...xs)), 0, W - 2), x1 = clamp(Math.ceil(Math.max(...xs)), 1, W), y0 = clamp(Math.floor(Math.min(...ys)), 0, H - 2), y1 = clamp(Math.ceil(Math.max(...ys)), 1, H), w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) continue;
      const t = pixels(im, Math.max(8, w * 1.15), Math.max(8, h * 1.15)), T = t.data, tw = t.width, th = t.height, back = undo(square(cs)), out = new ImageData(w, h), D = out.data;
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const [u, v] = back(i + x0 + 0.5, y + y0 + 0.5), e = Math.min(u, 1 - u) * w, f = Math.min(v, 1 - v) * h, al = clamp(Math.min(e, f) + 0.5, 0, 1); if (!al) continue; const fx = clamp(u * tw - 0.5, 0, tw - 1.01), fy = clamp(v * th - 0.5, 0, th - 1.01), ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, q = (iy * tw + ix) * 4, o = (y * w + i) * 4, k = Math.pow(clamp(L.out[Math.min(mh - 1, (y + y0) >> 1) * mw + ((i + x0) >> 1)], 0.5, 1.25), 0.85); for (let n = 0; n < 3; n++) D[o + n] = ((T[q + n] * (1 - ax) + T[q + 4 + n] * ax) * (1 - ay) + (T[q + tw * 4 + n] * (1 - ax) + T[q + tw * 4 + 4 + n] * ax) * ay) * k * air[n] / 255; D[o + 3] = 255 * al; }
      const m = make(w, h); m.getContext('2d').putImageData(out, 0, 0); x.drawImage(m, x0, y0);
    }
    return c;
  }

  /* The lowest point of whatever stands in each column of the photo, so that nearer things stay in front. */
  lows() { if (this.low) return this.low; const { mw, mh, cls } = this, o = new Int16Array(mw * mh); for (let x = 0; x < mw; x++) { let b = -1; for (let y = mh - 1; y >= 0; y--) { const i = y * mw + x, c = cls[i]; if (c === 1) b = -1; else if (b < 0) b = y; o[i] = c >= 5 && c !== 8 ? b : 0; } } return this.low = o; }

  async draw_stand(list) {
    const { W, H, mw, mh } = this, c = make(W, H), x = c.getContext('2d'), d = -this.side, low = this.lows(), t = make(W, H), y = t.getContext('2d', { willReadFrequently: true }); list = list.slice().sort((a, b) => b.at.w - a.at.w);
    for (const p of list) {
      const g = p.at, f = FUR[p.p.h], im = await this.sprite(p.p.h), b = this.dot(g.u, g.w), w = f.w * b[2], h = w * im.height / im.width, far = W * 4;
      const pool = (rx, rz, dz, dark, soft, du = 0) => { x.save(); x.shadowColor = `rgba(20,12,5,${dark})`; x.shadowBlur = soft * b[2]; x.shadowOffsetX = far; x.fillStyle = '#000'; x.beginPath(); for (let q = 0; q <= 36; q++) { const e = q / 36 * 6.2832, s = this.dot(g.u + du + Math.cos(e) * rx, Math.max(0.4, g.w + dz + Math.sin(e) * rz)); q ? x.lineTo(s[0] - far, s[1]) : x.moveTo(s[0] - far, s[1]); } x.fill(); x.restore(); };
      y.shadowColor = 'transparent'; y.clearRect(0, 0, W, H); const lit = f.glow && (GLOW[this.look] || '255,184,104');
      if (lit) { const R = h * 0.7; x.save(); x.translate(b[0], b[1] - h * 0.56); x.scale(0.7, 1); const s = x.createRadialGradient(0, 0, 0, 0, 0, R); s.addColorStop(0, `rgba(${lit},.6)`); s.addColorStop(0.3, `rgba(${lit},.3)`); s.addColorStop(0.65, `rgba(${lit},.09)`); s.addColorStop(1, `rgba(${lit},0)`); x.fillStyle = s; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); }
      if (f.o) for (const [ou, oz, rx, rz] of f.o) { const u = g.flip ? -ou : ou; pool(rx * 1.04, rz * 1.1, oz, 0.42, 0.2, u + d * 0.06); pool(rx * 0.9, rz * 0.92, oz, 0.5, 0.06, u); }
      else if (f.n) { pool(f.w * 0.5, f.d * 0.5, f.d * 0.45, 0.26, 0.16, d * 0.04); pool(f.w * 0.36, f.d * 0.3, f.d * 0.3, 0.2, 0.06); } else { pool(f.w * 0.5, f.d * 0.52, f.d * 0.5, 0.42, 0.2, d * 0.06); pool(f.w * 0.44, f.d * 0.42, f.d * 0.42, 0.55, 0.06); }
      y.shadowColor = 'rgba(20,12,5,.24)'; y.shadowBlur = 0.1 * b[2]; y.shadowOffsetX = d * 0.05 * b[2]; y.shadowOffsetY = 0.01 * b[2]; y.drawImage(this.toned(im, w, h, g.flip), b[0] - w / 2, b[1] - h, w, h);
      const x0 = clamp(Math.floor(b[0] - w / 2 - 12), 0, W - 1), x1 = clamp(Math.ceil(b[0] + w / 2 + 12), 1, W), y0 = clamp(Math.floor(b[1] - h - 8), 0, H - 1), y1 = clamp(Math.ceil(b[1] + 12), 1, H), base = b[1] / 2 + 3; let hit = false;
      if (x1 > x0 && y1 > y0) { const r = y.getImageData(x0, y0, x1 - x0, y1 - y0), D = r.data, rw = x1 - x0; for (let j = 0; j < y1 - y0; j++) for (let i = 0; i < rw; i++) { const l = low[Math.min(mh - 1, (j + y0) >> 1) * mw + ((i + x0) >> 1)]; if (l > base) { D[(j * rw + i) * 4 + 3] = 0; hit = true; } } if (hit) y.putImageData(r, x0, y0); }
      x.drawImage(t, 0, 0);
      if (lit && !hit) { x.save(); x.shadowColor = `rgba(${lit},.95)`; x.shadowBlur = 0.09 * b[2]; x.fillStyle = '#fffaf2'; x.fillRect(b[0] + w * (g.flip ? -0.02 : 0.02) - w * 0.05, b[1] - h * 0.982, w * 0.1, h * 0.83); x.restore(); }
    }
    return c;
  }
  async image(p) { return this.tex[p.h + '#'] ??= await picture(p.i); }

  async rugTexture(p) {
    if (this.tex[p.h]) return this.tex[p.h]; const d = RUG[p.h]; if (d.c) return this.tex[p.h] = { ...this.wrap(fur(d.c, 512, 13)), repeat: 2.2, soft: 1, round: d.o };
    const img = await this.image(p), src = pixels(img, img.width, img.height), sw = src.width, sh = src.height;
    if (d.p) { const [x0, y0, x1, y1] = d.p, c = make((x1 - x0) * sw, (y1 - y0) * sh); c.getContext('2d').drawImage(img, x0 * sw, y0 * sh, (x1 - x0) * sw, (y1 - y0) * sh, 0, 0, c.width, c.height); return this.tex[p.h] = { ...this.wrap(c.getContext('2d').getImageData(0, 0, c.width, c.height)), repeat: 1.5, soft: /plush/.test(p.h) }; }
    const [w, h] = [512, 352], out = new ImageData(w, h), m = square(d.q); const S = src.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let u = (x + 0.5) / w, v = (y + 0.5) / h; if (d.t) [u, v] = [v, 1 - u]; if (d.m) u = Math.max(u, 1 - u); if (d.m === 'q') v = Math.max(v, 1 - v); u = 0.008 + u * 0.984; v = 0.008 + v * 0.984;
      let [X, Y] = at(m, u, v); if (X < 0 || Y < 0 || X > 1 || Y > 1) { const a = at(m, 1 - u, v), b = at(m, u, 1 - v), c = at(m, 1 - u, 1 - v); for (const t of [a, b, c]) if (t[0] >= 0 && t[1] >= 0 && t[0] <= 1 && t[1] <= 1) { [X, Y] = t; break; } }
      const fx = clamp(X * sw - 0.5, 0, sw - 1.01), fy = clamp(Y * sh - 0.5, 0, sh - 1.01), ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, i = (iy * sw + ix) * 4, o = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) out.data[o + c] = (S[i + c] * (1 - ax) + S[i + 4 + c] * ax) * (1 - ay) + (S[i + sw * 4 + c] * (1 - ax) + S[i + sw * 4 + 4 + c] * ax) * ay; out.data[o + 3] = 255;
    }
    return this.tex[p.h] = this.wrap(out);
  }
  wrap(d) { return { d: d.data, w: d.width, h: d.height }; }

  /* Light that already falls on a surface of the photo, as a factor around 1. */
  light(mask, r) {
    const { mw, mh, lum } = this, n = mw * mh, a = new Float32Array(n); let s = 0, k = 0; for (let i = 0; i < n; i++) { a[i] = lum[i] * mask[i]; s += a[i]; k += mask[i]; }
    const num = box(box(a, mw, mh, r), mw, mh, r), den = box(box(mask, mw, mh, r), mw, mh, r), mean = s / Math.max(k, 1), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = den[i] > 0.02 ? num[i] / den[i] / mean : 1; return { out, mean };
  }

  rugPlace() {
    const p = this.pick.rug, v = p.p.v[p.i], d = RUG[p.p.h]; let [a, b] = this.meters(v); if (d.o) b = a; const long = Math.max(a, b), short = Math.min(a, b);
    if (!this.spot) { const [u, w] = this.hub || [this.mid[0], this.mid[1] + short / 2]; this.spot = this.world(u + (this.bed ? 0 : 0.1 * (this.side || 1)), Math.max(1.0 + short / 2, w + (this.bed ? 0.55 : 0.12) - short / 2)); }
    return { x: this.spot[0], z: this.spot[1], w: long, h: short, a: this.axis };
  }
  rugCorners(r) { const c = Math.cos(r.a), s = Math.sin(r.a); return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => { const X = i * r.w / 2, Z = j * r.h / 2; return this.point(r.x + X * c - Z * s, Math.max(0.35, r.z + X * s + Z * c)); }); }

  async draw_rug([pick]) {
    const t = await this.rugTexture(pick.p), { W, H, mw, mh, floor, cam } = this, r = this.rugPlace(), cs = this.rugCorners(r), c = make(W, H), x = c.getContext('2d'), L = this.lit ??= this.light(floor, Math.round(mw / 34));
    const x0 = clamp(Math.floor(Math.min(...cs.map((q) => q[0]))) - 8, 0, W - 1), x1 = clamp(Math.ceil(Math.max(...cs.map((q) => q[0]))) + 8, 1, W), y0 = clamp(Math.floor(Math.min(...cs.map((q) => q[1]))) - 8, 0, H - 1), y1 = clamp(Math.ceil(Math.max(...cs.map((q) => q[1]))) + 8, 1, H); if (x1 - x0 < 4 || y1 - y0 < 4) return null;
    const w = x1 - x0, h = y1 - y0, out = new ImageData(w, h), D = out.data, ca = Math.cos(-r.a), sa = Math.sin(-r.a), wall = this.tone.wall || [200, 200, 200], wl = (wall[0] + wall[1] + wall[2]) / 3, cast = wall.map((v) => 1 + (v / wl - 1) * 0.35), gain = clamp(0.62 + L.mean * 0.62, 0.66, 1.08);
    for (let y = 0; y < h; y++) {
      const Y = (y + y0 + 0.5 - cam.y) / cam.f, dn = Y * cam.c + cam.s; if (dn < 0.03) continue; const k = cam.h / dn, Z = (cam.c - Y * cam.s) * k - r.z, my = Math.min(mh - 1, (y + y0) >> 1) * mw;
      for (let i = 0; i < w; i++) {
        const X = (i + x0 + 0.5 - cam.x) / cam.f * k - r.x; let a = X * ca - Z * sa, b = X * sa + Z * ca, e;
        const px = k / cam.f; if (t.round) { const q = Math.hypot(a, b), wob = t.soft ? 0.006 * Math.sin(Math.atan2(b, a) * 97) + 0.004 * Math.sin(Math.atan2(b, a) * 41 + 1) : 0; e = (r.w / 2 + wob - q) / px; } else { const wob = t.soft ? 0.007 * (Math.sin(a * 61) + Math.sin(b * 53 + 1)) : 0; e = Math.min(r.w / 2 + wob - Math.abs(a), (r.h / 2 + wob - Math.abs(b))) / px; }
        if (e <= 0) continue; const mi = my + ((i + x0) >> 1), al = floor[mi]; if (al < 0.03) continue;
        let u, v; if (t.repeat) { u = (a / t.repeat + 40) % 2; v = (b / t.repeat * t.w / t.h + 40) % 2; if (u > 1) u = 2 - u; if (v > 1) v = 2 - v; } else { u = a / r.w + 0.5; v = 0.5 - b / r.h; }
        const fx = clamp(u * t.w - 0.5, 0, t.w - 1.01), fy = clamp(v * t.h - 0.5, 0, t.h - 1.01), ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, o = (y * w + i) * 4, s = (iy * t.w + ix) * 4, T = t.d;
        const near = e * px, rim = near < 0.02 ? 0.74 + near * 13 : 1, g = Math.pow(clamp(L.out[mi], 0.35, 1.26), 0.92) * gain * rim;
        for (let q = 0; q < 3; q++) D[o + q] = ((T[s + q] * (1 - ax) + T[s + 4 + q] * ax) * (1 - ay) + (T[s + t.w * 4 + q] * (1 - ax) + T[s + t.w * 4 + 4 + q] * ax) * ay) * g * cast[q];
        D[o + 3] = 255 * al * Math.min(1, e);
      }
    }
    /* the soft shadow a rug leaves around itself */
    const sh = make(W, H), sx = sh.getContext('2d'); sx.filter = `blur(${Math.max(2, W / 260)}px)`; sx.fillStyle = 'rgba(20,12,6,.5)'; sx.beginPath(); if (t.round) { for (let q = 0; q < 48; q++) { const an = q / 48 * 6.283, g = this.point(r.x + Math.cos(an) * r.w * 0.507, Math.max(0.35, r.z + Math.sin(an) * r.w * 0.507)); q ? sx.lineTo(g[0], g[1] + 2) : sx.moveTo(g[0], g[1] + 2); } } else cs.forEach((q, i) => i ? sx.lineTo(q[0], q[1] + W / 420) : sx.moveTo(q[0], q[1] + W / 420)); sx.closePath(); sx.fill(); sx.filter = 'none';
    x.drawImage(sh, 0, 0); const cut = x.getImageData(x0, y0, w, h); for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) cut.data[(y * w + i) * 4 + 3] *= floor[Math.min(mh - 1, (y + y0) >> 1) * mw + ((i + x0) >> 1)]; x.clearRect(0, 0, W, H); x.putImageData(cut, x0, y0);
    const top = make(w, h); top.getContext('2d').putImageData(out, 0, 0); x.drawImage(top, x0, y0); this.poly = cs; return c;
  }

  async draw_curtain([pick]) {
    const { W, H, mw, mh, cls, wall } = this, c = make(W, H), x = c.getContext('2d', { willReadFrequently: true }), hex = CURTAIN[pick.p.h], [r0, g0, b0] = rgb(hex), sheer = /^sheer/.test(pick.p.h), star = /^star/.test(pick.p.h), tone = this.tone.wall || [190, 190, 190], amb = clamp((tone[0] + tone[1] + tone[2]) / 3 / 205, 0.55, 1.12);
    for (const g of this.windows) {
      const gw = g.x1 - g.x0, gh = g.y1 - g.y0, top = Math.max(H * 0.012, g.y0 - gh * 0.075), over = gw * (sheer ? 0.08 : 0.17), L = Math.max(-gw * 0.1, g.x0 - over), R = Math.min(W + gw * 0.1, g.x1 + over);
      const foot = (px) => { const cx = clamp(Math.round(px / 2), 0, mw - 1); for (let y = Math.max(0, (g.y1 / 2 | 0) - 6); y < mh; y++) { const id = cls[y * mw + cx]; if (id === 1) return y * 2 + H * 0.004; if (id >= 5 && id !== 8) return Math.min(H, g.y1 + gh * 0.5); } return Math.min(H, g.y1 + gh * 0.14); };
      const side = sheer ? (R - L) * 0.52 : Math.max(gw * 0.27, W * 0.07), panels = [[L, L + side, 1], [R - side, R, -1]], ppm = gh / 1.6, fold = Math.max(9, W / 62);
      for (const [a, b, dir] of panels) {
        const bottom = Math.max(g.y1 + 4, Math.min(foot(dir > 0 ? a + side * 0.3 : b - side * 0.3), foot(dir > 0 ? a + side * 0.7 : b - side * 0.7))), w = Math.ceil(b - a) + 8, h = Math.ceil(bottom - top) + 6, im = new ImageData(w, h), D = im.data; seed = dir > 0 ? 5 : 9; const p1 = rnd() * 6, p2 = rnd() * 6;
        for (let y = 0; y < h; y++) {
          const v = y / h, tight = dir * side * 0.05 * (1 - smooth(0, 0.5, v)), hem = bottom - top;
          for (let i = 0; i < w; i++) {
            const u = i - 4, X = u + (dir > 0 ? 0 : tight), wide = side - Math.abs(tight), q = X / wide; if (q < 0 || q > 1) continue;
            const ph = u / fold * 6.283 + Math.sin(v * 3 + p1) * 0.55 + Math.sin(u / fold * 1.7 + p2) * 0.9, f = Math.cos(ph), low = hem + f * 1.8 - 2; if (y > low) continue;
            let s = 0.79 + 0.2 * f + 0.05 * Math.cos(ph * 2 + 1); const inner = dir > 0 ? q : 1 - q; s *= 0.93 + 0.16 * inner * (sheer ? 0.6 : 1); s *= v < 0.02 ? 0.72 : 1; s *= amb; let al = 1;
            if (sheer) { const lit = cls[Math.min(mh - 1, (y + top) >> 1) * mw + clamp((i + a - 4) >> 1, 0, mw - 1)] === 4; al = (lit ? 0.5 : 0.66) + 0.3 * (1 - (f + 1) / 2); s = (0.95 + 0.09 * f) * (lit ? 1.08 : Math.max(amb, 0.8)); }
            const n = ((i * 7 + y * 13) % 5 - 2) * 0.006, o = (y * w + i) * 4; let cr = r0, cg = g0, cb = b0; if (star && !sheer) { const gx = (u / fold * 2.1 + 40) | 0, gy = (y / fold * 1.4) | 0; if ((gx * 7 + gy * 11) % 13 === 0) { const ex = (u / fold * 2.1 + 40) % 1 - 0.5, ey = (y / fold * 1.4) % 1 - 0.5; if (Math.abs(ex) + Math.abs(ey) < 0.2) { cr = 255; cg = 247; cb = 226; s = Math.max(s, 0.9); } } }
            D[o] = cr * (s + n); D[o + 1] = cg * (s + n); D[o + 2] = cb * (s + n); D[o + 3] = 255 * al * smooth(0, 1.6, Math.min(X, wide - X) + 0.6) * smooth(0, 2, low - y + 0.5);
          }
        }
        const t = make(w, h); t.getContext('2d').putImageData(im, 0, 0); x.save(); x.shadowColor = 'rgba(18,14,10,.42)'; x.shadowBlur = W / 90; x.shadowOffsetX = -dir * W / 220; x.shadowOffsetY = W / 300; if (sheer) x.shadowColor = 'rgba(18,14,10,.12)'; x.drawImage(t, a - 4, top); x.restore();
      }
      const rod = Math.max(3, W / 170), ry = top - rod * 0.1, gr = x.createLinearGradient(0, ry - rod, 0, ry + rod); gr.addColorStop(0, '#8d7a5c'); gr.addColorStop(0.4, '#d9c394'); gr.addColorStop(1, '#4a3b28'); x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = rod; x.shadowOffsetY = rod * 0.9; x.fillStyle = gr; x.beginPath(); x.roundRect(L - rod * 3, ry - rod / 2, R - L + rod * 6, rod, rod / 2); x.fill(); for (const e of [L - rod * 3, R + rod * 3]) { x.beginPath(); x.arc(e, ry, rod * 1.05, 0, 7); x.fill(); } x.restore();
    }
    return this.behind(c, wall, 0.5);
  }
  /* Keeps a layer behind the furniture that stands in front of it. */
  behind(c, mask) { const { W, H, mw, mh } = this, x = c.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, W, H), D = d.data; for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const o = (y * W + i) * 4 + 3; if (D[o]) { const mi = Math.min(mh - 1, y >> 1) * mw + (i >> 1), id = this.cls[mi]; if (id !== 1) D[o] *= mask[mi]; } } x.putImageData(d, 0, 0); return c; }

  async cushionSprite(p) {
    const key = p.h + '@'; if (this.tex[key]) return this.tex[key]; const kind = CUSHION[p.h], S = 260;
    if (kind === 'mock') { /* these pictures share one studio setting, so one outline fits them all */
      const img = await this.image(p), c = make(S * 0.72, S * 0.74), x = c.getContext('2d'), X = (v) => (v - 0.15) * S, Y = (v) => (v - 0.138) * S; x.imageSmoothingQuality = 'high'; x.beginPath(); x.moveTo(X(0.17), Y(0.152)); x.quadraticCurveTo(X(0.51), Y(0.252), X(0.85), Y(0.152)); x.quadraticCurveTo(X(0.792), Y(0.51), X(0.858), Y(0.868)); x.quadraticCurveTo(X(0.51), Y(0.775), X(0.162), Y(0.856)); x.quadraticCurveTo(X(0.222), Y(0.51), X(0.17), Y(0.152)); x.clip(); x.drawImage(img, X(0), Y(0), S, S); return this.tex[key] = c;
    }
    if (kind === 'cut') {
      const img = await this.image(p), d = pixels(img, S, S * img.height / img.width), { width: w, height: h, data: D } = d, bg = [0, 1, 2].map((c) => (D[c] + D[(w - 1) * 4 + c]) / 2), seen = new Uint8Array(w * h), st = []; for (let i = 0; i < w; i++) st.push(i, (h - 1) * w + i); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
      const bl = (bg[0] + bg[1] + bg[2]) / 3; /* the backdrop is plain and light, so it may only change slowly from one pixel to the next */
      while (st.length) { const j = st.pop(); if (seen[j]) continue; seen[j] = 1; const x = j % w, o = j * 4, l = (D[o] + D[o + 1] + D[o + 2]) / 3; for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w]) { if (k < 0 || k >= seen.length || seen[k]) continue; const q = k * 4, m = (D[q] + D[q + 1] + D[q + 2]) / 3, s = Math.max(D[q], D[q + 1], D[q + 2]) - Math.min(D[q], D[q + 1], D[q + 2]); if (s < 24 && Math.abs(m - l) < 7 && Math.abs(m - bl) < ((k / w | 0) > h * 0.7 ? 95 : 48)) st.push(k); } }
      const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = seen[i] ? 0 : 1; const b = box(a, w, h, 1); let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < a.length; i++) { D[i * 4 + 3] = 255 * smooth(0.45, 1, b[i]); if (a[i] && b[i] > 0.9) { const X = i % w, Y = (i - X) / w; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
      const c = make(w, h); c.getContext('2d').putImageData(d, 0, 0); const o = make(x1 - x0 + 4, y1 - y0 + 4); o.getContext('2d').drawImage(c, 2 - x0, 2 - y0); return this.tex[key] = o;
    }
    const plush = kind.endsWith('*'), hex = kind.replace('*', ''), c = make(S, S), x = c.getContext('2d'), f = this.wrap(fur(hex, S, plush ? 24 : 2.2, plush ? 0.42 : 0.12)), im = x.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) { const u = (i / S - 0.5) * 2.12, v = (y / S - 0.5) * 2.12, pin = 1 - 0.1 * (1 - u * u) * 0 - 0.075 * (1 - Math.abs(v) ** 2.2), pin2 = 1 - 0.075 * (1 - Math.abs(u) ** 2.2), a = Math.abs(u) / pin, b = Math.abs(v) / pin2, m = Math.max(a, b), e = (1 - m) * S / 2.12 + (plush ? 5 * Math.sin(i * 0.9 + y * 1.3) : 0), o = (y * S + i) * 4; if (e <= 0) continue; const z = Math.sqrt(Math.max(0, (1 - a ** 3.2) * (1 - b ** 3.2))), s = (0.52 + 0.5 * z ** 0.55) * (1 - 0.13 * v) * (1 - 0.05 * u); for (let q = 0; q < 3; q++) im.data[o + q] = f.d[o + q] * s; im.data[o + 3] = 255 * Math.min(1, e); }
    x.putImageData(im, 0, 0); return this.tex[key] = c;
  }

  async draw_cushion(picks) {
    if (!this.couch) return null; const { W, H, cls, mw, mh } = this, c = make(W, H), x = c.getContext('2d', { willReadFrequently: true }), g = this.couch, an = this.anchor && !this.bed ? this.anchor : { z: this.ground((g.x0 + g.x1) / 2, g.y1)?.[1] || 3 }, base = this.point(0, an.z), ppm = base[2] * 0.93, wide = g.x1 - g.x0, high = g.y1 - g.y0;
    const s = clamp(0.46 * ppm, high * 0.3, high * 0.62), seat = Math.min(g.y1 - 0.42 * ppm, g.y0 + high * 0.74), pad = Math.min(wide * 0.13, 0.3 * ppm) + s * 0.46, tone = this.tone.soft || [180, 180, 180], amb = clamp((tone[0] + tone[1] + tone[2]) / 3 / 190, 0.62, 1.1);
    const sprites = await Promise.all(picks.map((p) => this.cushionSprite(p.p))), put = (im, px, py, k, a, dark) => { const w = s * k, h = w * im.height / im.width; x.save(); x.translate(px, py - h / 2); x.rotate(a); x.shadowColor = 'rgba(15,12,10,.5)'; x.shadowBlur = s * 0.12; x.shadowOffsetY = s * 0.05; x.filter = `brightness(${(amb * dark).toFixed(2)})`; x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); };
    const [A, B] = [sprites[0], sprites[1] || sprites[0]]; if (wide > s * 3.4 && sprites[1]) put(B, g.x0 + pad + s * 0.62, seat - s * 0.02, 0.98, 0.1, 0.92); put(A, g.x0 + pad, seat + s * 0.03, 1, -0.07, 1); put(B, g.x1 - pad, seat + s * 0.03, 1, 0.08, 1);
    const d = x.getImageData(0, 0, W, H), D = d.data; for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const o = (y * W + i) * 4 + 3; if (D[o]) { const id = cls[Math.min(mh - 1, y >> 1) * mw + (i >> 1)]; if (id === 6 || id === 10) D[o] = 0; } } x.putImageData(d, 0, 0); return c;
  }

  /* The cloth of the bed: the pixels that look like the bedding, not the wood around it. */
  cloth() {
    if (this.sheet) return this.sheet; const { mw, mh, cls, lum, small } = this, g = this.bed, hd = this.head() >> 1, n = mw * mh, a = new Float32Array(n), x0 = g.x0 / 2, x1 = g.x1 / 2, y0 = g.y0 / 2, y1 = g.y1 / 2, pick = []; for (let y = Math.round(y0 + (y1 - y0) * 0.5); y < y1; y += 3) for (let x = Math.round(x0 + (x1 - x0) * 0.2); x < x0 + (x1 - x0) * 0.8; x += 3) { const i = y * mw + x; if (cls[i] === 7) pick.push(i); }
    const med = (c) => { const v = pick.map((i) => small[i * 4 + c] / Math.max(0.08, lum[i])).sort((p, q) => p - q); return v[v.length >> 1] || 255; }, mr = med(0), mg = med(1), mb = med(2), ls = pick.map((i) => lum[i]).sort((p, q) => p - q), hi = ls[Math.floor(ls.length * 0.93)] || 0.7;
    for (let i = 0; i < n; i++) if (cls[i] === 7 || cls[i] === 9 && i >= hd * mw && i % mw > x0 - 4 && i % mw < x1 + 4) { const l = Math.max(0.08, lum[i]), d = (Math.abs(small[i * 4] / l - mr) + Math.abs(small[i * 4 + 1] / l - mg) + Math.abs(small[i * 4 + 2] / l - mb)) / 255; a[i] = 1 - smooth(cls[i] === 9 ? 0.4 : 0.16, cls[i] === 9 ? 0.7 : 0.4, d); }
    return this.sheet = { a: this.exact ? box(a, mw, mh, 1) : guided(lum, a, mw, mh, 4, 4e-4), hi };
  }
  /* Top of the pillows, and the way a sheet runs over the top of the bed and down its front. */
  head() { const g = this.bed, { mw, cls } = this; let top = g.y0 - 4; const least = Math.max(0, Math.round((g.y0 - (g.y1 - g.y0) * 0.55) / 2)); for (let y = g.y0 >> 1; y > least; y--) { let n = 0; for (let x = g.x0 >> 1; x < g.x1 >> 1; x += 2) if (cls[y * mw + x] === 9) n++; if (n > 4) top = y * 2 - 4; } return top; }
  onBed(Y, dn) { const c = this.cam, edge = (this.bed.y0 + 6 - c.y) / c.f; if (Y < edge) { const [k, Z] = this.onBed(edge, edge * c.c + c.s); return [k, Z + (edge - Y) * k]; } const zf = this.anchor?.z ?? 2.5, fw = c.c - Y * c.s, k = (c.h - 0.55) / dn, Z = fw * k; if (Z >= zf) return [k, Z]; const t = zf / Math.max(0.05, fw); return [t, zf - (0.55 - (c.h - t * dn))]; }
  async draw_bed([pick]) {
    if (!this.bed) return null; this.sheet = this.sheet && this.sheetOf === this.cls ? this.sheet : null; this.sheetOf = this.cls; const { a, hi } = this.cloth(), { W, H, mw, mh, px, cam } = this, spec = BED[pick.p.h], c = make(W, H), x = c.getContext('2d'); let t = null, col = null, satin = false;
    if (Array.isArray(spec)) { const img = await this.image(pick.p), [x0, y0, x1, y1] = spec, iw = img.width, ih = img.height, k = make(320, 320 * (y1 - y0) * ih / ((x1 - x0) * iw)); k.getContext('2d').drawImage(img, x0 * iw, y0 * ih, (x1 - x0) * iw, (y1 - y0) * ih, 0, 0, k.width, k.height); const d = k.getContext('2d').getImageData(0, 0, k.width, k.height), n = k.width * k.height, l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = (d.data[i * 4] + d.data[i * 4 + 1] + d.data[i * 4 + 2]) / 765; const b = box(l, k.width, k.height, 40); let m = 0; for (const v of l) m += v / n; for (let i = 0; i < n; i++) { const g = clamp(m / Math.max(0.1, b[i]), 0.6, 1.7); for (let q = 0; q < 3; q++) d.data[i * 4 + q] *= g; } t = this.wrap(d); }
    else { satin = spec.endsWith('~'); col = rgb(spec); }
    const g = this.bed, X0 = g.x0, Y0 = Math.max(0, this.head()), w = Math.min(W, g.x1 + 6) - X0, h = Math.min(H, g.y1 + 6) - Y0, im = new ImageData(w, h), D = im.data, sc = 1.35;
    for (let y = 0; y < h; y++) { const Y = (y + Y0 + 0.5 - cam.y) / cam.f, dn = Math.max(0.05, Y * cam.c + cam.s), [k, Z] = this.onBed(Y, dn); for (let i = 0; i < w; i++) { const mi = Math.min(mh - 1, (y + Y0) >> 1) * mw + Math.min(mw - 1, (i + X0) >> 1), al = a[mi]; if (al < 0.03) continue; const o = (y * w + i) * 4, s = ((y + Y0) * W + i + X0) * 4; let l = (0.3 * px[s] + 0.59 * px[s + 1] + 0.11 * px[s + 2]) / 255 / hi; l = satin ? 0.12 + Math.min(1.1, l) ** 1.6 * 0.86 : Math.min(1.08, l) ** 1.12; let q = col; if (t) { const X = (i + X0 + 0.5 - cam.x) / cam.f * k; let u = (X / sc + 40) % 2, v = (Z / (sc * t.h / t.w) + 40) % 2; if (u > 1) u = 2 - u; if (v > 1) v = 2 - v; const e = (Math.min(t.h - 1, v * t.h | 0) * t.w + Math.min(t.w - 1, u * t.w | 0)) * 4; q = [t.d[e], t.d[e + 1], t.d[e + 2]]; } const lift = satin ? 16 * smooth(0.96, 1.15, l) : 0; D[o] = q[0] * l + lift; D[o + 1] = q[1] * l + lift; D[o + 2] = q[2] * l + lift; D[o + 3] = 255 * al; } }
    const tmp = make(w, h); tmp.getContext('2d').putImageData(im, 0, 0); x.drawImage(tmp, X0, Y0); return c;
  }
  async draw_throw([pick]) {
    if (!this.bed || !this.anchor) return null; const { a, hi } = this.cloth(), { W, H, mw, mh, px, cam } = this, g = this.bed, t = this.wrap(fur(THROW[pick.p.h], 256, 4, 0.16)), c = make(W, H), x = c.getContext('2d'), X0 = g.x0, Y0 = g.y0, w = Math.min(W, g.x1 + 6) - X0, h = Math.min(H, g.y1 + 6) - Y0, im = new ImageData(w, h), D = im.data, z0 = this.anchor.z + 0.14, z1 = z0 + 0.6;
    for (let y = 0; y < h; y++) { const Y = (y + Y0 + 0.5 - cam.y) / cam.f, dn = Math.max(0.05, Y * cam.c + cam.s), [k, Z] = this.onBed(Y, dn); if (Z < z0 - 0.05 || Z > z1 + 0.05) continue; for (let i = 0; i < w; i++) { const mi = Math.min(mh - 1, (y + Y0) >> 1) * mw + Math.min(mw - 1, (i + X0) >> 1), X = (i + X0 - cam.x) / cam.f * k, wave = 0.018 * Math.sin(X * 7) + 0.01 * Math.sin(X * 19 + 1), e = Math.min(Z - z0 - wave, z1 + wave * 1.4 - Z), al = a[mi] * smooth(0, 0.008, e); if (al < 0.03) continue; const o = (y * w + i) * 4, s = ((y + Y0) * W + i + X0) * 4, l = (0.3 * px[s] + 0.59 * px[s + 1] + 0.11 * px[s + 2]) / 255 / hi, rib = 0.9 + 0.11 * Math.sin(X * 120 + Math.sin(Z * 60) * 0.9), q = ((Math.abs(Z * 170) | 0) % 256 * 256 + (Math.abs(X * 170 + 9000) | 0) % 256) * 4, f = Math.min(1.12, l ** 1.15) * rib * (0.74 + 0.26 * smooth(0, 0.05, e)); D[o] = t.d[q] * f; D[o + 1] = t.d[q + 1] * f; D[o + 2] = t.d[q + 2] * f; D[o + 3] = 255 * al; } }
    const tmp = make(w, h); tmp.getContext('2d').putImageData(im, 0, 0); x.shadowColor = 'rgba(20,14,10,.45)'; x.shadowBlur = W / 160; x.shadowOffsetY = W / 300; x.drawImage(tmp, X0, Y0); return c;
  }
}

const CSS = `.rm{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#fff;color:var(--color-ink,#11222c);font-family:var(--font-body,inherit);overflow:hidden}.rm::backdrop{background:#11222c}.rm [hidden]{display:none!important}.rm button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}.rm button:focus-visible,.rm select:focus-visible,.rm input:focus-visible{outline:2px solid var(--color-ink,#11222c);outline-offset:2px}.rm b,.rm h2,.rm strong{font-family:var(--font-heading,inherit)}
.rm-top{display:flex;align-items:center;gap:.5rem;height:3.25rem;padding:0 .75rem;border-bottom:1px solid #e6e2d8}.rm-top b{flex:1;font-size:1.0625rem}.rm-top button{min-width:2.75rem;height:2.75rem;display:inline-flex;align-items:center;justify-content:center}.rm-top svg{width:1.375rem;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.rm-new{font-size:.875rem;font-weight:700;text-decoration:underline;text-underline-offset:4px}
.rm-start{height:calc(100dvh - 3.25rem);overflow:auto;padding:1rem;display:flex;flex-direction:column;gap:.75rem;max-width:30rem;margin:auto;text-align:center}.rm-start:focus{outline:none}.rm-start h2{margin:.25rem 0 0;font-size:1.625rem;line-height:1.3}.rm-start p{margin:0;font-size:.9375rem;line-height:1.7}.rm-start small{font-size:.8125rem;color:#4a5963;line-height:1.6}
.rm-pair{position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:1rem;background:#eee}.rm-pair img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 62%}.rm-pair img+img{clip-path:inset(0 0 0 50%);animation:rm-wipe 7s ease-in-out infinite alternate}.rm-pair i{position:absolute;top:0;bottom:0;left:50%;width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 8px rgb(0 0 0/.4);animation:rm-line 7s ease-in-out infinite alternate}.rm-pair em{position:absolute;bottom:.625rem;padding:.125rem .75rem;border-radius:99px;background:rgb(17 34 44/.82);color:#fff;font-style:normal;font-size:.8125rem;font-weight:700}.rm-pair em:nth-of-type(1){right:.625rem}.rm-pair em:nth-of-type(2){left:.625rem}@keyframes rm-wipe{0%,12%{clip-path:inset(0 0 0 86%)}88%,to{clip-path:inset(0 0 0 14%)}}@keyframes rm-line{0%,12%{left:86%}88%,to{left:14%}}@media (prefers-reduced-motion:reduce){.rm-pair img+img,.rm-pair i{animation:none}}
.rm .rm-main{min-height:3.25rem;padding:0 1.25rem;border-radius:.75rem;background:var(--color-sun,#e8b94f);color:var(--color-ink,#11222c);font-weight:700;font-size:1.0625rem}.rm .rm-main:disabled{opacity:.55}.rm .rm-line{min-height:3.25rem;padding:0 1.25rem;border:1.5px solid var(--color-ink,#11222c);border-radius:.75rem;font-weight:700}
.rm-note{margin:.75rem 0 0;font-size:.8125rem;line-height:1.7;color:#4a5963}.rm-demo{display:grid;grid-template-columns:repeat(3,1fr);gap:.625rem;font-size:.875rem;font-weight:700}.rm-demo span{grid-column:1/-1;margin-top:.25rem}.rm-demo button{display:flex;flex-direction:column;gap:.375rem;align-items:center}.rm-demo img{width:100%;aspect-ratio:4/3;object-fit:cover;object-position:50% 60%;border-radius:.75rem}
.rm-work{height:calc(100dvh - 3.25rem);display:flex;flex-direction:column}.rm-stage{position:relative;flex:none;display:flex;justify-content:center;background:#11222c;min-height:12rem}.rm-stage canvas{display:block;max-width:100%;max-height:54dvh}.rm-shot{display:block;max-width:100%;max-height:58dvh;object-fit:contain}
.rm-wait{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.75rem;padding:1rem;background:rgb(17 34 44/.62);color:#fff;text-align:center}.rm-wait span{width:2.5rem;height:2.5rem;border:3px solid rgb(255 255 255/.35);border-top-color:var(--color-sun,#e8b94f);border-radius:50%;animation:rm-spin 1s linear infinite}@keyframes rm-spin{to{transform:rotate(1turn)}}.rm-wait u{width:min(15rem,70%);height:.375rem;border-radius:9px;background:rgb(255 255 255/.28);overflow:hidden}.rm-wait u i{display:block;height:100%;width:0;background:var(--color-sun,#e8b94f);transition:width .4s}.rm-wait button{min-height:2.75rem;font-size:.875rem;text-decoration:underline;text-underline-offset:4px}
.rm .rm-peek{position:absolute;top:.75rem;right:.75rem;min-height:2.75rem;padding:0 1rem;border-radius:99px;background:rgb(17 34 44/.82);color:#fff;font-size:.875rem;font-weight:700;min-width:4.5rem}.rm .rm-save{position:absolute;top:.75rem;left:.75rem;min-height:2.75rem;padding:0 1rem;border-radius:99px;background:rgb(17 34 44/.82);color:#fff;font-size:.875rem;font-weight:700}.rm-tip{position:absolute;bottom:.75rem;left:50%;transform:translateX(-50%);margin:0;width:max-content;max-width:88%;padding:.375rem .875rem;border-radius:99px;background:rgb(17 34 44/.86);color:#fff;font-size:.8125rem;text-align:center}
.rm-panel{flex:1;min-height:0;overflow:auto;padding:.75rem 1rem}.rm-looks{display:flex;gap:.5rem;overflow-x:auto;margin:0 -1rem;padding:0 1rem .125rem;scrollbar-width:none}.rm .rm-looks button{flex:none;display:inline-flex;align-items:center;gap:.5rem;min-height:2.75rem;padding:0 .875rem;border:1px solid #d9d4c7;border-radius:99px;font-size:.875rem;font-weight:700}.rm-looks i{width:1.125rem;height:1.125rem;border-radius:50%;box-shadow:inset 0 0 0 1px rgb(0 0 0/.12)}.rm .rm-looks [aria-pressed=true]{background:var(--color-ink,#11222c);border-color:var(--color-ink,#11222c);color:#fff}.rm-why{margin:.625rem 0;font-size:.875rem;line-height:1.6}
.rm-items{list-style:none;margin:0;padding:0}.rm-items li{display:grid;grid-template-columns:3.75rem 1fr auto;gap:.25rem .75rem;align-items:center;padding:.625rem 0;border-top:1px solid #ece8de}.rm-items li.off>:not(p){opacity:.4}.rm-items img{grid-row:1/3;width:3.75rem;height:3.75rem;object-fit:cover;border-radius:.625rem}.rm-items div{display:flex;flex-direction:column;gap:.125rem;min-width:0}.rm-items em{font-style:normal;font-size:.75rem;color:#4a5963}.rm-items .rm-near{color:#0b6b4f;font-weight:700}.rm-ship{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 .75rem;margin:0;font-size:.8125rem;line-height:1.5}.rm-ship button{min-height:2.25rem;font-size:.8125rem;font-weight:700;text-decoration:underline;text-underline-offset:4px}.rm-items b{font-size:.9375rem}.rm-items span{font-size:.8125rem;color:#3d4c55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rm-items select{font:inherit;font-size:.8125rem;min-height:2.25rem;max-width:100%;border:1px solid #cfc9ba;border-radius:.5rem;background:#fff;padding:0 .5rem}.rm-items strong{font-size:.9375rem;white-space:nowrap}.rm-items p{grid-column:2/4;margin:0;display:flex;gap:1.25rem}.rm-items p button{min-height:2.5rem;font-size:.875rem;font-weight:700;text-decoration:underline;text-underline-offset:4px}
.rm-foot{flex:none;display:grid;grid-template-columns:auto 1fr;gap:.625rem;padding:.75rem 1rem max(.75rem,env(safe-area-inset-bottom));border-top:1px solid #e6e2d8;background:#fff}.rm-foot .rm-main:only-child,.rm-foot [hidden]+.rm-main{grid-column:1/-1}.rm-foot .rm-line,.rm-foot .rm-main{padding:0 .75rem;font-size:.9375rem}
.rm-choose{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;background:#fff}.rm-choose ul{flex:1;overflow:auto;list-style:none;margin:0;padding:.75rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(6.5rem,1fr));gap:.75rem;align-content:start}.rm-choose li button{display:flex;flex-direction:column;gap:.25rem;width:100%;text-align:start;font-size:.8125rem;line-height:1.4}.rm-choose img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:.625rem}.rm-choose [aria-current] img{outline:3px solid var(--color-sun,#e8b94f)}.rm-choose svg{transform:none}
@media (min-width:60rem){.rm{width:min(72rem,96vw);height:min(50rem,94vh);margin:auto;border-radius:1rem}.rm-start{height:calc(100% - 3.25rem)}.rm-work{height:calc(100% - 3.25rem);display:grid;grid-template-columns:1.15fr 1fr;grid-template-rows:1fr auto}.rm-stage{grid-row:1/3;align-items:center}.rm-shot{max-height:calc(min(50rem,94vh) - 3.25rem)}}`;

let room;
export function open(options) { room ??= new Room(options); room.open(); return room; }
