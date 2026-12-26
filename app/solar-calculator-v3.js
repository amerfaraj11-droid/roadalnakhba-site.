/** Works out panels, battery and inverter for a place, and builds the system from the pieces of this store. */
const SUN_HOURS = 5; // strong sun per day in the UAE, winter included
const KEEP = 0.75; // what is left after heat, dust and conversion
const INVERTER_KEEP = 0.9;
const MARGIN = 1.25;
const USABLE = { gel: 0.5, lithium: 0.8 }; // share of the battery that may be used

// watts, usual hours per day, and how many times its power a motor asks for when it starts
const DEVICES = {
  ac: { watt: 1500, hours: 8, start: 2 },
  acbig: { watt: 5500, hours: 8, start: 2 },
  fridge: { watt: 150, hours: 8, start: 3 },
  freezer: { watt: 200, hours: 8, start: 3 },
  lamp: { watt: 10, hours: 6 },
  tv: { watt: 80, hours: 5 },
  washer: { watt: 500, hours: 1, start: 2 },
  heater: { watt: 2000, hours: 1 },
  oven: { watt: 2500, hours: 1 },
  microwave: { watt: 1200, hours: 0.5 },
  fan: { watt: 50, hours: 8 },
  router: { watt: 12, hours: 24 },
  camera: { watt: 8, hours: 24 },
  laptop: { watt: 60, hours: 4 },
  pc: { watt: 200, hours: 8 },
  phone: { watt: 15, hours: 2, usb: true },
  pump: { watt: 750, hours: 3, start: 3 },
  motor: { watt: 5500, hours: 6, start: 3 },
  welder: { watt: 6000, hours: 3 },
  compressor: { watt: 2200, hours: 4, start: 3 },
  coffee: { watt: 1000, hours: 0.5 },
  carfridge: { watt: 45, hours: 10, start: 1.5 },
};
const PLACES = {
  home: { store: '0.6', has: { ac: [2, 8], fridge: [1, 8], freezer: [1, 8], lamp: [15, 6], tv: [1, 5], washer: [1, 1], heater: [1, 1], router: [1, 24], laptop: [2, 4] } },
  farm: { store: '0.6', has: { pump: [2, 5], ac: [1, 8], fridge: [1, 8], lamp: [15, 6], camera: [6, 24], fan: [2, 8] } },
  work: { store: '0', has: { motor: [2, 6], welder: [1, 3], compressor: [1, 4], ac: [2, 8], lamp: [30, 10], pc: [2, 8] } },
  office: { store: '0', has: { acbig: [3, 8], pc: [15, 8], lamp: [50, 10], fridge: [1, 8], router: [2, 24], camera: [8, 24], coffee: [1, 1] } },
  van: { store: '0.6', has: { lamp: [4, 5], phone: [2, 2], laptop: [1, 3], fan: [1, 8], carfridge: [1, 10] } },
  camp: { store: '0.6', chem: 'gel', has: { lamp: [2, 4], phone: [2, 2] } },
  outage: { store: '0.6', has: { lamp: [8, 5], router: [1, 12], fan: [2, 6], fridge: [1, 8], tv: [1, 3], phone: [3, 2] } },
};
const HOURS = [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];

// pieces of this store, by supplier code: panels in packs, batteries by kWh, inverters by kW
const PACKS = [30, 10, 4, 1];
const PANELS = [{ upTo: 3000, size: 585 }, { upTo: 16000, size: 630 }, { upTo: Infinity, size: 730 }];
const BATTERIES = {
  12: [{ sku: 'RA-BAT-12-200', kwh: 2.56 }],
  24: [{ sku: 'RA-BAT-24-100', kwh: 2.56 }, { sku: 'RA-BAT-24-314', kwh: 8 }],
  48: [{ sku: 'RA-BAT-48-100', kwh: 5 }, { sku: 'RA-BAT-48-200', kwh: 10 }, { sku: 'RA-BAT-48-314D', kwh: 16 }, { sku: 'RA-BAT-48-628', kwh: 32 }],
  high: [{ sku: 'RA-BAT-HV-232', kwh: 232 }, { sku: 'RA-BAT-HV-261', kwh: 261 }],
};
const INVERTERS = [
  { sku: 'RA-INV-2.5', kw: 2.5, volts: 12 },
  { sku: 'RA-INV-4', kw: 4, volts: 24 },
  { sku: 'RA-INV-6', kw: 6, volts: 48 },
  { sku: 'RA-INV-8', kw: 8, volts: 48 },
  { sku: 'RA-INV-12', kw: 12, volts: 48 },
  { sku: 'RA-INV-16S', kw: 16, volts: 48 },
  { sku: 'RA-INV-20T', kw: 20, volts: 48 },
  { sku: 'RA-INV-25H', kw: 25, volts: 'high' },
  { sku: 'RA-INV-30H', kw: 30, volts: 'high' },
  { sku: 'RA-INV-50H', kw: 50, volts: 'high' },
  { sku: 'RA-INV-80H', kw: 80, volts: 'high' },
];
const SYSTEMS = [['RA-SYS-4', 3.5], ['RA-SYS-6', 6.3], ['RA-SYS-12', 12.6], ['RA-SYS-20', 20.2], ['RA-SYS-50', 49.6], ['RA-SYS-100', 99.3]];
const CAMP = { usb: 'CJJT126498701AZ', kit: 'CJJT139527102BY', inverter: 'CJXFLPJY00139-220V2.1A' };
const PAY_LATER = 3000; // dearer systems are confirmed on WhatsApp first

