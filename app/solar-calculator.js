/** Works out panels, battery, inverter and charge controller from the devices a shopper wants to run. */
const SUN_HOURS = 5; // strong sun per day in the UAE, winter included
const KEEP = 0.75; // what is left after heat, dust and conversion
const INVERTER_KEEP = 0.9;
const MARGIN = 1.25;
const USABLE = { gel: 0.5, lithium: 0.8 }; // share of the battery that may be used

// watts, usual hours per day, and how many times its power a motor asks for when it starts
const DEVICES = {
  lamp: { watt: 10, hours: 5 },
  phone: { watt: 15, hours: 2, usb: true },
  laptop: { watt: 60, hours: 4 },
  fan: { watt: 50, hours: 8 },
  router: { watt: 12, hours: 24 },
  tv: { watt: 80, hours: 4 },
  camera: { watt: 8, hours: 24 },
  carfridge: { watt: 45, hours: 10, start: 1.5 },
  fridge: { watt: 150, hours: 8, start: 3 },
  ac: { watt: 1500, hours: 8, start: 2 },
  washer: { watt: 500, hours: 1, start: 2 },
  pump: { watt: 750, hours: 2, start: 3 },
  microwave: { watt: 1200, hours: 0.5 },
  coffee: { watt: 1000, hours: 0.5 },
};
const PLACES = {
  camp: { chem: 'gel', has: { lamp: [2, 4], phone: [2, 2] } },
  van: { chem: 'lithium', has: { lamp: [4, 5], phone: [2, 2], laptop: [1, 3], fan: [1, 8], carfridge: [1, 10] } },
  home: { chem: 'lithium', has: { lamp: [12, 6], fridge: [1, 8], ac: [1, 8], tv: [1, 5], router: [1, 24], laptop: [2, 5], washer: [1, 1] } },
  farm: { chem: 'lithium', has: { pump: [1, 4], lamp: [8, 6], camera: [4, 24], fan: [2, 8], fridge: [1, 8] } },
  outage: { chem: 'gel', has: { lamp: [5, 5], router: [1, 12], fan: [2, 6], phone: [3, 2], tv: [1, 3] } },
};
const HOURS = [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];
const SIZES = {
  inverter: [150, 300, 500, 1000, 1500, 2000, 3000, 5000, 6000, 8000, 10000, 12000, 15000, 20000],
  battery: [7, 12, 18, 24, 35, 50, 65, 80, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000],
  controller: [10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300],
};
// pieces this store sends, by supplier code
const SKU = {
  usb: 'CJJT126498701AZ',
  flex: 'CJSJ165602802BY',
  kit: 'CJJT139527101AZ',
  kitWithController: 'CJJT139527102BY',
  controller: (amps) => `CJJZJYJD00351-${amps}A`,
  inverter: { 150: 'CJXFLPJY00139-220V2.1A', 300: 'CJYD162624801AZ' },
};

