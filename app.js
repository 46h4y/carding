import { renderIllustrations } from './illustrations.js';
import { AmbientMelody } from './audio.js';

const DEFAULT_CONFIG = {
  partner1: 'Aarav',
  partner2: 'Meera',
  opener: 'With the blessings of our families',
  heroHeadline: 'The Wedding',
  stampEyebrow: 'Two hearts, one',
  stampTitle: 'FOREVER',
  storyQuote:
    '“What began over quiet evening walks and shared filter coffee now grows into a lifetime by the sea. We would love nothing more than to begin this chapter with you there.”',
  date: '2027-02-14',
  time: '09:30',
  venueName: 'Bayview Heritage Mandapam',
  venueAddress: '18 East Coast Road, Mahabalipuram, Tamil Nadu 603104',
  mapsUrl: 'https://maps.google.com/?q=Mahabalipuram+Tamil+Nadu',
  attireNote: 'Handloom silks & pastels',
  travelNote: 'Shuttles from Chennai (MAA)',
  rsvpDeadlineNote: 'Kindly share your response by 20 January 2027',
  whatsapp: '919876543210',
  email: 'celebrate.aaravmeera@example.com',
  events: [
    {
      title: 'Mehendi & Courtyard Sangeet',
      date: '2027-02-13',
      time: '17:30',
      place: 'Mango Grove Terrace',
      attire: 'Mustard & marigold'
    },
    {
      title: 'Muhurtham & Wedding Sadhya',
      date: '2027-02-14',
      time: '09:30',
      place: 'Bayview Heritage Mandapam',
      attire: 'Kanjeevaram & veshti'
    },
    {
      title: 'Starlight Shore Reception',
      date: '2027-02-14',
      time: '19:00',
      place: 'Sea Breeze Lawn',
      attire: 'Evening pastels'
    }
  ]
};

const SEED_WISHES = [
  {
    name: 'Lakshmi & Sundar',
    attending: 'yes',
    note: 'Counting down the days to dance under the stars with you both!'
  },
  {
    name: 'Rohan & Kavya',
    attending: 'yes',
    note: 'May your home always smell of sea breeze, jasmine, and fresh coffee.'
  },
  {
    name: 'Aunt Revathi',
    attending: 'no',
    note: 'Sending our warmest blessings from Bengaluru — celebrating with you in spirit!'
  }
];

const WISHES_STORAGE_KEY = 'coastal_wedding_wishes_v1';

let config = loadConfigFromUrl();
const melody = new AmbientMelody();
let countdownTimer = null;
let scrollCraftInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  renderIllustrations();
  applyGuestModeFromUrl();
  renderAll();
  if (window.ScrollCraft) {
    scrollCraftInstance = window.ScrollCraft.mount('#invitation-stage');
  }
  initGentleWheelScroll();
  initEnvelopeClick();
  initChapterRail();
  initAudioControl();
  initVenueActions();
  initRsvpForm();
  initCustomizerDrawer();
});

/* ==========================================================================
   URL Share Encoding / Decoding (?invite=<base64url>)
   ========================================================================== */

function encodeConfig(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeConfig(token) {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  return JSON.parse(json);
}

function loadConfigFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('invite');
  if (!token) return structuredClone(DEFAULT_CONFIG);
  try {
    const parsed = decodeConfig(token);
    return {
      ...structuredClone(DEFAULT_CONFIG),
      ...parsed,
      events: Array.isArray(parsed.events) && parsed.events.length
        ? parsed.events
        : structuredClone(DEFAULT_CONFIG.events)
    };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

function applyGuestModeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('guest') === '1') {
    document.body.classList.add('is-guest-view');
  }
}

function buildShareUrl(guestMode = true) {
  const url = new URL(window.location.href.split('?')[0].split('#')[0]);
  url.searchParams.set('invite', encodeConfig(config));
  if (guestMode) {
    url.searchParams.set('guest', '1');
  }
  return url.toString();
}

/* ==========================================================================
   Render Dynamic Content & Countdown
   ========================================================================== */

