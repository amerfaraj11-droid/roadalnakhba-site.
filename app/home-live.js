/* Front page: moving wall, surprise box, pocket-money shelf and the endless feed. */
const base = window.Shopify?.routes?.root ?? '/';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const rand = (n) => Math.floor(Math.random() * n);
const mix = (list) => {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = rand(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

/* One page of a section: only its grid when the theme can send that, the whole page otherwise. */
async function tilesOf(handle, page) {
  const url = new URL(`${base}collections/${handle}`, location.origin);
  if (page > 1) url.searchParams.set('page', String(page));
  let text = '';
  try {
    const { partials } = await import('@shopify/partial-rendering');
    const part = await partials.fetch('collection-grid', { url: url.toString() });
    text = typeof part === 'string' ? part : '';
  } catch {
    text = '';
  }
  if (!text.includes('product-grid')) {
    const answer = await fetch(url, { credentials: 'same-origin' });
    if (!answer.ok) throw new Error(String(answer.status));
    text = await answer.text();
  }
  const doc = new DOMParser().parseFromString(text, 'text/html');
  const roots = [doc, ...[...doc.querySelectorAll('template')].map((t) => t.content)];
  const grid = roots.map((r) => r.querySelector('#product-grid')).find(Boolean);
  return [...(grid?.children ?? [])].map((li) => {
    li.querySelectorAll('img').forEach((img) => {
      img.setAttribute('loading', 'lazy');
      img.removeAttribute('fetchpriority');
    });
    return document.importNode(li, true);
  });
}

const keyOf = (node) => (node.querySelector('a[href*="/products/"]')?.getAttribute('href') ?? '').split('?')[0].split('/products/').pop();

/* What the surprise box needs from a product tile of the grid. */
function readTile(li) {
  const link = li.querySelector('a[href*="/products/"]');
  const picture = li.querySelector('img');
  if (!link || !picture) return null;
  const large = (picture.getAttribute('srcset') ?? '').split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean).pop();
  return {
    url: link.getAttribute('href'),
    title: li.querySelector('h3')?.textContent.trim() ?? '',
    cost: li.querySelector('h3 ~ div p')?.innerHTML ?? '',
    src: large ?? picture.src,
  };
}

class HomeWall extends HTMLElement {
  connectedCallback() {
    this.runs = [...this.querySelectorAll('.hl-run')];
    this.box = this.querySelector('dialog');
    this.count = 0;
    this.seen = new Set();
    this.pool = [...this.querySelectorAll('.hl-run > .hl-tile:not([aria-hidden])')].map((tile) => ({
      url: tile.getAttribute('href'),
      title: tile.dataset.title,
      cost: tile.querySelector('.hl-tag')?.innerHTML ?? '',
      src: tile.dataset.large,
    }));
    mix(this.pool);
    this.querySelectorAll('.hl-col').forEach((col) => {
      if (col.offsetParent) col.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
    });
    this.addEventListener('click', this);
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-surprise]')) this.surprise();
    });
    this.box?.addEventListener('click', (event) => {
      if (event.target === this.box) this.box.close();
    });
    let from = null;
    const photo = this.box?.querySelector('.hl-photo');
    photo?.addEventListener('touchstart', (event) => { from = event.touches[0].clientX; }, { passive: true });
    photo?.addEventListener('touchend', (event) => {
      if (from !== null && Math.abs(event.changedTouches[0].clientX - from) > 48) this.next();
      from = null;
    }, { passive: true });
    new IntersectionObserver(([entry]) => this.classList.toggle('hl-away', !entry.isIntersecting)).observe(this);
  }

  handleEvent(event) {
    const hit = event.target.closest('[data-stop], [data-again], [data-close]');
    if (!hit) return;
    if (hit.matches('[data-stop]')) {
      const stopped = this.classList.toggle('hl-still');
      hit.setAttribute('aria-pressed', String(stopped));
    } else if (hit.matches('[data-again]')) this.next();
    else this.box.close();
  }

  speed(rate) {
    this.runs.forEach((run) => run.getAnimations().forEach((move) => { move.playbackRate = rate; }));
  }

  async surprise() {
    if (!this.box || this.box.open) return;
    this.more();
    if (!calm.matches && !this.classList.contains('hl-still') && this.getBoundingClientRect().bottom > 80) {
      this.speed(14);
      await new Promise((done) => { setTimeout(done, 520); });
      this.speed(1);
    }
    this.next();
    this.box.showModal();
  }

  next() {
    const left = this.pool.filter((item) => !this.seen.has(item.url));
    const item = left[0] ?? this.pool[rand(this.pool.length)];
    if (!item) return;
    this.seen.add(item.url);
    this.count += 1;
    const box = this.box;
    const picture = box.querySelector('.hl-photo img');
    picture.classList.remove('hl-flip');
    picture.src = item.src;
    picture.alt = item.title;
    void picture.offsetWidth;
    picture.classList.add('hl-flip');
    box.querySelector('[data-title]').textContent = item.title;
    box.querySelector('[data-cost]').innerHTML = item.cost;
    box.querySelector('[data-count]').textContent = `${this.dataset.count} ${this.count}`;
    box.querySelectorAll('[data-open]').forEach((link) => { link.href = item.url; });
    if (left[1]) new Image().src = left[1].src;
    if (left.length < 8) this.more();
  }

  /* More finds for the box, from a random page of a random section. */
  async more() {
    if (this.busy) return;
    this.busy = true;
    try {
      const [handle, pages] = this.dataset.pool.split(' ')[rand(this.dataset.pool.split(' ').length)].split(':');
      const tiles = await tilesOf(handle, 1 + rand(Number(pages)));
      const known = new Set(this.pool.map((item) => item.url.split('?')[0]));
      this.pool.push(...mix(tiles.map(readTile).filter((item) => item && !known.has(item.url.split('?')[0]))));
    } catch {
      /* the box keeps working with what it has */
    }
    this.busy = false;
  }
}