// drawings: panel, battery, the places and the device icons (Lucide, ISC licence)
const SPRITE = '<defs><linearGradient id="sc-cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a72a8"/><stop offset=".5" stop-color="#17385c"/><stop offset="1" stop-color="#0e2440"/></linearGradient></defs><symbol id="sc-panel" viewBox="0 0 64 46"><path d="M21 32v12M41 32v12M14 44.500h34" fill="none" stroke="#0b171f" stroke-width="2.400" stroke-linecap="round"/><path d="M14 3h48L50 33H2z" fill="url(#sc-cell)" stroke="#eef3f5" stroke-width="1.800" stroke-linejoin="round"/><path d="M26 3 14 33M38 3 26 33M50 3 38 33M8 18h48" fill="none" stroke="#cfe0ec" stroke-opacity=".6"/></symbol><symbol id="sc-battery" viewBox="0 0 34 40"><path d="M7 3h6v6H7zM21 3h6v6h-6z" fill="#0b171f"/><rect x="2" y="8" width="30" height="31" rx="3" fill="#122c38" stroke="#eef3f5" stroke-width="1.600"/><path d="m18.500 14-7 11h5l-1.500 9 8-12h-5.500z" fill="#e8b94f"/></symbol><symbol id="sc-camp" viewBox="0 0 110 72"><path d="M52 14 104 72H62z" fill="#0b171f"/><path d="M52 14 8 72h58z" fill="#1c3643"/><path d="M47 34 28 72h25z" fill="#ffd983"/><path d="M52 14l3-8" stroke="#0b171f" stroke-width="2.500" stroke-linecap="round"/></symbol><symbol id="sc-van" viewBox="0 0 110 72"><path d="M4 34c0-13 6-18 18-18h52c14 0 20 6 24 20l5 22H4z" fill="#1c3643"/><path d="M4 48h97l2 10H4z" fill="#0b171f"/><path d="M103 56h6" stroke="#0b171f" stroke-width="3" stroke-linecap="round"/><rect x="13" y="25" width="22" height="15" rx="3" fill="#ffd983"/><rect x="41" y="25" width="16" height="15" rx="3" fill="#ffd983"/><rect x="66" y="25" width="15" height="30" rx="2" fill="#0b171f"/><circle cx="46" cy="60" r="11" fill="#0b171f"/><circle cx="46" cy="60" r="4.500" fill="#b9c7cf"/></symbol><symbol id="sc-home" viewBox="0 0 110 72"><path d="M6 36h42v36H6z" fill="#0b171f"/><path d="M40 12h58v60H40z" fill="#1c3643"/><path d="M36 9h66v5H36z" fill="#0b171f"/><path d="M50 23h13v13H50zM76 23h13v13H76zM15 46h16v11H15zM78 48h11v11H78z" fill="#ffd983"/><path d="M54 48h13v24H54z" fill="#0b171f"/></symbol><symbol id="sc-farm" viewBox="0 0 110 72"><path d="M4 42h58v30H4z" fill="#1c3643"/><path d="M4 42v-6h8v3h8v-3h8v3h10v-3h8v3h8v-3h8v6z" fill="#0b171f"/><path d="M13 51h11v9H13zM31 51h11v9H31z" fill="#ffd983"/><path d="M48 51h9v21h-9z" fill="#0b171f"/><path d="M84 72c-3-16-3-28 1-42" fill="none" stroke="#0b171f" stroke-width="4" stroke-linecap="round"/><path d="M85 30c-7-9-15-9-21-3 8-1 14 0 21 3zm0 0c-3-10 2-17 9-20-2 7-4 13-9 20zm0 0c7-7 16-6 22 1-8-1-15-1-22-1zm0 0c-8 0-15 6-16 14 6-6 11-9 16-14zm0 0c8 2 13 8 13 16-5-7-9-11-13-16z" fill="#0b171f"/></symbol><symbol id="sc-outage" viewBox="0 0 110 72"><path d="M58 28h40v44H58z" fill="#0b171f"/><path d="M14 6h48v66H14z" fill="#1c3643"/><path d="M22 14h9v9h-9zM45 14h9v9h-9zM34 28h8v9h-8zM22 42h9v9h-9zM45 42h9v9h-9zM70 36h8v8h-8zM84 50h8v8h-8z" fill="#ffd983"/><path d="M34 14h8v9h-8zM22 28h9v9h-9zM45 28h9v9h-9zM34 42h8v9h-8zM22 56h9v9h-9zM45 56h9v9h-9zM84 36h8v8h-8zM70 50h8v8h-8z" fill="#0b171f" fill-opacity=".7"/></symbol><symbol id="sc-i-lamp" viewBox="0 0 24 24"><path d="M15 14c.2-1 .7-1.700 1.500-2.500 1-.9 1.500-2.200 1.500-3.500A6 6 0 0 0 6 8c0 1 .2 2.200 1.500 3.500.7.700 1.300 1.500 1.500 2.500M9 18h6M10 22h4"/></symbol><symbol id="sc-i-phone" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></symbol><symbol id="sc-i-laptop" viewBox="0 0 24 24"><path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.450H3.620a1 1 0 0 1-.9-1.450l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2zM20.054 15.987H3.946"/></symbol><symbol id="sc-i-router" viewBox="0 0 24 24"><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6.010 18H6M10.010 18H10M15 10v4M17.840 7.170a4 4 0 0 0-5.660 0M20.660 4.340a8 8 0 0 0-11.310 0"/></symbol><symbol id="sc-i-fan" viewBox="0 0 24 24"><path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.450a6.082 6.082 0 0 1 7.002-8.618l-1.450 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.450a6.082 6.082 0 0 1-7.002 8.618zM12 12v.01"/></symbol><symbol id="sc-i-tv" viewBox="0 0 24 24"><path d="m17 2-5 5-5-5"/><rect width="20" height="15" x="2" y="7" rx="2"/></symbol><symbol id="sc-i-camera" viewBox="0 0 24 24"><path d="M16.750 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.970M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.610 12.300a2.920 2.920 0 0 1-1.300-3.910L3.690 5.600a2.920 2.920 0 0 1 3.920-1.300zM2 19h3.760a2 2 0 0 0 1.800-1.100L9 15M2 21v-4M7 9h.01"/></symbol><symbol id="sc-i-carfridge" viewBox="0 0 24 24"><path d="m10 20-1.250-2.500L6 18M10 4 8.750 6.500 6 6M14 20l1.250-2.500L18 18M14 4l1.250 2.500L18 6M17 21l-3-6h-4M17 3l-3 6 1.500 3M2 12h6.500L10 9M20 10l-1.500 2 1.500 2M22 12h-6.500L14 15M4 10l1.500 2L4 14M7 21l3-6-1.500-3M7 3l3 6h4"/></symbol><symbol id="sc-i-fridge" viewBox="0 0 24 24"><path d="M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM5 10h14M15 7v6"/></symbol><symbol id="sc-i-ac" viewBox="0 0 24 24"><path d="M18 17.500a2.500 2.500 0 1 1-4 2.030V12M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 8h12M6.600 15.572A2 2 0 1 0 10 17v-5"/></symbol><symbol id="sc-i-washer" viewBox="0 0 24 24"><path d="M3 6h3M17 6h.01"/><rect width="18" height="20" x="3" y="2" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M12 18a2.500 2.500 0 0 0 0-5 2.500 2.500 0 0 1 0-5"/></symbol><symbol id="sc-i-pump" viewBox="0 0 24 24"><path d="M7 16.300c2.200 0 4-1.830 4-4.050 0-1.160-.57-2.260-1.710-3.190S7.290 6.750 7 5.300c-.29 1.450-1.140 2.840-2.290 3.760S3 11.100 3 12.250c0 2.220 1.800 4.050 4 4.050M12.560 6.600A11 11 0 0 0 14 3.020c.5 2.500 2 4.900 4 6.500s3 3.500 3 5.500a6.980 6.980 0 0 1-11.910 4.970"/></symbol><symbol id="sc-i-microwave" viewBox="0 0 24 24"><rect width="20" height="15" x="2" y="4" rx="2"/><rect width="8" height="7" x="6" y="8" rx="1"/><path d="M18 8v7M6 19v2M18 19v2"/></symbol><symbol id="sc-i-coffee" viewBox="0 0 24 24"><path d="M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2"/></symbol><symbol id="sc-i-own" viewBox="0 0 24 24"><path d="M12 22v-5M15 8V2M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1zM9 8V2"/></symbol><symbol id="sc-work" viewBox="0 0 110 72"><path d="M6 72V34l20-13v13l20-13v13l20-13v51z" fill="#1c3643"/><path d="M66 40h38v32H66z" fill="#0b171f"/><path d="M84 40V10h10v30z" fill="#1c3643"/><path d="M84 14h10v5H84z" fill="#e8b94f"/><path d="M14 46h11v9H14zM33 46h11v9H33zM52 46h9v9h-9zM74 50h9v8h-9zM89 50h9v8h-9z" fill="#ffd983"/></symbol><symbol id="sc-office" viewBox="0 0 110 72"><path d="M12 30h26v42H12z" fill="#0b171f"/><path d="M36 4h40v68H36z" fill="#1c3643"/><path d="M76 22h24v50H76z" fill="#0b171f"/><path d="M42 11h7v7h-7zM63 11h7v7h-7zM52.500 23h7v7h-7zM42 35h7v7h-7zM63 35h7v7h-7zM52.500 47h7v7h-7zM18 38h6v6h-6zM27 50h6v6h-6zM82 30h6v6h-6zM91 42h6v6h-6zM82 54h6v6h-6z" fill="#ffd983"/><path d="M50 60h12v12H50z" fill="#0b171f"/></symbol><symbol id="sc-i-pc" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/></symbol><symbol id="sc-i-motor" viewBox="0 0 24 24"><path d="M11 10.270 7 3.340M11 13.730l-4 6.930M12 22v-2M12 2v2M14 12h8M17 20.660l-1-1.730M17 3.340l-1 1.730M2 12h2M20.660 17l-1.730-1M20.660 7l-1.730 1M3.340 17l1.730-1M3.340 7l1.730 1"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="8"/></symbol><symbol id="sc-i-welder" viewBox="0 0 24 24"><path d="M12 3q1 4 4 6.500t3 5.500a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.500-3-1.500-5q0-2 2.500-4"/></symbol><symbol id="sc-i-heater" viewBox="0 0 24 24"><path d="M11 8c2-3-2-3 0-6M15.500 8c2-3-2-3 0-6M6 10h.01M6 14h.01M10 16v-4M14 16v-4M18 16v-4M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3M5 20v2M19 20v2"/></symbol><symbol id="sc-i-compressor" viewBox="0 0 24 24"><path d="M12.800 19.600A2 2 0 1 0 14 16H2M17.500 8a2.500 2.500 0 1 1 2 4H2M9.800 4.400A2 2 0 1 1 11 8H2"/></symbol><symbol id="sc-i-acbig" viewBox="0 0 24 24"><path d="M18 17.500a2.500 2.500 0 1 1-4 2.030V12M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 8h12M6.600 15.572A2 2 0 1 0 10 17v-5"/></symbol><symbol id="sc-i-freezer" viewBox="0 0 24 24"><path d="M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM5 10h14M15 7v6"/></symbol><symbol id="sc-i-oven" viewBox="0 0 24 24"><rect width="20" height="15" x="2" y="4" rx="2"/><rect width="8" height="7" x="6" y="8" rx="1"/><path d="M18 8v7M6 19v2M18 19v2"/></symbol>';
const WORDS = {"watt":"واط","kwh":"كيلوواط ساعة","wh":"واط ساعة","amp_hour":"أمبير ساعة","volt":"فولت","dirham":"درهم","own":"جهاز آخر","empty":"أضف جهازاً واحداً لنبدأ الحساب.","hours":"ساعات التشغيل في اليوم","more":"زد","less":"أنقص","error":"لم تُضف القطع. جرّب مرة أخرى.","d_ac":"مكيف 1.5 طن","d_acbig":"مكيف مركزي 5 طن","d_fridge":"ثلاجة","d_freezer":"فريزر","d_lamp":"إضاءة LED","d_tv":"تلفزيون","d_washer":"غسالة","d_heater":"سخان ماء","d_oven":"فرن كهربائي","d_microwave":"مايكروويف","d_fan":"مروحة","d_router":"راوتر إنترنت","d_camera":"كاميرا مراقبة","d_laptop":"لابتوب","d_pc":"كمبيوتر مكتب","d_phone":"شحن جوال","d_pump":"مضخة ماء","d_motor":"محرك كهربائي","d_welder":"ماكينة لحام","d_compressor":"كمبروسر هواء","d_coffee":"ماكينة قهوة","d_carfridge":"ثلاجة سيارة"};