function renderAll() {
  document.title = `${config.partner1} & ${config.partner2} — Wedding Invitation`;

  const [year = '2027', month = '02', day = '14'] = (config.date || '2027-02-14').split('-');
  const formattedShort = formatPrettyDate(config.date);

  const bindings = {
    ...config,
    dateDay: day,
    dateMonth: month,
    dateYear: year,
    formattedDateShort: formattedShort
  };

  document.querySelectorAll('[data-bind]').forEach((el) => {
    const key = el.getAttribute('data-bind');
    if (key in bindings) {
      el.textContent = bindings[key];
    }
  });

  const monogram = document.getElementById('seal-monogram');
  if (monogram) {
    const p1 = (config.partner1 || 'A').trim()[0] || 'A';
    const p2 = (config.partner2 || 'M').trim()[0] || 'M';
    monogram.textContent = `${p1.toUpperCase()}&${p2.toUpperCase()}`;
  }

  const mapsLink = document.getElementById('venue-maps-link');
  if (mapsLink) {
    mapsLink.href = config.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(config.venueAddress)}`;
  }

  renderEvents();
  renderRsvpEventChecks();
  renderWishes();
  startCountdown();
  updateShareUrlPreview();

  if (scrollCraftInstance) {
    scrollCraftInstance.layout();
  }
}

function formatPrettyDate(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatEventStamp(dateStr, timeStr) {
  const d = new Date(`${dateStr}T${timeStr || '10:00'}:00`);
  if (Number.isNaN(d.getTime())) return `${dateStr} · ${timeStr}`;
  const dayPart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const timePart = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${dayPart} · ${timePart}`;
}

function renderEvents() {
  const container = document.getElementById('events-list');
  if (!container) return;
  const alreadyRevealed = container.classList.contains('sc-in');
  container.innerHTML = '';

  config.events.forEach((ev, idx) => {
    const card = document.createElement('article');
    card.className = alreadyRevealed ? 'event-card sc-in' : 'event-card';
    card.setAttribute('role', 'listitem');

    const top = document.createElement('div');
    top.className = 'event-top';

    const title = document.createElement('h3');
    title.className = 'event-name';
    title.textContent = ev.title;

    const time = document.createElement('span');
    time.className = 'event-time';
    time.textContent = formatEventStamp(ev.date, ev.time);

    top.append(title, time);

    const place = document.createElement('p');
    place.className = 'event-place';
    place.textContent = ev.place;

    const actions = document.createElement('div');
    actions.className = 'event-actions';

    const attire = document.createElement('span');
    attire.className = 'event-attire';
    attire.textContent = ev.attire ? `Attire: ${ev.attire}` : '';

    const icsBtn = document.createElement('button');
    icsBtn.type = 'button';
    icsBtn.className = 'btn-mini-ics';
    icsBtn.textContent = '+ Calendar';
    icsBtn.addEventListener('click', () => downloadICS([ev], `${slugify(ev.title)}.ics`));

    actions.append(attire, icsBtn);
    card.append(top, place, actions);
    container.appendChild(card);

    if (idx === 0) {
      const allBtn = document.getElementById('download-all-ics');
      if (allBtn) {
        allBtn.onclick = () =>
          downloadICS(
            config.events,
            `${slugify(config.partner1)}-${slugify(config.partner2)}-wedding.ics`
          );
      }
    }
  });
}

function renderRsvpEventChecks() {
  const wrap = document.getElementById('rsvp-event-checks');
  if (!wrap) return;
  wrap.innerHTML = '';

  config.events.forEach((ev, idx) => {
    const label = document.createElement('label');
    label.className = 'check-pill';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'events';
    input.value = ev.title;
    input.checked = true;
    input.id = `ev-check-${idx}`;

    const span = document.createElement('span');
    span.textContent = ev.title;

    label.append(input, span);
    wrap.appendChild(label);
  });
}

function startCountdown() {
  clearInterval(countdownTimer);
  const update = () => {
    const target = new Date(`${config.date}T${config.time || '09:30'}:00`).getTime();
    const diff = target - Date.now();
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    if (!daysEl || !hoursEl || !minsEl) return;

    if (Number.isNaN(target) || diff <= 0) {
      daysEl.textContent = '0';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);

    daysEl.textContent = String(days);
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
  };

  update();
  countdownTimer = setInterval(update, 30000);
}

let scrollWheelCancel = () => {};

function initGentleWheelScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const drawer = document.getElementById('customize-drawer');
  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let rafId = 0;

  scrollWheelCancel = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    currentY = window.scrollY;
    targetY = window.scrollY;
  };

  const step = () => {
    currentY += (targetY - currentY) * 0.12;
    if (Math.abs(targetY - currentY) < 0.4) {
      window.scrollTo(0, targetY);
      rafId = 0;
      return;
    }
    window.scrollTo(0, currentY);
    rafId = requestAnimationFrame(step);
  };

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || (drawer && drawer.classList.contains('is-open'))) return;
      e.preventDefault();
      if (!rafId) {
        currentY = window.scrollY;
        targetY = currentY;
      }
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY) * 0.56, 85);
      targetY = Math.max(0, Math.min(maxScroll, targetY + delta));
      if (!rafId) {
        rafId = requestAnimationFrame(step);
      }
    },
    { passive: false }
  );

  window.addEventListener(
    'scroll',
    () => {
      if (!rafId) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   Envelope Click (Smoothly scrolls into the open scroll position)
   ========================================================================== */

function initEnvelopeClick() {
  const widget = document.getElementById('envelope-widget');
  const heroAct = document.getElementById('scene-envelope');
  if (!widget || !heroAct) return;

  const glideOpen = () => {
    if (!melody.isPlaying) {
      melody.start();
      syncAudioButton(true);
    }
    scrollWheelCancel();
    const maxTravel = Math.max(heroAct.offsetHeight - window.innerHeight, 0);
    const openY = heroAct.offsetTop + maxTravel * 0.86;
    if (window.scrollY < openY - 24) {
      window.scrollTo({ top: openY, behavior: 'smooth' });
    }
  };

  widget.addEventListener('click', glideOpen);
  widget.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      glideOpen();
    }
  });
}

/* ==========================================================================
   Chapter Rail & Scrolled Utility Bar
   ========================================================================== */

function initChapterRail() {
  const links = document.querySelectorAll('.rail-link');
  const scenes = Array.from(document.querySelectorAll('.scene[id]'));
  const utilityBar = document.querySelector('.utility-bar');

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.dataset.scene;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      scrollWheelCancel();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const syncFlapDepth = () => {
    const envWidget = document.getElementById('envelope-widget');
    const heroAct = document.getElementById('scene-envelope');
    if (envWidget && heroAct) {
      const rect = heroAct.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const pVal = Math.max(0, Math.min(1, -rect.top / travel));
      envWidget.classList.toggle('is-flap-behind', pVal > 0.22);
    }
  };

  const updateScrollState = () => {
    if (utilityBar) {
      utilityBar.classList.toggle('is-scrolled', window.scrollY > 36);
    }

    syncFlapDepth();

    if (!links.length || !scenes.length) return;
    const probeY = window.innerHeight * 0.4;
    let activeId = scenes[0].id;

    for (const sc of scenes) {
      const rect = sc.getBoundingClientRect();
      if (rect.top <= probeY) {
        activeId = sc.id === 'rsvp-panel' ? 'scene-rsvp' : sc.id;
      }
    }

    links.forEach((l) => {
      l.classList.toggle('is-active', l.dataset.scene === activeId);
    });
  };

  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScrollState();
      scrollTicking = false;
    });
  };

  updateScrollState();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ==========================================================================
   Audio & Venue Utilities
   ========================================================================== */

function initAudioControl() {
  const btn = document.getElementById('audio-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const playing = melody.toggle();
    syncAudioButton(playing);
  });
}

function syncAudioButton(playing) {
  const btn = document.getElementById('audio-toggle');
  const label = document.getElementById('audio-label');
  if (btn) btn.setAttribute('aria-pressed', String(playing));
  if (label) label.textContent = playing ? 'Music Playing' : 'Play Music';
}

function initVenueActions() {
  const copyAddrBtn = document.getElementById('copy-address-btn');
  if (copyAddrBtn) {
    copyAddrBtn.addEventListener('click', () => {
      copyText(`${config.venueName}, ${config.venueAddress}`, 'Venue address copied');
    });
  }

  const quickCopy = document.getElementById('copy-link-quick');
  if (quickCopy) {
    quickCopy.addEventListener('click', () => {
      copyText(buildShareUrl(true), 'Guest invitation link copied');
    });
  }
}

/* ==========================================================================
   RSVP & Wishes Wall
   ========================================================================== */

function getWishes() {
  try {
    const raw = localStorage.getItem(WISHES_STORAGE_KEY);
    if (!raw) return [...SEED_WISHES];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_WISHES];
  } catch {
    return [...SEED_WISHES];
  }
}

function saveWish(wish) {
  const list = getWishes();
  list.unshift(wish);
  try {
    localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    // Ignore storage quota issues
  }
}