class PocketShelf extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', (event) => {
      const pick = event.target.closest('[data-pick]');
      if (!pick) return;
      this.querySelectorAll('[data-pick]').forEach((button) => button.setAttribute('aria-pressed', String(button === pick)));
      this.querySelectorAll('[data-goods]').forEach((list) => {
        const on = list.dataset.goods === pick.dataset.pick;
        list.hidden = !on;
        if (on) {
          list.scrollLeft = 0;
          [...list.children].forEach((li, i) => {
            li.classList.remove('hl-new');
            void li.offsetWidth;
            li.style.setProperty('--n', i);
            li.classList.add('hl-new');
          });
        }
      });
    });
  }
}

class EndlessFeed extends HTMLElement {
  connectedCallback() {
    this.grid = this.querySelector('[data-grid]');
    this.end = this.querySelector('[data-end]');
    this.tabs = [...this.querySelectorAll('[data-tab]')];
    this.breaks = [...(this.querySelector('template')?.content.children ?? [])];
    this.shelves = new Map(this.tabs.filter((tab) => tab.dataset.pages).map((tab) => [tab.dataset.tab, { left: mix(range(Number(tab.dataset.pages))), ready: [] }]));
    this.first = [...this.grid.children];
    this.start('');
    const header = document.querySelector('[data-site-header], body > header, header');
    if (header && /sticky|fixed/.test(getComputedStyle(header).position)) this.style.setProperty('--hl-top', `${header.offsetHeight}px`);
    this.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-tab]');
      if (tab) {
        this.tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
        this.start(tab.dataset.tab);
        const top = this.getBoundingClientRect().top + scrollY - 80;
        if (scrollY > top) scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
        this.load();
      } else if (event.target.closest('[data-more]')) {
        this.auto = 3;
        this.load();
      }
    });
    this.eye = new IntersectionObserver(([entry]) => {
      this.near = entry.isIntersecting;
      if (this.near && this.auto > 0) this.load();
    }, { rootMargin: '1100px 0px' });
    this.eye.observe(this.end);
  }

  /* '' is the mixed feed; any other value is one section. */
  start(tab) {
    this.tab = tab;
    this.run = (this.run ?? 0) + 1;
    this.batch = 0;
    this.auto = 4;
    this.shown = new Set();
    if (tab === '') {
      this.grid.replaceChildren(...this.first);
      this.first.forEach((li) => this.shown.add(keyOf(li)));
    } else {
      this.grid.replaceChildren();
      const shelf = this.shelves.get(tab);
      shelf.left = mix(range(Number(this.tabs.find((t) => t.dataset.tab === tab).dataset.pages)));
      shelf.ready = [];
    }
    this.mark('idle');
  }

  mark(state) {
    this.end.dataset.state = state;
    this.end.querySelector('[data-wait]').hidden = state !== 'busy';
    this.end.querySelector('[data-more]').hidden = state !== 'ask' && state !== 'error';
    this.end.querySelector('[data-oops]').hidden = state !== 'error';
  }

  async fill(handle) {
    const shelf = this.shelves.get(handle);
    if (!shelf || shelf.ready.length > 11 || !shelf.left.length) return;
    const page = shelf.left.shift();
    try {
      shelf.ready.push(...mix(await tilesOf(handle, page)));
    } catch (error) {
      shelf.left.push(page);
      throw error;
    }
  }

  async load() {
    if (this.busy) return;
    this.busy = true;
    const run = this.run;
    this.mark('busy');
    try {
      const alive = [...this.shelves.keys()].filter((h) => this.shelves.get(h).left.length || this.shelves.get(h).ready.length);
      const from = this.tab === '' ? mix(alive).slice(0, 3) : [this.tab];
      await Promise.all(from.map((handle) => this.fill(handle)));
      if (run !== this.run) return;
      const fresh = [];
      let empty = 0;
      for (let i = 0; fresh.length < 24 && empty < from.length; i += 1) {
        const ready = this.shelves.get(from[i % from.length]).ready;
        const li = ready.shift();
        if (!li) {
          empty += 1;
          continue;
        }
        empty = 0;
        const key = keyOf(li);
        if (!key || this.shown.has(key)) continue;
        this.shown.add(key);
        fresh.push(li);
      }
      const more = [...this.shelves.entries()].some(([h, s]) => (this.tab === '' || h === this.tab) && (s.left.length || s.ready.length));
      fresh.forEach((li, i) => {
        li.style.setProperty('--n', i);
        li.classList.add('hl-new');
      });
      if (this.batch > 0 || this.tab === '') {
        const card = this.breaks[this.batch % Math.max(this.breaks.length, 1)];
        if (card && fresh.length > 11) this.grid.append(card.cloneNode(true));
      }
      this.grid.append(...fresh);
      this.batch += 1;
      this.auto -= 1;
      if (!more) this.mark('done');
      else this.mark(this.auto > 0 ? 'idle' : 'ask');
    } catch {
      if (run === this.run) {
        this.auto = 0;
        this.mark('error');
      }
    } finally {
      this.busy = false;
      if (run !== this.run) this.load();
      else if (this.near && this.auto > 0 && this.end.dataset.state === 'idle') requestAnimationFrame(() => {
        if (this.end.getBoundingClientRect().top < innerHeight + 1100) this.load();
      });
    }
  }
}