const show = (number) => new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(number);

class SolarCalculator extends HTMLElement {
  connectedCallback() {
    this.querySelector('.sc-defs').innerHTML = SPRITE;
    this.stock = new Map(JSON.parse(this.querySelector('[data-parts]').textContent).map((piece) => [piece.sku, piece]));
    this.items = new Map();
    this.ownCount = 0;
    this.mode = 'devices';
    this.box = (name) => this.querySelector(`[data-${name}]`);
    this.addEventListener('click', this);
    this.addEventListener('change', this);
    this.addEventListener('input', this);
    this.addEventListener('submit', this);
    const header = document.querySelector('header');
    if (header && getComputedStyle(header).position === 'sticky') {
      this.watcher = new ResizeObserver(() => this.style.setProperty('--sc-top', `${header.offsetHeight}px`));
      this.watcher.observe(header);
    }
    this.choosePlace('home');
    this.dispatchEvent(new CustomEvent('solar:ready', { bubbles: true }));
  }

  disconnectedCallback() {
    this.watcher?.disconnect();
  }

  handleEvent(event) {
    if (event.type === 'submit') return this.#addOwn(event);
    if (event.type === 'change') return this.#change(event.target);
    if (event.type === 'input') {
      if (event.target.hasAttribute('data-bill')) this.update();
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.place) {
      this.choosePlace(button.dataset.place);
      this.open(false);
    } else if (button.hasAttribute('data-start')) this.open(true);
    else if (button.dataset.mode) this.#setMode(button.dataset.mode);
    else if (button.dataset.step) this.#step(button);
    else if (button.dataset.add) this.#addDevice(button.dataset.add);
    else if (button.hasAttribute('data-buy')) this.#buy(button);
  }