function renderWishes() {
  const listEl = document.getElementById('wishes-list');
  const countEl = document.getElementById('wishes-count');
  if (!listEl) return;

  const alreadyRevealed = listEl.classList.contains('sc-in');
  const wishes = getWishes();
  if (countEl) countEl.textContent = `${wishes.length} ${wishes.length === 1 ? 'note' : 'notes'}`;

  listEl.innerHTML = '';
  wishes.forEach((w) => {
    const item = document.createElement('div');
    item.className = alreadyRevealed ? 'wish-item sc-in' : 'wish-item';

    const meta = document.createElement('div');
    meta.className = 'wish-meta';

    const name = document.createElement('span');
    name.textContent = w.name;

    const badge = document.createElement('span');
    badge.className = 'wish-badge';
    badge.textContent = w.attending === 'yes' ? 'Attending' : 'With love';

    meta.append(name, badge);

    const text = document.createElement('p');
    text.className = 'wish-text';
    text.textContent = w.note || (w.attending === 'yes' ? 'Cannot wait to celebrate together!' : 'Sending warmest wishes!');

    item.append(meta, text);
    listEl.appendChild(item);
  });
}

function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const attendingSelect = document.getElementById('guest-attending');
  const countWrap = document.getElementById('guest-count-wrap');
  const eventsFieldset = document.getElementById('events-fieldset');
  const errorEl = document.getElementById('rsvp-error');
  const successBox = document.getElementById('rsvp-success');

  if (!form) return;

  const syncAttendanceVisibility = () => {
    const isYes = attendingSelect.value === 'yes';
    if (countWrap) countWrap.style.display = isYes ? '' : 'none';
    if (eventsFieldset) eventsFieldset.style.display = isYes ? '' : 'none';
  };

  attendingSelect.addEventListener('change', syncAttendanceVisibility);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value.trim();
    const attending = attendingSelect.value;
    const count = document.getElementById('guest-count').value;
    const note = document.getElementById('guest-note').value.trim();
    const checkedEvents = Array.from(form.querySelectorAll('input[name="events"]:checked')).map((c) => c.value);

    if (!name) {
      errorEl.textContent = 'Please enter your name so the couple knows who is responding.';
      errorEl.hidden = false;
      return;
    }

    errorEl.hidden = true;
    saveWish({ name, attending, note });
    renderWishes();

    const summaryLines = [
      `Wedding RSVP for ${config.partner1} & ${config.partner2}`,
      `Guest: ${name}`,
      `Response: ${attending === 'yes' ? `Joyfully attending (${count} ${count === '1' ? 'guest' : 'guests'})` : 'Celebrating from afar'}`,
      attending === 'yes' && checkedEvents.length ? `Events: ${checkedEvents.join(', ')}` : '',
      note ? `Note: ${note}` : ''
    ].filter(Boolean);

    const encodedMsg = encodeURIComponent(summaryLines.join('\n'));
    const waDigits = (config.whatsapp || '').replace(/[^\d]/g, '');
    const waLink = document.getElementById('whatsapp-rsvp-link');
    const emailLink = document.getElementById('email-rsvp-link');

    if (waLink) {
      waLink.href = waDigits ? `https://wa.me/${waDigits}?text=${encodedMsg}` : `https://wa.me/?text=${encodedMsg}`;
    }
    if (emailLink) {
      const subject = encodeURIComponent(`RSVP: ${name} for ${config.partner1} & ${config.partner2}`);
      emailLink.href = `mailto:${config.email || ''}?subject=${subject}&body=${encodedMsg}`;
    }

    successBox.hidden = false;
    showToast('RSVP recorded! Thank you.');
  });
}

/* ==========================================================================
   Calendar (.ics) Export
   ========================================================================== */