// drawings: panel, battery, the five places and the device icons (Lucide, ISC licence)
const SPRITE = '<defs><linearGradient id="sc-cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a72a8"/><stop offset=".5" stop-color="#17385c"/><stop offset="1" stop-color="#0e2440"/></linearGradient></defs><symbol id="sc-panel" viewBox="0 0 64 46"><path d="M21 32v12M41 32v12M14 44.500h34" fill="none" stroke="#0b171f" stroke-width="2.400" stroke-linecap="round"/><path d="M14 3h48L50 33H2z" fill="url(#sc-cell)" stroke="#eef3f5" stroke-width="1.800" stroke-linejoin="round"/><path d="M26 3 14 33M38 3 26 33M50 3 38 33M8 18h48" fill="none" stroke="#cfe0ec" stroke-opacity=".6"/></symbol><symbol id="sc-battery" viewBox="0 0 34 40"><path d="M7 3h6v6H7zM21 3h6v6h-6z" fill="#0b171f"/><rect x="2" y="8" width="30" height="31" rx="3" fill="#122c38" stroke="#eef3f5" stroke-width="1.600"/><path d="m18.500 14-7 11h5l-1.500 9 8-12h-5.500z" fill="#e8b94f"/></symbol><symbol id="sc-camp" viewBox="0 0 110 72"><path d="M52 14 104 72H62z" fill="#0b171f"/><path d="M52 14 8 72h58z" fill="#1c3643"/><path d="M47 34 28 72h25z" fill="#ffd983"/><path d="M52 14l3-8" stroke="#0b171f" stroke-width="2.500" stroke-linecap="round"/></symbol><symbol id="sc-van" viewBox="0 0 110 72"><path d="M4 34c0-13 6-18 18-18h52c14 0 20 6 24 20l5 22H4z" fill="#1c3643"/><path d="M4 48h97l2 10H4z" fill="#0b171f"/><path d="M103 56h6" stroke="#0b171f" stroke-width="3" stroke-linecap="round"/><rect x="13" y="25" width="22" height="15" rx="3" fill="#ffd983"/><rect x="41" y="25" width="16" height="15" rx="3" fill="#ffd983"/><rect x="66" y="25" width="15" height="30" rx="2" fill="#0b171f"/><circle cx="46" cy="60" r="11" fill="#0b171f"/><circle cx="46" cy="60" r="4.500" fill="#b9c7cf"/></symbol><symbol id="sc-home" viewBox="0 0 110 72"><path d="M6 36h42v36H6z" fill="#0b171f"/><path d="M40 12h58v60H40z" fill="#1c3643"/><path d="M36 9h66v5H36z" fill="#0b171f"/><path d="M50 23h13v13H50zM76 23h13v13H76zM15 46h16v11H15zM78 48h11v11H78z" fill="#ffd983"/><path d="M54 48h13v24H54z" fill="#0b171f"/></symbol><symbol id="sc-farm" viewBox="0 0 110 72"><path d="M4 42h58v30H4z" fill="#1c3643"/><path d="M4 42v-6h8v3h8v-3h8v3h10v-3h8v3h8v-3h8v6z" fill="#0b171f"/><path d="M13 51h11v9H13zM31 51h11v9H31z" fill="#ffd983"/><path d="M48 51h9v21h-9z" fill="#0b171f"/><path d="M84 72c-3-16-3-28 1-42" fill="none" stroke="#0b171f" stroke-width="4" stroke-linecap="round"/><path d="M85 30c-7-9-15-9-21-3 8-1 14 0 21 3zm0 0c-3-10 2-17 9-20-2 7-4 13-9 20zm0 0c7-7 16-6 22 1-8-1-15-1-22-1zm0 0c-8 0-15 6-16 14 6-6 11-9 16-14zm0 0c8 2 13 8 13 16-5-7-9-11-13-16z" fill="#0b171f"/></symbol><symbol id="sc-outage" viewBox="0 0 110 72"><path d="M58 28h40v44H58z" fill="#0b171f"/><path d="M14 6h48v66H14z" fill="#1c3643"/><path d="M22 14h9v9h-9zM45 14h9v9h-9zM34 28h8v9h-8zM22 42h9v9h-9zM45 42h9v9h-9zM70 36h8v8h-8zM84 50h8v8h-8z" fill="#ffd983"/><path d="M34 14h8v9h-8zM22 28h9v9h-9zM45 28h9v9h-9zM34 42h8v9h-8zM22 56h9v9h-9zM45 56h9v9h-9zM84 36h8v8h-8zM70 50h8v8h-8z" fill="#0b171f" fill-opacity=".7"/></symbol><symbol id="sc-i-lamp" viewBox="0 0 24 24"><path d="M15 14c.2-1 .7-1.700 1.500-2.500 1-.9 1.500-2.200 1.500-3.500A6 6 0 0 0 6 8c0 1 .2 2.200 1.500 3.500.7.700 1.300 1.500 1.500 2.500M9 18h6M10 22h4"/></symbol><symbol id="sc-i-phone" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></symbol><symbol id="sc-i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.450H3.620a1 1 0 0 1-.9-1.450l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2zM20.054 15.987H3.946"/></symbol><symbol id="sc-i-router" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6.010 18H6M10.010 18H10M15 10v4M17.840 7.170a4 4 0 0 0-5.660 0M20.660 4.340a8 8 0 0 0-11.310 0"/></symbol><symbol id="sc-i-fan" viewBox="0 0 24 24"><path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.450a6.082 6.082 0 0 1 7.002-8.618l-1.450 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.450a6.082 6.082 0 0 1-7.002 8.618zM12 12v.01"/></symbol><symbol id="sc-i-tv" viewBox="0 0 24 24"><path d="m17 2-5 5-5-5"/><rect width="20" height="15" x="2" y="7" rx="2"/></symbol><symbol id="sc-i-camera" viewBox="0 0 24 24"><path d="M16.750 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.970M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.610 12.300a2.920 2.920 0 0 1-1.300-3.910L3.690 5.600a2.920 2.920 0 0 1 3.920-1.300zM2 19h3.760a2 2 0 0 0 1.800-1.100L9 15M2 21v-4M7 9h.01"/></symbol><symbol id="sc-i-carfridge" viewBox="0 0 24 24"><path d="m10 20-1.250-2.500L6 18M10 4 8.750 6.500 6 6M14 20l1.250-2.500L18 18M14 4l1.250 2.500L18 6M17 21l-3-6h-4M17 3l-3 6 1.500 3M2 12h6.500L10 9M20 10l-1.500 2 1.500 2M22 12h-6.500L14 15M4 10l1.500 2L4 14M7 21l3-6-1.500-3M7 3l3 6h4"/></symbol><symbol id="sc-i-fridge" viewBox="0 0 24 24"><path d="M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM5 10h14M15 7v6"/></symbol><symbol id="sc-i-ac" viewBox="0 0 24 24"><path d="M18 17.500a2.500 2.500 0 1 1-4 2.030V12M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 8h12M6.600 15.572A2 2 0 1 0 10 17v-5"/></symbol><symbol id="sc-i-washer" viewBox="0 0 24 24"><path d="M3 6h3M17 6h.01"/><rect width="18" height="20" x="3" y="2" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M12 18a2.500 2.500 0 0 0 0-5 2.500 2.500 0 0 1 0-5"/></symbol><symbol id="sc-i-pump" viewBox="0 0 24 24"><path d="M7 16.300c2.200 0 4-1.830 4-4.050 0-1.160-.57-2.260-1.710-3.190S7.290 6.750 7 5.300c-.29 1.450-1.140 2.840-2.290 3.760S3 11.100 3 12.250c0 2.220 1.800 4.050 4 4.050M12.560 6.600A11 11 0 0 0 14 3.020c.5 2.500 2 4.900 4 6.500s3 3.500 3 5.500a6.980 6.980 0 0 1-11.910 4.970"/></symbol><symbol id="sc-i-microwave" viewBox="0 0 24 24"><rect width="20" height="15" x="2" y="4" rx="2"/><rect width="8" height="7" x="6" y="8" rx="1"/><path d="M18 8v7M6 19v2M18 19v2"/></symbol><symbol id="sc-i-coffee" viewBox="0 0 24 24"><path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2"/></symbol><symbol id="sc-i-own" viewBox="0 0 24 24"><path d="M12 22v-5M15 8V2M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1zM9 8V2"/></symbol>';
const WORDS = {"watt":"واط","amp":"أمبير","amp_hour":"أمبير ساعة","volt":"فولت","panels":"ألواح","battery":"بطارية","inverter":"محوّل","controller":"منظّم شحن","empty":"أضف جهازاً واحداً لنبدأ الحساب.","hours":"ساعات التشغيل في اليوم","more":"زد","less":"أنقص","usage":"تستهلك أجهزتك {energy} في اليوم.","usage_need":"تحتاج {panels}، وبطارية {volts} فولت.","wh":"واط ساعة","kwh":"كيلوواط ساعة","error":"لم تُضف القطع. جرّب مرة أخرى.","wa_intro":"مرحباً، أريد عرض سعر لنظام شمسي:","own":"جهاز آخر","gel":"جل","lithium":"ليثيوم","battery_note":"البطارية لا تُشحن من الخارج. اشترها من محل قريب بهذه المواصفة:","big_note":"هذا الحجم يحتاج ألواحاً وبطاريات أكبر من المعروضة هنا. أرسل لنا الحساب ونرد عليك بالسعر.","lithium_warn":"منظّمات الشحن المعروضة هنا لبطاريات الجل. لليثيوم تحتاج منظّماً يدعمه.","parts_add":"أضف القطع إلى السلة","d_lamp":"إضاءة LED","d_phone":"شحن جوال","d_laptop":"لابتوب","d_router":"راوتر إنترنت","d_fan":"مروحة","d_tv":"تلفزيون","d_camera":"كاميرا مراقبة","d_carfridge":"ثلاجة سيارة","d_fridge":"ثلاجة بيت","d_ac":"مكيف 1.5 طن","d_washer":"غسالة","d_pump":"مضخة ماء","d_microwave":"مايكروويف","d_coffee":"ماكينة قهوة","dirham":"درهم"};

