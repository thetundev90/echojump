// What the iPhone app sells. Apple holds the real prices. Each id is a product in App Store Connect: the bundle id, a dot, then this id.
window.SHOP = {
  help: { one: 'hint', many: 'hints', start: 3 },   // start: how many a new player has
  plus: 'free with Plus',
  items: [
    { id: 'plus', once: true, name: 'Echo Jump Plus', note: 'One time. No banner or full-screen ads, and unlimited hints.' },
    { id: 'five', give: 5, name: '5 hints', note: 'Stuck? A white bell shows you every run of a level. A hint opens that level for good.' },
    { id: 'twenty', give: 20, name: '20 hints', note: 'One for every level.' }
  ]
};