function downloadICS(events, filename) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Coastal Wedding Invitation//EN'
  ];

  events.forEach((ev, idx) => {
    const start = formatIcsDate(ev.date, ev.time || '10:00');
    const end = formatIcsDate(ev.date, ev.time || '10:00', 2);
    lines.push(
      'BEGIN:VEVENT',
      `UID:wedding-${idx}-${Date.now()}@coastalinvite`,
      `DTSTAMP:${formatIcsDate(new Date().toISOString().slice(0, 10), '12:00')}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcs(`${config.partner1} & ${config.partner2} — ${ev.title}`)}`,
      `LOCATION:${escapeIcs(`${ev.place}, ${config.venueName}, ${config.venueAddress}`)}`,
      `DESCRIPTION:${escapeIcs(ev.attire ? `Attire: ${ev.attire}` : 'Wedding Celebration')}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Calendar file downloaded');
}

function formatIcsDate(dateStr, timeStr, addHours = 0) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, (hh || 10) + addHours, mm || 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
}

function escapeIcs(str) {
  return String(str).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/* ==========================================================================
   Customize & Shareable Invitation Link Drawer
   ========================================================================== */

function initCustomizerDrawer() {
  const drawer = document.getElementById('customize-drawer');
  const openBtn = document.getElementById('open-customizer');
  const footerBtn = document.getElementById('footer-customize-btn');
  const closeBtn = document.getElementById('close-customizer');
  const backdrop = document.getElementById('drawer-backdrop');
  const guestCheckbox = document.getElementById('guest-mode-checkbox');
  const copyShareBtn = document.getElementById('copy-share-url');
  const resetBtn = document.getElementById('reset-defaults-btn');

  if (!drawer) return;

  const openDrawer = () => {
    populateCustomizerFields();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  };

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  };

  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (footerBtn) footerBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  const bindField = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      config[key] = el.value;
      renderAll();
    });
  };

  bindField('c-partner1', 'partner1');
  bindField('c-partner2', 'partner2');
  bindField('c-opener', 'opener');
  bindField('c-date', 'date');
  bindField('c-time', 'time');
  bindField('c-quote', 'storyQuote');
  bindField('c-venue-name', 'venueName');
  bindField('c-venue-address', 'venueAddress');
  bindField('c-maps-url', 'mapsUrl');
  bindField('c-attire', 'attireNote');
  bindField('c-travel', 'travelNote');
  bindField('c-whatsapp', 'whatsapp');
  bindField('c-email', 'email');

  if (guestCheckbox) {
    guestCheckbox.addEventListener('change', updateShareUrlPreview);
  }

  if (copyShareBtn) {
    copyShareBtn.addEventListener('click', () => {
      const guestMode = guestCheckbox ? guestCheckbox.checked : true;
      copyText(buildShareUrl(guestMode), 'Shareable invitation link copied');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      config = structuredClone(DEFAULT_CONFIG);
      populateCustomizerFields();
      renderAll();
      showToast('Restored default invitation details');
    });
  }
}

function populateCustomizerFields() {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  };

  setVal('c-partner1', config.partner1);
  setVal('c-partner2', config.partner2);
  setVal('c-opener', config.opener);
  setVal('c-date', config.date);
  setVal('c-time', config.time);
  setVal('c-quote', config.storyQuote);
  setVal('c-venue-name', config.venueName);
  setVal('c-venue-address', config.venueAddress);
  setVal('c-maps-url', config.mapsUrl);
  setVal('c-attire', config.attireNote);
  setVal('c-travel', config.travelNote);
  setVal('c-whatsapp', config.whatsapp);
  setVal('c-email', config.email);

  const eventsWrap = document.getElementById('c-events-editor');
  if (eventsWrap) {
    eventsWrap.innerHTML = '';
    config.events.forEach((ev, idx) => {
      const box = document.createElement('div');
      box.className = 'c-event-box';
      box.innerHTML = `
        <p class="c-event-box-title">Celebration ${idx + 1}</p>
        <div class="field-group">
          <label for="ce-title-${idx}">Title</label>
          <input id="ce-title-${idx}" type="text" />
        </div>
        <div class="drawer-grid-2">
          <div class="field-group">
            <label for="ce-date-${idx}">Date</label>
            <input id="ce-date-${idx}" type="date" />
          </div>
          <div class="field-group">
            <label for="ce-time-${idx}">Time</label>
            <input id="ce-time-${idx}" type="time" />
          </div>
        </div>
        <div class="drawer-grid-2">
          <div class="field-group">
            <label for="ce-place-${idx}">Place</label>
            <input id="ce-place-${idx}" type="text" />
          </div>
          <div class="field-group">
            <label for="ce-attire-${idx}">Attire</label>
            <input id="ce-attire-${idx}" type="text" />
          </div>
        </div>
      `;
      eventsWrap.appendChild(box);

      const hook = (suffix, prop) => {
        const input = document.getElementById(`ce-${suffix}-${idx}`);
        if (!input) return;
        input.value = ev[prop] || '';
        input.addEventListener('input', () => {
          config.events[idx][prop] = input.value;
          renderAll();
        });
      };

      hook('title', 'title');
      hook('date', 'date');
      hook('time', 'time');
      hook('place', 'place');
      hook('attire', 'attire');
    });
  }

  updateShareUrlPreview();
}

function updateShareUrlPreview() {
  const input = document.getElementById('generated-share-url');
  const guestCheckbox = document.getElementById('guest-mode-checkbox');
  if (!input) return;
  input.value = buildShareUrl(guestCheckbox ? guestCheckbox.checked : true);
}

/* ==========================================================================
   Clipboard & Toast Helpers
   ========================================================================== */

let toastTimer = null;

function copyText(text, message) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(message),
      () => fallbackCopy(text, message)
    );
  } else {
    fallbackCopy(text, message);
  }
}

function fallbackCopy(text, message) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(message);
  } catch {
    showToast('Copy failed — please copy manually');
  }
  ta.remove();
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}
