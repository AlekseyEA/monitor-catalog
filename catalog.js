// Цены и состав каталога зафиксированы в «02 — Каталог мониторов DNS.md».
const curvedMsi = {
  diagonal: '27″', matrix: 'Rapid VA, изогнутая 1500R', resolution: '2560 × 1440',
  refresh: 180, dpMode: '180 Гц', inputs: 'DisplayPort 1.4, 2 × HDMI 2.0b',
  mount: '100 × 100 мм',
};

const monitors = [
  {
    id: 'aoc-24b36h', name: 'AOC 24B36H', price: 7499,
    diagonal: '23,8″', matrix: 'IPS', resolution: '1920 × 1080',
    refresh: 120, dpMode: null, inputs: 'HDMI, VGA',
    mount: '100 × 100 мм', stand: 'Наклон',
  },
  {
    id: 'xiaomi-a27qi', name: 'Xiaomi A27Qi 2026', price: 13399,
    diagonal: '27″', matrix: 'IPS', resolution: '2560 × 1440',
    refresh: 120, dpMode: 'Предел экрана — 120 Гц', inputs: 'DisplayPort 1.4, HDMI 2.0',
    mount: '75 × 75 мм', stand: 'Наклон',
  },
  {
    id: 'xiaomi-g27qi', name: 'Xiaomi G27Qi 2026', price: 15199,
    diagonal: '27″', matrix: 'Fast IPS', resolution: '2560 × 1440',
    refresh: 200, dpMode: '200 Гц', inputs: '2 × DisplayPort 1.4, 2 × HDMI 2.0',
    mount: '75 × 75 мм', stand: 'Наклон',
  },
  {
    id: 'philips-27m2n3500pf', name: 'Philips 27M2N3500PF', price: 15599,
    diagonal: '27″', matrix: 'Fast IPS', resolution: '2560 × 1440',
    refresh: 260, dpMode: '240 Гц, с разгоном до 260 Гц', inputs: 'DisplayPort 1.4, 2 × HDMI 2.0',
    mount: '100 × 100 мм', stand: 'Наклон',
  },
  {
    ...curvedMsi, id: 'msi-27cq6f', name: 'MSI MAG 27CQ6F', price: 18199,
    stand: 'Наклон',
  },
  {
    ...curvedMsi, id: 'msi-27cq6pf', name: 'MSI MAG 27CQ6PF', price: 18599,
    stand: 'Наклон, регулировка высоты на 130 мм, поворот в стороны',
  },
  {
    id: 'msi-274qf-x24', name: 'MSI MAG 274QF X24', price: 19199,
    diagonal: '27″', matrix: 'Rapid IPS', resolution: '2560 × 1440',
    refresh: 240, dpMode: '240 Гц', inputs: 'DisplayPort 1.4a, 2 × HDMI 2.0b',
    mount: '100 × 100 мм', stand: 'Наклон',
  },
  {
    id: 'samsung-g50sf', name: 'Samsung Odyssey OLED G5 G50SF S27FG502SI', price: 37299,
    diagonal: '27″', matrix: 'QD-OLED', resolution: '2560 × 1440',
    refresh: 180, dpMode: '180 Гц', inputs: 'DisplayPort 1.2, HDMI 2.0',
    mount: '100 × 100 мм', stand: 'Наклон',
  },
];