/* Snow of the season. The snowflake button of the season bar stops it and starts it again. */
function snow() {
  const root = document.documentElement;
  if (!document.body.classList.contains('season') || calm.matches) return;
  const sky = document.createElement('canvas');
  const pen = sky.getContext('2d');
  if (!pen) return;
  sky.className = 'hl-snow';
  sky.setAttribute('aria-hidden', 'true');
  document.body.append(sky);

  /* Two stamps: a soft puff out of focus, and a crystal with six arms. No small crisp dots:
     beside Arabic letters they would read as extra points. */
  const stamp = (size, draw) => {
    const s = document.createElement('canvas');
    s.width = size;
    s.height = size;
    const p = s.getContext('2d');
    p.translate(size / 2, size / 2);
    draw(p, size / 2);
    return s;
  };
  const puff = stamp(64, (p, r) => {
    const glow = p.createRadialGradient(0, 0, 0, 0, 0, r);
    glow.addColorStop(0, 'rgba(236,245,252,1)');
    glow.addColorStop(0.35, 'rgba(228,240,250,.85)');
    glow.addColorStop(0.7, 'rgba(208,226,241,.36)');
    glow.addColorStop(1, 'rgba(200,220,238,0)');
    p.fillStyle = glow;
    p.fillRect(-r, -r, r * 2, r * 2);
  });
  const crystal = stamp(96, (p, r) => {
    const arm = () => {
      p.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        const at = (d, t) => [Math.cos(a + t) * d * r, Math.sin(a + t) * d * r];
        p.moveTo(0, 0);
        p.lineTo(...at(0.86, 0));
        p.moveTo(...at(0.52, 0));
        p.lineTo(...at(0.74, 0.3));
        p.moveTo(...at(0.52, 0));
        p.lineTo(...at(0.74, -0.3));
      }
      p.stroke();
    };
    p.lineCap = 'round';
    p.strokeStyle = 'rgba(150,186,214,.7)';
    p.lineWidth = 9;
    arm();
    p.strokeStyle = 'rgba(255,255,255,1)';
    p.lineWidth = 5;
    arm();
  });

  let wide = 0;
  let high = 0;
  let scale = 1;
  let flakes = [];
  const fresh = (anywhere) => {
    const deep = Math.random();
    const cut = Math.random() < 0.45;
    return {
      cut,
      x: Math.random() * wide,
      y: anywhere ? Math.random() * high : -24,
      size: cut ? 13 + deep * 13 : 14 + deep * 14,
      fall: 20 + deep * 34,
      sway: 8 + Math.random() * 16,
      beat: 0.4 + Math.random() * 0.7,
      at: Math.random() * 6.28,
      turn: (Math.random() - 0.5) * 0.7,
      deep,
    };
  };
  const fit = () => {
    if (innerWidth === wide && Math.abs(innerHeight - high) < 120) return;
    wide = innerWidth;
    high = innerHeight;
    scale = Math.min(devicePixelRatio || 1, 2);
    sky.width = wide * scale;
    sky.height = high * scale;
    const many = Math.round(Math.min(60, Math.max(24, (wide * high) / 16000)));
    flakes = Array.from({ length: many }, () => fresh(true));
  };
  fit();
  addEventListener('resize', fit, { passive: true });

  let last = 0;
  let turn = 0;
  let from = scrollY;
  const began = performance.now();
  const paint = (now) => {
    turn = requestAnimationFrame(paint);
    if (now - last < 30) return;
    const step = Math.min(now - last, 60) / 1000;
    last = now;
    const moved = scrollY - from;
    from = scrollY;
    /* Thick at the top of the page, thin beside the goods, and calmer after a while. */
    const down = scrollY / high;
    const share = (down < 0.7 ? 1 : down < 1.5 ? 0.5 : 0.22) * (now - began > 40000 ? 0.65 : 1);
    const many = Math.ceil(flakes.length * share);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, wide, high);
    flakes.forEach((f, i) => {
      if (f.gone) {
        if (i >= many) return;
        Object.assign(f, fresh(false), { gone: false });
      }
      f.at += step * f.beat;
      f.y += f.fall * step - moved * (0.1 + f.deep * 0.25);
      f.x += Math.sin(f.at) * f.sway * step + 5 * step;
      if (f.y > high + 24 || f.y < -160) f.gone = true;
      if (f.x > wide + 24) f.x = -24;
      pen.save();
      pen.translate(f.x, f.y);
      pen.rotate(f.at * f.turn);
      pen.globalAlpha = f.cut ? 0.6 + f.deep * 0.35 : 0.3 + f.deep * 0.3;
      pen.drawImage(f.cut ? crystal : puff, -f.size / 2, -f.size / 2, f.size, f.size);
      pen.restore();
    });
  };
  const obey = () => {
    const on = !root.hasAttribute('data-season-still');
    sky.toggleAttribute('data-on', on);
    cancelAnimationFrame(turn);
    clearTimeout(sky.rest);
    if (on) turn = requestAnimationFrame(paint);
    else sky.rest = setTimeout(() => pen.clearRect(0, 0, wide, high), 700);
  };
  new MutationObserver(obey).observe(root, { attributes: true, attributeFilter: ['data-season-still'] });
  obey();
}

customElements.define('s-home-wall', HomeWall);
customElements.define('s-pocket-shelf', PocketShelf);
customElements.define('s-endless-feed', EndlessFeed);
snow();