const sizeUp = (sizes, value) => sizes.find((size) => size >= value) ?? Math.ceil(value / 1000) * 1000;
const show = (number) => new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(number);

class SolarCalculator extends HTMLElement {
  connectedCallback() {
    this.words = WORDS;
    this.querySelector('.sc-defs').innerHTML = SPRITE;
    this.stock = new Map(JSON.parse(this.querySelector('[data-parts]').textContent).map((piece) => [piece.sku, piece]));
    this.items = new Map();
    this.ownCount = 0;
    this.place = 'camp';
    this.box = (name) => this.querySelector(`[data-${name}]`);
    this.addEventListener('click', this);
    this.addEventListener('change', this);
    this.addEventListener('submit', this);
    const header = document.querySelector('header');
    if (header && getComputedStyle(header).position === 'sticky') {
      this.watcher = new ResizeObserver(() => this.style.setProperty('--sc-top', `${header.offsetHeight}px`));
      this.watcher.observe(header);
    }
    this.#choosePlace('camp');
  }

  disconnectedCallback() {
    this.watcher?.disconnect();
  }

  handleEvent(event) {
    if (event.type === 'submit') return this.#addOwn(event);
    if (event.type === 'change') return this.#change(event.target);
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.place) {
      this.#choosePlace(button.dataset.place);
      this.#open(false);
    } else if (button.hasAttribute('data-start')) this.#open(true);
    else if (button.dataset.step) this.#step(button);
    else if (button.dataset.add) this.#addDevice(button.dataset.add);
    else if (button.hasAttribute('data-buy')) this.#buy(button);
  }

  #open(move) {
    const body = this.box('body');
    if (body.hidden) {
      body.hidden = false;
      this.box('foot').hidden = true;
      this.box('start').setAttribute('aria-expanded', 'true');
    }
    if (move) this.box('first').focus({ preventScroll: true });
  }

  #choosePlace(place) {
    const plan = PLACES[place];
    this.place = place;
    this.items = new Map(Object.entries(plan.has).map(([key, [count, hours]]) => [key, { ...DEVICES[key], name: this.words[`d_${key}`], icon: key, count, hours }]));
    for (const button of this.querySelectorAll('[data-place]')) button.setAttribute('aria-pressed', String(button.dataset.place === place));
    this.querySelector(`[name="sc-chem"][value="${plan.chem}"]`).checked = true;
    this.querySelector('[name="sc-nights"][value="1"]').checked = true;
    this.#drawList();
    this.#update();
  }

  #addDevice(key) {
    if (key === 'own') {
      const form = this.box('own');
      form.hidden = !form.hidden;
      this.querySelector('[data-add="own"]').setAttribute('aria-expanded', String(!form.hidden));
      if (!form.hidden) form.elements.name.focus();
      return;
    }
    this.items.set(key, { ...DEVICES[key], name: this.words[`d_${key}`], icon: key, count: 1 });
    this.#drawList();
    this.#update();
    this.querySelector(`[data-key="${key}"] [data-step="1"]`)?.focus({ preventScroll: true });
  }

  #addOwn(event) {
    event.preventDefault();
    const form = event.target;
    const watt = Math.round(Number(form.elements.watt.value));
    if (!(watt > 0)) return;
    this.ownCount += 1;
    const title = form.elements.name.value.trim();
    this.items.set(`own-${this.ownCount}`, { watt, hours: 4, name: title ? title : this.words.own, icon: 'own', count: 1 });
    form.reset();
    form.hidden = true;
    this.#drawList();
    this.#update();
  }

  #step(button) {
    const row = button.closest('[data-key]');
    const item = this.items.get(row.dataset.key);
    item.count = Math.min(item.count + Number(button.dataset.step), 200);
    if (item.count < 1) {
      this.items.delete(row.dataset.key);
      this.#drawList();
      this.box('first').focus({ preventScroll: true });
    } else row.querySelector('output').textContent = item.count;
    this.#update();
  }

  #change(field) {
    const row = field.closest('[data-key]');
    if (row) this.items.get(row.dataset.key).hours = Number(field.value);
    this.#update();
  }

  #hoursText(hours) {
    if (hours === 0.5) return 'نصف ساعة';
    if (hours === 1) return 'ساعة';
    if (hours === 2) return 'ساعتان';
    return `${hours} ${hours <= 10 ? 'ساعات' : 'ساعة'}`;
  }

  #panelsText({ panels, count, size }) {
    const { words } = this;
    const total = `ألواحاً بقدرة ${show(panels)} ${words.watt}`;
    if (panels <= 120) return total;
    const some = count === 1 ? 'لوح واحد' : count === 2 ? 'لوحان' : `${count} ${count <= 10 ? 'ألواح' : 'لوحاً'}`;
    return `${total} (${some} من ${size} ${words.watt})`;
  }

  #icon(name) {
    const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#sc-${name}`);
    box.setAttribute('aria-hidden', 'true');
    box.append(use);
    return box;
  }

  #make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  #drawList() {
    const rows = [...this.items].map(([key, item]) => {
      const row = this.#make('li', 'sc-row');
      row.dataset.key = key;
      const icon = this.#make('span', 'sc-ico');
      icon.append(this.#icon(`i-${item.icon}`));
      const name = this.#make('div', 'sc-name');
      const title = this.#make('span', '', `${item.name} `);
      title.append(this.#make('small', '', `${show(item.watt)} ${this.words.watt}`));
      const hours = this.#make('label', 'sc-hours');
      const select = this.#make('select');
      select.setAttribute('aria-label', `${this.words.hours}: ${item.name}`);
      for (const value of HOURS) {
        const option = this.#make('option', '', this.#hoursText(value));
        option.value = value;
        option.selected = value === item.hours;
        select.append(option);
      }
      hours.append(select);
      name.append(title, hours);
      const step = this.#make('div', 'sc-step');
      const more = this.#make('button', '', '+');
      const less = this.#make('button', '', '−');
      for (const [button, change, word] of [[more, 1, 'more'], [less, -1, 'less']]) {
        button.type = 'button';
        button.dataset.step = change;
        button.setAttribute('aria-label', `${this.words[word]} ${item.name}`);
      }
      step.append(more, this.#make('output', '', item.count), less);
      row.append(icon, name, step);
      return row;
    });
    this.box('list').replaceChildren(...rows);
    const chips = [...Object.keys(DEVICES).filter((key) => !this.items.has(key)), 'own'].map((key) => {
      const chip = this.#make('button', 'sc-chip');
      chip.type = 'button';
      chip.dataset.add = key;
      chip.append(this.#icon(`i-${key}`), key === 'own' ? this.words.own : this.words[`d_${key}`]);
      if (key === 'own') chip.setAttribute('aria-expanded', String(!this.box('own').hidden));
      return chip;
    });
    this.box('chips').replaceChildren(...chips);
  }

  #solve() {
    const items = [...this.items.values()];
    const nights = Number(this.querySelector('[name="sc-nights"]:checked').value);
    const chem = this.querySelector('[name="sc-chem"]:checked').value;
    const energy = items.reduce((sum, item) => sum + item.count * item.watt * item.hours, 0);
    const load = items.reduce((sum, item) => sum + item.count * item.watt, 0);
    const jump = Math.max(0, ...items.map((item) => item.watt * ((item.start ?? 1) - 1)));
    const raw = energy / (SUN_HOURS * KEEP);
    const round = raw <= 200 ? 10 : raw <= 1000 ? 50 : 100;
    const panels = Math.ceil(raw / round) * round;
    const inverter = load ? sizeUp(SIZES.inverter, Math.max(load * MARGIN, (load + jump) / 2)) : 0;
    const volts = inverter <= 1000 && panels <= 600 ? 12 : inverter <= 3000 && panels <= 2500 ? 24 : 48;
    const battery = energy ? sizeUp(SIZES.battery, (energy * nights) / (volts * USABLE[chem] * INVERTER_KEEP)) : 0;
    const controller = panels ? sizeUp(SIZES.controller, (panels / volts) * MARGIN) : 0;
    const size = panels <= 30 ? 30 : panels <= 120 ? 40 : panels <= 600 ? 100 : 550;
    const onlyUsb = items.length > 0 && items.every((item) => item.usb) && energy <= 60;
    return { items, energy, load, panels, inverter, volts, battery, controller, chem, size, count: Math.ceil(panels / size), onlyUsb };
  }

  /** Pieces of this store for a small system, or `whole: false` when it needs a quote. */
  #pick(plan) {
    const pieces = [];
    const add = (sku, quantity = 1) => {
      const piece = this.stock.get(sku);
      if (piece) pieces.push({ ...piece, quantity });
      return Boolean(piece);
    };
    if (!plan.items.length) return { pieces, whole: true };
    if (plan.onlyUsb) return { pieces, whole: add(SKU.usb) };
    let whole = plan.panels <= 120 && plan.inverter <= 300;
    if (!whole) return { pieces, whole };
    if (plan.panels <= 30) whole = add(SKU.flex);
    else if (plan.panels <= 40) whole = add(SKU.kitWithController);
    else {
      whole = add(SKU.kit, plan.count);
      if (plan.chem === 'gel') whole = add(SKU.controller(plan.controller)) && whole;
    }
    whole = add(SKU.inverter[plan.inverter]) && whole;
    return { pieces, whole };
  }

  #update() {
    const plan = this.#solve();
    const { words } = this;
    for (const key of ['panels', 'battery', 'inverter', 'controller']) this.#count(this.querySelector(`[data-out="${key}"]`), plan.onlyUsb && key !== 'panels' ? 0 : plan[key]);

    const energy = plan.energy >= 10000 ? `${show(plan.energy / 1000)} ${words.kwh}` : `${show(plan.energy)} ${words.wh}`;
    const usage = words.usage.replace('{energy}', energy);
    const need = words.usage_need.replace('{panels}', this.#panelsText(plan)).replace('{volts}', plan.volts);
    this.box('say').textContent = !plan.items.length ? words.empty : plan.onlyUsb ? usage : `${usage} ${need}`;

    this.#drawField(plan);
    this.#drawShop(plan);
    this.#quote(plan, energy);
  }

  #count(output, value) {
    const from = Number(output.dataset.value ?? 0);
    const moves = from !== value && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    output.dataset.value = value;
    cancelAnimationFrame(output.frame);
    if (!moves) {
      output.textContent = show(value);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const done = Math.min(Math.max((now - start) / 420, 0), 1);
      output.textContent = show(Math.round(from + (value - from) * (1 - (1 - done) ** 3)));
      if (done < 1) output.frame = requestAnimationFrame(tick);
    };
    output.frame = requestAnimationFrame(tick);
  }

  #drawField(plan) {
    const field = this.box('panels');
    const drawn = Math.min(plan.count, 15);
    field.style.setProperty('--w', drawn <= 2 ? 80 : drawn <= 4 ? 58 : drawn <= 8 ? 45 : 36);
    const stored = plan.onlyUsb ? 0 : plan.battery;
    const cells = [0, 100, 250].filter((limit) => stored > limit).length;
    for (const [box, name, wanted] of [[field, 'panel', drawn], [this.box('batteries'), 'battery', cells]]) {
      while (box.childElementCount > wanted) box.lastElementChild.remove();
      while (box.childElementCount < wanted) {
        const icon = this.#icon(name);
        icon.style.setProperty('--i', box.childElementCount);
        box.append(icon);
      }
    }
    const scene = this.box('scene');
    if (scene.dataset.now !== this.place) {
      scene.dataset.now = this.place;
      scene.firstElementChild.setAttribute('href', `#sc-${this.place}`);
    }
    // from a phone charger (0) to a whole house (1)
    this.style.setProperty('--climb', Math.min(Math.max(Math.log10(Math.max(plan.panels, 10) / 10) / 2.7, 0), 1).toFixed(3));
  }

  #drawShop(plan) {
    const { words } = this;
    const { pieces, whole } = this.#pick(plan);
    this.box('result').hidden = !plan.items.length;
    this.box('shop').hidden = !pieces.length;
    this.box('shelf').replaceChildren(
      ...pieces.map((piece) => {
        const line = this.#make('li');
        const link = this.#make('a', 'sc-part');
        link.href = piece.url;
        const picture = this.#make('img');
        picture.src = piece.image;
        picture.alt = '';
        picture.width = 64;
        picture.height = 64;
        picture.loading = 'lazy';
        const text = this.#make('span');
        text.append(this.#make('b', '', piece.title));
        const extra = [piece.piece, piece.quantity > 1 ? `العدد ${piece.quantity}` : ''].filter(Boolean).join('، ');
        if (extra) text.append(this.#make('small', '', extra));
        const price = this.#make('strong', '', `${show(piece.aed * piece.quantity)} `);
        price.append(this.#make('small', '', words.dirham));
        link.append(picture, text, price);
        line.append(link);
        return line;
      }),
    );
    const buy = this.box('buy');
    buy.disabled = false;
    buy.textContent = `${words.parts_add}، ${show(pieces.reduce((sum, piece) => sum + piece.aed * piece.quantity, 0))} ${words.dirham}`;
    this.pieces = pieces;
    const notes = [];
    if (!whole) notes.push(words.big_note);
    else if (!plan.onlyUsb && plan.items.length) {
      notes.push(`${words.battery_note} ${plan.volts} ${words.volt}، ${show(plan.battery)} ${words.amp_hour}، ${words[plan.chem]}.`);
      if (plan.chem === 'lithium') notes.push(words.lithium_warn);
    }
    this.box('note').textContent = notes.join(' ');
    this.box('quote').classList.toggle('sc-dark', !whole);
  }

  #quote(plan, energy) {
    const { words } = this;
    const lines = [
      words.wa_intro,
      `${words.panels}: ${show(plan.panels)} ${words.watt} (${plan.count} × ${plan.size})`,
      `${words.battery}: ${show(plan.battery)} ${words.amp_hour}، ${plan.volts} ${words.volt}، ${words[plan.chem]}`,
      `${words.inverter}: ${show(plan.inverter)} ${words.watt}`,
      `${words.controller}: ${show(plan.controller)} ${words.amp}`,
      ...plan.items.map((item) => `- ${item.name} × ${item.count}، ${this.#hoursText(item.hours)}`),
      energy,
    ];
    this.box('quote').href = `https://wa.me/${this.dataset.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  async #buy(button) {
    button.disabled = true;
    try {
      const answer = await fetch(`${this.dataset.addUrl}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: this.pieces.map(({ id, quantity }) => ({ id, quantity })) }),
      });
      if (!answer.ok) throw new Error(String(answer.status));
      window.location.assign(this.dataset.cartUrl);
    } catch {
      button.disabled = false;
      this.box('note').textContent = this.words.error;
    }
  }
}
customElements.define('s-solar-calculator', SolarCalculator);