  open(move) {
    const body = this.box('body');
    if (body.hidden) {
      body.hidden = false;
      this.box('foot').hidden = true;
      this.box('start').setAttribute('aria-expanded', 'true');
    }
    if (move) this.box('first').focus({ preventScroll: true });
  }

  choosePlace(place) {
    const plan = PLACES[place];
    this.place = place;
    this.items = new Map(Object.entries(plan.has).map(([key, [count, hours]]) => [key, { ...DEVICES[key], name: WORDS[`d_${key}`], icon: key, count, hours }]));
    for (const button of this.querySelectorAll('[data-place]')) button.setAttribute('aria-pressed', String(button.dataset.place === place));
    this.querySelector(`[name="sc-chem"][value="${plan.chem ?? 'lithium'}"]`).checked = true;
    this.querySelector(`[name="sc-store"][value="${plan.store}"]`).checked = true;
    this.#setMode('devices');
    this.drawList();
    this.update();
  }

  #setMode(mode) {
    this.mode = mode;
    for (const button of this.querySelectorAll('[data-mode]')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    this.box('devices').hidden = mode !== 'devices';
    this.box('month').hidden = mode !== 'bill';
    if (mode === 'bill') this.box('bill').focus({ preventScroll: true });
    this.update();
  }

  /** Adds `count` of a device; used by the chips and by the camera. */
  put(key, count = 1, extra = {}) {
    const now = this.items.get(key);
    if (now) now.count = Math.min(now.count + count, 500);
    else this.items.set(key, { ...DEVICES[key], ...extra, name: WORDS[`d_${key}`], icon: key, count });
  }

  #addDevice(key) {
    if (key === 'own') {
      const form = this.box('own');
      form.hidden = !form.hidden;
      this.querySelector('[data-add="own"]').setAttribute('aria-expanded', String(!form.hidden));
      if (!form.hidden) form.elements.name.focus();
      return;
    }
    this.put(key);
    this.drawList();
    this.update();
    this.querySelector(`[data-key="${key}"] [data-step="1"]`)?.focus({ preventScroll: true });
  }

  #addOwn(event) {
    event.preventDefault();
    const form = event.target;
    const watt = Math.round(Number(form.elements.watt.value));
    if (!(watt > 0)) return;
    this.ownCount += 1;
    const title = form.elements.name.value.trim();
    this.items.set(`own-${this.ownCount}`, { watt, hours: 4, name: title ? title : WORDS.own, icon: 'own', count: 1 });
    form.reset();
    form.hidden = true;
    this.drawList();
    this.update();
  }

  #step(button) {
    const row = button.closest('[data-key]');
    const item = this.items.get(row.dataset.key);
    item.count = Math.min(item.count + Number(button.dataset.step), 500);
    if (item.count < 1) {
      this.items.delete(row.dataset.key);
      this.drawList();
      this.box('first').focus({ preventScroll: true });
    } else row.querySelector('output').textContent = item.count;
    this.update();
  }

  #change(field) {
    const row = field.closest('[data-key]');
    if (row) this.items.get(row.dataset.key).hours = Number(field.value);
    this.update();
  }

  hoursText(hours) {
    if (hours === 0.5) return 'نصف ساعة';
    if (hours === 1) return 'ساعة';
    if (hours === 2) return 'ساعتان';
    return `${hours} ${hours <= 10 ? 'ساعات' : 'ساعة'}`;
  }

  panelsText(count, size) {
    const each = `${size} ${WORDS.watt}`;
    if (count === 1) return `لوحاً واحداً ${each}`;
    if (count === 2) return `لوحين ${each}`;
    return `${show(count)} ${count <= 10 ? 'ألواح' : 'لوحاً'} ${each}`;
  }

  icon(name) {
    const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#sc-${name}`);
    box.setAttribute('aria-hidden', 'true');
    box.append(use);
    return box;
  }

  make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  drawList() {
    const rows = [...this.items].map(([key, item]) => {
      const row = this.make('li', 'sc-row');
      row.dataset.key = key;
      const icon = this.make('span', 'sc-ico');
      icon.append(this.icon(`i-${item.icon}`));
      const name = this.make('div', 'sc-name');
      const title = this.make('span', '', `${item.name} `);
      title.append(this.make('small', '', `${show(item.watt)} ${WORDS.watt}`));
      const hours = this.make('label', 'sc-hours');
      const select = this.make('select');
      select.setAttribute('aria-label', `${WORDS.hours}: ${item.name}`);
      for (const value of HOURS) {
        const option = this.make('option', '', this.hoursText(value));
        option.value = value;
        option.selected = value === item.hours;
        select.append(option);
      }
      hours.append(select);
      name.append(title, hours);
      const step = this.make('div', 'sc-step');
      const more = this.make('button', '', '+');
      const less = this.make('button', '', '−');
      for (const [button, change, word] of [[more, 1, 'more'], [less, -1, 'less']]) {
        button.type = 'button';
        button.dataset.step = change;
        button.setAttribute('aria-label', `${WORDS[word]} ${item.name}`);
      }
      step.append(more, this.make('output', '', item.count), less);
      row.append(icon, name, step);
      return row;
    });
    this.box('list').replaceChildren(...rows);
    const chips = [...Object.keys(DEVICES).filter((key) => !this.items.has(key)), 'own'].map((key) => {
      const chip = this.make('button', 'sc-chip');
      chip.type = 'button';
      chip.dataset.add = key;
      chip.append(this.icon(`i-${key}`), key === 'own' ? WORDS.own : WORDS[`d_${key}`]);
      if (key === 'own') chip.setAttribute('aria-expanded', String(!this.box('own').hidden));
      return chip;
    });
    this.box('chips').replaceChildren(...chips);
  }

  /** What the place needs: watts of panels, kWh of battery, kW of inverter. */
  #solve() {
    const store = Number(this.querySelector('[name="sc-store"]:checked').value);
    const chem = this.querySelector('[name="sc-chem"]:checked').value;
    let items = [...this.items.values()];
    let energy = items.reduce((sum, item) => sum + item.count * item.watt * item.hours, 0);
    let load = items.reduce((sum, item) => sum + item.count * item.watt, 0);
    let jump = Math.max(0, ...items.map((item) => item.watt * ((item.start ?? 1) - 1)));
    if (this.mode === 'bill') {
      items = [];
      energy = (Math.max(Number(this.box('bill').value), 0) * 1000) / 30;
      load = (energy / 24) * 4; // the peak is about four times the average
      jump = 0;
    }
    const raw = energy / (SUN_HOURS * KEEP);
    const round = raw <= 200 ? 10 : raw <= 1000 ? 50 : 100;
    const panels = Math.ceil(raw / round) * round;
    const kw = Math.max(load * MARGIN, (load + jump) / 2, panels / 1.3) / 1000;
    const kwh = (energy * store) / (USABLE[chem] * INVERTER_KEEP) / 1000;
    const small = this.mode === 'devices' && panels <= 40 && kw <= 0.15;
    const onlyUsb = items.length > 0 && items.every((item) => item.usb) && energy <= 60;
    return { items, energy, load, panels, kw, kwh, store, chem, small, onlyUsb };
  }

  #take(sku, quantity = 1) {
    const piece = this.stock.get(sku);
    return piece ? [{ ...piece, quantity }] : [];
  }

  /** The cheapest pieces that cover the need. */
  #build(plan) {
    const system = { pieces: [], count: 0, size: 0, battery: 0, inverter: 0, volts: 12, missing: false };
    if (!plan.energy) return system;
    if (plan.small) {
      system.pieces = plan.onlyUsb ? this.#take(CAMP.usb) : [...this.#take(CAMP.kit), ...this.#take(CAMP.inverter)];
      Object.assign(system, { count: 1, size: 40, inverter: plan.onlyUsb ? 0 : 0.15, battery: plan.onlyUsb ? 0 : plan.kwh, missing: plan.kwh > 0 && !plan.onlyUsb });
      return system;
    }
    const { size } = PANELS.find((panel) => plan.panels <= panel.upTo);
    system.size = size;
    system.count = Math.ceil(plan.panels / size);
    let left = system.count;
    for (const pack of PACKS) {
      const packs = Math.floor(left / pack);
      left -= packs * pack;
      if (packs) system.pieces.push(...this.#take(`RA-PV-${size}-${pack}`, packs));
    }
    const top = INVERTERS.at(-1);
    const inverter = INVERTERS.find((one) => one.kw >= plan.kw) ?? top;
    const units = Math.ceil(plan.kw / inverter.kw);
    system.inverter = inverter.kw * units;
    system.volts = inverter.volts;
    system.pieces.push(...this.#take(inverter.sku, units));
    if (plan.kwh > 0) {
      if (plan.chem === 'gel') {
        system.battery = plan.kwh;
        system.missing = true;
      } else {
        const offers = BATTERIES[inverter.volts]
          .map((battery) => ({ ...battery, units: Math.ceil(plan.kwh / battery.kwh - 0.05), piece: this.stock.get(battery.sku) }))
          .filter((offer) => offer.piece && offer.units <= 8)
          .sort((a, b) => a.units * a.piece.aed - b.units * b.piece.aed);
        if (offers.length) {
          system.pieces.push({ ...offers[0].piece, quantity: offers[0].units });
          system.battery = offers[0].units * offers[0].kwh;
        } else {
          system.battery = plan.kwh;
          system.missing = true;
        }
      }
    }
    return system;
  }

  update() {
    const plan = this.#solve();
    const system = this.#build(plan);
    const total = system.pieces.reduce((sum, piece) => sum + piece.aed * piece.quantity, 0);
    const big = system.battery >= 1;
    this.#count('panels', plan.small ? plan.panels : system.count * system.size);
    this.#count('battery', big ? system.battery : Math.round((system.battery * 1000) / 12));
    this.#count('inverter', system.inverter * 1000);
    this.#count('price', total);
    this.box('battery-unit').textContent = big ? WORDS.kwh : WORDS.amp_hour;

    const energy = plan.energy >= 10000 ? `${show(plan.energy / 1000)} ${WORDS.kwh}` : `${show(plan.energy)} ${WORDS.wh}`;
    const need = plan.small ? '' : ` يكفيه ${this.panelsText(system.count, system.size).replace('لوحاً واحداً', 'لوح واحد').replace('لوحين', 'لوحان')}.`;
    this.box('say').textContent = plan.energy ? `الاستهلاك ${energy} في اليوم.${need}` : WORDS.empty;

    this.#drawField(plan, system);
    this.#drawShop(plan, system, total);
    this.#quote(plan, system, total, energy);
  }

  #count(name, value) {
    const output = this.querySelector(`[data-out="${name}"]`);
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
      const next = from + (value - from) * (1 - (1 - done) ** 3);
      output.textContent = show(done < 1 ? Math.round(next) : value);
      if (done < 1) output.frame = requestAnimationFrame(tick);
    };
    output.frame = requestAnimationFrame(tick);
  }

  #drawField(plan, system) {
    const field = this.box('panels');
    const drawn = Math.min(system.count, 15);
    field.style.setProperty('--w', drawn <= 2 ? 80 : drawn <= 4 ? 58 : drawn <= 8 ? 45 : 36);
    const cells = [0, 8, 24].filter((limit) => system.battery > limit).length;
    for (const [box, name, wanted] of [[field, 'panel', drawn], [this.box('batteries'), 'battery', cells]]) {
      while (box.childElementCount > wanted) box.lastElementChild.remove();
      while (box.childElementCount < wanted) {
        const icon = this.icon(name);
        icon.style.setProperty('--i', box.childElementCount);
        box.append(icon);
      }
    }
    this.box('scene').firstElementChild.setAttribute('href', `#sc-${this.place}`);
    // from a phone charger (0) to a whole factory (1)
    this.style.setProperty('--climb', Math.min(Math.max(Math.log10(Math.max(plan.panels, 10) / 10) / 3.7, 0), 1).toFixed(3));
  }

  #line(piece) {
    const line = this.make('li');
    const link = this.make('a', 'sc-part');
    link.href = piece.url;
    const picture = this.make('img');
    picture.src = piece.image ?? '';
    picture.alt = '';
    picture.width = 64;
    picture.height = 64;
    picture.loading = 'lazy';
    const text = this.make('span');
    text.append(this.make('b', '', piece.title));
    const extra = [piece.piece, piece.quantity > 1 ? `العدد ${piece.quantity}` : ''].filter(Boolean).join('، ');
    if (extra) text.append(this.make('small', '', extra));
    const price = this.make('strong', '', `${show(piece.aed * piece.quantity)} `);
    price.append(this.make('small', '', WORDS.dirham));
    link.append(picture, text, price);
    line.append(link);
    return line;
  }

  #drawShop(plan, system, total) {
    const { pieces } = system;
    this.box('result').hidden = !plan.energy;
    this.box('shop').hidden = !pieces.length;
    this.box('shelf').replaceChildren(...pieces.map((piece) => this.#line(piece)));
    const buy = this.box('buy');
    buy.disabled = false;
    buy.hidden = total > PAY_LATER;
    buy.textContent = `أضف القطع إلى السلة، ${show(total)} ${WORDS.dirham}`;
    this.box('quote').classList.toggle('sc-dark', total > PAY_LATER);
    this.pieces = pieces;

    const near = SYSTEMS.filter(([, kw]) => kw * 1000 >= plan.panels * 0.9 && kw * 1000 <= plan.panels * 1.45);
    const ready = near.length ? this.stock.get(near[0][0]) : undefined;
    this.box('ready').hidden = !ready;
    if (ready) this.box('ready-shelf').replaceChildren(this.#line({ ...ready, quantity: 1 }));

    const notes = [];
    if (system.missing) {
      const size = system.battery >= 1 ? `${show(system.battery)} ${WORDS.kwh}` : `${show(Math.round((system.battery * 1000) / 12))} ${WORDS.amp_hour}، 12 ${WORDS.volt}`;
      notes.push(`البطارية المطلوبة ${size} غير محسوبة في السعر، ونعطيك سعرها على واتساب.`);
    }
    if (plan.energy && plan.store === 0) notes.push('هذا النظام يعمل نهاراً ومع شبكة الكهرباء. لليل اختر «نهاراً وليلاً».');
    if (total > PAY_LATER) notes.push('السعر للمعدات. الهيكل والتركيب نسعّرهما بعد معاينة السطح.');
    if (plan.panels > 60000) notes.push('للمشاريع الكبيرة نطلب من المصنع مباشرة، فأرسل لنا الحساب لنعطيك سعر الحاوية.');
    this.box('note').textContent = notes.join(' ');
  }

  #quote(plan, system, total, energy) {
    const lines = [
      `مرحباً، أريد نظاماً شمسياً بهذا الحساب:`,
      `الاستهلاك: ${energy} في اليوم`,
      ...system.pieces.map((piece) => `• ${piece.title}${piece.piece ? `، ${piece.piece}` : ''}${piece.quantity > 1 ? ` × ${piece.quantity}` : ''}`),
      `سعر المعدات: ${show(total)} ${WORDS.dirham}`,
      ...(plan.items.length ? ['الأجهزة:'] : []),
      ...plan.items.map((item) => `- ${item.name} × ${item.count}، ${this.hoursText(item.hours)}`),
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
      this.box('note').textContent = WORDS.error;
    }
  }
}
customElements.define('s-solar-calculator', SolarCalculator);
