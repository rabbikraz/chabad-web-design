/* ==========================================================================
   Chabad in South Beach — ChabadOne DOM restructuring layer
   Pasted (minified) into the Custom Footer Code box inside a <script> tag,
   after the Swiper 11 CDN tag.

   Rules of the road:
   - One IIFE, strict mode, no global leaks.
   - Every feature runs in its own try/catch: a missing element or a CMS
     markup change skips that feature silently and never kills the rest.
   - No content is hardcoded that the CMS renders (times, events, photos);
     everything is read from the live widgets.
   - Homepage-only rebuilds are gated on the pathname.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     IMPACT REPORT MENU LINK (2026-12-22)
     The CMS menu is stuck on the old Impact Report page (aid 7769784, shows
     "xml error") although that page is hidden and the new one (7770098) is
     set to show. Point its links at the new page, and send anyone who lands
     on the old page there too. Remove once ChabadOne fixes the menu.
     ------------------------------------------------------------------ */
  var IMPACT_OLD = /\/7769784(?=[\/?#]|$)/;
  var IMPACT_NEW = '/templates/articlecco_cdo/aid/7770098/jewish/Impact-Report.htm';
  function fixImpactLinks() {
    document.querySelectorAll('a[href*="7769784"]').forEach(function (a) {
      if (IMPACT_OLD.test(a.getAttribute('href'))) a.setAttribute('href', IMPACT_NEW);
    });
  }
  try {
    if (IMPACT_OLD.test(window.location.pathname) && window.top === window) {
      window.location.replace(IMPACT_NEW);
      return;
    }
    fixImpactLinks();
  } catch (e) { /* never block the rest of the site */ }

  /* ------------------------------------------------------------------
     LOGO MARK — DECISION FLAG (review before launch)
     true  = replace the CMS logo <img> with the arched monogram SVG
             from the design file.
     false = keep the current uploaded logo image, restyled by CSS.
     ------------------------------------------------------------------ */
  var USE_MONOGRAM_LOGO = false;
  var LOGO_SVG =
    '<span class="sb-logo-mark" aria-hidden="true">' +
    '<svg width="20" height="26" viewBox="0 0 20 26" fill="none" stroke="#E2C179" stroke-width="1.6" stroke-linecap="round">' +
    '<path d="M10 24V9"/><path d="M10 12 4 8v10"/><path d="M10 12l6-4v10"/><path d="M2 24h16"/>' +
    '</svg></span>';

  var CHEVRON_LEFT =
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
  var CHEVRON_RIGHT =
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';

  /* ------------------------------------------------------------------
     PAGE RULES ROUTER — per-article/per-event asset bundles.
     Add entries as needed:
       { aid: '1234567', href: 'https://...css', type: 'style' }
       { aid: '1234567', href: 'https://...js',  type: 'script' }
       { aid: '1234567', css: '.selector{...}',  type: 'inline-style' }
     `aid` matches anywhere in location.href (array allowed).
     ------------------------------------------------------------------ */
  var PAGE_RULES = [];

  /* ------------------------------------------------------------------
     SPONSORSHIP TIERS — per-event pill buttons above the Additional
     Donation field on /tools/events/register_cdo/eventid/<ID> pages.
     Add an entry per event ID (find it in the event page URL):

       '20383': {
         heading: 'Sponsorship Opportunities',
         blurb: 'Sponsors help cover the evening.',
         tiers: [
           { label: 'Presenting Sponsor', amount: 5000 },
           { label: 'Gold Sponsor', amount: 1800 },
           { label: 'Friend of the Event', amount: 180 }
         ]
       }

     Clicking a pill writes the amount into the donation field (and the
     order total updates); clicking again clears it. ?sponsor=1800 in a
     link pre-selects a tier. window.SB_SPONSOR_TIERS overrides all.
     ------------------------------------------------------------------ */
  var SPONSOR_TIERS = window.SB_SPONSOR_TIERS || {};

  /* ------------------------------------------------------------------
     PER-PAGE THEMES — recolor an event/program page to match its flyer.
     Keys are matched anywhere in the URL (event id, article aid, or a
     slug). Colors: accent (buttons/pills/links), accentDark (hover),
     band (dark info band), soft (light fills / table header strip).

       '23338': { accent: '#4E6B54', accentDark: '#3D5643',
                  band: '#2F4436', soft: '#F5EEE3' }

     Anything not set falls back to the site palette.

     skin: 'sage' etc. adds html.sb-skin-<name> (style.css section 25) and
     turns the event description into a flyer panel (buildFlyerDesc):
     a line followed by "- item" lines becomes a heading + bullet list.
     font: a Google Fonts family string loaded only on that page.
     ------------------------------------------------------------------ */
  var PAGE_THEMES = {
    // Men's Club "Wisdom & Whiskey" (flyer: sage, blush display type)
    '24234': { accent: '#70766B', accentDark: '#4A5243', band: '#3E4437',
               soft: '#ECEAE2', skin: 'sage', font: 'Rozha+One',
               flyerIntro: false, flyerNote: false },
    // Wisdom & Whiskey, Dec 28 2026 (Jamaican menu): same flyer, same look
    '24585': { accent: '#70766B', accentDark: '#4A5243', band: '#3E4437',
               soft: '#ECEAE2', skin: 'sage', font: 'Rozha+One',
               flyerIntro: false, flyerNote: false },
    // Jewish Women's Circle "Sparks of Wisdom" (flyer: blush, plum serif, gold)
    '24330': { accent: '#5B3F66', accentDark: '#452F4E', band: '#5B3F66',
               soft: '#F5ECF1', skin: 'blush', layout: 'split',
               font: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500',
               pill: 'RSVP Required', note: 'Sponsorship opportunities available' },
    // Chanukah Cookie Decorating (flyer: mustard header with iced menorah +
    // dreidel cookies, white body, royal-blue icon tiles, Fredoka/Nunito).
    // layout:'cookie' rebuilds the top of the page as that flyer
    // (buildFlyerCookie); the CMS banner + description are hidden.
    '24439': { accent: '#2D52AA', accentDark: '#1F3C86', band: '#14193A',
               soft: '#FFF4D6', skin: 'cookie', layout: 'cookie',
               font: 'Fredoka:wght@600;700&family=Nunito:wght@600;700;800',
               cookie: {
                 eyebrow: 'Chabad in South Beach',
                 title: ['Chanukah', 'Cookie', 'Decorating'],
                 sub: 'with cookie artist Esty Mann',
                 img: 'chanukah/cookies-v3.jpg', imgAlt: 'Iced menorah and dreidel cookies',
                 rows: [
                   { icon: 'cal', big: 'Tuesday, Dec 1', small: '5:30 – 6:30 PM', link: 'ical' },
                   { icon: 'pin', big: '320 Meridian Ave', small: 'Miami Beach', link: 'map',
                     href: 'https://maps.google.com/?q=320+Meridian+Ave,+Miami+Beach,+FL+33139' },
                   { icon: 'kid', big: 'For kids of all ages!', small: 'Under 4 must come with a parent' },
                   { icon: 'art', big: 'Crafts, snacks & more!' },
                   { icon: 'tag', big: '$10 per child', small: 'RSVP required' },
                   { icon: 'phone', big: 'More info: Devory', small: '<a href="tel:5636051996">563-605-1996</a>' }
                 ]
               } }
  };
  var FLYER_OPTS = {}; // the matched theme (set by applyPageTheme)
  // the live header code box defines window.SB_PAGE_THEMES (23305, 23338...):
  // merge it over these defaults rather than replacing them
  (function (o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) PAGE_THEMES[k] = o[k]; })(window.SB_PAGE_THEMES || {});

  /* ------------------------------------------------------------------
     HIGH HOLIDAY THEME - burgundy/cream chrome (style.css section 22).
     dist/boot.js sets html.sb-hh early for these article ids so the header
     never flashes the default look; this is the fallback, and the HH pastes
     also flag themselves with a one-line script. Override the list with
     window.SB_HH_PAGES.
     ------------------------------------------------------------------ */
  var HH_PAGES = window.SB_HH_PAGES || ['7472611', '7472654', '7442141', '7495929'];
  /* SUKKOT THEME (style.css section 23, teal/apricot): same mechanism as
     the HH theme. 7511266 = Sukkot landing; add the schedule / meals /
     lulav article ids here AND in build.js once created. */
  var SUKKOT_PAGES = window.SB_SUKKOT_PAGES || ['7511266', '7511368', '7511370', '7511371'];

  function applyHHTheme() {
    var href = window.location.href;
    for (var i = 0; i < HH_PAGES.length; i++) {
      if (href.indexOf(String(HH_PAGES[i])) !== -1) {
        document.documentElement.classList.add('sb-hh');
        return;
      }
    }
  }
  /* DARK PAGE THEME (style.css section 26, black/cream/gold). Mirrors
     darkFlag in build.js; window.SB_DARK_PAGES overrides. */
  /* aid -> palette variant ('' = default black/cream/gold, 'navy' = Yeshiva Day) */
  var DARK_PAGES = window.SB_DARK_PAGES || { '7629705': '', '7629737': 'navy', '7629749': 'manis', '7629781': 'pointe', '7157257': 'events' };
  function applyDarkTheme() {
    var href = window.location.href;
    for (var id in DARK_PAGES) {
      if (href.indexOf(id) !== -1) {
        document.documentElement.classList.add('sb-dark');
        if (DARK_PAGES[id]) document.documentElement.classList.add('sb-dark-' + DARK_PAGES[id]);
        return;
      }
    }
  }
  /* FLYER HERO (style.css section 27): rebuilds a page's flyer at the top,
     above its form. Keyed by article id. Also hides form-intro lines that
     only repeat the hero, and any Submit line after the first. */
  var FLYER_HEROES = window.SB_FLYER_HEROES || {
    '7629749': {
      img: 'manis-friedman.jpg', alt: 'Rabbi Manis Friedman',
      eyebrow: 'CHABAD IN SOUTH BEACH PRESENTS',
      kicker: 'A Shabbat with Rabbi', big: ['Manis', 'Friedman'],
      date: 'DEC 4-5', sub: 'Shabbat Chanukah',
      repeat: /manis friedman|december 4/i,
      font: 'Inter:wght@500;600;700;800'
      /* to lock the form behind a notice again, add:
         soon: { eyebrow: 'COMING SOON', title: '...', text: '...',
                 note: 'Questions? Call or WhatsApp', phone: '786-920-2302' } */
    }
  };
  function initFlyerHero() {
    var href = window.location.href, cfg = null;
    for (var id in FLYER_HEROES) { if (href.indexOf(id) !== -1) { cfg = FLYER_HEROES[id]; break; } }
    if (!cfg || document.querySelector('.sb-fhero')) return;
    var form = document.querySelector('form.userform-form');
    if (!form) return;
    if (cfg.font) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=' + cfg.font + '&display=swap';
      document.head.appendChild(l);
    }
    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    }
    var hero = el('div', 'sb-fhero');
    var photo = el('div', 'sb-fhero-photo');
    var img = document.createElement('img');
    img.src = 'https://cdn.jsdelivr.net/gh/rabbikraz/chabad-web-design@' +
              (window.SB_ASSET_V || 'redesign') + '/assets/' + cfg.img;
    img.alt = cfg.alt || '';
    photo.appendChild(img);
    hero.appendChild(photo);
    var text = el('div', 'sb-fhero-text');
    text.appendChild(el('div', 'sb-fhero-eyebrow', cfg.eyebrow));
    text.appendChild(el('div', 'sb-fhero-kicker', cfg.kicker));
    for (var i = 0; i < cfg.big.length; i++) text.appendChild(el('div', 'sb-fhero-big', cfg.big[i]));
    text.appendChild(el('div', 'sb-fhero-date', cfg.date));
    text.appendChild(el('div', 'sb-fhero-sub', cfg.sub));
    hero.appendChild(text);
    form.parentNode.insertBefore(hero, form);
    /* short intro lines that only repeat the hero (title, date line) */
    if (cfg.repeat) {
      var bits = form.querySelectorAll('.form-header-group, .form-header, .form-subHeader, .form-html h1, .form-html h2, .form-html h3, .form-html h4, .form-html strong');
      for (var k = 0; k < bits.length; k++) {
        var t = bits[k].textContent;
        if (cfg.repeat.test(t) && t.length < 90) bits[k].classList.add('sb-fhero-dupe');
      }
    }
    var subs = form.querySelectorAll('li.form-line button.form-submit-button');
    for (var s = 1; s < subs.length; s++) {
      var li = subs[s].closest('li');
      if (li) li.classList.add('sb-fhero-dupe');
    }
    /* not open yet: wrap the form, lock it (inert: no typing, tabbing or
       submitting) and lay the notice card over it */
    if (cfg.soon) {
      var wrap = el('div', 'sb-fsoon');
      form.parentNode.insertBefore(wrap, form);
      wrap.appendChild(form);
      form.setAttribute('inert', '');
      form.setAttribute('aria-hidden', 'true');
      form.addEventListener('submit', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
      var veil = el('div', 'sb-fsoon-veil');
      var card = el('div', 'sb-fsoon-card');
      card.setAttribute('role', 'status');
      card.appendChild(el('div', 'sb-fsoon-eyebrow', cfg.soon.eyebrow));
      card.appendChild(el('div', 'sb-fsoon-title', cfg.soon.title));
      card.appendChild(el('p', 'sb-fsoon-text', cfg.soon.text));
      if (cfg.soon.phone) {
        var note = el('p', 'sb-fsoon-note', cfg.soon.note + ' ');
        var tel = el('a', '', cfg.soon.phone);
        tel.href = 'tel:+1' + cfg.soon.phone.replace(/\D/g, '');
        note.appendChild(tel);
        card.appendChild(note);
      }
      veil.appendChild(card);
      wrap.appendChild(veil);
    }
  }

  /* TIGHT FLYER PAGES (style.css section 28): flyer starts right under the
     header, site ב"ה hidden (the flyer has its own BS"D), column centered */
  var TIGHT_PAGES = window.SB_TIGHT_PAGES || ['7629705', '7629737', '7629749', '7629781', '7157257', '7640802'];
  function applyTightFlyer() {
    var href = window.location.href;
    for (var i = 0; i < TIGHT_PAGES.length; i++) {
      if (href.indexOf(TIGHT_PAGES[i]) !== -1) { document.documentElement.classList.add('sb-flyer-tight'); return; }
    }
  }

  /* PAST EVENTS (style.css: .sb-ev-past): on any event list built from
     .csb-event cards (Upcoming Events, aid 7157257), cross out events that
     are over. Year comes from the list's .csb-season line; ends are
     computed in Miami time:
       "8:15 AM to 12:30 PM" -> at the last time listed
       "7:30 PM"             -> 3 hours after the start
       no clock time         -> end of the last day ("4-5" = the 5th)
     Rechecks every minute while the page is open. */
  /* Read the .csb-event cards of an Upcoming Events list (the page itself,
     or a fetched copy for the home rail). Returns one entry per card:
     { y, mo, day, end } with end = when it is over, in ms (Miami time),
     or null for a card without a readable date. */
  var CSB_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function csbEventDates(cards, root) {
    var season = (root || document).querySelector('.csb-season');
    var ym = season && season.textContent.match(/20\d\d/);
    var year = ym ? +ym[0] : new Date().getFullYear();
    /* minutes that America/New_York is behind UTC at a given moment */
    function nyOffsetMin(d) {
      try {
        var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' })
          .formatToParts(d).filter(function (x) { return x.type === 'timeZoneName'; })[0].value;
        var m = p.match(/GMT([+-])(\d+)(?::(\d+))?/);
        if (m) return (m[1] === '-' ? 1 : -1) * (+m[2] * 60 + (+m[3] || 0));
      } catch (e) {}
      return d.getTimezoneOffset();
    }
    function nyTime(y, mo, day, h, mi) {
      var guess = Date.UTC(y, mo, day, h, mi);
      return guess + nyOffsetMin(new Date(guess)) * 60000;
    }
    var prevMonth = -1, out = [];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var mEl = c.querySelector('.csb-month'), dEl = c.querySelector('.csb-day');
      if (!mEl || !dEl) { out.push(null); continue; }
      var mo = CSB_MONTHS.indexOf(mEl.textContent.trim().slice(0, 3).toLowerCase());
      var days = dEl.textContent.match(/\d+/g);
      if (mo < 0 || !days) { out.push(null); continue; }
      if (prevMonth > -1 && mo < prevMonth) year++; /* list runs Dec -> Jan */
      prevMonth = mo;
      var day = +days[days.length - 1];
      var tEl = c.querySelector('.csb-time');
      var times = [], re = /(\d{1,2})(?::(\d\d))?\s*(AM|PM)/gi, t;
      while (tEl && (t = re.exec(tEl.textContent))) {
        var h = +t[1] % 12 + (t[3].toUpperCase() === 'PM' ? 12 : 0);
        times.push([h, +t[2] || 0]);
      }
      var end;
      if (times.length > 1) end = nyTime(year, mo, day, times[times.length - 1][0], times[times.length - 1][1]);
      else if (times.length === 1) end = nyTime(year, mo, day, times[0][0], times[0][1]) + 3 * 3600000;
      else end = nyTime(year, mo, day, 23, 59);
      out.push({ y: year, mo: mo, day: +days[0], end: end });
    }
    return out;
  }
  function initPastEvents() {
    var cards = document.querySelectorAll('a.csb-event, div.csb-event');
    if (!cards.length) return;
    var ends = csbEventDates(cards).map(function (d) { return d ? d.end : null; });
    function check() {
      var now = window.SB_NOW ? +new Date(window.SB_NOW) : Date.now();
      for (var k = 0; k < cards.length; k++) {
        if (ends[k] === null || ends[k] === undefined) continue;
        var past = now >= ends[k], card = cards[k], go = card.querySelector('.csb-go');
        if (past === card.classList.contains('sb-ev-past')) continue;
        card.classList.toggle('sb-ev-past', past);
        if (go) {
          if (past) { go.setAttribute('data-sb-label', go.textContent); go.textContent = 'Ended'; }
          else if (go.getAttribute('data-sb-label')) go.textContent = go.getAttribute('data-sb-label');
        }
      }
    }
    check();
    setInterval(check, 60000);
  }
  function applySukkotTheme() {
    var href = window.location.href;
    for (var i = 0; i < SUKKOT_PAGES.length; i++) {
      if (href.indexOf(String(SUKKOT_PAGES[i])) !== -1) {
        document.documentElement.classList.add('sb-sukkot');
        return;
      }
    }
  }

  /* Pages whose CMS title duplicates their own content heading: hide the
     article header (style.css, html.sb-notitle). Flagged early by boot.js
     too; this is the fallback. Override with window.SB_NOTITLE_PAGES. */
  var NOTITLE_PAGES = window.SB_NOTITLE_PAGES || ['7080118', '7474052', '7437612', '7407611', '7407897', 'eventid/24234', 'eventid/24585', 'eventid/24330', 'eventid/24439', '7629705', '7629737', '7629749', '7629781', '7157257', '7224263', '7224206', '7223919', '7232040', '7232029', '7640802'];

  function applyNoTitle() {
    var href = window.location.href;
    for (var i = 0; i < NOTITLE_PAGES.length; i++) {
      if (href.indexOf(String(NOTITLE_PAGES[i])) !== -1) {
        document.documentElement.classList.add('sb-notitle');
        return;
      }
    }
  }

  function applyPageTheme() {
    var href = window.location.href;
    for (var key in PAGE_THEMES) {
      if (href.indexOf(key) === -1) continue;
      var t = PAGE_THEMES[key];
      var r = document.documentElement.style;
      if (t.accent) {
        r.setProperty('--sb-event-accent', t.accent);
        r.setProperty('--primary-form-color', t.accent);
        r.setProperty('--accent-form-color', t.accent);
      }
      if (t.accentDark) {
        r.setProperty('--sb-event-accent-dark', t.accentDark);
        r.setProperty('--contrast-form-color', t.accentDark);
      }
      if (t.band) r.setProperty('--sb-event-band', t.band);
      if (t.soft) {
        r.setProperty('--sb-event-soft', t.soft);
        r.setProperty('--accent-form-medium', t.soft);
        r.setProperty('--accent-form-light', t.soft);
      }
      document.body.classList.add('sb-themed-page');
      FLYER_OPTS = t;
      if (t.skin) document.documentElement.classList.add('sb-skin', 'sb-skin-' + t.skin);
      if (t.font) {
        var fl = document.createElement('link');
        fl.rel = 'stylesheet';
        fl.href = 'https://fonts.googleapis.com/css2?family=' + t.font + '&display=swap';
        document.head.appendChild(fl);
      }
      break;
    }
  }

  /* ---------------- helpers ---------------- */

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  // The platform's customized jquery.cycle (Aug 2026 build) swaps every
  // slide img src to /images/global/spacer.gif and moves the real URL
  // into an inline background style - recover it from there.
  function slideImgSrc(img) {
    if (!img) return '';
    var src = img.getAttribute('src') || '';
    if (src && !/spacer\.gif/i.test(src)) return src;
    var bg = (img.style && (img.style.backgroundImage || img.style.background)) || '';
    var m = /url\((['\"]?)(.*?)\1\)/.exec(bg);
    return m ? m[2] : '';
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function txt(node) { return node ? node.textContent.replace(/\s+/g, ' ').trim() : ''; }
  // NOTE: no HTML entity may appear literally in this file — the ChabadOne
  // admin decodes entities when saving the code box, which corrupts the
  // script (e.g. an encoded apostrophe becomes ''' — a syntax error).
  // Entities are therefore assembled at runtime from an amp constant.
  // (window.name check is opaque to the minifier's constant folder, so
  // `unsafe` compression can never fold this into a literal entity)
  var AMP = String.fromCharCode(typeof window.name === 'string' ? 38 : 0);
  function esc(s) {
    return String(s)
      .replace(/&/g, AMP + 'amp;')
      .replace(/</g, AMP + 'lt;')
      .replace(/>/g, AMP + 'gt;')
      .replace(/"/g, AMP + 'quot;')
      .replace(/'/g, AMP + '#39;');
  }
  // Each feature is isolated: one broken widget never takes down the rest.
  function safe(name, fn) {
    try { fn(); } catch (e) {
      if (window.console && console.warn) console.warn('[sb-theme] skipped ' + name + ':', e);
    }
  }
  function isHome() {
    var p = window.location.pathname.toLowerCase();
    if (p === '/' || p === '/default.asp' || p === '/default.aspx') return true;
    // the homepage widget table only ever renders on the homepage —
    // this also lets the local test harness (file://) exercise the rebuilds
    return !!document.querySelector('.hp-table .hp-row-first');
  }

  /* ---------------- page rules ---------------- */

  function runPageRules() {
    PAGE_RULES.forEach(function (rule) {
      var aids = Array.isArray(rule.aid) ? rule.aid : [rule.aid];
      var hit = aids.some(function (aid) { return window.location.href.indexOf(String(aid)) !== -1; });
      if (!hit) return;
      if (rule.type === 'script') {
        var s = document.createElement('script');
        s.src = rule.href;
        document.head.appendChild(s);
      } else if (rule.type === 'style') {
        var l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = rule.href;
        document.head.appendChild(l);
      } else if (rule.type === 'inline-style') {
        var st = document.createElement('style');
        st.textContent = rule.css;
        document.head.appendChild(st);
      } else if (rule.type === 'redirect') {
        // assign() instead of a location.href= write: the latter matches
        // a Cloudflare WAF signature and blocks saving the admin code box
        window.location.assign(rule.href);
      }
    });
  }

  /* ---------------- header: logo + subtitle ---------------- */

  function enhanceBranding() {
    var wrap = $('#header_branding .site-logo-wrapper a');
    if (wrap && USE_MONOGRAM_LOGO) {
      var img = wrap.querySelector('img');
      if (img) img.style.display = 'none';
      if (!wrap.querySelector('.sb-logo-mark')) wrap.insertAdjacentHTML('beforeend', LOGO_SVG);
    }
    // Wordmark: full name / short "Chabad SoBe" on small screens (CSS toggles)
    var title = $('a.site_title');
    if (title && !title.querySelector('.sb-title-full')) {
      var textNode = title.firstChild;
      if (textNode && textNode.nodeType === 3 && txt(textNode)) {
        var full = el('span', 'sb-title-full');
        full.textContent = txt(textNode);
        var shortName = el('span', 'sb-title-short');
        shortName.textContent = 'Chabad SoBe';
        title.replaceChild(full, textNode);
        title.insertBefore(shortName, full.nextSibling);
      }
    }
    var sub = title && title.querySelector('.site_subtitle');
    var street = txt($('#footer .footer-street')).replace(/,\s*$/, '');
    if (sub && !txt(sub) && street) {
      var city = txt($('#footer .footer-city-state')).split(',')[0];
      sub.textContent = street + (city ? ' · ' + city : '');
    }
  }

  /* ---------------- header: mobile drawer ---------------- */

  function initMobileMenu() {
    var btn = $('.cs-mobile-menu-open');
    var drawer = $('#header .site-nav-wrapper');
    if (!btn || !drawer) return;
    var icon = btn.querySelector('i');
    if (icon) icon.remove();
    if (!btn.querySelector('.bar')) {
      for (var i = 0; i < 3; i++) btn.appendChild(el('span', 'bar'));
    }
    btn.setAttribute('aria-label', 'Menu');
    $all('.mobile-menu-bottom-links a', drawer).forEach(function (a) {
      if (/^search$/i.test(txt(a))) a.remove();
    });
    $all('#tabContentMain .co_menu_item.multi_level', drawer).forEach(function (item) {
      if (item.querySelector('.sb-sub-toggle')) return;
      var t = el('button', 'sb-sub-toggle');
      t.type = 'button';
      t.setAttribute('aria-label', 'Toggle submenu');
      t.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        item.classList.toggle('sb-open');
      });
      item.appendChild(t);
    });

    var mq = window.matchMedia('(max-width: 1024px)');

    // Inline !important styles: immune to whatever the CMS's own menu JS
    // and stylesheets do to this element on open/close.
    function setOpen(open) {
      document.body.classList.toggle('menu-open', open);
      btn.classList.toggle('active', open);
      if (mq.matches) {
        drawer.style.setProperty('opacity', open ? '1' : '0', 'important');
        drawer.style.setProperty('visibility', open ? 'visible' : 'hidden', 'important');
        drawer.style.setProperty('pointer-events', open ? 'auto' : 'none', 'important');
      }
      if (!open) {
        // sites6.js's own toggle (hidden, but belt-and-suspenders) or the
        // CMS's hover-tracking can leave a submenu flagged open — closing
        // the drawer always starts the next open from a clean slate.
        $all('#tabContentMain .co_menu_item.sb-open, #tabContentMain .co_menu_item.item-open, #tabContentMain .co_menu_item.hover', drawer).forEach(function (it) {
          it.classList.remove('sb-open', 'item-open', 'hover');
        });
      }
    }
    function clearInline() {
      drawer.style.removeProperty('opacity');
      drawer.style.removeProperty('visibility');
      drawer.style.removeProperty('pointer-events');
    }
    // Any click inside a mobile-drawer menu item ALSO bubbles to the CMS's
    // own delegated click handler (bound directly on .co_menu_item), which
    // calls Co.MainNavigation.Show() — harmless on its own (CSS keeps the
    // submenu closed) but an unnecessary side effect that other CMS scripts
    // could react to. Stop it at the item boundary for anything except our
    // own toggle, which manages its own propagation already. Real links
    // (real <a href>) still navigate — stopPropagation never blocks that.
    document.addEventListener('click', function (e) {
      if (!mq.matches) return;
      var item = e.target.closest && e.target.closest('#tabContentMain .co_menu_item');
      if (!item || e.target.closest('.sb-sub-toggle')) return;
      e.stopPropagation();
    }, true);

    btn.addEventListener('click', function () {
      var open = !btn.classList.contains('active');
      setOpen(open);
      // the CMS's own handler may also toggle classes on this click;
      // re-assert our state after it has run
      setTimeout(function () { setOpen(open); }, 50);
    });

    // leaving mobile widths: drop the drawer state + inline overrides
    var onChange = function (e) {
      if (!e.matches) { setOpen(false); clearInline(); }
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);

    // tapping a leaf link closes the drawer
    $all('.site-nav-wrapper a').forEach(function (a) {
      a.addEventListener('click', function () {
        if (document.body.classList.contains('menu-open') && a.getAttribute('href')) {
          setOpen(false);
        }
      });
    });
  }

  /* ---------------- header: nav labels ----------------
     The CMS splits long labels with <br> ("Tourist<br>Info"); replace the
     breaks with spaces so the nav and every clone of it read correctly. */

  function normalizeNavLabels() {
    $all('#tabContentMain span.parent a br').forEach(function (br) {
      br.parentNode.replaceChild(document.createTextNode(' '), br);
    });
    // tiered "Tourist Information" label: as the desktop nav gets tight the
    // CSS hides .sb-nav-t3 ("Tourist Info"), then .sb-nav-t2 ("Tourist").
    // The mobile drawer (no media match) always shows the full label.
    $all('#tabContentMain span.parent a').forEach(function (a) {
      if (a.children.length) return; // text-only labels; never touch icons
      var m = /^tourist\s+(information|info)$/i.exec(txt(a));
      if (!m) return;
      a.textContent = 'Tourist';
      var t2 = el('span', 'sb-nav-t2');
      t2.textContent = ' Info';
      if (m[1].length > 4) { // full "Information" — add the hideable tail
        var t3 = el('span', 'sb-nav-t3');
        t3.textContent = 'rmation';
        t2.appendChild(t3);
      }
      a.appendChild(t2);
    });
  }

  /* ---------------- header: relocate FB like bar to footer ---------------- */

  function relocateFeedbackBar() {
    var bar = $('#header #feedback_bar');
    var social = $('#footer .cs-f-social-icons');
    if (bar && social && social.parentNode) {
      social.parentNode.insertBefore(bar, social.nextSibling);
    }
  }

  /* ---------------- candle-lighting data (homepage widget) ---------------- */

  // Reads the CMS candle-lighting widget. Never hardcode times.
  function getCandleData() {
    var w = $('.widget-4.candlelighting');
    if (!w) return null;
    var rows = $all('.times_wrapper > div', w).map(function (row) {
      var label = txt(row.querySelector('.when_to_light'));
      var time = txt(row.querySelector('span.bold.large'));
      var linkEl = row.querySelector('a');
      var whole = txt(linkEl);
      // "6:33 PM  -  Friday, October 17" → date part after the dash
      var datePart = whole.indexOf('-') !== -1 ? whole.split('-').slice(1).join('-').trim() : '';
      return { label: label, time: time, date: datePart, href: linkEl ? linkEl.getAttribute('href') : '' };
    }).filter(function (r) { return r.time; });

    var parshaA = $('.parsha_content a', w);
    var holidayA = $('.upcomingholiday_content a', w);
    var holidayDate = '';
    if (holidayA) {
      var hd = $all('.upcomingholiday_content div', w).map(txt).filter(function (t) {
        return t && t.indexOf(txt(holidayA)) === -1 && !/upcoming holiday/i.test(t);
      });
      holidayDate = hd.length ? hd[hd.length - 1] : '';
    }
    // Rows are chronological and may cover two events (e.g. Shabbat, then Yom
    // Kippur two days later). Show ONE coherent event: the first "Light" row and
    // the first "Ends" row that follows it - never the last "Ends" on the list.
    var lightIdx = -1;
    rows.some(function (r, i) { if (/^light/i.test(r.label)) { lightIdx = i; return true; } return false; });
    if (lightIdx === -1 && rows.length) lightIdx = 0;
    var endsRow = null;
    for (var ei = lightIdx + 1; ei < rows.length; ei++) {
      if (/ends/i.test(rows[ei].label)) { endsRow = rows[ei]; break; }
    }
    return {
      rows: rows,
      light: lightIdx >= 0 ? rows[lightIdx] : null,
      ends: endsRow,
      parsha: parshaA ? { name: txt(parshaA), href: parshaA.getAttribute('href') } : null,
      holiday: holidayA ? { name: txt(holidayA), href: holidayA.getAttribute('href'), date: holidayDate } : null,
      calendarHref: (rows[0] && rows[0].href) || '/calendar/candlelighting.htm'
    };
  }

  /* ---------------- hero: promo slider → Swiper ---------------- */

  function buildHero() {
    var widget = $('.hp-row-first .promo_slider');
    var slider = widget && $('.slider', widget);
    if (!slider) return;

    // Collect CMS slide content before touching anything.
    var slides = $all('.slides .slide_wrapper', slider).map(function (sw, i) {
      var a = sw.querySelector('a');
      var img = sw.querySelector('img');
      var capSel = sw.getAttribute('caption'); // e.g. ".caption-0"
      var cap = capSel ? slider.querySelector('.captionList li' + capSel) : $all('.captionList li', slider)[i];
      var title = cap ? txt(cap.querySelector('big')) : '';
      var body = '';
      if (cap) {
        var span = cap.querySelector('span');
        if (span) {
          var clone = span.cloneNode(true);
          var big = clone.querySelector('big');
          if (big) big.remove();
          body = txt(clone);
        }
      }
      var more = cap ? cap.querySelector('a.readMore') : null;
      return {
        img: slideImgSrc(img),
        href: a ? (a.getAttribute('href') || '#') : '#',
        title: title,
        body: body,
        ctaText: more ? txt(more) : '',
        ctaHref: more ? (more.getAttribute('href') || '') : ''
      };
    }).filter(function (s) { return s.img || s.title; });

    if (!slides.length) return;

    // Stop the stock jQuery-cycle slider if it already initialized.
    try {
      if (window.jQuery && jQuery.fn && jQuery.fn.cycle) jQuery(slider).cycle('destroy');
    } catch (e) { /* not initialized yet — removal below makes later init a no-op */ }

    var eyebrow = 'Chabad in South Beach · Miami Beach';
    var hero = el('div', 'sb-hero');
    hero.innerHTML =
      '<div class="swiper sb-hero-swiper"><div class="swiper-wrapper">' +
      slides.map(function (s) {
        return (
          '<div class="swiper-slide"><div class="sb-hero-slide">' +
          (s.img ? '<img class="sb-hero-img" src="' + esc(s.img) + '" alt="' + esc(s.title) + '">' : '') +
          '<div class="sb-hero-content"><div class="sb-hero-max"><div class="sb-hero-copy">' +
          '<div class="sb-eyebrow-bars"><i></i><i></i><i></i><span>' + esc(eyebrow) + '</span></div>' +
          (s.title ? '<h1>' + esc(s.title) + '</h1>' : '') +
          (s.body ? '<p>' + esc(s.body) + '</p>' : '') +
          '<div class="sb-hero-ctas">' +
          (s.ctaHref
            ? '<a class="sb-btn sb-btn-primary" href="' + esc(s.ctaHref) + '">' + esc(s.ctaText || 'Read More') + '</a>'
            : '<a class="sb-btn sb-btn-primary" href="' + esc(s.href) + '">Learn more</a>') +
          '</div></div></div></div></div></div>'
        );
      }).join('') +
      '</div></div>' +
      '<div class="sb-hero-controls"><div class="sb-hero-max">' +
      '<div class="swiper-pagination sb-hero-dots"></div>' +
      '<div class="sb-hero-arrows">' +
      '<button type="button" class="sb-hero-prev" aria-label="Previous slide">' + CHEVRON_LEFT + '</button>' +
      '<button type="button" class="sb-hero-next" aria-label="Next slide">' + CHEVRON_RIGHT + '</button>' +
      '</div></div></div>';

    // Replace the CMS slider node entirely (also defuses a late cycle() init).
    slider.parentNode.replaceChild(hero, slider);

    if (typeof window.Swiper === 'function') {
      new window.Swiper(hero.querySelector('.sb-hero-swiper'), {
        loop: slides.length > 1,
        speed: 800,
        autoplay: { delay: 7000, disableOnInteraction: false },
        pagination: { el: hero.querySelector('.sb-hero-dots'), clickable: true },
        navigation: {
          nextEl: hero.querySelector('.sb-hero-next'),
          prevEl: hero.querySelector('.sb-hero-prev')
        }
      });
    } else {
      // CDN failed: show the first slide as a static hero.
      $all('.swiper-slide', hero).forEach(function (s, i) {
        if (i > 0) s.style.display = 'none';
      });
      var ctrl = hero.querySelector('.sb-hero-controls');
      if (ctrl) ctrl.style.display = 'none';
    }
  }

  /* ---------------- welcome: mission widget → two-column band ---------------- */

  function buildWelcome(heroImgSrc) {
    var widget = $('.widget-4.message');
    if (!widget || $('.sb-welcome', widget)) return;
    var wrapper = $('.wrapper', widget);
    var heading = txt($('.widget_header h5', widget));
    var bodyEl = $('.widget_content .bottom_padding', widget) || $('.widget_content', widget);
    var more = $('.widget_content a.readMore', widget);
    if (!wrapper || !bodyEl) return;

    var grid = el('div', 'sb-welcome');
    var left = el('div');
    left.appendChild(el('div', 'sb-eyebrow', 'Welcome'));
    var h2 = el('h2');
    h2.textContent = heading || 'Welcome';
    left.appendChild(h2);
    var body = el('div', 'sb-welcome-body');
    // keep the CMS text exactly as written; only split hard breaks into paragraphs
    bodyEl.innerHTML.split(/<br\s*\/?>\s*<br\s*\/?>/i).forEach(function (chunk) {
      var p = el('p');
      p.innerHTML = chunk;
      if (txt(p)) body.appendChild(p);
    });
    left.appendChild(body);
    if (more) {
      more.classList.add('sb-link-caps');
      more.innerHTML = esc(txt(more)) + ' →';
      var moreWrap = el('div', 'sb-welcome-more');
      moreWrap.appendChild(more);
      left.appendChild(moreWrap);
    }
    grid.appendChild(left);

    if (heroImgSrc) {
      var media = el('div', 'sb-welcome-media');
      media.innerHTML =
        '<div class="sb-arch-img"><img src="' + esc(heroImgSrc) + '" alt=""></div>' +
        '<div class="sb-est-line"><span>Chabad in South Beach · Miami Beach</span></div>';
      grid.appendChild(media);
    } else {
      grid.style.gridTemplateColumns = '1fr';
    }

    wrapper.innerHTML = '';
    wrapper.appendChild(grid);
  }

  /* ---------------- programs: sneak-peek grid ---------------- */

  function wrapPrograms() {
    var container = $('.sneak-peek-container');
    if (!container || $('.sb-programs-grid', container)) return;
    var items = $all('.sneak-peek-item', container);
    if (!items.length) return;

    var title = $('.header-title', container);
    if (title && !$('.sb-eyebrow', container)) {
      container.insertBefore(el('div', 'sb-eyebrow', 'What we do'), title);
    }
    var grid = el('div', 'sb-programs-grid');
    container.insertBefore(grid, items[0]);
    items.forEach(function (it) { grid.appendChild(it); });
    $all('.clear', container).forEach(function (c) { c.remove(); });
  }

  /* ---------------- events: list widget → card rail ---------------- */

  function parseEventDate(smallText) {
    // "Mon, October 13, 2025 - 8:00am" / "Shabbat, October 18, 2025" → { dow, day, mon, time }
    var out = { dow: '', day: '', mon: '', time: '' };
    var m = /^(\w+),\s+(\w+)\s+(\d{1,2}),\s+\d{4}(?:\s*-\s*(.+))?$/.exec(smallText.trim());
    if (m) {
      out.dow = /^shabbat$/i.test(m[1]) ? 'Sat' : m[1].slice(0, 3);
      out.mon = m[2].slice(0, 3);
      out.day = m[3];
      out.time = (m[4] || '').trim();
    }
    return out;
  }

  function buildEventsRail() {
    var widget = $('.widget-4.upcoming_events');
    if (!widget || $('.sb-events-rail', widget)) return;
    var wrapper = $('.wrapper', widget);
    var lis = $all('.widget_content ul li', widget);
    if (!wrapper) return;

    var heading = txt($('.widget_header h5', widget)) || 'Upcoming Events';
    var readMore = $('.widget_content a.readMore', widget);

    /* Source order (Leibel 2026-11-19: the rail showed only Sparks, the one
       event in the CMS Calendar):
       1. the hand-made Upcoming Events page (aid 7157257, the .csb-event
          list: the full program; events that are over are skipped)
       2. the widget's own CMS Calendar items
       3. the Event Reservations list (only events with online sign-up)
       nothing anywhere -> hide the section instead of the empty message. */
    var calItems = lis.map(function (li) {
      var a = li.querySelector('h6 a');
      return a ? { when: txt(li.querySelector('small')), title: txt(a), href: a.getAttribute('href') || '#' } : null;
    }).filter(Boolean);
    widget.style.visibility = 'hidden';
    var PAGE = '/templates/articlecco_cdo/aid/7157257/jewish/Upcoming-Events.htm';
    var LIST = '/tools/events/default_cdo/jewish/Events.htm';
    var done = function (items, href) {
      if (items && items.length) {
        var more = el('a', null, 'All events');
        more.href = href;
        renderEventsRail(wrapper, heading, more, items);
        widget.style.visibility = '';
      } else {
        widget.style.display = 'none';
      }
    };
    var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
      'August', 'September', 'October', 'November', 'December'];
    var p = new XMLHttpRequest();
    p.open('GET', PAGE);
    p.onload = function () {
      var items = [];
      if (p.status === 200) {
        try {
          var doc = new DOMParser().parseFromString(p.responseText, 'text/html');
          var cards = doc.querySelectorAll('a.csb-event, div.csb-event');
          var dates = csbEventDates(cards, doc);
          var now = window.SB_NOW ? +new Date(window.SB_NOW) : Date.now();
          for (var i = 0; i < cards.length; i++) {
            var d = dates[i], c = cards[i], name = c.querySelector('.csb-name');
            if (!d || !name || d.end <= now) continue;
            var tEl = c.querySelector('.csb-time');
            // "8:15 AM to<br> 12:30 PM" -> "8:15am - 12:30pm"
            var time = tEl ? txt(tEl).replace(/\s*(AM|PM)\b/gi, function (m, ap) { return ap.toLowerCase(); })
              .replace(/\s+to\s+/i, ' - ') : '';
            var dow = DOW[new Date(d.y, d.mo, d.day).getDay()];
            items.push({
              when: dow + ', ' + MON[d.mo] + ' ' + d.day + ', ' + d.y + (time ? ' - ' + time : ''),
              title: txt(name),
              href: c.getAttribute('href') || PAGE
            });
          }
        } catch (e) { items = []; }
      }
      if (items.length) done(items, PAGE); else fallback();
    };
    p.onerror = function () { fallback(); };
    p.send();

    function fallback() {
      if (!calItems.length) return loadList();
      renderEventsRail(wrapper, heading, readMore, calItems);
      widget.style.visibility = '';
    }

    function loadList() {
    var x = new XMLHttpRequest();
    x.open('GET', LIST);
    var listDone = function (items) { done(items, LIST); };
    x.onload = function () {
      if (x.status !== 200) return listDone(null);
      var doc = new DOMParser().parseFromString(x.responseText, 'text/html');
      listDone($all('.event', doc).map(function (ev) {
        var a = ev.querySelector('h2 a');
        var date = txt(ev.querySelector('.performance__date'));
        if (!a || !date) return null;
        // "Mon, Nov 23, 2026 - Mon, Nov 23, 2026": keep the first date; a
        // trailing part that is not another date is a time ("- 7:30pm")
        var parts = date.split(/\s+-\s+/);
        var when = parts[0] + (parts[1] && !/\d{4}/.test(parts[1]) ? ' - ' + parts[1] : '');
        return { when: when, title: txt(a), href: a.getAttribute('href') || '#' };
      }).filter(Boolean));
    };
    x.onerror = function () { listDone(null); };
    x.send();
    }
  }

  function renderEventsRail(wrapper, heading, readMore, items) {
    var cards = items.map(function (it) {
      if (!it) return '';
      var d = parseEventDate(it.when);
      return (
        '<div class="sb-event-card">' +
        '<div class="sb-event-main">' +
        '<div class="sb-date-badge">' +
        '<div class="sb-dow">' + esc(d.dow) + '</div>' +
        '<div class="sb-day">' + esc(d.day) + '</div>' +
        '<div class="sb-mon">' + esc(d.mon) + '</div>' +
        '</div>' +
        '<div class="sb-event-info">' +
        '<h3><a href="' + esc(it.href) + '">' + esc(it.title) + '</a></h3>' +
        (d.time ? '<div class="sb-event-when">' + esc(d.time) + '</div>' : '') +
        '</div></div>' +
        '<div class="sb-event-foot"><a class="sb-link-caps" href="' + esc(it.href) + '">Details →</a></div>' +
        '</div>'
      );
    }).join('');
    if (!cards) return;

    var head = el('div', 'sb-events-head');
    head.innerHTML =
      '<div><div class="sb-eyebrow">On the calendar</div><h2>' + esc(heading) + '</h2></div>' +
      '<div class="sb-rail-arrows">' +
      '<button type="button" class="sb-rail-prev" aria-label="Scroll events left">' + CHEVRON_LEFT + '</button>' +
      '<button type="button" class="sb-rail-next" aria-label="Scroll events right">' + CHEVRON_RIGHT + '</button>' +
      '</div>';
    var rail = el('div', 'sb-events-rail', cards);

    wrapper.innerHTML = '';
    wrapper.appendChild(head);
    wrapper.appendChild(rail);
    if (readMore) {
      readMore.classList.add('sb-link-caps');
      readMore.innerHTML = 'All events →';
      var foot = el('div');
      foot.style.marginTop = '4px';
      foot.appendChild(readMore);
      wrapper.appendChild(foot);
    }

    head.querySelector('.sb-rail-prev').addEventListener('click', function () {
      rail.scrollBy({ left: -362, behavior: 'smooth' });
    });
    head.querySelector('.sb-rail-next').addEventListener('click', function () {
      rail.scrollBy({ left: 362, behavior: 'smooth' });
    });
  }

  /* ---------------- this-shabbat band: candle widget restructure ---------------- */

  function buildShabbatBand(candles) {
    var widget = $('.widget-4.candlelighting');
    if (!widget || !candles || $('.sb-shabbat-band', widget)) return;
    var content = $('.widget_content', widget);
    if (!content) return;

    var cols = [];

    var timesHtml = '';
    if (candles.light) {
      timesHtml +=
        '<div class="sb-time-row"><span class="sb-time-big">' + esc(candles.light.time).replace(/\s*(AM|PM)$/i, '<small>$1</small>') +
        '</span><span class="sb-time-label">' + esc(candles.light.label) + (candles.light.date ? ', ' + esc(candles.light.date) : '') + '</span></div>';
    }
    if (candles.ends) {
      timesHtml +=
        '<div class="sb-time-row"><span class="sb-time-big">' + esc(candles.ends.time).replace(/\s*(AM|PM)$/i, '<small>$1</small>') +
        '</span><span class="sb-time-label">' + esc(candles.ends.label) + (candles.ends.date ? ', ' + esc(candles.ends.date) : '') + '</span></div>';
    }
    if (timesHtml) {
      // Eyebrow follows the rows: plain Shabbat, a holiday, or Shabbat running into Yom Tov
      var lightIsHoliday = !!(candles.light && /holiday/i.test(candles.light.label));
      var endsIsHoliday = !!(candles.ends && /holiday/i.test(candles.ends.label));
      var eyebrow = lightIsHoliday ? 'This Yom Tov' : (endsIsHoliday ? 'Shabbat & Yom Tov' : 'This Shabbat');
      cols.push(
        '<div class="sb-shabbat-col"><div class="sb-eyebrow">' + eyebrow + '</div>' + timesHtml +
        '<p style="margin-top:14px"><a class="sb-link-caps" href="' + esc(candles.calendarHref) + '">All candle-lighting times →</a></p></div>'
      );
    }
    if (candles.parsha) {
      cols.push(
        '<div class="sb-shabbat-col"><div class="sb-eyebrow">Weekly Torah Portion</div>' +
        '<h3><a href="' + esc(candles.parsha.href || '#') + '">' + esc(candles.parsha.name) + '</a></h3>' +
        '<a class="sb-link-caps" href="' + esc(candles.parsha.href || '#') + '">Read the summary →</a></div>'
      );
    }
    if (candles.holiday) {
      // High Holidays go to their own landing page; anything else to the events list
      var hName = candles.holiday.name || '';
      var isHH = /rosh\s*hashan|yom\s*kippur/i.test(hName);
      var isSukkot = /sukkot|shemini|shmini|simchat|hoshana/i.test(hName);
      var reserveHref = isHH ? HH_LANDING : (isSukkot ? SUKKOT_LANDING : '/tools/events/default_cdo');
      cols.push(
        '<div class="sb-shabbat-col"><div class="sb-eyebrow">Upcoming Holiday</div>' +
        '<h3><a href="' + esc(candles.holiday.href || '#') + '">' + esc(candles.holiday.name) + '</a></h3>' +
        (candles.holiday.date ? '<p>' + esc(candles.holiday.date) + '</p>' : '') +
        '<a class="sb-btn sb-btn-primary" href="' + reserveHref + '">Reserve for the holidays</a></div>'
      );
    }
    if (!cols.length) return;

    var band = el('div', 'sb-shabbat-band', cols.join(''));
    content.innerHTML = '';
    content.appendChild(band);
  }

  /* ---------------- latest photos: async mosaic ---------------- */

  function buildPhotosHeader(widget) {
    var wrapper = $('.wrapper', widget);
    if (!wrapper || $('.sb-photos-head', wrapper)) return;
    var heading = txt($('.widget_header h5', widget)) || 'Latest Photos';
    var readMore = $('.widget_content a.readMore', widget);
    var head = el('div', 'sb-photos-head');
    head.innerHTML = '<div><div class="sb-eyebrow">Gallery</div><h2>' + esc(heading) + '</h2></div>';
    if (readMore) {
      var link = el('a', 'sb-all-link');
      link.href = readMore.getAttribute('href') || '#';
      link.innerHTML = esc(txt(readMore)) + ' →';
      head.appendChild(link);
    }
    wrapper.insertBefore(head, wrapper.firstChild);
  }

  function initPhotosMosaic() {
    var widget = $('.widget-4.latest_photos');
    if (!widget) return;
    var content = $('.widget_content', widget);
    if (!content) return;

    function ready() { return !!content.querySelector('ul li img'); }
    function finish() {
      safe('photos-header', function () { buildPhotosHeader(widget); });
      widget.classList.add('sb-photos-grid');
    }
    if (ready()) { finish(); return; }

    // Widget populates asynchronously (LatestPhotos.js on domload).
    // Observe narrowly, disconnect on success or after 12s.
    var done = false;
    var mo = new MutationObserver(function () {
      if (done || !ready()) return;
      done = true;
      mo.disconnect();
      finish();
    });
    mo.observe(content, { childList: true, subtree: true });
    setTimeout(function () { if (!done) mo.disconnect(); }, 12000);
  }

  /* ---------------- subscribe: blurb under the heading ---------------- */

  function enhanceSubscribe() {
    var widget = $('.hp_subscribe .widget-4.subscribe');
    if (!widget || $('.sb-subscribe-blurb', widget)) return;
    var header = $('.widget_header', widget);
    var small = $('fieldset small', widget);
    if (!header) return;
    var blurbText = small ? txt(small) : '';
    if (blurbText) {
      header.appendChild(el('p', 'sb-subscribe-blurb', esc(blurbText)));
      small.style.display = 'none';
    }
  }

  /* ---------------- footer rebuild ---------------- */

  function buildFooter() {
    var footer = $('#footer');
    if (!footer || $('.sb-footer-grid', footer)) return;
    var container = $('.footer_container.footer_text', footer);
    var brandBlock = $('.footer3', footer);
    if (!container || !brandBlock) return;

    // Column 1: brand (existing address block) + phone + social
    var grid = el('div', 'sb-footer-grid');
    var col1 = el('div', 'sb-footer-col sb-footer-col-brand');
    var brandRow = el('div', 'sb-footer-brand-row');
    if (USE_MONOGRAM_LOGO) {
      brandRow.innerHTML = LOGO_SVG;
    } else {
      var siteLogo = $('#header_branding .site-logo-wrapper img');
      if (siteLogo) brandRow.appendChild(siteLogo.cloneNode(false));
    }
    var titleSpan = brandBlock.querySelector('.footer-title');
    if (titleSpan) brandRow.appendChild(titleSpan);
    col1.appendChild(brandRow);
    var addr = brandBlock.querySelector('.footer-address');
    if (addr) col1.appendChild(addr);
    // phone: the bare text node/span in footer3
    var phoneText = txt(brandBlock).replace(txt(addr) || '', '').trim();
    var phoneMatch = /(\d{3}[-.\s]\d{3}[-.\s]\d{4})/.exec(phoneText);
    if (phoneMatch) {
      var tel = el('a', 'sb-footer-phone');
      tel.href = 'tel:' + phoneMatch[1].replace(/\D/g, '');
      tel.textContent = phoneMatch[1];
      col1.appendChild(tel);
    }
    var social = $('.cs-f-social-icons', footer);
    if (social) col1.appendChild(social);
    var fb = $('#feedback_bar', footer);
    if (fb) col1.appendChild(fb);
    grid.appendChild(col1);

    // Column 2: Visit — top-level nav links cloned from the main menu
    var col2 = el('div', 'sb-footer-col');
    col2.appendChild(el('div', 'sb-footer-col-title', 'Visit'));
    // owner-requested exclusions from the footer Visit column
    var VISIT_EXCLUDE = [/donate/i, /yerushalaim/i, /^sign\s*in$/i];
    var excluded = function (t) {
      return VISIT_EXCLUDE.some(function (re) { return re.test(t); });
    };
    var visit = el('div', 'sb-footer-links');
    visit.innerHTML = '<a href="/">Home</a>';
    $all('#tabContentMain .co_menu_item span.parent > div > a.parent').forEach(function (a) {
      if (excluded(txt(a))) return;
      visit.innerHTML += '<a href="' + esc(a.getAttribute('href') || '#') + '">' + esc(txt(a)) + '</a>';
    });
    $all('#header_container .links .float_left .topBarLink a').forEach(function (a) {
      if (/^home$/i.test(txt(a)) || excluded(txt(a))) return;
      visit.innerHTML += '<a href="' + esc(a.getAttribute('href') || '#') + '">' + esc(txt(a)) + '</a>';
    });
    col2.appendChild(visit);
    grid.appendChild(col2);

    // Column 3: Get involved — submenu highlights + contact + donate button
    var col3 = el('div', 'sb-footer-col');
    col3.appendChild(el('div', 'sb-footer-col-title', 'Get involved'));
    var involved = el('div', 'sb-footer-links');
    var seen = {};
    $all('#tabContentMain .co_submenu_container a.item').slice(0, 5).forEach(function (a) {
      var t = txt(a);
      if (!t || seen[t]) return;
      seen[t] = 1;
      involved.innerHTML += '<a href="' + esc(a.getAttribute('href') || '#') + '">' + esc(t) + '</a>';
    });
    var contact = $('#header_container .contact_link a');
    if (contact) involved.innerHTML += '<a href="' + esc(contact.getAttribute('href')) + '">Contact Us</a>';
    col3.appendChild(involved);
    var donate = $('#tabContentMain .donate_link a.parent');
    if (donate) {
      var btn = el('a', 'sb-btn sb-btn-primary');
      btn.href = donate.getAttribute('href') || '#';
      btn.textContent = 'Donate';
      col3.appendChild(btn);
    }
    grid.appendChild(col3);

    // Bottom bar: keep the CMS copyright/powered-by/privacy text intact
    var bottom = el('div', 'sb-footer-bottom');
    var powered = el('span');
    // Move the loose powered-by nodes (text + links) into the bottom bar
    var copyParent = $('.copyright_text .bottom_padding', footer) || container;
    var loose = [];
    Array.prototype.slice.call(copyParent.childNodes).forEach(function (n) {
      if (n.nodeType === 3 && txt(n)) loose.push(n);
      else if (n.nodeType === 1 && n.tagName === 'A') loose.push(n);
    });
    loose.forEach(function (n) { powered.appendChild(n); });
    bottom.appendChild(el('span', null, '© ' + new Date().getFullYear() + ' ' + esc(txt(titleSpan) || 'Chabad in South Beach') + '. All rights reserved.'));
    bottom.appendChild(powered);

    container.innerHTML = '';
    container.appendChild(grid);
    footer.appendChild(bottom);
  }

  /* ---------------- event page hero + info band ----------------
     Rebuild the top of the registration form: flyer as a wide banner,
     centered description, and a dark Location/Date band built from the
     CMS's own column2 data (map + iCal links preserved). */

  function buildEventHero() {
    var form = $('#RegisterSinglePage');
    if (!form || $('.sb-event-hero') || $('.sb-event-band')) return;
    var header = $('#RegisterHeader', form);
    if (!header) return;

    var bannerWrap = header.querySelector('.banner_image');
    var bannerImg = bannerWrap && bannerWrap.querySelector('img');
    if (bannerImg && bannerImg.getAttribute('src')) {
      var hero = el('div', 'sb-event-hero');
      hero.appendChild(bannerImg);
      form.insertBefore(hero, form.firstChild);
      bannerWrap.style.display = 'none';
    }

    var desc = header.querySelector('.event_description');
    if (desc && txt(desc)) desc.classList.add('sb-event-desc');
    var name = header.querySelector('.event_name');
    if (name) name.classList.add('sb-event-name');

    var col2 = header.querySelector('.column2');
    if (col2) {
      var cells = [];
      var loc = col2.querySelector('.map_link a');
      if (loc) {
        var locInner = loc.querySelector('div');
        cells.push(
          '<div class="sb-band-cell"><div class="sb-eyebrow">Location</div>' +
          '<a href="' + esc(loc.getAttribute('href') || '#') + '" target="_blank" rel="noopener">' +
          (locInner ? locInner.innerHTML : esc(txt(loc))) + '</a></div>'
        );
      }
      var ical = col2.querySelector('.ical_link a');
      if (ical) {
        var dateText = txt(ical.querySelector('div') || ical);
        cells.push(
          '<div class="sb-band-cell"><div class="sb-eyebrow">Date</div>' +
          '<a href="' + esc(ical.getAttribute('href') || '#') + '" title="Download iCal">' +
          esc(dateText) + '</a></div>'
        );
      }
      if (cells.length) {
        var band = el('div', 'sb-event-band', cells.join(''));
        header.parentNode.insertBefore(band, header.nextSibling);
        col2.style.display = 'none';
      }
    }
  }

  /* ---------------- flyer-skinned event description ----------------
     Only on html.sb-skin pages (PAGE_THEMES skin). The CMS description
     is plain text with <br>s; blank lines split it into blocks. A block
     whose following lines start with "- " becomes a flyer section
     (display heading + bullets, laid out in columns); every other block
     stays a paragraph. The hero banner and this panel join into one
     flyer-coloured card (style.css section 25). */

  /* layout:'split' (flyer with a text column + When/Where column): one
     card under the hero holding the description (each line a paragraph)
     on the left and the info band's data, relabelled When/Where, on the
     right, plus an optional pill (scrolls to the reservation form) and
     a small note. The dark band itself is hidden. */
  function buildFlyerSplit(desc) {
    var band = $('.sb-event-band');
    var paras = desc.innerHTML.split(/<br\s*\/?>/i).map(function (s) { return s.trim(); })
      .filter(Boolean).map(function (s) { return '<p>' + s + '</p>'; }).join('');
    var info = '';
    if (band) {
      var cells = $all('.sb-band-cell', band);
      var when = '', where = '';
      cells.forEach(function (c) {
        var label = txt($('.sb-eyebrow', c)).toLowerCase();
        var a = $('a', c);
        if (!a) return;
        var href = esc(a.getAttribute('href') || '#');
        if (label === 'date') {
          var d = txt(a), m = /^(.*?\d{4})\s+(.+)$/.exec(d);
          when = '<div class="sb-fs-cell"><div class="sb-fs-label">When</div>' +
            '<a class="sb-fs-big" href="' + href + '" title="Add to calendar">' +
            (m ? esc(m[1]) + '<br>' + esc(m[2].split(/\s*-\s*/)[0]) /* start time only, like the flyer */ : esc(d)) + '</a></div>';
        } else if (label === 'location') {
          var parts = (($('div', a) || a).innerHTML).split(/<br\s*\/?>/i);
          where = '<div class="sb-fs-cell"><div class="sb-fs-label">Where</div>' +
            '<a href="' + href + '" target="_blank" rel="noopener"><span class="sb-fs-big">' + parts[0] + '</span>' +
            (parts.length > 1 ? '<span class="sb-fs-small">' + parts.slice(1).join('<br>') + '</span>' : '') + '</a></div>';
        }
      });
      info = when + where;
      band.style.display = 'none';
    }
    if (FLYER_OPTS.pill) info += '<a class="sb-fs-pill" href="#RegisterBody">' + esc(FLYER_OPTS.pill) + '</a>';
    desc.setAttribute('data-sb-flyer', '1');
    desc.classList.add('sb-flyer', 'sb-flyer-split');
    desc.innerHTML = '<div class="sb-fs-grid"><div class="sb-fs-text">' + paras + '</div>' +
      (info ? '<div class="sb-fs-info">' + info + '</div>' : '') + '</div>' +
      (FLYER_OPTS.note ? '<div class="sb-fs-note">' + esc(FLYER_OPTS.note) + '</div>' : '');
  }

  /* layout:'cookie' (flyer with a coloured header block + icon rows): the
     whole top of the page is rebuilt from FLYER_OPTS.cookie: header block
     (eyebrow, display title, subtitle, artwork from assets/) over a wave,
     then one row per flyer line, each with a square icon tile. Rows with
     link:'ical' / link:'map' take the CMS's own calendar / map links. The
     CMS banner, title + description column and info band are hidden. */
  var CK_ICONS = {
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    kid: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M7 10.5h10M12 15l-3.5 6M12 15l3.5 6"/>',
    art: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.3-1-1.7-1-3 0-1.1.9-2 2-2h2.2A3.8 3.8 0 0 0 21 10.2C21 6.2 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.7-1.6"/>'
  };
  function buildFlyerCookie() {
    var c = FLYER_OPTS.cookie, form = $('#RegisterSinglePage');
    if (!c || !form || $('.sb-ck')) return;
    var band = $('.sb-event-band'), links = {};
    if (band) {
      $all('.sb-band-cell', band).forEach(function (cell) {
        var label = txt($('.sb-eyebrow', cell)).toLowerCase(), a = $('a', cell);
        if (a) links[label === 'date' ? 'ical' : label === 'location' ? 'map' : label] = a.getAttribute('href');
      });
    }
    var rows = c.rows.map(function (r) {
      var href = (r.link && links[r.link]) || r.href || '';
      var big = esc(r.big);
      if (href) {
        big = '<a href="' + esc(href) + '"' + (/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '') +
          (r.link === 'ical' ? ' title="Add to calendar"' : '') + '>' + big + '</a>';
      }
      return '<div class="sb-ck-row"><span class="sb-ck-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (CK_ICONS[r.icon] || '') +
        '</svg></span><div class="sb-ck-txt"><div class="sb-ck-big">' + big + '</div>' +
        (r.small ? '<div class="sb-ck-small">' + r.small + '</div>' : '') + '</div></div>';
    }).join('');
    // img: a site path / full URL (an image uploaded in ChabadOne) or a file
    // in assets/; imgFallback (assets/) loads if the first one fails
    function ckAsset(f) {
      return /^(https?:)?\//.test(f) ? f : 'https://cdn.jsdelivr.net/gh/rabbikraz/chabad-web-design@' +
        (window.SB_ASSET_V || 'redesign') + '/assets/' + f;
    }
    var img = c.img ? '<img class="sb-ck-art" src="' + esc(ckAsset(c.img)) + '" alt="' + esc(c.imgAlt || '') + '"' +
      (c.imgFallback ? ' data-fallback="' + esc(ckAsset(c.imgFallback)) + '"' : '') + '>' : '';
    var card = el('div', 'sb-ck',
      '<div class="sb-ck-head"><div class="sb-ck-bsd">BS”D</div><div class="sb-ck-headin">' +
      '<div class="sb-ck-words"><div class="sb-ck-eyebrow">' + esc(c.eyebrow) + '</div>' +
      '<h1 class="sb-ck-title">' + c.title.map(esc).join('<br>') + '</h1>' +
      (c.sub ? '<div class="sb-ck-sub">' + esc(c.sub) + '</div>' : '') + '</div>' + img + '</div>' +
      '<svg class="sb-ck-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 30 C 200 0, 400 60, 600 30 S 1000 0, 1200 30 V60 H0z" fill="currentColor"/></svg></div>' +
      '<div class="sb-ck-rows">' + rows + '</div>');
    form.insertBefore(card, form.firstChild);
    var art = card.querySelector('.sb-ck-art[data-fallback]');
    if (art) art.addEventListener('error', function () {
      var fb = art.getAttribute('data-fallback');
      art.removeAttribute('data-fallback');
      if (fb) art.src = fb;
    });
    document.documentElement.classList.add('sb-ck-page');
  }

  function buildFlyerDesc() {
    if (!document.documentElement.classList.contains('sb-skin')) return;
    if (FLYER_OPTS.layout === 'cookie') { buildFlyerCookie(); return; }
    var desc = $('#RegisterHeader .event_description');
    if (!desc || desc.getAttribute('data-sb-flyer')) return;
    if (FLYER_OPTS.layout === 'split') { buildFlyerSplit(desc); return; }
    var lines = desc.innerHTML.split(/<br\s*\/?>/i).map(function (s) { return s.trim(); });
    var blocks = [], cur = [];
    lines.concat(['']).forEach(function (l) {
      if (l) cur.push(l);
      else if (cur.length) { blocks.push(cur); cur = []; }
    });
    if (!blocks.length) return;
    var intro = [], sections = [], outro = [];
    blocks.forEach(function (b) {
      var bullets = b.slice(1).filter(function (l) { return /^[-•*]\s*/.test(l); });
      if (b.length > 1 && bullets.length === b.length - 1) {
        sections.push('<div class="sb-flyer-sec"><h3>' + b[0].replace(/:\s*$/, '')
          // flyer-style headings: "Enjoy a full Japanese menu" -> "Japanese menu"
          .replace(/^enjoy\s+(?:(?:a|an|the|our)\s+)?(?:full\s+)?/i, '') + '</h3><ul>' +
          bullets.map(function (l) { return '<li>' + l.replace(/^[-•*]\s*/, '') + '</li>'; }).join('') +
          '</ul></div>');
      } else {
        (sections.length ? outro : intro).push('<p>' + b.join('<br>') + '</p>');
      }
    });
    if (!sections.length) return;
    // theme flags: flyerIntro:false / flyerNote:false drop the paragraphs
    // before / after the columns on this page only (the CMS text is untouched)
    if (FLYER_OPTS.flyerIntro === false) intro = [];
    if (FLYER_OPTS.flyerNote === false) outro = [];
    desc.setAttribute('data-sb-flyer', '1');
    desc.classList.add('sb-flyer');
    desc.innerHTML =
      (intro.length ? '<div class="sb-flyer-intro">' + intro.join('') + '</div>' : '') +
      '<div class="sb-flyer-cols">' + sections.join('') + '</div>' +
      (outro.length ? '<div class="sb-flyer-note">' + outro.join('') + '</div>' : '');
  }

  /* event-listing theming + read-more clamp moved to
     src/register-autofill.js (header block) for footer size */

  /* registration-page autofill + credit-card fixes moved to
     src/register-autofill.js (ships in the HEADER block: the footer
     code box refuses to save past ~63KB url-encoded) */

  /* ---------------- donate page: "Donate via" payment-app buttons ---------------- */
  /* The donate admin strips <a>/<img> from the intro text, and the old
     logo.clearbit.com API is gone (domain no longer resolves) — so the
     icons live in the repo (assets/pay/*.svg, pinned via jsDelivr like
     every other asset) and get injected here. If the intro text already
     carries a "Donate via:" line, the row hangs right after it;
     otherwise the block (label + row) is added under the intro. */

  function initDonatePayVia() {
    var wrap = document.getElementById('donate-wrapper');
    if (!wrap || wrap.querySelector('.sb-payvia')) return;
    var APPS = [
      { name: 'Zelle',    file: 'zelle',   href: 'https://chabadsobe.com/zelle' },
      { name: 'PayPal',   file: 'paypal',  href: 'https://paypal.me/chabadsofi',
        pkg: 'com.paypal.android.p2pmobile' },
      /* business profiles fail the app's /u/ name-search deep link
         ("can't find this person") — use the QR-style user_id link that
         Venmo's own al:ios/android metadata advertises; web redirects it
         to the profile page (verified 2026-08-30) */
      { name: 'Venmo',    file: 'venmo',   href: 'https://account.venmo.com/code?user_id=3667332215866766364',
        pkg: 'com.venmo' },
      { name: 'Cash App', file: 'cashapp', href: 'https://cash.app/$chabadsobe',
        pkg: 'com.squareup.cash' }
    ];
    /* open the installed app instead of the website on phones:
       - Android Chromium (Chrome/Brave/Edge/Samsung): intent:// URL names
         the app package and carries a web fallback for when it's absent
       - iOS: https universal links already do app-or-website natively,
         but only on a plain same-tab tap - so no target=_blank there
       Zelle has no pkg: it lives inside bank apps, link stays as-is. */
    var ua = navigator.userAgent || '';
    var isAndroid = /android/i.test(ua);
    var isIOS = /iphone|ipad|ipod/i.test(ua);
    var isChromium = /chrome|crios|crmo|edga|samsungbrowser/i.test(ua) || !!window.chrome;
    function intentUrl(httpsUrl, pkg) {
      return 'intent://' + httpsUrl.replace(/^https:\/\//i, '') +
        '#Intent;scheme=https;package=' + pkg +
        ';S.browser_fallback_url=' + encodeURIComponent(httpsUrl) + ';end';
    }
    var base = 'https://cdn.jsdelivr.net/gh/rabbikraz/chabad-web-design@' +
               (window.SB_ASSET_V || 'redesign') + '/assets/pay/';
    var row = document.createElement('span');
    row.className = 'sb-payvia';
    APPS.forEach(function (app) {
      var a = document.createElement('a');
      a.href = app.href;
      if (app.pkg && isAndroid && isChromium) {
        a.href = intentUrl(app.href, app.pkg);
      } else if (!(app.pkg && isIOS)) {
        a.target = '_blank';
      }
      a.rel = 'noopener';
      a.title = 'Donate with ' + app.name;
      a.setAttribute('aria-label', 'Donate with ' + app.name);
      var img = document.createElement('img');
      img.src = base + app.file + '.svg';
      img.alt = app.name;
      a.appendChild(img);
      row.appendChild(a);
    });
    // the block lives at the BOTTOM of the donate card (below the form,
    // so it shows on both the amounts and details screens); the intro
    // keeps only the tax-deductible line
    var intro = wrap.querySelector('.intro-wrapper');
    if (intro) {
      // the CMS intro message may still carry the original paste: dead
      // logo.clearbit.com <img>s (render as broken-image icons on mobile)
      // and a "Donate via:" line that now has nothing under it — remove
      // both, then trim leftover trailing <br>s/whitespace
      var dirty = [];
      $all('img', intro).forEach(function (im) {
        if (!/logo\.clearbit\.com/i.test(im.getAttribute('src') || '')) return;
        var node = im;
        while (node.parentNode && node.parentNode !== intro &&
               node.parentNode.tagName === 'A') node = node.parentNode;
        var p = node.parentNode;
        if (p) {
          p.removeChild(node);
          if (dirty.indexOf(p) < 0) dirty.push(p);
        }
      });
      $all('*', intro).forEach(function (el) {
        if (/donate\s+via:?\s*$/i.test((el.textContent || '').trim()) &&
            dirty.indexOf(el) < 0) dirty.push(el);
      });
      dirty.forEach(function (el) {
        for (;;) {
          var n = el.lastChild;
          if (!n) break;
          if (n.nodeType === 3 && /^\s*$/.test(n.nodeValue)) { el.removeChild(n); continue; }
          if (n.nodeType === 1 && n.tagName === 'BR') { el.removeChild(n); continue; }
          if (n.nodeType === 3 && /^\s*donate\s+via:?\s*$/i.test(n.nodeValue)) { el.removeChild(n); continue; }
          break;
        }
      });
    }
    var box = document.createElement('div');
    box.className = 'sb-payvia-box';
    var label = document.createElement('span');
    label.className = 'sb-payvia-label';
    label.textContent = 'More ways to donate';
    box.appendChild(label);
    box.appendChild(row);
    var main = wrap.querySelector('main.donate-content') || wrap;
    main.appendChild(box);

    // Zelle has no profile links - bank apps need the enrolled address,
    // so show it under the icons with tap-to-copy.
    var ZELLE_ADDR = 'chabadsobe';
    var note = document.createElement('span');
    note.className = 'sb-payvia-note';
    note.appendChild(document.createTextNode('Zelle: '));
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'sb-payvia-copy';
    copyBtn.textContent = ZELLE_ADDR;
    copyBtn.title = 'Copy Zelle address';
    copyBtn.addEventListener('click', function () {
      var done = function () {
        copyBtn.textContent = 'Copied!';
        setTimeout(function () { copyBtn.textContent = ZELLE_ADDR; }, 1600);
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ZELLE_ADDR).then(done, done);
        } else {
          var tmp = document.createElement('textarea');
          tmp.value = ZELLE_ADDR;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
          done();
        }
      } catch (e) { done(); }
    });
    note.appendChild(copyBtn);
    box.appendChild(note);
  }

  /* ---------------- sponsorship tiers (event registration pages) ---------------- */

  function initSponsorTiers() {
    // both URL shapes: /register_cdo/eventid/23338/... and register.asp?eventid=23338
    var idMatch = /\/eventid\/(\d+)/i.exec(window.location.pathname) ||
                  /[?&]eventid=(\d+)/i.exec(window.location.search);
    var eventId = (idMatch && idMatch[1]) || String(window.SB_EVENT_ID || '');
    var conf = eventId && SPONSOR_TIERS[eventId];
    if (!conf || !conf.tiers || !conf.tiers.length) return;
    if (!$('#RegisterSinglePage')) return;

    function donationField() { return document.getElementById('TotalDonation'); }
    function root() { return document.getElementById('sb-sponsorship'); }

    // set the field AND fire the Event App's own recalculation
    function setDonation(value) {
      var field = donationField();
      if (!field) return;
      field.value = value;
      ['input', 'change'].forEach(function (type) {
        field.dispatchEvent(new Event(type, { bubbles: true }));
      });
    }

    function paint(amount) {
      var r = root();
      if (!r) return;
      $all('.sb-tier', r).forEach(function (tier) {
        var on = Number(tier.getAttribute('data-amount')) === amount;
        tier.classList.toggle('sb-on', on);
        tier.setAttribute('aria-checked', String(on));
      });
    }

    function choose(amount) {
      var current = root() && root().querySelector('.sb-tier.sb-on');
      if (current && Number(current.getAttribute('data-amount')) === amount) {
        setDonation('');
        paint(null);
        return;
      }
      setDonation(amount);
      paint(amount);
    }

    function syncFromField() {
      var field = donationField();
      if (!field) return;
      var typed = parseFloat(String(field.value).replace(/[^0-9.]/g, ''));
      var hit = conf.tiers.some(function (t) { return t.amount === typed; });
      paint(hit ? typed : null);
    }

    function presetFromURL() {
      var m = /[?&]sponsor=(\d+)/.exec(window.location.search);
      if (!m) return null;
      var amount = parseInt(m[1], 10);
      return conf.tiers.some(function (t) { return t.amount === amount; }) ? amount : null;
    }

    function build() {
      var field = donationField();
      if (!field) return false;
      if (root()) return true;
      var anchor = field.closest ? field.closest('.clearfix') : null;
      if (!anchor || !anchor.parentNode) return false;

      var box = el('div');
      box.id = 'sb-sponsorship';
      box.innerHTML =
        '<div class="sb-sponsor-head">' + esc(conf.heading || 'Sponsorship Opportunities') + '</div>' +
        (conf.blurb ? '<p class="sb-sponsor-blurb">' + esc(conf.blurb) + '</p>' : '') +
        '<div class="sb-sponsor-list" role="radiogroup" aria-label="' + esc(conf.heading || 'Sponsorship Opportunities') + '">' +
        conf.tiers.map(function (t) {
          // note: never write dollar-before-quote ("$'") in this file — naive
          // String.replace-based injectors treat it as a replacement pattern
          return '<button type="button" class="sb-tier" role="radio" aria-checked="false" data-amount="' + Number(t.amount) + '">' +
            '<span class="sb-amt">' + ('$') + Number(t.amount).toLocaleString('en-US') + '</span>' +
            '<span class="sb-name">' + esc(t.label) + '</span></button>';
        }).join('') +
        '</div>';

      box.addEventListener('click', function (event) {
        var tier = event.target.closest ? event.target.closest('.sb-tier') : null;
        if (tier) choose(Number(tier.getAttribute('data-amount')));
      });

      anchor.parentNode.insertBefore(box, anchor);
      field.addEventListener('input', syncFromField);
      field.addEventListener('change', syncFromField);

      var preset = presetFromURL();
      if (preset) choose(preset);
      else syncFromField();
      return true;
    }

    // The Summary step can be re-rendered by the Event App — re-insert if lost.
    build();
    var queued = false;
    var mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        if (!root() || !root().isConnected) build();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------------- high holiday seats form (#sb-hh) ----------------
     The pasted form page (forms/hh-seats.html) is static HTML inside the
     CMS's own <form>; this layer adds the UX: name fields matching the
     seat counts, single-select donation pills, a live order summary, an
     auto-calculated (still editable) charge total, and card validation
     only when there is actually something to charge. */

  function initHHSeats() {
    var root = $('#sb-hh');
    if (!root) return;

    // dollar sign assembled at runtime: the literal dollar-before-quote
    // sequence is a String.replace replacement pattern (see esc() note)
    var DLR = String.fromCharCode(36);
    var ADULT_SUGGESTED = 100;
    var CHILD_SUGGESTED = 50;

    function field(name) { return root.querySelector('[name="' + name + '"]'); }
    var adultSel = field('Adult Attendees Amount');
    var childSel = field('Children Attendees Amount');
    var totalIn = field('x_amount');
    var otherIn = field('Other Amount');
    var cardNum = field('x_card_num');
    var cardCode = field('x_card_code');
    var expMonth = field('x_exp_month');
    var expYear = field('x_exp_year');
    var radios = $all('input[name="Donation Amount"]', root);
    var payChoices = $all('input[name="Payment Choice"]', root);
    var summary = $('#sb-hh-summary');
    var payNote = $('#sb-hh-paynote');

    function num(v) {
      var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.]/g, ''));
      return isFinite(n) && n > 0 ? n : 0;
    }
    function money(n) {
      var r = Math.round(n * 100) / 100;
      return DLR + r.toLocaleString('en-US');
    }

    // reveal exactly as many name fields as seats chosen (and clear the rest
    // so hidden leftovers never ride along in the submission)
    function syncNames(sel, colId) {
      var col = $('#' + colId, root);
      if (!col) return;
      var n = sel ? parseInt(sel.value, 10) || 0 : 0;
      $all('.sb-hh-name', col).forEach(function (row, i) {
        var show = i < n;
        row.style.display = show ? '' : 'none';
        if (!show) {
          var input = row.querySelector('input');
          if (input) input.value = '';
        }
      });
      var block = $('.sb-hh-names', col);
      if (block) block.style.display = n ? '' : 'none';
    }

    function chosenDonation() {
      var other = num(otherIn && otherIn.value);
      if (other) return other;
      var picked = radios.filter(function (r) { return r.checked; })[0];
      return picked ? num(picked.value) : 0;
    }

    // three payment modes via the "Payment Choice" radios:
    // suggested (auto-calculated total), custom (visitor-typed total),
    // guest (no charge at all — the card block collapses entirely)
    function payMode() {
      var v = '';
      payChoices.forEach(function (r) { if (r.checked) v = r.value; });
      if (v.indexOf('No payment') === 0) return 'guest';
      if (v.indexOf('Custom') === 0) return 'custom';
      return 'suggested';
    }
    function setChoice(prefix) {
      payChoices.forEach(function (r) { r.checked = r.value.indexOf(prefix) === 0; });
    }

    function compute() {
      var adults = adultSel ? parseInt(adultSel.value, 10) || 0 : 0;
      var children = childSel ? parseInt(childSel.value, 10) || 0 : 0;
      var seats = adults * ADULT_SUGGESTED + children * CHILD_SUGGESTED;
      var donation = chosenDonation();
      var total = seats + donation;
      var mode = payMode();

      if (totalIn) {
        if (mode === 'guest') totalIn.value = '0';
        else if (mode === 'suggested') totalIn.value = total ? String(total) : '';
        // locked while auto-calculated; "Choose my own amount" unlocks it
        totalIn.readOnly = mode === 'suggested';
      }
      root.classList.add('sb-hh-js');
      root.classList.toggle('sb-hh-guest', mode === 'guest');
      root.classList.toggle('sb-hh-custom', mode === 'custom');
      var charge = mode === 'guest' ? 0 : (totalIn ? num(totalIn.value) : total);

      if (summary) {
        summary.innerHTML = '';
        var box = el('div', 'sb-hh-sumbox');
        var line = function (label, amt, cls) {
          var row = el('div', 'sb-hh-sumline' + (cls ? ' ' + cls : ''));
          var l = el('span');
          l.textContent = label;
          var a = el('span', 'sb-hh-sumamt');
          a.textContent = amt;
          row.appendChild(l);
          row.appendChild(a);
          box.appendChild(row);
        };
        var seatCount = adults + children;
        if (mode === 'guest') {
          var guest = el('div', 'sb-hh-sumfree');
          guest.textContent = seatCount
            ? seatCount + (seatCount === 1 ? ' seat' : ' seats') + ' reserved, no charge.'
            : 'Choose your seats above. No charge.';
          box.appendChild(guest);
        } else {
          if (adults) line(adults + (adults === 1 ? ' adult seat' : ' adult seats'), money(adults * ADULT_SUGGESTED));
          if (children) line(children + (children === 1 ? ' child seat' : ' child seats'), money(children * CHILD_SUGGESTED));
          if (donation) line('Donation', money(donation));
          if (charge > 0) {
            line('Total charge', money(charge), 'sb-hh-sumtotal');
          } else {
            var free = el('div', 'sb-hh-sumfree');
            free.textContent = (adults || children)
              ? 'No charge. We look forward to celebrating with you.'
              : 'Choose your seats above.';
            box.appendChild(free);
          }
        }
        summary.appendChild(box);
      }

      if (payNote) {
        payNote.textContent = mode === 'custom'
          ? 'Enter any amount that works for you. Every contribution helps.'
          : 'Calculated from your selections. Pick "Choose my own amount" to change it.';
      }

      // card details are only mandatory when there is a charge
      [cardNum, cardCode].forEach(function (f) {
        if (!f) return;
        if (charge > 0) f.setAttribute('required', 'true');
        else f.removeAttribute('required');
      });
    }

    if (adultSel) adultSel.addEventListener('change', function () { syncNames(adultSel, 'sb-hh-adults'); compute(); });
    if (childSel) childSel.addEventListener('change', function () { syncNames(childSel, 'sb-hh-children'); compute(); });

    // donation pills: single-select, click again to deselect, and the
    // Other box clears the pills (and vice versa)
    var lastPicked = radios.filter(function (r) { return r.checked; })[0] || null;
    radios.forEach(function (r) {
      r.addEventListener('click', function () {
        if (r === lastPicked) {
          r.checked = false;
          lastPicked = null;
        } else {
          lastPicked = r;
          if (otherIn) otherIn.value = '';
          // donating means paying — leave guest mode
          if (payMode() === 'guest') setChoice('Suggested');
        }
        compute();
      });
    });
    if (otherIn) {
      otherIn.addEventListener('input', function () {
        if (otherIn.value.trim()) {
          radios.forEach(function (r) { r.checked = false; });
          lastPicked = null;
          if (payMode() === 'guest') setChoice('Suggested');
        }
        compute();
      });
    }

    // typing a total of your own IS choosing your own amount
    if (totalIn) {
      totalIn.addEventListener('input', function () {
        if (payMode() === 'suggested') setChoice('Custom');
        compute();
      });
    }

    payChoices.forEach(function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        var mode = payMode();
        if (mode === 'guest') {
          radios.forEach(function (d) { d.checked = false; });
          lastPicked = null;
          if (otherIn) otherIn.value = '';
        }
        compute();
        if (mode === 'custom' && totalIn) {
          totalIn.focus();
          totalIn.select();
        }
      });
    });

    var form = root.closest('form');
    if (form) {
      // the CMS appends its own submit control after the pasted content —
      // adopt it into the design
      // the CMS also appends a Reset button — nobody has ever wanted to
      // wipe a half-filled reservation form on purpose
      $all('input[type="reset"], button[type="reset"]', form).forEach(function (b) {
        if (b.parentNode) b.parentNode.removeChild(b);
      });
      var submit = form.querySelector('input[type="submit"], button[type="submit"], input[type="image"]');
      if (submit) {
        submit.classList.add('sb-hh-submit');
        if (submit.parentNode && submit.parentNode !== form) {
          submit.parentNode.classList.add('sb-hh-submit-row');
        }
      }
      form.addEventListener('submit', function (event) {
        var charge = num(totalIn && totalIn.value);
        if (!charge) return;
        var digits = cardNum ? cardNum.value.replace(/\D/g, '') : '';
        var expOk = expMonth && expYear && /^\d+$/.test(expMonth.value) && /^\d+$/.test(expYear.value);
        if (digits.length < 12 || !expOk) {
          event.preventDefault();
          alert('Please enter your card number and expiration date to process the ' + money(charge) + ' charge, or set the total to 0 to reserve seats without a charge.');
        }
      });
    }

    syncNames(adultSel, 'sb-hh-adults');
    syncNames(childSel, 'sb-hh-children');
    compute();
  }

  /* ---------------- membership form: BUILDER page ----------------
     The membership signup runs on the ChabadOne form builder (payment,
     per-tier pricing, conditional fields), but the visitor experience
     is the original Membership Form.html wizard, rebuilt on top of it:
     Screen 1 - household cards + parents/children + tier cards with
     live prices and benefits; Screen 2 - your info / spouse / children;
     Screen 3 - extras, summary, payment, submit. The custom screen-1
     controls PROXY into the builder's own (hidden) fields, so the
     builder still computes the Total and posts everything.
     Fields are matched by LABEL, never by id. Styling: style.css 21. */

  /* ---------------- membership form: ORIGINAL standalone paste ----------
     "Membership Form Native.html" (apps/membership) mounts #membershipApp
     itself and carries its own styling; the page only needs the same
     body flag the builder version gets, so the CMS article title (which
     duplicates the hero) is hidden and the width rules apply. */
  function initMembershipStandalone() {
    if (!document.getElementById('membershipApp')) return;
    document.body.classList.add('sb-memform');
  }

  function initMembershipBuilder() {
    var root = $all('form.userform-form').filter(function (f) {
      return $all('.form-label-left label, .form-label label', f).some(function (l) {
        return /membership level/i.test(l.textContent);
      });
    })[0];
    if (!root) return;
    root.classList.add('sb-mf');
    document.body.classList.add('sb-memform');
    var hebOuts = [];
    var hebCache = {};
    var formAll = $('.form-all', root) || root;
    var ulist = $('ul.form-section', root);
    if (!ulist) return;

    /* ---- the original form's pricing + benefits ---- */
    var PRICING = {
      Basic: { single: 50, couple: 80, child: 20 },
      Chai: { single: 180, couple: 300, child: 90 },
      Silver: { single: 500, couple: 800, child: 250 },
      Gold: { single: 1000, couple: 1800, child: 360 }
    };
    var BENEFITS = window.SB_MW_BENEFITS || {};
    var TIER_NAMES = ['Basic', 'Chai', 'Silver', 'Gold'];

    /* wizard state is the source of truth; it is synced INTO the builder */
    var st = { tier: '', hh: '', parents: 'two', kids: 1, billing: 'monthly', disc: null };
    /* Discount codes (original semantics: free / percent off every
       payment / dollars off every payment; never below zero). Codes are
       maintained here and shipped by deploy - tell the office to route
       new codes through the developer. Keys must be UPPERCASE. */
    var DISCOUNTS = window.SB_MW_CODES || {
      WELCOME10: { kind: 'percent', value: 10 },
      RABBI: { kind: 'free', value: 0 }
    };
    function applyDisc(amount) {
      var v = Number(amount || 0);
      var d = st.disc;
      if (d) {
        if (d.kind === 'percent') v = v * (1 - Number(d.value || 0) / 100);
        if (d.kind === 'amount') v = v - Number(d.value || 0);
        if (d.kind === 'free') v = 0;
      }
      if (v < 0) v = 0;
      return Math.round(v * 100) / 100;
    }

    function money(n) { return String.fromCharCode(36) + Number(n).toLocaleString('en-US'); }
    function monthlyFor(tier) {
      var p = PRICING[tier];
      if (!p) return 0;
      if (st.hh === 'Couple') return p.couple;
      if (st.hh === 'Family') return (st.parents === 'one' ? p.single : p.couple) + p.child * st.kids;
      return p.single;
    }
    function hasSpouse() {
      if (st.hh === 'Couple') return true;
      return st.hh === 'Family' && st.parents !== 'one';
    }
    function hhDesc() {
      if (st.hh !== 'Family') return st.hh || 'Single';
      return (st.parents === 'one' ? 'Single-parent family, ' : 'Family, ') +
        st.kids + (st.kids === 1 ? ' child' : ' children');
    }

    /* ---- label helpers ---- */
    function normLbl(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
    function rawLabelOf(li) {
      var l = li.querySelector('.form-label-left label, .form-label label');
      if (!l) return '';
      var c = l.cloneNode(true);
      var star = c.querySelector('.form-required');
      if (star) star.parentNode.removeChild(star);
      return normLbl(c.textContent);
    }
    function labelOf(li) {
      return rawLabelOf(li).replace(/^\((basic|chai|silver|gold)( annual)?\)\s*/, '');
    }
    function allLis() { return $all('li.form-line, li.form-input-wide', root); }
    function lisByLabel(re, raw) {
      return allLis().filter(function (li) { return re.test(raw ? rawLabelOf(li) : labelOf(li)); });
    }
    function liShown(li) { return !!(li && li.offsetParent !== null); }
    function fire(elm, types) {
      types.forEach(function (t) { elm.dispatchEvent(new Event(t, { bubbles: true })); });
    }
    function setRadio(li, value, on) {
      if (!li) return;
      $all('input[type="radio"]', li).forEach(function (r) {
        if (String(r.value).toLowerCase() === String(value).toLowerCase()) {
          if (r.checked !== on) { r.checked = on; fire(r, ['click', 'change']); }
        } else if (on && r.checked) { r.checked = false; }
      });
    }
    function clearGroup(li) {
      if (!li) return;
      var any = false;
      $all('input', li).forEach(function (f) {
        if (f.type === 'radio' || f.type === 'checkbox') { if (f.checked) { f.checked = false; any = true; } }
        else if (f.value) { f.value = ''; any = true; }
      });
      if (any) { zeroPrice(li); fire(li.querySelector('input') || li, ['change']); }
    }
    /* the engine's updateValue only writes a radio group's price when it
       finds a CHECKED option, so a group cleared programmatically keeps its
       old amount in the price cache (global selectedElements, key cid_<qid>)
       and the member gets charged for it - zero the entry ourselves */
    function zeroPrice(li) {
      var se = window.selectedElements;
      var m = /^id_(\d+)$/.exec((li && li.id) || '');
      if (se && m && ('cid_' + m[1]) in se) se['cid_' + m[1]] = 0;
    }
    function refreshTotals() {
      allLis().forEach(function (li) {
        var boxes = $all('input', li).filter(function (f) { return f.type === 'radio' || f.type === 'checkbox'; });
        if (boxes.length && !boxes.some(function (b) { return b.checked; })) zeroPrice(li);
      });
      try { if (typeof window.updateTotals === 'function') window.updateTotals(); } catch (e) { }
    }

    /* the builder's field trio for each tier, matched by raw label */
    function trio(tier, annual) {
      var p = '^\\(' + tier.toLowerCase() + (annual ? ' annual' : '') + '\\) ';
      return {
        hh: lisByLabel(new RegExp(p + 'i am joining as'), true)[0] || null,
        par: lisByLabel(new RegExp(p + 'parents at home'), true)[0] || null,
        kids: lisByLabel(new RegExp(p + 'number of children'), true)[0] || null
      };
    }
    var tierLi = lisByLabel(/^membership level/)[0] || null;
    var billLi = lisByLabel(/^billing frequency/)[0] || null;
    // annual-priced field twins exist only once the builder add-on ran
    var hasAnnual = !!trio('Basic', true).hh;
    function recurBox() {
      return $all('input', root).filter(function (f) { return /paymentrecurrence/.test(f.name || ''); })[0] || null;
    }

    /* push the wizard state into the real fields */
    function syncBuilder() {
      if (!st.tier) return;
      var annualMode = st.billing === 'annual' && hasAnnual;
      if (billLi) setRadio(billLi, annualMode ? 'Annual' : 'Monthly', true);
      if (tierLi) setRadio(tierLi, st.tier, true);
      TIER_NAMES.forEach(function (t) {
        [false, true].forEach(function (annual) {
          var g = trio(t, annual);
          if (!g.hh && annual) return;
          if (t !== st.tier || annual !== annualMode) { clearGroup(g.hh); clearGroup(g.par); clearGroup(g.kids); return; }
          setRadio(g.hh, st.hh || 'Single', true);
          if (st.hh === 'Family') {
            setRadio(g.par, st.parents === 'one' ? 'Single Parent' : 'Two parents', true);
            var input = g.kids && g.kids.querySelector('input');
            if (input && input.value !== String(st.kids)) { input.value = String(st.kids); fire(input, ['input', 'change', 'keyup']); }
          } else { clearGroup(g.par); clearGroup(g.kids); }
        });
      });
      // discount rides a hidden number field priced at -$1/unit, so the
      // platform's own total (and the real charge) reflects the code
      var discLi = lisByLabel(/^\(discount\) amount$/, true)[0];
      if (discLi) {
        var per = annualMode ? monthlyFor(st.tier) * 12 : monthlyFor(st.tier);
        var off = Math.round(per - applyDisc(per));
        var di = discLi.querySelector('input');
        if (di && di.value !== String(off)) { di.value = String(off || 0); fire(di, ['input', 'change', 'keyup']); }
      }
      // membership bills monthly; paying the year up front is the one-time path
      var rc = recurBox();
      if (rc) {
        var want = !annualMode;
        if (rc.checked !== want) { rc.checked = want; fire(rc, ['change']); }
      }
      refreshTotals();
    }

    /* ---- sort every question into a wizard slot ---- */
    function classify(li) {
      if (li.querySelector('.form-header-group') || li.querySelector('.form-html')) return 'hide';
      if (li.querySelector('.form-buttons-wrapper')) return 'submit';
      if (li.querySelector('input[name="website"]')) return 'pay';
      if (li.querySelector('[id="total_amount"]')) return 'total';
      var raw = rawLabelOf(li);
      if (/^membership level/.test(raw) || /^\((basic|chai|silver|gold)( annual)?\)/.test(raw) || /^\(discount\)/i.test(raw)) return 'engine';
      var lbl = labelOf(li);
      if (/^(i am joining as|parents at home|number of children|billing frequency)/.test(lbl)) return 'engine';
      if (/^yahrzeit \d+ /.test(lbl) || /^number of yahrzeits$/.test(lbl)) return 'engine';
      if (/^(spouse |anniversary$)/.test(lbl)) return 'spouse';
      if (/^(child \d+ |children)/.test(lbl)) return 'children';
      if (/^(yahrzeits|memorial board|donor wall|kiddush|anything else|any conversions|conversion details)/.test(lbl)) return 'extras';
      if (/^membership start date/.test(lbl)) return 'pay';
      if (/^(total|payment)/.test(lbl)) return 'pay';
      if ($all('input', li).some(function (f) { return /paymentrecurrence/.test(f.name || ''); })) return 'pay';
      return 'info';
    }

    /* ---- build the wizard shell ---- */
    function div(cls, html) { return el('div', cls, html == null ? undefined : html); }
    function btn(cls, text) {
      var b = el('button', cls);
      b.type = 'button';
      b.textContent = text;
      return b;
    }
    var wrap = div('sb-mw');
    var engine = div('sb-mw-engine');      // hidden: the priced builder fields
    var s1 = div('sb-mw-screen sb-mw-s1');
    var s2 = div('sb-mw-screen sb-mw-s2');
    var s3 = div('sb-mw-screen sb-mw-s3');
    wrap.appendChild(engine);
    wrap.appendChild(s1);
    wrap.appendChild(s2);
    wrap.appendChild(s3);
    ulist.parentNode.insertBefore(wrap, ulist);
    ulist.classList.add('sb-mw-list');       // becomes a plain container

    function card(parent, title, sub) {
      var c = div('sb-mw-card');
      if (title) {
        var h = div('sb-mw-card-h');
        h.textContent = title;
        c.appendChild(h);
      }
      if (sub) {
        var p = el('p', 'sb-mw-card-sub');
        p.textContent = sub;
        c.appendChild(p);
      }
      parent.appendChild(c);
      return c;
    }

    /* SCREEN 1 — hero, household, tiers (all custom controls) */
    s1.appendChild(div('sb-mw-hero',
      '<span class="sb-mw-eyebrow">Membership</span>' +
      '<h2>Become a Partner in our Chabad</h2>' +
      '<p class="sb-mw-tag">Your home in South Beach</p>' +
      '<p class="sb-mw-hint">Select your household to discover your options and benefits.</p>'));
    s1.appendChild(div('sb-mw-seclabel', 'I am joining as'));
    var hhGrid = div('sb-mw-hhgrid');
    [['Single', 'One adult'], ['Couple', 'Two adults'], ['Family', 'Parents + children']].forEach(function (o) {
      var c = div('sb-mw-hhcard');
      c.setAttribute('data-hh', o[0]);
      c.innerHTML = '<div class="sb-mw-hhname">' + o[0] + '</div><div class="sb-mw-hhsub">' + o[1] + '</div>';
      c.addEventListener('click', function () { st.hh = o[0]; paint(); });
      hhGrid.appendChild(c);
    });
    s1.appendChild(hhGrid);

    var famRow = div('sb-mw-famrow');
    var parSeg = div('sb-mw-seg');
    [['two', 'Two parents'], ['one', 'Single parent']].forEach(function (o) {
      var b = btn('sb-mw-segopt', o[1]);
      b.setAttribute('data-par', o[0]);
      b.addEventListener('click', function () { st.parents = o[0]; paint(); });
      parSeg.appendChild(b);
    });
    var parBox = div('sb-mw-fambox');
    parBox.appendChild(div('sb-mw-famlab', 'Parents in the home'));
    parBox.appendChild(parSeg);
    famRow.appendChild(parBox);
    var kidsBox = div('sb-mw-fambox');
    kidsBox.appendChild(div('sb-mw-famlab', 'Children at home'));
    var stepper = div('sb-mw-stepper');
    var minus = btn('sb-mw-step', '-');
    var kidsNum = el('span', 'sb-mw-stepnum');
    kidsNum.textContent = '1';
    var plus = btn('sb-mw-step', '+');
    minus.addEventListener('click', function () { if (st.kids > 1) { st.kids--; paint(); } });
    plus.addEventListener('click', function () { if (st.kids < 6) { st.kids++; paint(); } });
    stepper.appendChild(minus);
    stepper.appendChild(kidsNum);
    stepper.appendChild(plus);
    kidsBox.appendChild(stepper);
    famRow.appendChild(kidsBox);
    s1.appendChild(famRow);

    s1.appendChild(div('sb-mw-seclabel', 'Membership level'));
    var tierGrid = div('sb-mw-tiergrid');
    var tierEls = {};
    TIER_NAMES.forEach(function (t, ti) {
      var c = div('sb-mw-tier' + (t === 'Chai' ? ' sb-mw-popular' : ''));
      var prev = ti > 0 ? TIER_NAMES[ti - 1] : null;
      c.innerHTML =
        (t === 'Chai' ? '<span class="sb-mw-badge">Most Popular</span>' : '') +
        '<div class="sb-mw-tname">' + t + '</div>' +
        '<div class="sb-mw-tprice"><span class="sb-mw-tnum"></span><span class="sb-mw-tper">/mo</span></div>' +
        '<div class="sb-mw-tyear"></div>' +
        (prev ? '<div class="sb-mw-tincl">Everything in ' + prev + ', plus:</div>' : '') +
        '<ul class="sb-mw-tperks">' + (BENEFITS[t] || []).map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>';
      c.addEventListener('click', function () { st.tier = t; paint(); });
      tierGrid.appendChild(c);
      tierEls[t] = c;
    });
    s1.appendChild(tierGrid);
    var cont1 = btn('sb-mw-continue', 'Select a tier to continue');
    cont1.disabled = true;
    s1.appendChild(cont1);
    s1.appendChild(div('sb-mw-away',
      '<b>No one is ever turned away</b><span>If membership is not within reach right now, please reach out to the Rabbi privately. Every Jew has a place at our table.</span>'));

    /* SCREEN 2 — the builder's real fields, in the original's white cards */
    var top2 = div('sb-mw-top');
    var back2 = btn('sb-mw-back', 'Back');
    top2.appendChild(back2);
    top2.appendChild(div('sb-mw-h1', 'Your Information'));
    s2.appendChild(top2);
    var err2 = div('sb-mw-err');
    err2.textContent = 'Please complete the highlighted required fields.';
    s2.appendChild(err2);
    var infoCard = card(s2, 'Primary Member');
    var spouseCard = card(s2, 'Spouse', 'Shares the household mailing address above.');
    var kidsCard = card(s2, 'Children', 'One row per child, based on the count you chose.');
    var cont2 = btn('sb-mw-continue', 'Continue to preferences and payment');
    s2.appendChild(cont2);

    /* SCREEN 3 — extras, summary, payment, submit */
    var top3 = div('sb-mw-top');
    var back3 = btn('sb-mw-back', 'Back');
    top3.appendChild(back3);
    top3.appendChild(div('sb-mw-h1', 'Preferences & Payment'));
    s3.appendChild(top3);
    var extrasCard = card(s3, 'Preferences');
    var payCard = card(s3, 'Payment');
    var sum = div('sb-mw-sum');
    payCard.appendChild(sum);
    var billRow = div('sb-mw-billrow');
    billRow.appendChild(div('sb-mw-billlab', 'How would you like to pay?'));
    var billSeg = div('sb-mw-seg');
    [['monthly', 'Monthly'], ['annual', 'Annual (pay full year)']].forEach(function (o) {
      var b = btn('sb-mw-segopt', o[1]);
      b.setAttribute('data-bill', o[0]);
      b.addEventListener('click', function () { st.billing = o[0]; syncBuilder(); paint(); });
      billSeg.appendChild(b);
    });
    billRow.appendChild(billSeg);
    payCard.insertBefore(billRow, sum);
    if (!hasAnnual) billRow.style.display = 'none';
    var discRow = div('sb-mw-discrow');
    discRow.innerHTML = '<div class="sb-mw-billlab">Discount code</div>';
    var discWrap = div('sb-mw-discwrap');
    var discIn = document.createElement('input');
    discIn.type = 'text';
    discIn.className = 'form-textbox no-validation sb-mw-discin';
    discIn.setAttribute('autocomplete', 'off');
    discIn.placeholder = 'Enter code';
    var discBtn = btn('sb-mw-discapply', 'Apply');
    discWrap.appendChild(discIn);
    discWrap.appendChild(discBtn);
    discRow.appendChild(discWrap);
    var discMsg = div('sb-mw-discmsg');
    discRow.appendChild(discMsg);
    payCard.insertBefore(discRow, sum);
    function discText(d) {
      if (d.kind === 'free') return 'fully covered';
      if (d.kind === 'percent') return d.value + '% off every payment';
      return money(d.value) + ' off every payment';
    }
    function tryCode() {
      var code = String(discIn.value || '').trim().toUpperCase();
      if (!code) {
        st.disc = null;
        discMsg.textContent = '';
        discMsg.className = 'sb-mw-discmsg';
      } else if (DISCOUNTS[code]) {
        st.disc = { code: code, kind: DISCOUNTS[code].kind, value: DISCOUNTS[code].value };
        discMsg.textContent = 'Code applied - ' + discText(st.disc) + '.';
        discMsg.className = 'sb-mw-discmsg sb-ok';
      } else {
        st.disc = null;
        discMsg.textContent = 'That code was not recognized.';
        discMsg.className = 'sb-mw-discmsg sb-bad';
      }
      syncBuilder();
      paint();
    }
    discBtn.addEventListener('click', tryCode);
    discIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tryCode(); } });
    // the hidden priced field only exists once forms/add-discount-field.js ran
    if (!lisByLabel(/^\(discount\) amount$/, true)[0]) discRow.style.display = 'none';
    var payHolder = div('sb-mw-payfields');
    payCard.appendChild(payHolder);
    var errbar = el('div', 'sb-mf-errbar');
    payCard.appendChild(errbar);
    var submitHolder = div('sb-mw-submit');
    payCard.appendChild(submitHolder);

    /* distribute the builder's lis */
    var totalLi = null;
    $all('ul.form-section > li', root).forEach(function (li) {
      var slot = classify(li);
      if (slot === 'hide') { li.style.display = 'none'; engine.appendChild(li); return; }
      if (slot === 'engine') { engine.appendChild(li); return; }
      if (slot === 'total') { totalLi = li; li.classList.add('sb-mw-totalli'); sum.appendChild(li); return; }
      if (slot === 'spouse') { spouseCard.appendChild(li); return; }
      if (slot === 'children') { kidsCard.appendChild(li); return; }
      if (slot === 'extras') { extrasCard.appendChild(li); return; }
      if (slot === 'pay') {
        if ($all('input', li).some(function (f) { return /paymentrecurrence/.test(f.name || ''); })) li.classList.add('sb-mw-recurli');
        payHolder.appendChild(li);
        return;
      }
      if (slot === 'submit') {
        if (submitHolder.querySelector('li')) li.style.display = 'none'; // duplicate submit
        submitHolder.appendChild(li);
        return;
      }
      infoCard.appendChild(li);
    });

    // first/last name side by side (class beats :has() quirks)
    allLis().forEach(function (li) {
      if (li.querySelector('input[id^="first_"]')) li.classList.add('sb-mf-namerow');
    });
    // checkbox-only rows say it all in the checkbox text - drop the label
    lisByLabel(/^child \d+ mitzvah lessons$/).forEach(function (li) {
      li.classList.add('sb-mf-nolabel');
      $all('.form-checkbox-item label span, .form-checkbox-item label', li).forEach(function (sp) {
        if (sp.children.length) return;
        sp.textContent = sp.textContent.replace(/bar\/bat mitzvah/i, 'Bar/Bat Mitzvah');
      });
    });
    // the Bar/Bat Mitzvah date is computed by calcMitzvah(), never typed
    lisByLabel(/^child \d+ bar\/bat mitzvah$/).forEach(function (li) {
      li.classList.add('sb-mf-auto');
      var lab = li.querySelector('.form-label-left label:not(.label-message)');
      if (lab) lab.textContent = lab.textContent.replace(/bar\/bat mitzvah\s*$/i, 'Bar/Bat Mitzvah Date');
      var msg = li.querySelector('.form-label-left .label-message');
      if (msg && !msg.textContent.trim()) msg.textContent = ' Calculated automatically from the birthday and gender above.';
      var inp = li.querySelector('input');
      if (inp) {
        inp.readOnly = true;
        inp.tabIndex = -1;
        inp.placeholder = 'Fill in the birthday and gender first';
        inp.setAttribute('autocomplete', 'off');
      }
    });
    // the per-child fields now cover Hebrew names / school / lessons
    (function () {
      var cn = lisByLabel(/^children - anything else$/)[0];
      var msg = cn && cn.querySelector('.form-label-left .label-message');
      if (msg) msg.textContent = ' Anything about your children we should know.';
    })();

    /* Jewishness rules, same as the original form, for BOTH adults:
       Not Jewish -> tribe / lineage / mother's Hebrew name / Hebrew
       birthday don't apply; Convert -> tribe is Yisroel by definition
       (hidden) and lineage/mother default to Avraham Avinu / Sara
       Imeinu exactly like the original auto-fill. */
    function hideLi(li, hide) {
      if (!li) return;
      li.style.display = hide ? 'none' : '';
      if (hide) $all('input', li).forEach(function (f) {
        if (f.type === 'radio' || f.type === 'checkbox') f.checked = false;
        else if (f.type !== 'hidden') f.value = '';
      });
    }
    function checkedIn(li) {
      if (!li) return '';
      var hit = $all('input[type="radio"]', li).filter(function (f) { return f.checked; })[0];
      return hit ? hit.value : '';
    }
    function jewishnessRules() {
      [{ p: '', owner: 'Member' }, { p: 'spouse ', owner: 'Spouse' }].forEach(function (side) {
        var jli = lisByLabel(new RegExp('^' + side.p + 'jewishness$'))[0];
        if (!jli) return;
        var v = checkedIn(jli);
        var notJew = /not jewish/i.test(v);
        var convert = /convert/i.test(v);
        hideLi(lisByLabel(new RegExp('^' + side.p + 'tribe$'))[0], notJew || convert);
        var linLi = lisByLabel(new RegExp('^' + side.p + 'hebrew lineage'))[0];
        var momLi = lisByLabel(new RegExp('^' + side.p + 'mother.s hebrew name$'))[0];
        hideLi(linLi, notJew);
        hideLi(momLi, notJew);
        // Hebrew birthday box doesn't apply to a non-Jewish member
        hebOuts.forEach(function (h) {
          if (h.owner === side.owner) h.out.style.visibility = notJew ? 'hidden' : '';
        });
        // the original's convert auto-fill (removed again if they switch back)
        var lin = linLi && linLi.querySelector('input');
        var mom = momLi && momLi.querySelector('input');
        var gli = lisByLabel(new RegExp('^' + side.p + 'gender$'))[0];
        var female = /female/i.test(checkedIn(gli));
        if (convert) {
          if (lin && (!lin.value || lin.getAttribute('data-auto'))) {
            lin.value = (female ? 'bas' : 'ben') + ' Avraham Avinu';
            lin.setAttribute('data-auto', '1');
          }
          if (mom && (!mom.value || mom.getAttribute('data-auto'))) {
            mom.value = 'Sara Imeinu';
            mom.setAttribute('data-auto', '1');
          }
        } else {
          [lin, mom].forEach(function (f) {
            if (f && f.getAttribute('data-auto')) { f.value = ''; f.removeAttribute('data-auto'); }
          });
        }
      });
    }

    /* summary rows above the builder's own Total */
    var sumRows = div('sb-mw-sumrows');
    sum.insertBefore(sumRows, sum.firstChild);

    /* ---- painting ---- */
    function paint() {
      $all('.sb-mw-hhcard', s1).forEach(function (c) {
        c.classList.toggle('sb-on', c.getAttribute('data-hh') === (st.hh || 'Single'));
      });
      famRow.style.display = st.hh === 'Family' ? 'flex' : 'none';
      $all('.sb-mw-segopt', parSeg).forEach(function (b) {
        b.classList.toggle('sb-on', b.getAttribute('data-par') === st.parents);
      });
      kidsNum.textContent = st.kids;
      TIER_NAMES.forEach(function (t) {
        var c = tierEls[t];
        var m = monthlyFor(t);
        $('.sb-mw-tnum', c).textContent = money(m);
        $('.sb-mw-tyear', c).textContent = money(m * 12) + ' / year';
        c.classList.toggle('sb-on', st.tier === t);
      });
      if (st.tier) {
        cont1.disabled = false;
        cont1.textContent = 'Continue as ' + hhDesc() + ' - ' + st.tier + ' - ' + money(monthlyFor(st.tier)) + '/mo';
      } else {
        cont1.disabled = true;
        cont1.textContent = 'Select a tier to continue';
      }
      try { jewishnessRules(); } catch (e) { }
      spouseCard.style.display = hasSpouse() ? '' : 'none';
      kidsCard.style.display = st.hh === 'Family' ? '' : 'none';
      if (st.billing === 'annual' && !hasAnnual) st.billing = 'monthly';
      $all('.sb-mw-segopt', billSeg).forEach(function (b) {
        b.classList.toggle('sb-on', b.getAttribute('data-bill') === st.billing);
      });
      var m2 = monthlyFor(st.tier);
      var perPay = st.billing === 'annual' ? m2 * 12 : m2;
      var payNow = applyDisc(perPay);
      var billTxt = !st.tier ? '-' : (st.billing === 'annual'
        ? money(payNow) + ' now, for the full year'
        : money(payNow) + ' / month, recurring');
      var discRowHtml = st.disc && st.tier
        ? '<div class="sb-mw-sumrow"><span>Discount (' + st.disc.code + ')</span><span>-' + money(Math.round(perPay - payNow)) + '</span></div>'
        : '';
      sumRows.innerHTML =
        '<div class="sb-mw-sumrow"><span>Membership</span><span>' + (st.tier || '-') + '</span></div>' +
        '<div class="sb-mw-sumrow"><span>Household</span><span>' + hhDesc() + '</span></div>' +
        '<div class="sb-mw-sumrow"><span>Monthly</span><span>' + (st.tier ? money(m2) + ' / mo' : '-') + '</span></div>' +
        '<div class="sb-mw-sumrow"><span>Annual total</span><span>' + (st.tier ? money(m2 * 12) + ' / yr' : '-') + '</span></div>' +
        discRowHtml +
        '<div class="sb-mw-sumrow"><span>Billing</span><span>' + billTxt + '</span></div>';
    }

    function clearHidden(cardEl) {
      $all('input, select, textarea', cardEl).forEach(function (f) {
        if (f.type === 'radio' || f.type === 'checkbox') f.checked = false;
        else if (f.type !== 'hidden') f.value = '';
      });
    }
    function showScreen(n) {
      s1.style.display = n === 1 ? 'block' : 'none';
      s2.style.display = n === 2 ? 'block' : 'none';
      s3.style.display = n === 3 ? 'block' : 'none';
      window.scrollTo(0, 0);
    }
    cont1.addEventListener('click', function () {
      if (!st.tier) return;
      if (!st.hh) st.hh = 'Single';
      syncBuilder();
      if (!hasSpouse()) clearHidden(spouseCard);
      if (st.hh !== 'Family') clearHidden(kidsCard);
      paint();
      showScreen(2);
    });
    back2.addEventListener('click', function () { showScreen(1); });
    back3.addEventListener('click', function () { showScreen(2); });
    cont2.addEventListener('click', function () {
      var bad = validateScreen2();
      err2.classList.toggle('sb-on', !!bad);
      if (bad) { bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      showScreen(3);
    });

    /* ---- validation ---- */
    function markInvalid(li) { if (li) li.classList.add('sb-mf-invalid'); return li; }
    function clearInvalid(li) { if (li) li.classList.remove('sb-mf-invalid'); }
    function liFilled(li) {
      var ok = true;
      var radios = [];
      $all('input, select, textarea', li).forEach(function (f) {
        if (f.type === 'hidden') return;
        if ((f.className || '').indexOf('no-validation') !== -1) return;
        if (f.type === 'radio' || f.type === 'checkbox') { radios.push(f); return; }
        if (!String(f.value || '').trim()) ok = false;
      });
      if (radios.length && !radios.some(function (r) { return r.checked; })) ok = false;
      return ok;
    }
    root.addEventListener('input', function (e) {
      var li = e.target && e.target.closest ? e.target.closest('li.sb-mf-invalid') : null;
      if (li) clearInvalid(li);
    });
    // builder radios (jewishness, gender...) repaint the dependent fields
    root.addEventListener('change', function (e) {
      if (e.target && e.target.type === 'radio') { try { jewishnessRules(); } catch (err) { } }
    });
    root.addEventListener('change', function (e) {
      var li = e.target && e.target.closest ? e.target.closest('li.sb-mf-invalid') : null;
      if (li) clearInvalid(li);
    });

    // screen 2 gate: builder-required fields + spouse/children when they apply
    function validateScreen2() {
      var firstBad = null;
      function need(li) {
        if (!li || !liShown(li)) return;
        if (!liFilled(li)) { markInvalid(li); if (!firstBad) firstBad = li; }
      }
      $all('li.sb-mf-invalid', s2).forEach(clearInvalid);
      $all('li', infoCard).forEach(function (li) {
        var req = $all('input, select, textarea', li).some(function (f) {
          return (f.className || '').indexOf('required') !== -1;
        });
        if (req) need(li);
      });
      if (hasSpouse()) {
        [/^spouse first name$/, /^spouse last name$/, /^spouse birthday$/,
          /^spouse gender$/, /^spouse jewishness$/].forEach(function (re) {
            need(lisByLabel(re)[0]);
          });
      }
      if (st.hh === 'Family') {
        lisByLabel(/^child \d+ (name|birthday)/).forEach(need);
      }
      return firstBad;
    }

    /* ---- Hebrew date converter (the original's Hebcal feature) ----
       Shows the Hebrew date under every Gregorian date as it is picked,
       honoring the Born After Sunset answer. Hebcal sends
       Access-Control-Allow-Origin: *, so a plain fetch works — exactly
       what the original Membership Form.html and Meal Form do. */
    function g2h(iso, sunset, cb) {
      var key = iso + '|' + (sunset ? 1 : 0);
      if (hebCache[key]) { cb(hebCache[key]); return; }
      var url = 'https://www.hebcal.com/converter?cfg=json&g2h=1&gy=' + iso.slice(0, 4) +
        '&gm=' + Number(iso.slice(5, 7)) + '&gd=' + Number(iso.slice(8, 10)) + (sunset ? '&gs=on' : '');
      fetch(url).then(function (r) { return r.json(); })
        .then(function (d) { hebCache[key] = d; cb(d); })
        .catch(function () { cb(null); });
    }
    function pad2(v) { return ('0' + v).slice(-2); }
    function attachHeb(li, sunsetRe, kind, owner) {
      if (!li || li.querySelector('.sb-mw-heb')) return;
      var out = el('div', 'sb-mw-heb');
      out.style.display = 'none';
      (li.querySelector('.form-input') || li).appendChild(out);
      hebOuts.push({ out: out, owner: owner });
      function calc() {
        var sels = $all('select', li);
        if (sels.length < 3) return;
        var m = sels[0].value, d = sels[1].value, y = sels[2].value;
        if (!m || !d || !y) { out.style.display = 'none'; out.textContent = ''; out.removeAttribute('data-heb'); return; }
        var sunset = false;
        if (sunsetRe) {
          var sli = lisByLabel(sunsetRe)[0];
          if (sli) sunset = /yes/i.test(
            $all('input[type="radio"]', sli).filter(function (r) { return r.checked; })
              .map(function (r) { return r.value; })[0] || '');
        }
        var iso = y + '-' + pad2(m) + '-' + pad2(d);
        out.style.display = '';
        out.textContent = 'Converting...';
        g2h(iso, sunset, function (dta) {
          if (!dta || !dta.hd) { out.style.display = 'none'; out.textContent = ''; out.removeAttribute('data-heb'); return; }
          var s = dta.hd + ' ' + dta.hm + ' ' + dta.hy + (dta.hebrew ? ' (' + dta.hebrew + ')' : '');
          out.textContent = kind + ': ' + s;
          out.setAttribute('data-heb', s);
        });
      }
      li.addEventListener('change', calc);
      if (sunsetRe) {
        root.addEventListener('change', function (e) {
          var sli = e.target && e.target.closest ? e.target.closest('li.form-line') : null;
          if (sli && sunsetRe.test(labelOf(sli))) calc();
        });
      }
      calc();
    }
    try {
      attachHeb(lisByLabel(/^birth date$/)[0], /^born after sunset/, 'Hebrew birthday', 'Member');
      attachHeb(lisByLabel(/^spouse birthday$/)[0], /^spouse born after sunset/, 'Hebrew birthday', 'Spouse');
      attachHeb(lisByLabel(/^anniversary$/)[0], null, 'Hebrew anniversary', 'Anniversary');
      lisByLabel(/^child (\d+) birthday$/).forEach(function (li) {
        var num = (/child (\d+) birthday/.exec(labelOf(li)) || [])[1];
        attachHeb(li, new RegExp('^child ' + num + ' born after sunset'), 'Hebrew birthday', 'Child ' + num);
      });
    } catch (e) { if (window.console) console.warn('[sb-mw] converter skipped:', e); }
    // the display boxes don't post with the form, so the results ride
    // along in the Anything Else box for the office email
    function stuffHebrewDates() {
      var lines = hebOuts.filter(function (h) { return h.out.getAttribute('data-heb'); })
        .map(function (h) { return h.owner + ': ' + h.out.getAttribute('data-heb'); });
      var ta = (lisByLabel(/^anything else$/)[0] || {}).querySelector
        ? lisByLabel(/^anything else$/)[0].querySelector('textarea') : null;
      if (!ta) return;
      var MARK = '-- Hebrew dates (auto) --';
      var base = ta.value.split(MARK)[0].replace(/\s+$/, '');
      ta.value = lines.length ? (base ? base + '\n\n' : '') + MARK + '\n' + lines.join('\n') : base;
    }

    // the engine total is what actually gets charged; refuse to submit if
    // it disagrees with the wizard's own math (a stale cached price would
    // silently overcharge the member)
    function totalGuard() {
      if (!st.tier) return null;
      var elT = root.querySelector('[id="total_amount"]');
      if (!elT) return null;
      function shown() { return parseFloat(String(elT.textContent).replace(/[^0-9.\-]/g, '')) || 0; }
      var per = st.billing === 'annual' ? monthlyFor(st.tier) * 12 : monthlyFor(st.tier);
      var want = applyDisc(per);
      // a processing-fee offset gift may legitimately raise the total a
      // few percent, so only a shortfall or a clear overshoot counts
      function off() { var d = shown() - want; return d < -0.5 || d > Math.max(1, want * 0.06); }
      if (!off()) return null;
      refreshTotals();
      if (!off()) return null;
      if (window.console) console.warn('[sb-mw] blocked submit: engine total ' + shown() + ' vs expected ' + want);
      return 'The payment total shown does not match your membership selection, so the form was not submitted. Please tap Back, re-select your membership level and billing choice, and try again.';
    }

    // final submit: everything again, shown in the payment card's error bar
    document.addEventListener('submit', function (event) {
      if (event.target !== root) return;
      var bad = null;
      try { bad = validateScreen2(); } catch (e) { return; }
      if (!bad) {
        var msg = null;
        try { msg = totalGuard(); } catch (e) { }
        if (!msg) {
          errbar.classList.remove('sb-on');
          try { stuffHebrewDates(); } catch (e) { }
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        errbar.textContent = msg;
        errbar.classList.add('sb-on');
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      errbar.textContent = 'Some required details are missing - tap Back and complete the highlighted fields.';
      errbar.classList.add('sb-on');
    }, true);

    /* native date pickers over the builder's month/day/year dropdowns,
       like the original form; the dropdowns stay filled underneath so
       conditions, validation and the Hebrew converter keep working */
    function upgradeDates() {
      allLis().forEach(function (li) {
        var grp = li.querySelector('.form-input > .dir_ltr, .form-input-wide > .dir_ltr');
        if (!grp || li.querySelector('.sb-mw-dateproxy')) return;
        var sels = $all('select', grp);
        if (sels.length < 3 || !/\[month\]/.test(sels[0].name || '')) return;
        var inp = document.createElement('input');
        inp.type = 'date';
        inp.className = 'form-textbox sb-mw-dateproxy no-validation';
        grp.parentNode.insertBefore(inp, grp);
        li.classList.add('sb-mw-hasdate');
        function toSel(sel, v) {
          var sv = String(v);
          if (!$all('option', sel).some(function (o) { return o.value === sv; })) {
            var o = document.createElement('option');
            o.value = sv; o.textContent = sv;
            sel.appendChild(o);
          }
          if (sel.value !== sv) { sel.value = sv; fire(sel, ['change']); }
        }
        inp.addEventListener('change', function () {
          var v = inp.value;
          if (!v) {
            sels.forEach(function (s) { if (s.value) { s.value = ''; fire(s, ['change']); } });
            return;
          }
          toSel(sels[0], Number(v.slice(5, 7)));
          toSel(sels[1], Number(v.slice(8, 10)));
          toSel(sels[2], Number(v.slice(0, 4)));
        });
        if (sels[0].value && sels[1].value && sels[2].value) {
          inp.value = sels[2].value + '-' + pad2(sels[0].value) + '-' + pad2(sels[1].value);
        }
      });
    }
    /* Bar/Bat mitzvah date, like the original: Hebrew birthday + 13 years
       (12 for girls), converted back to the civil calendar and written
       into the Child N Bar/Bat Mitzvah field for the office. */
    function h2g(hy, hm, hd, cb) {
      var key = 'h' + hy + '|' + hm + '|' + hd;
      if (hebCache[key]) { cb(hebCache[key]); return; }
      fetch('https://www.hebcal.com/converter?cfg=json&h2g=1&hy=' + hy + '&hm=' + encodeURIComponent(hm) + '&hd=' + hd)
        .then(function (r) { return r.json(); })
        .then(function (d) { hebCache[key] = d; cb(d); })
        .catch(function () { cb(null); });
    }
    function calcMitzvah(n) {
      var bmLi = lisByLabel(new RegExp('^child ' + n + ' bar/bat mitzvah$'))[0];
      if (!bmLi) return;
      var bmIn = bmLi.querySelector('input');
      var bdayLi = lisByLabel(new RegExp('^child ' + n + ' birthday$'))[0];
      var sels = bdayLi ? $all('select', bdayLi) : [];
      var gli = lisByLabel(new RegExp('^child ' + n + ' gender$'))[0];
      var gender = checkedIn(gli);
      function put(v) { if (bmIn && bmIn.value !== v) { bmIn.value = v; fire(bmIn, ['input', 'change']); } }
      if (sels.length < 3 || !sels[0].value || !sels[1].value || !sels[2].value || !gender) { put(''); return; }
      var sunset = false;
      var sli = lisByLabel(new RegExp('^child ' + n + ' born after sunset'))[0];
      if (sli) sunset = /yes/i.test(checkedIn(sli));
      var iso = sels[2].value + '-' + pad2(sels[0].value) + '-' + pad2(sels[1].value);
      g2h(iso, sunset, function (hb) {
        if (!hb || !hb.hy) { put(''); return; }
        var years = /female/i.test(gender) ? 12 : 13;
        h2g(hb.hy + years, hb.hm, hb.hd, function (g) {
          if (!g || !g.gy) { put(''); return; }
          put(pad2(g.gm) + '/' + pad2(g.gd) + '/' + g.gy + ' (' + hb.hd + ' ' + hb.hm + ' ' + (hb.hy + years) + ')');
        });
      });
    }
    root.addEventListener('change', function (e) {
      var li = e.target && e.target.closest ? e.target.closest('li.form-line') : null;
      if (!li) return;
      var m = /^child (\d+) (birthday|born after sunset|gender)/.exec(labelOf(li));
      if (m) { try { calcMitzvah(m[1]); } catch (err) { } }
    });

    try { upgradeDates(); } catch (e) { }

    /* Yahrzeits exactly like the original form: repeatable panels with
       English + Hebrew name, relationship, gender, date-of-passing picker
       with after-sunset, the converted Hebrew date, and a per-yahrzeit
       memorial-plaque checkbox.
       Data model: if the form has structured "Yahrzeit N ..." slot fields
       (injection v3), every panel syncs into its slot - REAL fields with a
       REAL date in the submission. On older forms the panels serialize
       into the legacy Yahrzeits textarea instead. */
    function initYahrzeits() {
      var slots = [];
      for (var n = 1; n <= 9; n++) {
        var nameLi = lisByLabel(new RegExp('^yahrzeit ' + n + ' name'))[0];
        if (!nameLi) break;
        slots.push({
          name: nameLi,
          heb: lisByLabel(new RegExp('^yahrzeit ' + n + ' hebrew name$'))[0],
          rel: lisByLabel(new RegExp('^yahrzeit ' + n + ' relationship$'))[0],
          gender: lisByLabel(new RegExp('^yahrzeit ' + n + ' gender$'))[0],
          date: lisByLabel(new RegExp('^yahrzeit ' + n + ' date of passing$'))[0],
          sunset: lisByLabel(new RegExp('^yahrzeit ' + n + ' after sunset$'))[0],
          hebdate: lisByLabel(new RegExp('^yahrzeit ' + n + ' hebrew date$'))[0],
          memorial: lisByLabel(new RegExp('^yahrzeit ' + n + ' memorial'))[0]
        });
      }
      // hidden counter gating the slot conditions - keeps unused slots
      // out of the response/notification field list (blank-row fix)
      var countLi = lisByLabel(/^number of yahrzeits$/)[0] || null;
      var taLi = lisByLabel(/^yahrzeits$/)[0] || null;
      var ta = taLi ? taLi.querySelector('textarea') : null;
      if (!slots.length && !ta) return;
      if (root.querySelector('.sb-mw-yz')) return;
      var box = div('sb-mw-yz');
      if (taLi) {
        taLi.classList.add('sb-mw-yzli');
        (taLi.querySelector('.form-input') || taLi).appendChild(box);
      } else {
        var yzCard = div('sb-mw-card');
        extrasCard.parentNode.insertBefore(yzCard, extrasCard);
        var yzh = div('sb-mw-card-h');
        yzh.textContent = 'Yahrzeits';
        yzCard.appendChild(yzh);
        var yzsub = el('p', 'sb-mw-card-sub');
        yzsub.textContent = 'We will include them in our prayers and remind you each year.';
        yzCard.appendChild(yzsub);
        yzCard.appendChild(box);
      }
      var memLi = lisByLabel(/^memorial board$/)[0];
      if (memLi) memLi.style.display = 'none';
      var list = div('sb-mw-yzlist');
      box.appendChild(list);
      var add = btn('sb-mw-yzadd', '+ Add yahrzeit');
      box.appendChild(add);
      function field(cls, labelText, inner) {
        return '<div class="sb-mw-yzfield ' + (cls || '') + '"><span class="sb-mw-yzlab">' + labelText + '</span>' + inner + '</div>';
      }
      function addRow() {
        if (slots.length && $all('.sb-mw-yzrow', list).length >= slots.length) return null;
        var r = div('sb-mw-yzrow');
        r.innerHTML =
          '<div class="sb-mw-yzhead"><span class="sb-mw-yztitle">Yahrzeit</span><button type="button" class="sb-mw-yzdel">Remove</button></div>' +
          field('', 'Name of deceased (English)',
            '<input type="text" class="form-textbox no-validation" data-yz="name" placeholder="Full name">') +
          field('', 'Hebrew name',
            '<input type="text" class="form-textbox no-validation" data-yz="nameheb" placeholder="e.g. Moshe ben Avraham">') +
          field('', 'Relationship',
            '<select class="form-dropdown no-validation" data-yz="rel"><option value="">Please select</option><option>Father</option><option>Mother</option><option>Spouse</option><option>Sibling</option><option>Child</option><option>Other</option></select>') +
          field('', 'Gender of deceased',
            '<div class="sb-mw-seg" data-yz="gseg"><button type="button" class="sb-mw-segopt" data-g="Male">Male</button><button type="button" class="sb-mw-segopt" data-g="Female">Female</button></div>') +
          field('', 'Date of passing',
            '<input type="date" class="form-textbox no-validation" data-yz="date">' +
            '<label class="sb-mw-yzsun"><input type="checkbox" data-yz="sunset"> Passed after sunset (the Hebrew date is the next day)</label>') +
          field('', 'Hebrew date',
            '<div class="sb-mw-heb sb-mw-yzheb">-</div>') +
          '<label class="sb-mw-yzmem"><input type="checkbox" data-yz="memorial"> Add their name to our memorial board - a permanent plaque, lit each year on the yahrzeit ($360, one-time - the office will follow up)</label>';
        list.appendChild(r);
        capAdd();
        return r;
      }
      function capAdd() {
        if (slots.length) {
          add.style.display = $all('.sb-mw-yzrow', list).length >= slots.length ? 'none' : '';
        }
      }
      function rowVal(r, k) {
        var e = r.querySelector('[data-yz="' + k + '"]');
        if (!e) return '';
        if (e.type === 'checkbox') return e.checked;
        return String(e.value || '').trim();
      }
      function rowGender(r) {
        var on = r.querySelector('[data-yz="gseg"] .sb-mw-segopt.sb-on');
        return on ? on.getAttribute('data-g') : '';
      }
      function setSlotText(li, v) {
        if (!li) return;
        var i = li.querySelector('input, textarea');
        if (i && i.value !== String(v)) { i.value = String(v); fire(i, ['input', 'change']); }
      }
      function setSlotDate(li, iso) {
        if (!li) return;
        var sels = $all('select', li);
        if (sels.length < 3) return;
        function toSel(sel, v) {
          var sv = v === '' ? '' : String(Number(v));
          if (sv !== '' && !$all('option', sel).some(function (o) { return o.value === sv; })) {
            var o = document.createElement('option');
            o.value = sv; o.textContent = sv;
            sel.appendChild(o);
          }
          if (sel.value !== sv) { sel.value = sv; fire(sel, ['change']); }
        }
        if (!iso) { toSel(sels[0], ''); toSel(sels[1], ''); toSel(sels[2], ''); return; }
        toSel(sels[0], iso.slice(5, 7));
        toSel(sels[1], iso.slice(8, 10));
        toSel(sels[2], iso.slice(0, 4));
      }
      function syncOut() {
        var rows = $all('.sb-mw-yzrow', list);
        slots.forEach(function (slot, i) {
          var r = rows[i];
          var name = r ? rowVal(r, 'name') : '';
          var d = r ? rowVal(r, 'date') : '';
          var empty = !r || (!name && !d && !rowVal(r, 'nameheb'));
          setSlotText(slot.name, empty ? '' : (name || '(no name given)'));
          setSlotText(slot.heb, empty ? '' : rowVal(r, 'nameheb'));
          setSlotText(slot.rel, empty ? '' : rowVal(r, 'rel'));
          setSlotText(slot.gender, empty ? '' : rowGender(r));
          setSlotDate(slot.date, empty ? '' : d);
          setSlotText(slot.sunset, empty ? '' : (rowVal(r, 'sunset') ? 'Yes' : 'No'));
          setSlotText(slot.hebdate, empty || !r ? '' : (r.querySelector('.sb-mw-yzheb').getAttribute('data-heb') || ''));
          setSlotText(slot.memorial, empty ? '' : (rowVal(r, 'memorial') ? 'Yes - $360 plaque requested' : ''));
        });
        if (countLi) {
          var shown = 0;
          rows.forEach(function (r, i) {
            if (rowVal(r, 'name') || rowVal(r, 'date') || rowVal(r, 'nameheb')) shown = i + 1;
          });
          setSlotText(countLi, shown);
        }
        if (ta) {
          ta.value = rows.map(function (r) {
            var name = rowVal(r, 'name');
            var d = rowVal(r, 'date');
            if (!name && !d && !rowVal(r, 'nameheb')) return '';
            var heb = r.querySelector('.sb-mw-yzheb').getAttribute('data-heb') || '';
            return [name || '(no name given)',
              rowVal(r, 'nameheb') ? '(Hebrew: ' + rowVal(r, 'nameheb') + ')' : '',
              rowVal(r, 'rel'), rowGender(r),
              d ? 'passed ' + d : '',
              rowVal(r, 'sunset') ? 'after sunset' : '',
              heb ? 'Hebrew date: ' + heb : '',
              rowVal(r, 'memorial') ? 'MEMORIAL BOARD PLAQUE REQUESTED ($360)' : ''
            ].filter(Boolean).join(' - ');
          }).filter(Boolean).join('\n');
        }
        if (memLi) {
          var want = $all('.sb-mw-yzrow [data-yz="memorial"]', list).some(function (c) { return c.checked; });
          var mc = memLi.querySelector('input[type="checkbox"]');
          if (mc && mc.checked !== want) { mc.checked = want; fire(mc, ['change']); }
        }
      }
      function convertRow(r) {
        var out = r.querySelector('.sb-mw-yzheb');
        var d = rowVal(r, 'date');
        if (!d) {
          out.textContent = '-';
          out.removeAttribute('data-heb');
          syncOut();
          return;
        }
        out.textContent = 'Converting...';
        g2h(d, rowVal(r, 'sunset'), function (dta) {
          if (!dta || !dta.hd) {
            out.textContent = '-';
            out.removeAttribute('data-heb');
            syncOut();
            return;
          }
          var hs = dta.hd + ' ' + dta.hm + ' ' + dta.hy + (dta.hebrew ? ' (' + dta.hebrew + ')' : '');
          out.textContent = hs;
          out.setAttribute('data-heb', hs);
          syncOut();
        });
      }
      add.addEventListener('click', function () { addRow(); });
      box.addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.classList.contains('sb-mw-yzdel')) {
          var r = t.closest('.sb-mw-yzrow');
          if (r) r.parentNode.removeChild(r);
          capAdd();
          syncOut();
          return;
        }
        if (t && t.classList.contains('sb-mw-segopt') && t.closest('[data-yz="gseg"]')) {
          $all('.sb-mw-segopt', t.parentNode).forEach(function (b) { b.classList.toggle('sb-on', b === t); });
          syncOut();
        }
      });
      box.addEventListener('change', function (e) {
        var r = e.target && e.target.closest ? e.target.closest('.sb-mw-yzrow') : null;
        if (r) convertRow(r);
      });
      box.addEventListener('input', syncOut);
      // starts collapsed: the panel appears only when Add yahrzeit is tapped
    }
    try { initYahrzeits(); } catch (e) { }

    paint();
    showScreen(1);
  }

  /* ---------------- Shabbat & holiday meal form: Rosh Hashana wording ----------------
     The live meal form (article 7216148, "Meal Form.html") names its meals
     generically from the calendar: "Shabbat / Yom Tov Eve (Day 1)", "Yom Tov
     Day (Day 2)" etc. For Rosh Hashana the owner wants the visitor to read
     "Rosh Hashana" instead, no "Shabbat /" prefix, "New Year's Dinner" on the
     first night, and ROSH HASHANA in caps in the date dropdown.
     DISPLAY-ONLY: the form's internal state (slotMeta labels, the option's
     data-title) is what reaches the Apps Script, so sheet tab names, capacity
     keys and confirmation emails are untouched. The form re-renders these
     texts on select/language/caps changes, so we re-apply via an observer. */

  function initMealFormWording() {
    var root = document.getElementById('shabbatFormContainer');
    var sel = document.getElementById('shabbosDate');
    if (!root || !sel) return;

    var RH = /^rosh\s*hashana/i;
    var GENERIC = /^(Shabbat \/ Yom Tov|Yom Tov|Shabbat)(?= (Eve|Day)\b)/;
    var NY_DINNER = "New Year's Dinner";

    var writes = 0;
    var writesReset = 0;
    var obs = null;
    function setText(node, val) {
      if (!node || node.textContent === val) return;
      // safety net: a non-idempotent rewrite would ping-pong with the observer
      // forever (live bug 2026-09-06). Passes that write nothing are free;
      // more than 60 actual text writes in 2s means a loop - stop observing.
      var now = Date.now();
      if (now - writesReset > 2000) { writesReset = now; writes = 0; }
      if (++writes > 60) { if (obs) { obs.disconnect(); obs = null; } return; }
      node.textContent = val;
    }
    function selectedIsRH() {
      var o = sel.options[sel.selectedIndex];
      return !!(o && RH.test(o.getAttribute('data-title') || o.text || ''));
    }
    function apply() {
      // 1. dropdown: "Rosh Hashana - Sep 11-13, '26" -> "ROSH HASHANA - ..."
      for (var i = 0; i < sel.options.length; i++) {
        var o = sel.options[i];
        var t = o.text || '';
        if (RH.test(t) && !/^ROSH HASHANA/.test(t)) o.textContent = t.replace(RH, 'ROSH HASHANA');
      }
      if (!selectedIsRH()) return;

      // 2. "Per Person - covers all meals of this Yom Tov" (all-meals ticket)
      var ph = document.getElementById('slotAllPriceHeader');
      if (ph && / of this Yom Tov$/.test(ph.textContent)) {
        setText(ph, ph.textContent.replace(/ of this Yom Tov$/, ' of this Rosh Hashana'));
      }

      // 3. the meal cards (+ their pricing titles and summary rows)
      for (var s = 1; s <= 8; s++) {
        var lab = document.getElementById('slot' + s + 'Label');
        if (!lab) continue;
        var cur = lab.textContent;
        // Hebrew mode or an already-rewritten card: nothing to do
        if (!GENERIC.test(cur) && !/^Rosh Hashana (Eve|Day)\b/.test(cur)) continue;
        var name = cur.replace(GENERIC, 'Rosh Hashana');
        var firstNight = /^Rosh Hashana Eve( \(Day 1\))?$/.test(name);
        setText(lab, name);
        setText(document.getElementById('slot' + s + 'RowLabel'), name);
        var sub = document.getElementById('slot' + s + 'Sub');
        if (firstNight && sub && sub.textContent === 'Dinner') setText(sub, NY_DINNER);
        var pt = document.getElementById('slot' + s + 'PriceTitle');
        if (pt && (GENERIC.test(pt.textContent) || /^Rosh Hashana/.test(pt.textContent))) {
          var p = pt.textContent.replace(GENERIC, 'Rosh Hashana');
          // idempotent: a title already ending in "New Year's Dinner" must not
          // grow another "New Year's" on every observer pass (live bug 2026-09-06)
          if (firstNight && / Dinner$/.test(p) && p.indexOf(NY_DINNER) === -1) {
            p = p.replace(/ Dinner$/, ' ' + NY_DINNER);
          }
          setText(pt, p);
        }
      }
    }

    var queued = false;
    function schedule() {
      if (queued) return;
      queued = true;
      // setTimeout, not requestAnimationFrame: rAF is not pumped in the
      // headless harness, which hid the runaway rewrite from testing
      setTimeout(function () { queued = false; safe('meal-wording', apply); }, 0);
    }
    // Our own writes trigger mutations too; apply() only writes when the text
    // differs, so the observer settles after one extra pass.
    obs = new MutationObserver(schedule);
    obs.observe(root, { childList: true, subtree: true, characterData: true });
    sel.addEventListener('change', schedule);
    schedule();
  }


  /* ---------------- Meal form: Shabbatons that have their own sign-up ----------------
     Some Shabbosim are a Shabbaton with a separate form (e.g. Dec 5 2026 =
     Chanukah Shabbaton, article 7629749). The meal form's paste stays
     untouched: when such a date is selected in #shabbosDate (by the visitor,
     or by default as "the coming Shabbos") everything after the dropdown is
     hidden and a card sends them to the Shabbaton page, so nobody pays for
     meals that week here. The dropdown option is relabelled to say so. Each
     entry's `match` is tested against the option's text, value and data-*
     attributes (dates there may read "Dec 5", "Dec 4-5" or "2026-12-05"). */
  var MEAL_SHABBATONS = [
    {
      match: /2026-12-0[45]|12\/0?5\/(20)?26|\bDec(?:ember)?\.?\s+(?:4\s*[-–]\s*)?5\b/i,
      until: '2026-12-06',
      tag: 'Chanukah Shabbaton',
      title: 'Shabbat, December 5 is our Chanukah Shabbaton',
      text: 'Meals for this Shabbat are part of the Shabbaton, which has its own sign-up page.',
      button: 'Sign up for the Shabbaton',
      href: '/templates/articlecco_cdo/aid/7629749'
    }
  ];

  function initMealShabbatonRedirect() {
    var root = document.getElementById('shabbatFormContainer');
    var sel = document.getElementById('shabbosDate');
    if (!root || !sel) return;
    var today = new Date().toISOString().slice(0, 10);
    var list = MEAL_SHABBATONS.filter(function (s) { return !s.until || today < s.until; });
    if (!list.length) return;

    function optHay(o) {
      var h = (o.text || '') + ' ' + (o.value || '');
      for (var i = 0; i < o.attributes.length; i++) {
        if (/^data-/.test(o.attributes[i].name)) h += ' ' + o.attributes[i].value;
      }
      return h;
    }
    function shabbatonFor(o) {
      if (!o) return null;
      var h = optHay(o);
      for (var i = 0; i < list.length; i++) if (list[i].match.test(h)) return list[i];
      return null;
    }

    var card = null, hidden = [];
    function unhide() {
      hidden.forEach(function (n) { n.classList.remove('sb-meal-sh-hidden'); });
      hidden = [];
      if (card && card.parentNode) card.parentNode.removeChild(card);
      card = null;
    }
    function apply() {
      // relabel matching options (idempotent: the form may re-render them)
      for (var i = 0; i < sel.options.length; i++) {
        var o = sel.options[i], s = shabbatonFor(o);
        if (s && o.text.indexOf(s.tag) === -1) o.text = o.text + ' — ' + s.tag;
      }
      var sh = shabbatonFor(sel.options[sel.selectedIndex]);
      if (!sh) { unhide(); return; }
      if (card) return;
      // hide everything after the dropdown inside the form container
      var top = sel;
      for (var n = sel; n && n !== root; n = n.parentNode) {
        top = n;
        for (var sib = n.nextElementSibling; sib; sib = sib.nextElementSibling) {
          if (sib.classList.contains('sb-meal-sh-card')) continue;
          sib.classList.add('sb-meal-sh-hidden');
          hidden.push(sib);
        }
      }
      card = el('div', 'sb-meal-sh-card',
        '<div class="sb-meal-sh-title">' + esc(sh.title) + '</div>' +
        '<p>' + esc(sh.text) + '</p>' +
        '<a class="sb-btn sb-btn-primary" href="' + esc(sh.href) + '">' + esc(sh.button) + '</a>' +
        '<p class="sb-meal-sh-note">Booking a different Shabbat? Pick another date above.</p>');
      top.parentNode.insertBefore(card, top.nextSibling);
    }
    sel.addEventListener('change', function () { safe('meal-shabbaton', apply); });
    // the form fills / re-renders the dropdown itself (Hebcal load, language)
    new MutationObserver(function () { safe('meal-shabbaton', apply); })
      .observe(sel, { childList: true });
    apply();
    // selection set programmatically after load (no change event)
    var last = sel.value, polls = 0;
    var t = setInterval(function () {
      if (sel.value !== last) { last = sel.value; safe('meal-shabbaton', apply); }
      if (++polls > 40) clearInterval(t);
    }, 250);
  }

  /* ---------------- Google Ads conversions (custom-built forms) ----------------
     The meal form and the late-payment form are our own pastes, not ChabadOne
     forms: they never change the URL, they just reveal #successMessage after
     PayPal approves the payment. When that message becomes visible we report
     one conversion to Google Ads, with the order total as its value. The
     Google tag (gtag.js) itself is loaded by the CMS Custom Footer Code box.
     Fill in ADS_ID and the labels from Google Ads > Goals > Conversions
     (send_to looks like 'AW-123456789/AbC-dEfGhIj'); an empty label = off. */
  var ADS_ID = '';                   // 'AW-123456789'
  var ADS_CONVERSIONS = [
    { name: 'shabbat-meal', container: 'shabbatFormContainer', label: '' },
    { name: 'late-payment', container: 'sbPayFormContainer', label: '' }
  ];

  function initAdsConversions() {
    if (!ADS_ID) return;
    ADS_CONVERSIONS.forEach(function (c) {
      var root = document.getElementById(c.container);
      if (!root || !c.label) return;
      var sent = false;
      function check() {
        if (sent) return;
        var msg = root.querySelector('#successMessage') || document.getElementById('successMessage');
        if (!msg || msg.style.display === 'none' || !msg.offsetParent) return;
        sent = true;
        obs.disconnect();
        var totalEl = document.getElementById('grandTotal');
        var value = totalEl ? parseFloat(String(totalEl.innerText).replace(/[^0-9.]/g, '')) : NaN;
        window.dataLayer = window.dataLayer || [];
        var gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        gtag('config', ADS_ID);
        var ev = { send_to: ADS_ID + '/' + c.label };
        if (value > 0) { ev.value = value; ev.currency = 'USD'; }
        gtag('event', 'conversion', ev);
      }
      var obs = new MutationObserver(check);
      obs.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'], subtree: true, childList: true });
      check();
    });
  }

  /* ---------------- Shabbos Meal Payment page (late sign-ups / past Shabbosim) ----------------
     Paste = "apps/meals/Late Payment Form.html" (style block + markup ONLY).
     The logic lives here because ChabadOne's editor hangs on Save when a
     pasted script creates a <script> element and sets its src (the PayPal SDK
     loader) - bisected 2026-09-07; markup-only pastes save fine.
     Same prices, PayPal client and Apps Script webhook as Meal Form.html, and
     the SAME event logic: the visitor picks a Shabbos or Yom Tov (parsha weeks
     and Hebcal holiday families, adjacent Shabbat merged, meals derived per
     day exactly like deriveMeals() in the main form) so the row lands in the
     tab the main form uses for that event, with matching meal columns. */
  /* ===== GOOGLE ADS CONVERSIONS (shared by the forms below) =====
     The Custom Footer Code loads the Google tag and registers AW-951053189.
     label = the part after the slash in the conversion action's send_to. */
  function csbTrackConversion(label, value, transactionId) {
    try {
      if (!label || typeof window.gtag !== 'function') return;
      window.gtag('event', 'conversion', {
        send_to: 'AW-951053189/' + label,
        value: parseFloat(value) || 0,
        currency: 'USD',
        transaction_id: String(transactionId || '')
      });
    } catch (err) { console.error('Conversion tracking failed:', err); }
  }
  function csbPaidAmount(details) {
    try { return details.purchase_units[0].amount.value; } catch (err) { return 0; }
  }

  function initLatePayment() {
    if (!document.getElementById('sbPayFormContainer')) return;
    document.body.classList.add('sb-latepay');   // page-level hooks (centered title) in style.css

    // ===== CONFIGURATION (same processor + backend as Meal Form.html) =====
    var PAYPAL_CLIENT_ID = 'AQep8b0d5aOphyWo10ZQfAT-mwV0vWeHCjQLID21pSwnJyh4Fw5vNJANgqyTypi1PDiV3AKJ6fbarENP';
    var GOOGLE_SHEET_WEBHOOK = 'https://script.google.com/macros/s/AKfycbzNnNNSbv6pUY_xoJDCz7xJl0DLAuXaeDajlwH1isdXw4gQBK0plUyOaThijLgOT6_9ag/exec';
    var PRICE = {
        dinner: { A: 85, S: 54, C: 36 },
        lunch:  { A: 54, S: 36, C: 18 }
    };
    var PAST_WEEKS = 10;             // how many previous Shabbosim to list
    var AHEAD_DAYS = 9;              // holidays starting within this many days after the coming Shabbos
    var MAX_MEALS = 8;
    var CATCHALL_TITLE = 'Late and Past Payments';   // "Other" tab, one per year
    var amp = String.fromCharCode(38);

    // ===== HELPERS =====
    function byId(id) { return document.getElementById(id); }
    function qty(slot, tier) { var el = byId('slot' + slot + tier); return el ? (parseInt(el.innerText, 10) || 0) : 0; }
    function pad2(n) { return n > 9 ? String(n) : '0' + n; }
    function isoOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
    function fromISO(iso) { var p = iso.split('-'); return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)); }
    function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
    function addDaysISO(iso, n) { return isoOf(addDays(fromISO(iso), n)); }
    function isoDow(iso) { return fromISO(iso).getDay(); }
    function fmtShort(iso) { return fromISO(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
    function fmtNice(iso) { return fromISO(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
    function stripParashat(t) { return String(t || '').replace(/^Parashat\s+/i, ''); }
    function rangeText(startISO, endISO) {
        var y = fromISO(endISO).getFullYear();
        if (startISO === endISO) return fmtShort(startISO) + ', ' + y;
        return fmtShort(startISO) + ' - ' + fmtShort(endISO) + ', ' + y;
    }

    // ===== EVENTS (ported from Meal Form.html) =====
    // Collapse Hebcal's per-day yom-tov items into a single event family.
    function classifyHoliday(title) {
        if (!title) return null;
        var t = String(title);
        if (t.indexOf('Pesach') === 0)         return { key: 'pesach',       label: 'Pesach', isPesach: true };
        if (t.indexOf('Rosh Hashana') === 0)   return { key: 'rosh_hashana', label: 'Rosh Hashana' };
        if (t.indexOf('Yom Kippur') === 0)     return { key: 'yom_kippur',   label: 'Yom Kippur' };
        if (t === 'Sukkot I' || t === 'Sukkot II') return { key: 'sukkot',  label: 'Sukkot' };
        if (t.indexOf('Shmini Atzeret') === 0 || t.indexOf('Shemini Atzeret') === 0 || t.indexOf('Simchat Torah') === 0) {
            return { key: 'shemini', label: 'Shemini Atzeret / Simchat Torah' };
        }
        if (t.indexOf('Shavuot') === 0)        return { key: 'shavuot',     label: 'Shavuot' };
        return null;
    }

    // Same meals, labels, dates and order as the main form's deriveMeals().
    function deriveMeals(ev) {
        if (!ev || ev.type === 'parsha') {
            var sat = ev ? ev.startDate : null;
            return [
                { label: 'Friday Night', sub: 'Dinner', kind: 'dinner', dateISO: sat ? addDaysISO(sat, -1) : null, isShabbat: false },
                { label: 'Shabbat Day',  sub: 'Lunch',  kind: 'lunch',  dateISO: sat, isShabbat: true }
            ];
        }
        if (ev.family === 'yom_kippur') {
            return [{ label: 'Seudat Hamafseket', sub: 'Pre-Fast Meal', kind: 'dinner', dateISO: addDaysISO(ev.startDate, -1), isShabbat: false }];
        }
        var ytSet = {};
        (ev.yomTovDates || []).forEach(function (d) { ytSet[d] = true; });
        var meals = [];
        var totalDays = Math.round((fromISO(ev.endDate) - fromISO(ev.startDate)) / 86400000) + 1;
        for (var i = 0; i < totalDays; i++) {
            var dayISO = addDaysISO(ev.startDate, i);
            var eveISO = addDaysISO(dayISO, -1);
            var isShab = isoDow(dayISO) === 6;
            var isYT = ev.yomTovDates ? !!ytSet[dayISO] : true;
            var daySuffix = totalDays > 1 ? ' (Day ' + (i + 1) + ')' : '';
            var prefix;
            if (isShab && isYT)       prefix = 'Shabbat / Yom Tov';
            else if (isShab && !isYT) prefix = 'Shabbat';
            else if (!isShab && isYT) prefix = 'Yom Tov';
            else                      prefix = 'Chol Hamoed';
            meals.push({ label: prefix + ' Eve' + daySuffix, sub: 'Dinner', kind: 'dinner', dateISO: eveISO, isShabbat: isShab });
            meals.push({ label: prefix + ' Day' + daySuffix, sub: 'Lunch',  kind: 'lunch',  dateISO: dayISO, isShabbat: isShab });
        }
        if (meals.length > MAX_MEALS) meals = meals.slice(0, MAX_MEALS);
        return meals;
    }

    function upcomingSaturdayISO() {
        var d = new Date();
        d.setHours(12, 0, 0, 0);
        return isoOf(addDays(d, (6 - d.getDay() + 7) % 7));   // today when it is Saturday
    }

    // events[] sorted newest first: { type: 'parsha'|'holiday', title (what the
    // main form posts as shabbosTitle), startDate, endDate, yomTovDates, display }
    var events = [];
    var chosen = null;   // index into events, or 'other'

    function buildEvents(items) {
        var upSat = upcomingSaturdayISO();
        var rangeStart = addDaysISO(upSat, -7 * PAST_WEEKS - 1);
        var rangeEnd = addDaysISO(upSat, AHEAD_DAYS);
        var list = [];
        var groups = {};
        (items || []).forEach(function (it) {
            if (!it || !it.date) return;
            var day = String(it.date).split('T')[0];
            if (it.category === 'parashat') {
                list.push({ type: 'parsha', title: it.title, startDate: day, endDate: day });
            } else if (it.category === 'holiday') {
                if (it.yomtov !== true) return;
                var fam = classifyHoliday(it.title);
                if (!fam) return;
                var k = fam.key + '_' + day.split('-')[0];
                if (!groups[k]) groups[k] = { family: fam, dates: [] };
                groups[k].dates.push(day);
            }
        });
        Object.keys(groups).forEach(function (k) {
            var g = groups[k];
            g.dates.sort();
            list.push({
                type: g.family.isPesach ? 'pesach' : 'holiday',
                family: g.family.key,
                title: g.family.label,
                startDate: g.dates[0],
                endDate: g.dates[g.dates.length - 1],
                yomTovDates: g.dates.slice()
            });
        });
        list.sort(function (a, b) { return a.startDate < b.startDate ? -1 : (a.startDate > b.startDate ? 1 : 0); });

        // Merge a holiday with an adjacent Shabbat into one event (main form rule):
        // ends Friday -> extend through Saturday; starts Sunday -> start Saturday.
        var parshaByDate = {};
        list.forEach(function (e, i) { if (e.type === 'parsha') parshaByDate[e.startDate] = i; });
        var drop = {};
        list.forEach(function (e) {
            if (e.type !== 'holiday') return;
            if (isoDow(e.endDate) === 5) {
                e.endDate = addDaysISO(e.endDate, 1);
                if (parshaByDate[e.endDate] !== undefined) drop[parshaByDate[e.endDate]] = true;
            }
            if (isoDow(e.startDate) === 0) {
                e.startDate = addDaysISO(e.startDate, -1);
                if (parshaByDate[e.startDate] !== undefined) drop[parshaByDate[e.startDate]] = true;
            }
        });
        list = list.filter(function (e, i) {
            if (drop[i] || e.type === 'pesach') return false;      // Pesach is never booked online (main form rule)
            return e.endDate >= rangeStart ? e.endDate <= rangeEnd : false;
        });

        // Regular Shabbosim with no Hebcal parsha item (e.g. a Yom Tov week) still
        // need an entry if no holiday event covers that Saturday.
        for (var w = 0; w <= PAST_WEEKS; w++) {
            var sat = addDaysISO(upSat, -7 * w);
            var covered = list.some(function (e) { return e.startDate <= sat ? e.endDate >= sat : false; });
            if (!covered) list.push({ type: 'parsha', title: 'Shabbos', startDate: sat, endDate: sat });
        }
        list.sort(function (a, b) { return a.startDate > b.startDate ? -1 : (a.startDate < b.startDate ? 1 : 0); });   // newest first

        list.forEach(function (e) {
            if (e.type === 'parsha') {
                var prefix = e.startDate === upSat ? 'This Shabbos: ' : (e.startDate === addDaysISO(upSat, -7) ? 'Last Shabbos: ' : '');
                e.display = prefix + stripParashat(e.title) + ' (' + rangeText(addDaysISO(e.startDate, -1), e.endDate) + ')';
            } else {
                var from = e.startDate === e.endDate ? e.startDate : addDaysISO(e.startDate, -1);   // eve dinner
                if (e.family === 'yom_kippur') from = addDaysISO(e.startDate, -1);                   // pre-fast meal day
                e.display = e.title + ' (' + rangeText(from, e.endDate) + ')';
            }
        });
        events = list;
        renderEvents();
    }

    var sel = null;
    function renderEvents() {
        var wrap = byId('payShabbosWrap');
        wrap.innerHTML = '';
        wrap.className = 'sb-lp-selwrap';
        sel = document.createElement('select');
        sel.id = 'payShabbos';
        sel.className = 'sb-lp-select';
        function opt(v, t) { var o = document.createElement('option'); o.value = v; o.text = t; sel.appendChild(o); }
        opt('', 'Choose the Shabbos or Yom Tov...');
        events.forEach(function (e, i) { opt(String(i), e.display); });
        opt('other', 'Other / not sure (explain in the notes)');
        sel.addEventListener('change', function () {
            var v = sel.value;
            chosen = v === '' ? null : (v === 'other' ? 'other' : parseInt(v, 10));
            renderMeals(selectedEvent());
            paintWeek();
        });
        wrap.appendChild(sel);
    }

    function loadEvents() {
        var upSat = upcomingSaturdayISO();
        var start = addDaysISO(upSat, -7 * PAST_WEEKS - 2);
        var end = addDaysISO(upSat, AHEAD_DAYS);
        var api = 'https://www.hebcal.com/hebcal?v=1' + amp + 'cfg=json' + amp + 'start=' + start + amp + 'end=' + end + amp + 's=on' + amp + 'maj=on' + amp + 'lg=en' + amp + 'geo=zip' + amp + 'zip=33139' + amp + 'tzid=America/New_York';
        fetch(api)
            .then(function (r) { return r.json(); })
            .then(function (data) { buildEvents(data.items || []); })
            .catch(function () { buildEvents([]); });   // dates only, titled "Shabbos"
    }

    function selectedEvent() {
        if (chosen === null || chosen === 'other') return null;
        return events[chosen] || null;
    }

    function paintWeek() {
        var e = selectedEvent();
        var row = byId('shabbosRow');
        if (e) {
            byId('shabbosRowLabel').innerText = e.display;
            row.style.display = 'block';
        } else if (chosen === 'other') {
            byId('shabbosRowLabel').innerText = 'Shabbos: see notes';
            row.style.display = 'block';
        } else {
            row.style.display = 'none';
        }
    }

    // ===== MEAL CARDS (built per event from the paste's two cards as templates) =====
    var TPL = null;
    var grid = null, pricingAnchor = null, rowAnchor = null;
    var SLOTS = {};        // slot key -> { kind, label, sub, dateISO, isShabbat, active }
    var ORDER = [];        // slot keys in display order; 'B' (all meals) last when present
    var MEALS = [];        // current meal definitions (without 'B')

    (function captureTemplates() {
        var t1 = byId('slot1Toggle'), p1 = byId('slot1Pricing'), p2 = byId('slot2Pricing'), r1 = byId('slot1Row'), r2 = byId('slot2Row');
        if (!t1 || !p1 || !p2 || !r1) return;
        grid = t1.parentNode;
        grid.className += ' sb-lp-grid';
        pricingAnchor = byId('mealsHint');            // pricing blocks go right before the hint
        rowAnchor = (r2 || r1).nextElementSibling;    // summary rows go right before the Total row
        TPL = {
            toggle: t1.cloneNode(true),
            pricing: { dinner: p1.cloneNode(true), lunch: p2.cloneNode(true) },
            row: r1.cloneNode(true)
        };
        ['slot1Toggle', 'slot2Toggle', 'slot1Pricing', 'slot2Pricing', 'slot1Row', 'slot2Row'].forEach(function (id) {
            var el = byId(id); if (el) el.parentNode.removeChild(el);
        });
    })();

    function retag(node, fromPrefix, toPrefix) {
        var ids = node.querySelectorAll('[id^="' + fromPrefix + '"]');
        for (var i = 0; i < ids.length; i++) ids[i].id = toPrefix + ids[i].id.slice(fromPrefix.length);
        var qs = node.querySelectorAll('[data-qty^="' + fromPrefix + '"]');
        for (var j = 0; j < qs.length; j++) qs[j].setAttribute('data-qty', toPrefix + qs[j].getAttribute('data-qty').slice(fromPrefix.length));
    }
    function setPrices(node, p) {
        var spans = Array.prototype.slice.call(node.querySelectorAll('span')).filter(function (el) { return /^\$\d/.test(el.innerText); });
        var tiers = ['A', 'S', 'C'];
        spans.forEach(function (el, k) { el.innerText = '$' + p[tiers[k]] + (k === 2 ? ' per child' : ' per person'); });
    }
    function addCard(slot, meta, pricingKind, pricingTitle, prices) {
        var t = TPL.toggle.cloneNode(true);
        t.id = 'slot' + slot + 'Toggle';
        t.setAttribute('data-slot', slot);
        t.children[0].innerText = meta.label;
        t.children[1].innerText = meta.sub;
        t.children[2].id = 'slot' + slot + 'Date';
        t.children[2].innerText = meta.dateText || ' ';
        grid.appendChild(t);

        var p = TPL.pricing[pricingKind].cloneNode(true);
        retag(p, pricingKind === 'dinner' ? 'slot1' : 'slot2', 'slot' + slot);
        p.id = 'slot' + slot + 'Pricing';
        p.firstElementChild.innerText = pricingTitle;
        if (prices) setPrices(p, prices);
        p.style.display = 'none';
        pricingAnchor.parentNode.insertBefore(p, pricingAnchor);

        var r = TPL.row.cloneNode(true);
        retag(r, 'slot1', 'slot' + slot);
        r.id = 'slot' + slot + 'Row';
        r.firstElementChild.innerText = pricingTitle.replace(/ \(.*$/, '');
        r.style.display = 'none';
        rowAnchor.parentNode.insertBefore(r, rowAnchor);
        SLOTS[slot] = meta;
        ORDER.push(slot);
    }

    function renderMeals(ev) {
        if (!TPL) return;
        MEALS = deriveMeals(ev);
        ORDER.forEach(function (slot) {
            ['Toggle', 'Pricing', 'Row'].forEach(function (sfx) { var el = byId('slot' + slot + sfx); if (el) el.parentNode.removeChild(el); });
        });
        SLOTS = {}; ORDER = [];
        MEALS.forEach(function (m, i) {
            var slot = String(i + 1);
            addCard(slot, {
                kind: m.kind, label: m.label, sub: m.sub, dateISO: m.dateISO, isShabbat: m.isShabbat, active: false,
                dateText: m.dateISO ? fmtNice(m.dateISO) : ''
            }, m.kind, m.label + ' ' + m.sub, null);
        });
        if (MEALS.length > 1) {
            var all = { A: 0, S: 0, C: 0 };
            MEALS.forEach(function (m) { all.A += PRICE[m.kind].A; all.S += PRICE[m.kind].S; all.C += PRICE[m.kind].C; });
            var two = MEALS.length === 2;
            addCard('B', {
                kind: 'all', label: two ? 'Both Meals' : 'All Meals', sub: two ? 'Dinner + Lunch' : MEALS.length + ' meals, one headcount',
                dateISO: null, isShabbat: false, active: false, price: all,
                dateText: MEALS[0].dateISO ? fmtShort(MEALS[0].dateISO) + ' - ' + fmtShort(MEALS[MEALS.length - 1].dateISO) : ''
            }, 'lunch', (two ? 'Both Meals' : 'All Meals') + ' (one headcount covers every meal)', all);
        }
        // even layout: 2 meals -> three columns; more -> two columns with the All card full width
        var n = MEALS.length;
        grid.style.gridTemplateColumns = n === 1 ? '1fr' : (n === 2 ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))');
        var bT = byId('slotBToggle');
        if (bT) bT.style.gridColumn = n > 2 ? '1 / -1' : '';
        updateTotals();
    }

    function paintSlot(slot) {
        var meta = SLOTS[slot];
        var t = byId('slot' + slot + 'Toggle');
        var p = byId('slot' + slot + 'Pricing');
        if (!meta || !t || !p) return;
        if (meta.active) {
            t.style.borderColor = '#C08A2E';
            t.style.background = '#F8EDD6';
            p.style.display = 'block';
        } else {
            t.style.borderColor = 'rgba(23,35,46,.14)';
            t.style.background = '#F3E8D3';
            p.style.display = 'none';
            ['A', 'S', 'C'].forEach(function (tier) { var el = byId('slot' + slot + tier); if (el) el.innerText = '0'; });
        }
    }
    function anyActive() { return ORDER.some(function (s) { return SLOTS[s].active; }); }

    // card clicks (delegated: cards are rebuilt per event)
    if (grid) {
        grid.addEventListener('click', function (e) {
            var t = e.target;
            while (t) {
                if (t.getAttribute) { if (t.getAttribute('data-slot')) break; }
                if (t === e.currentTarget) { t = null; break; }
                t = t.parentNode;
            }
            if (!t) return;
            var slot = t.getAttribute('data-slot');
            SLOTS[slot].active = !SLOTS[slot].active;
            // "All meals" replaces the single cards and vice versa
            if (slot === 'B' && SLOTS.B.active) ORDER.forEach(function (s) { if (s !== 'B') SLOTS[s].active = false; });
            if (slot !== 'B' && SLOTS[slot].active && SLOTS.B) SLOTS.B.active = false;
            ORDER.forEach(paintSlot);
            updateTotals();
        });
    }

    function updateQty(id, delta) {
        var el = byId(id);
        if (!el) return;
        var val = parseInt(el.innerText, 10) + delta;
        if (val < 0) val = 0;
        el.innerText = String(val);
        updateTotals();
    }
    // +/- buttons carry data-qty / data-delta (no inline handlers in the paste)
    byId('sbPayFormContainer').addEventListener('click', function (e) {
        var b = e.target;
        while (b) {
            if (b.getAttribute) { if (b.getAttribute('data-qty')) break; }
            if (b === e.currentTarget) { b = null; break; }
            b = b.parentNode;
        }
        if (!b) return;
        e.preventDefault();
        updateQty(b.getAttribute('data-qty'), parseInt(b.getAttribute('data-delta'), 10));
    });

    // ===== TOTALS =====
    function priceOf(meta) { return meta.kind === 'all' ? meta.price : PRICE[meta.kind]; }
    function slotCost(slot) {
        var meta = SLOTS[slot];
        if (!meta || !meta.active) return 0;
        var p = priceOf(meta);
        return qty(slot, 'A') * p.A + qty(slot, 'S') * p.S + qty(slot, 'C') * p.C;
    }
    function slotHeads(slot) {
        if (!SLOTS[slot] || !SLOTS[slot].active) return 0;
        return qty(slot, 'A') + qty(slot, 'S') + qty(slot, 'C');
    }
    function updateTotals() {
        var total = 0;
        ORDER.forEach(function (slot) {
            var c = slotCost(slot);
            total += c;
            var tEl = byId('slot' + slot + 'Total'), rEl = byId('slot' + slot + 'Row');
            if (tEl) tEl.innerText = String(c);
            if (rEl) rEl.style.display = SLOTS[slot].active ? 'flex' : 'none';
        });
        byId('grandTotal').innerText = String(total);
        var hint = byId('mealsHint');
        if (hint) hint.style.display = anyActive() ? 'none' : 'block';
    }

    // ===== VALIDATION =====
    // The paste has no HTML form element (the editor mangles them), so the
    // required fields are checked here instead of via checkValidity().
    function validateFields() {
        var name = byId('fullName').value.trim();
        var email = byId('email').value.trim();
        var phone = byId('phone').value.trim();
        if (!name) { byId('fullName').focus(); return 'Please enter your full name.'; }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { byId('email').focus(); return 'Please enter a valid email address.'; }
        if (!phone) { byId('phone').focus(); return 'Please enter your phone number.'; }
        return null;
    }
    function validateMeals() {
        if (chosen === null) return 'Please choose which Shabbos or Yom Tov this payment is for.';
        var active = false, empty = false;
        ORDER.forEach(function (slot) {
            if (!SLOTS[slot].active) return;
            active = true;
            if (slotHeads(slot) === 0) empty = true;
        });
        if (!active) return 'Please select at least one meal.';
        if (empty) return 'Each selected meal needs at least 1 person (Adult / Subsidized / Child).';
        return null;
    }
    function showValidationError(msg) {
        var box = byId('validationMsg');
        box.innerText = msg;
        box.style.display = 'block';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    function clearValidationError() { byId('validationMsg').style.display = 'none'; }

    // ===== GOOGLE SHEETS SUBMISSION =====
    // Same payload shape as Meal Form.html so the Apps Script files the row in
    // the event's tab (multi-day holidays post the eve as the start date, like
    // the main form) with the same meal columns.
    function submitToGoogleSheets(paymentDetails) {
        var ev = selectedEvent();
        var startISO, endISO, title, eventType, shabbosText;
        if (ev) {
            title = ev.title;
            eventType = ev.type;
            endISO = ev.endDate;
            startISO = (ev.type === 'holiday' ? ev.startDate !== ev.endDate : false) ? addDaysISO(ev.startDate, -1) : ev.startDate;
            shabbosText = ev.display;
        } else {
            // catch-all yearly tab: "Late and Past Payments - Jan 1 - Dec 31, YYYY"
            var y = new Date().getFullYear();
            startISO = y + '-01-01';
            endISO = y + '-12-31';
            title = CATCHALL_TITLE;
            eventType = 'holiday';
            shabbosText = CATCHALL_TITLE + ' ' + y;
        }

        var meals = [];
        var dinnerA = 0, dinnerS = 0, dinnerC = 0, lunchA = 0, lunchS = 0, lunchC = 0;
        var all = SLOTS.B ? SLOTS.B.active : false;
        MEALS.forEach(function (m, i) {
            var slot = String(i + 1);
            var src = all ? 'B' : slot;
            var on = all || SLOTS[slot].active;
            var a = on ? qty(src, 'A') : 0, sb = on ? qty(src, 'S') : 0, c = on ? qty(src, 'C') : 0;
            meals.push({
                id: 'slot' + slot,
                label: m.label + ' ' + m.sub,
                date: m.dateISO || startISO,
                kind: m.kind,
                isShabbat: m.isShabbat,
                adult: a, sub: sb, child: c
            });
            if (m.kind === 'dinner') { dinnerA += a; dinnerS += sb; dinnerC += c; }
            else { lunchA += a; lunchS += sb; lunchC += c; }
        });

        var whichLine = ev ? ev.display : 'Other Shabbos (see notes)';
        var data = {
            shabbos: shabbosText,
            shabbosDateISO: startISO,
            shabbosEndDateISO: endISO,
            shabbosTitle: title,
            eventType: eventType,
            name: byId('fullName').value.trim(),
            guestNames: '',
            guestNamesList: [],
            address: '',
            email: byId('email').value,
            phone: byId('phone').value,
            notes: '[LATE / PAST PAYMENT] ' + whichLine + ' | ' + byId('notes').value.trim(),
            meals: meals,
            friAdult: dinnerA, friSub: dinnerS, friChild: dinnerC,
            shabAdult: lunchA, shabSub: lunchS, shabChild: lunchC,
            donation: 0,
            total: byId('grandTotal').innerText,
            discount: 0,
            couponCode: '',
            latePayment: true,
            paymentId: paymentDetails.id,
            payerEmail: paymentDetails.payer ? paymentDetails.payer.email_address : ''
        };

        fetch(GOOGLE_SHEET_WEBHOOK, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).catch(function (err) { console.error('Sheet submission failed:', err); });
    }

    // ===== PAYPAL SETUP =====
    function initPayPal() {
        var script = document.createElement('script');
        script.src = 'https://www.paypal.com/sdk/js?client-id=' + PAYPAL_CLIENT_ID + amp + 'currency=USD';
        script.onload = function () {
            paypal.Buttons({
                style: { layout: 'vertical', color: 'gold', shape: 'rect', label: 'pay', height: 48, tagline: false },
                // Validation runs in onClick, BEFORE PayPal opens its window. Run inside
                // createOrder it made the window open and instantly close on a missing
                // field, and onError then reported a failed payment.
                onClick: function (data, actions) {
                    return paypalReady() ? actions.resolve() : actions.reject();
                },
                createOrder: function (data, actions) {
                    if (!paypalReady()) return;
                    var total = parseFloat(byId('grandTotal').innerText);
                    return actions.order.create({
                        purchase_units: [{
                            description: 'Shabbos Meal Payment - Chabad in South Beach',
                            amount: { value: total.toFixed(2) }
                        }]
                    });
                },
                onApprove: function (data, actions) {
                    return actions.order.capture().then(function (details) {
                        submitToGoogleSheets(details);
                        csbTrackConversion('u6g-CK2y880dEIXXv8UD', csbPaidAmount(details), details.id);   // Shabbat Meal Reservation
                        byId('payForm').style.display = 'none';
                        byId('successMessage').style.display = 'block';
                        byId('successMessage').scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                },
                onError: function (err) {
                    console.error('PayPal error:', err);
                    // A validation stop already explained itself.
                    if (paypalBlocked) { paypalBlocked = false; return; }
                    showValidationError('Payment failed. Please try again or call us.');
                }
            }).render('#paypal-button-container');
        };
        // PayPal preflight: fields, meal rules and a payable total. Sets
        // paypalBlocked so onError stays quiet after a validation stop.
        var paypalBlocked = false;
        function paypalReady() {
            paypalBlocked = false;
            var err = validateFields() || validateMeals();
            if (!err) {
                var total = parseFloat(byId('grandTotal').innerText);
                if (!(total > 0)) err = 'Please add at least one person to a meal.';
            }
            if (err) {
                showValidationError(err);
                paypalBlocked = true;
                return false;
            }
            clearValidationError();
            return true;
        }
        document.head.appendChild(script);
    }

    // ===== INIT =====
    (function relabel() {
        var lab = byId('sbPayFormContainer').querySelector('label[for="notes"]');
        if (lab) lab.innerText = 'Comments or notes (optional)';
        var n = byId('notes');
        if (n) n.placeholder = 'Anything else we should know';
        var hint = byId('mealsHint');
        if (hint) hint.innerText = 'Choose the Shabbos or Yom Tov above, tap a meal, then enter how many people.';
    })();
    renderMeals(null);      // default Shabbos cards until a week is chosen
    loadEvents();
    initPayPal();
  }

  /* ---------------- High Holiday links -> the High Holidays landing page ----------------
     The CMS "Events > High Holidays" menu item (and our footer copy of it) points
     at the old Event-Reservations section (aid 418840), and the calendar rail's
     Rosh Hashanah / Yom Kippur cards link to the bare calendar day. Leibel wants
     all of those to open the High Holidays page (7472611). Runs after the footer
     and events rail are built. */
  /* ------------------------------------------------------------------
     SUKKOT MEALS PAGE (paste forms/sukkot-meals.html = style + markup only;
     this is the logic). Two fixed events posting one reservation each into
     the same Apps Script tabs the general Meal Form would use:
     "Sukkot - Sep 25-27, 2026" and
     "Shemini Atzeret / Simchat Torah - Oct 2-4, 2026".
     Step 1 offers three whole-holiday bundles (all 8 meals / first days /
     last days: one headcount for every covered meal, tap again to remove)
     above the individual meal cards. Guard: #sb-skm present. Lives in
     site.js because pasted scripts that load the PayPal SDK hang the
     ChabadOne editor on Save.
     ------------------------------------------------------------------ */
  function initSukkotMeals() {
    if (!document.getElementById('sb-skm')) return;
    document.documentElement.classList.add('sb-sukkot');

    // ===== CONFIGURATION (same processor + backend as Meal Form.html) =====
    var PAYPAL_CLIENT_ID = 'AQep8b0d5aOphyWo10ZQfAT-mwV0vWeHCjQLID21pSwnJyh4Fw5vNJANgqyTypi1PDiV3AKJ6fbarENP';
    var GOOGLE_SHEET_WEBHOOK = 'https://script.google.com/macros/s/AKfycbzNnNNSbv6pUY_xoJDCz7xJl0DLAuXaeDajlwH1isdXw4gQBK0plUyOaThijLgOT6_9ag/exec';
    var PHONE_TEXT = '786-920-2302';
    var PHONE_LINK = '<a href="tel:7869202302">786-920-2302</a>';
    var amp = String.fromCharCode(38);

    // Each event exactly as the general form describes it (title, eve-of-day-1
    // start, last day end) so the backend builds the same sheet tabs.
    var EVENTS = {
      sk: {
        title: 'Sukkot', short: 'Sukkot', weekName: 'Sukkot - Sep 25-27, 2026',
        startISO: '2026-09-25', endISO: '2026-09-27',
        group: 'skmSkMeals', section: 'skmSectSk',
        cutoff: new Date(2026, 8, 25, 14, 30, 0),
        lockStart: new Date(2026, 8, 25, 18, 51, 0),   // candle lighting 6:56 pm (chabad.org zmanim 33139), 5 min early
        lockEnd: new Date(2026, 8, 27, 19, 50, 0),     // Yom Tov ends 7:45 pm, 5 min late
        lockedTitle: 'This form is closed for Sukkot',
        lockedBody: 'Chag Sameach! We will see you after Yom Tov ends on Sunday night.'
      },
      st: {
        title: 'Shemini Atzeret / Simchat Torah', short: 'Shemini Atzeret and Simchat Torah',
        weekName: 'Shemini Atzeret / Simchat Torah - Oct 2-4, 2026',
        startISO: '2026-10-02', endISO: '2026-10-04',
        group: 'skmStMeals', section: 'skmSectSt',
        cutoff: new Date(2026, 9, 2, 14, 30, 0),
        lockStart: new Date(2026, 9, 2, 18, 43, 0),    // candle lighting 6:48 pm (chabad.org zmanim 33139)
        lockEnd: new Date(2026, 9, 4, 19, 43, 0),      // holiday ends 7:38 pm
        lockedTitle: 'This form is closed for Simchat Torah',
        lockedBody: 'Chag Sameach! We will see you after the holiday ends on Sunday night.'
      }
    };
    var EVENT_ORDER = ['sk', 'st'];

    // Backend meal labels MUST match what the general form derives for each
    // event (same order, same strings): they become the sheet column headers.
    var MEALS = [
      { slot: '1', ev: 'sk', label: 'Shabbat / Yom Tov Eve (Day 1)', sub: 'Dinner', kind: 'dinner', date: '2026-09-25', isShabbat: true,  name: 'Sukkot First Night Dinner' },
      { slot: '2', ev: 'sk', label: 'Shabbat / Yom Tov Day (Day 1)', sub: 'Lunch',  kind: 'lunch',  date: '2026-09-26', isShabbat: true,  name: 'Day One Lunch' },
      { slot: '3', ev: 'sk', label: 'Yom Tov Eve (Day 2)',           sub: 'Dinner', kind: 'dinner', date: '2026-09-26', isShabbat: false, name: 'Second Night Dinner' },
      { slot: '4', ev: 'sk', label: 'Yom Tov Day (Day 2)',           sub: 'Lunch',  kind: 'lunch',  date: '2026-09-27', isShabbat: false, name: 'Day Two Lunch' },
      { slot: '5', ev: 'st', label: 'Shabbat / Yom Tov Eve (Day 1)', sub: 'Dinner', kind: 'dinner', date: '2026-10-02', isShabbat: true,  name: 'Shemini Atzeret Dinner' },
      { slot: '6', ev: 'st', label: 'Shabbat / Yom Tov Day (Day 1)', sub: 'Lunch',  kind: 'lunch',  date: '2026-10-03', isShabbat: true,  name: 'Shemini Atzeret Lunch' },
      { slot: '7', ev: 'st', label: 'Yom Tov Eve (Day 2)',           sub: 'Dinner', kind: 'dinner', date: '2026-10-03', isShabbat: false, name: 'Simchat Torah Dinner' },
      { slot: '8', ev: 'st', label: 'Yom Tov Day (Day 2)',           sub: 'Lunch',  kind: 'lunch',  date: '2026-10-04', isShabbat: false, name: 'Simchat Torah Lunch' }
    ];

    var PRICE = {
      dinner: { A: 85, S: 54, C: 36 },
      lunch:  { A: 54, S: 36, C: 18 }
    };

    // Whole-holiday bundles: one shared headcount (slot 'B') applied to every
    // meal of the covered events. Exclusive with each other.
    var BUNDLES = {
      E: { name: 'All Sukkot Meals',  evs: ['sk', 'st'], card: 'skmBundleE', line: 'All Sukkot meals (8 meals)' },
      F: { name: 'The First Days',    evs: ['sk'],       card: 'skmBundleF', line: 'All first-days meals (4 meals)' },
      L: { name: 'The Last Days',     evs: ['st'],       card: 'skmBundleL', line: 'All last-days meals (4 meals)' }
    };
    var BUNDLE_ORDER = ['E', 'F', 'L'];

    // ===== STATE =====
    var active = { '1': true };          // first-night dinner pre-selected
    var bundle = null;                    // 'E' | 'F' | 'L' | null
    var soldOut = {};
    var remaining = {};
    var eventOpen = { sk: true, st: true };
    var discountCodes = [
      { code: 'FREEEE', type: 'percent',      value: 100 },
      { code: 'CHAI',   type: 'cap_per_head', value: 18  }
    ];
    var appliedCode = null;
    var appliedCoupon = '';
    var discountBy = { sk: 0, st: 0 };
    var donationAmount = 0;

    function byId(id) { return document.getElementById(id); }
    function qty(slot, tier) { var el = byId('q' + slot + tier); return el ? (parseInt(el.innerText, 10) || 0) : 0; }
    function setQty(slot, tier, n) { var el = byId('q' + slot + tier); if (el) el.innerText = String(n); }
    function zero(slot) { setQty(slot, 'A', 0); setQty(slot, 'S', 0); setQty(slot, 'C', 0); }
    function mealBy(slot) {
      for (var i = 0; i < MEALS.length; i++) if (MEALS[i].slot === slot) return MEALS[i];
      return null;
    }
    function mealsOf(ev) {
      var out = [];
      for (var i = 0; i < MEALS.length; i++) if (MEALS[i].ev === ev) out.push(MEALS[i]);
      return out;
    }
    function show(el, on) {
      if (!el) return;
      el.className = el.className.replace(/\s*skm-hide/g, '') + (on ? '' : ' skm-hide');
      el.style.display = '';
    }
    function setOn(el, on) {
      if (!el) return;
      el.className = el.className.replace(/\s*skm-on/g, '') + (on ? ' skm-on' : '');
    }
    function esc(s) {
      return String(s).replace(/&/g, amp + 'amp;').replace(/</g, amp + 'lt;').replace(/>/g, amp + 'gt;');
    }

    // ===== BUNDLES =====
    function coversEv(key, ev) { return !!key && BUNDLES[key].evs.indexOf(ev) !== -1; }
    function covered(slot) { var m = mealBy(slot); return !!m && coversEv(bundle, m.ev); }
    function bundleAvailable(key) {
      var evs = BUNDLES[key].evs;
      for (var i = 0; i < evs.length; i++) {
        if (!eventOpen[evs[i]]) return false;
        var ms = mealsOf(evs[i]);
        for (var j = 0; j < ms.length; j++) if (soldOut[ms[j].slot]) return false;
      }
      return true;
    }
    function bundlePrice(key, tier) {
      var p = 0, evs = BUNDLES[key].evs;
      for (var i = 0; i < evs.length; i++) { var ms = mealsOf(evs[i]); for (var j = 0; j < ms.length; j++) p += PRICE[ms[j].kind][tier]; }
      return p;
    }
    function paintBundles() {
      var any = false;
      for (var i = 0; i < BUNDLE_ORDER.length; i++) {
        var key = BUNDLE_ORDER[i], card = byId(BUNDLES[key].card), ok = bundleAvailable(key);
        show(card, ok);
        if (ok) any = true;
        setOn(card, bundle === key);
      }
      show(byId('skmBundles'), any);
      show(byId('skmOr'), any);
      show(byId('skmBundleBody'), !!bundle);
      if (bundle) {
        byId('skmBundleName').innerText = BUNDLES[bundle].name;
        var lab = { A: 'per person', S: 'per person', C: 'per child' };
        for (var t in lab) { var el = byId('skmBundlePrice' + t); if (el) el.innerText = '$' + bundlePrice(bundle, t) + ' ' + lab[t] + ', every meal included'; }
      }
      // individual groups: hidden while their event is covered by the bundle
      for (var e = 0; e < EVENT_ORDER.length; e++) {
        var ev = EVENT_ORDER[e];
        show(byId(EVENTS[ev].group), eventOpen[ev] && !coversEv(bundle, ev));
      }
    }
    function setBundle(key) {
      if (key && !bundleAvailable(key)) key = null;
      if (key === bundle) key = null;                 // tap again = remove
      bundle = key;
      if (!bundle) zero('B');
      else {
        if (qty('B', 'A') + qty('B', 'S') + qty('B', 'C') === 0) setQty('B', 'A', 1);
        // covered individual meals are cleared so nothing double-counts later
        for (var i = 0; i < MEALS.length; i++) if (covered(MEALS[i].slot)) { active[MEALS[i].slot] = false; zero(MEALS[i].slot); paintMeal(MEALS[i].slot); }
      }
      paintBundles();
      updateTotals();
    }

    // ===== MEAL TOGGLES / QUANTITIES (event delegation: no inline handlers) =====
    function paintMeal(slot) {
      var card = byId('skmMeal' + slot);
      if (!card) return;
      setOn(card, !!active[slot]);
      if (soldOut[slot]) {
        if (card.className.indexOf('skm-soldout') === -1) card.className += ' skm-soldout';
        var priceEl = byId('skmPrice' + slot);
        if (priceEl && priceEl.innerText.indexOf('SOLD OUT') === -1) priceEl.innerText = 'SOLD OUT • ' + priceEl.innerText;
      }
    }
    function toggleMeal(slot) {
      if (soldOut[slot]) return;
      var m = mealBy(slot);
      if (!m || !eventOpen[m.ev]) return;
      active[slot] = !active[slot];
      if (!active[slot]) zero(slot);
      else if (slotHeads(slot) === 0) setQty(slot, 'A', 1);
      paintMeal(slot);
      updateTotals();
    }

    byId('sb-skm').addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== this) {
        if (t.getAttribute) {
          var tog = t.getAttribute('data-toggle');
          if (tog) { toggleMeal(tog); return; }
          var bk = t.getAttribute('data-bundle');
          if (bk) { setBundle(bk); return; }
          if (t.getAttribute('data-bundle-off')) { e.preventDefault(); setBundle(null); return; }
          var q = t.getAttribute('data-qty');
          if (q) {
            e.preventDefault();
            var slot = q.charAt(0), tier = q.charAt(1);
            var v = qty(slot, tier) + parseInt(t.getAttribute('data-delta'), 10);
            if (v < 0) v = 0;
            setQty(slot, tier, v);
            updateTotals();
            return;
          }
          var don = t.getAttribute('data-don');
          if (don) { e.preventDefault(); setDonation(parseInt(don, 10), true); return; }
        }
        t = t.parentNode;
      }
    });

    // ===== DONATION =====
    function setDonation(amount, fromPill) {
      donationAmount = amount > 0 ? amount : 0;
      if (fromPill) byId('skmDonation').value = donationAmount ? String(donationAmount) : '';
      var pills = document.querySelectorAll('#sb-skm .skm-pill');
      for (var i = 0; i < pills.length; i++) {
        var on = parseInt(pills[i].getAttribute('data-don'), 10) === donationAmount;
        pills[i].className = 'skm-pill' + (on ? ' skm-pill-on' : '');
      }
      updateTotals();
    }
    byId('skmDonation').addEventListener('input', function () { setDonation(parseFloat(this.value) || 0, false); });

    // ===== TOTALS =====
    function isOn(slot) {
      var m = mealBy(slot);
      if (!m) return false;
      if (covered(slot)) return eventOpen[m.ev];
      return !!active[slot];
    }
    function cnt(slot, tier) { return covered(slot) ? qty('B', tier) : qty(slot, tier); }
    function slotCost(slot) {
      if (!isOn(slot)) return 0;
      var p = PRICE[mealBy(slot).kind];
      return cnt(slot, 'A') * p.A + cnt(slot, 'S') * p.S + cnt(slot, 'C') * p.C;
    }
    function slotHeads(slot) {
      if (!isOn(slot)) return 0;
      return cnt(slot, 'A') + cnt(slot, 'S') + cnt(slot, 'C');
    }
    function eventCost(ev) { var g = 0, ms = mealsOf(ev); for (var i = 0; i < ms.length; i++) g += slotCost(ms[i].slot); return g; }
    function eventHeads(ev) { var h = 0, ms = mealsOf(ev); for (var i = 0; i < ms.length; i++) h += slotHeads(ms[i].slot); return h; }
    function bundleHeads() { return bundle ? qty('B', 'A') + qty('B', 'S') + qty('B', 'C') : 0; }
    function bundleCost() {
      var g = 0;
      if (!bundle) return 0;
      for (var i = 0; i < MEALS.length; i++) if (covered(MEALS[i].slot)) g += slotCost(MEALS[i].slot);
      return g;
    }
    function partySize() {
      var m = 0;
      for (var i = 0; i < MEALS.length; i++) { var h = slotHeads(MEALS[i].slot); if (h > m) m = h; }
      return m;
    }
    function computeDiscount(grand, heads, def) {
      if (!def || grand <= 0) return 0;
      if (def.type === 'percent') return Math.min(grand, Math.round(grand * (parseFloat(def.value) || 0) / 100));
      if (def.type === 'fixed') return Math.min(grand, parseFloat(def.value) || 0);
      if (def.type === 'cap_per_head') return Math.max(0, grand - (parseFloat(def.value) || 0) * heads);
      return 0;
    }
    // Discount per event so each posted reservation carries its own figure;
    // a fixed-amount code is spent on Sukkot first, remainder on Simchat Torah.
    function computeDiscounts(def) {
      var sk = computeDiscount(eventCost('sk'), eventHeads('sk'), def);
      var st;
      if (def && def.type === 'fixed') st = computeDiscount(eventCost('st'), eventHeads('st'), { type: 'fixed', value: (parseFloat(def.value) || 0) - sk });
      else st = computeDiscount(eventCost('st'), eventHeads('st'), def);
      return { sk: sk, st: st };
    }

    function updateTotals(keepMsg) {
      if (!keepMsg) clearValidationError();
      var lines = '';
      if (bundle && bundleHeads() > 0) {
        lines += '<div class="skm-sumline"><span>' + esc(BUNDLES[bundle].line) + ' × ' + bundleHeads() + '</span><span>$' + bundleCost() + '</span></div>';
      }
      for (var i = 0; i < MEALS.length; i++) {
        var m = MEALS[i];
        if (covered(m.slot)) continue;
        if (!isOn(m.slot)) continue;
        var heads = slotHeads(m.slot);
        lines += '<div class="skm-sumline"><span>' + esc(m.name) + (heads ? ' × ' + heads : '') + '</span><span>$' + slotCost(m.slot) + '</span></div>';
      }
      if (!lines) lines = '<div class="skm-sumline skm-sumfree">No meals selected yet</div>';
      byId('skmSumLines').innerHTML = lines;

      var grand = eventCost('sk') + eventCost('st');
      discountBy = computeDiscounts(appliedCode);
      var discount = discountBy.sk + discountBy.st;
      var total = Math.max(0, grand + donationAmount - discount);
      byId('skmSumDon').innerText = String(donationAmount);
      show(byId('skmSumDiscRow'), discount > 0);
      byId('skmSumDisc').innerText = String(discount);
      byId('skmSumTotal').innerText = String(total);

      var pp = byId('skmPaypal');
      var confirmBtn = byId('skmConfirm');
      if (total <= 0) { show(pp, false); confirmBtn.style.display = 'block'; }
      else { show(pp, true); confirmBtn.style.display = 'none'; }

      syncGuestInputs();
    }

    // ===== GUEST NAMES (one optional input per additional person) =====
    function syncGuestInputs() {
      var wrap = byId('skmGuestsWrap'), list = byId('skmGuests');
      var needed = partySize() - 1;
      if (needed < 0) needed = 0;
      while (list.children.length > needed) list.removeChild(list.children[list.children.length - 1]);
      while (list.children.length < needed) {
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'skm-in';
        inp.autocomplete = 'off';
        inp.placeholder = 'Guest ' + (list.children.length + 2) + ' full name (optional)';
        list.appendChild(inp);
      }
      show(wrap, needed > 0);
    }
    function collectGuestNames() {
      var out = [], inputs = document.querySelectorAll('#skmGuests input');
      for (var i = 0; i < inputs.length; i++) { var v = String(inputs[i].value || '').trim(); if (v) out.push(v); }
      return out;
    }

    // ===== DISCOUNT CODES =====
    function loadDiscountCodes() {
      fetch(GOOGLE_SHEET_WEBHOOK + '?action=publicCodes')
        .then(function (r) { return r.json(); })
        .then(function (data) { if (data && Array.isArray(data.codes) && data.codes.length > 0) discountCodes = data.codes; })
        .catch(function (err) { console.error('Could not load discount codes:', err); });
    }
    function findCodeDef(input) {
      var needle = String(input || '').trim().toUpperCase();
      if (!needle) return null;
      for (var i = 0; i < discountCodes.length; i++) if (String(discountCodes[i].code).toUpperCase() === needle) return discountCodes[i];
      return null;
    }
    function checkDiscount() {
      var msg = byId('skmCodeMsg');
      var raw = byId('skmCode').value.trim();
      appliedCode = null; appliedCoupon = '';
      msg.className = 'skm-msg'; msg.innerText = '';
      if (!raw) { updateTotals(); return; }
      var def = findCodeDef(raw);
      if (!def) { msg.className = 'skm-msg skm-bad'; msg.innerText = 'Invalid code.'; updateTotals(); return; }
      var d = computeDiscounts(def);
      if (d.sk + d.st <= 0) { msg.className = 'skm-msg skm-bad'; msg.innerText = 'Code not applicable at this price. Add your meals first, then apply.'; updateTotals(); return; }
      appliedCode = def; appliedCoupon = String(def.code).toUpperCase();
      msg.className = 'skm-msg skm-good';
      if (def.type === 'percent') msg.innerText = 'Code applied: ' + def.value + '% off.';
      else if (def.type === 'fixed') msg.innerText = 'Code applied: $' + def.value + ' off.';
      else if (def.type === 'cap_per_head') msg.innerText = 'Code applied: $' + def.value + ' per person.';
      else msg.innerText = 'Code applied.';
      updateTotals();
    }
    byId('skmApply').addEventListener('click', checkDiscount);
    byId('skmCode').addEventListener('keypress', function (e) { if (e.key === 'Enter') { e.preventDefault(); checkDiscount(); } });

    // ===== CAPACITY CAPS (same publicCaps feed and sheet-name keys as the general form) =====
    function loadCaps() {
      fetch(GOOGLE_SHEET_WEBHOOK + '?action=publicCaps')
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !Array.isArray(data.caps)) return;
          var changed = false;
          for (var i = 0; i < data.caps.length; i++) {
            var c = data.caps[i];
            var ev = null;
            for (var k in EVENTS) if (EVENTS[k].weekName === String(c.week)) ev = k;
            if (!ev) continue;
            var cap = parseInt(c.cap, 10) || 0;
            if (cap <= 0) continue;
            var counts = {};
            var arr = c.meals || [];
            for (var m = 0; m < arr.length; m++) counts[String(arr[m].label)] = parseInt(arr[m].count, 10) || 0;
            var ms = mealsOf(ev);
            for (var j = 0; j < ms.length; j++) {
              var key = ms[j].label + ' ' + ms[j].sub;
              var rem = cap - (counts[key] || 0);
              remaining[ms[j].slot] = rem > 0 ? rem : 0;
              if (rem <= 0) {
                soldOut[ms[j].slot] = true;
                active[ms[j].slot] = false;
                zero(ms[j].slot);
                changed = true;
              }
              paintMeal(ms[j].slot);
            }
          }
          if (changed && bundle && !bundleAvailable(bundle)) { bundle = null; zero('B'); }
          paintBundles();
          updateTotals(true);
        })
        .catch(function (err) { console.error('Could not load capacity caps:', err); });
    }

    // ===== VALIDATION (no form element: the CMS editor mangles them) =====
    function validateMeals() {
      var anyActive = false;
      if (bundle && bundleHeads() === 0) return 'Set how many people are coming for ' + BUNDLES[bundle].name + ' (Adult, Subsidized or Child).';
      for (var i = 0; i < MEALS.length; i++) {
        var m = MEALS[i];
        if (!isOn(m.slot)) continue;
        anyActive = true;
        var heads = slotHeads(m.slot);
        if (heads === 0) return 'Each selected meal needs at least 1 person (Adult, Subsidized or Child).';
        if (soldOut[m.slot]) return m.name + ' is sold out. Please call us at ' + PHONE_TEXT + '.';
        if (remaining[m.slot] !== undefined && heads > remaining[m.slot]) {
          var n = remaining[m.slot];
          return 'We only have ' + n + (n === 1 ? ' seat' : ' seats') + ' left for ' + m.name + '. Please adjust your party size or call us at ' + PHONE_TEXT + '.';
        }
      }
      if (!anyActive) return 'Please select at least one meal.';
      return null;
    }
    function showValidationError(msg) {
      var box = byId('skmValid');
      box.innerText = msg;
      box.style.display = 'block';
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    function clearValidationError() { byId('skmValid').style.display = 'none'; }
    function markBad(inp) {
      inp.className = inp.className.replace(/\s*skm-bad/g, '') + ' skm-bad';
      inp.addEventListener('input', function fix() { inp.className = inp.className.replace(/\s*skm-bad/g, ''); inp.removeEventListener('input', fix); });
      try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
    }
    // Names the first empty or invalid contact field so the message can say
    // exactly what is missing (a payment popup steals the browser's bubble).
    function fieldError() {
      var reqs = document.querySelectorAll('#skmForm input[data-req]');
      for (var i = 0; i < reqs.length; i++) {
        var inp = reqs[i];
        var v = String(inp.value || '').trim();
        var name = inp.getAttribute('data-req');
        if (!v) { markBad(inp); return 'Please fill in your ' + name + ' above before paying.'; }
        if (inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { markBad(inp); return 'Please check your ' + name + ' above; it does not look right.'; }
        if (inp.type === 'tel' && v.replace(/\D/g, '').length < 7) { markBad(inp); return 'Please check your ' + name + ' above; it does not look right.'; }
      }
      return null;
    }
    function formOk() {
      var err = fieldError() || validateMeals();
      if (err) { showValidationError(err); return false; }
      clearValidationError();
      return true;
    }
    // PayPal preflight in onClick so problems are reported BEFORE the window opens.
    var ppBlocked = false;
    function ppReady() {
      ppBlocked = false;
      if (!formOk()) { ppBlocked = true; return false; }
      var total = parseFloat(byId('skmSumTotal').innerText);
      if (!(total > 0)) { showValidationError('Your total is $0. Use the Confirm Reservation button instead.'); ppBlocked = true; return false; }
      return true;
    }

    // ===== SUBMIT TO THE APPS SCRIPT (one reservation per holiday) =====
    function buildPayload(ev, paymentDetails, carryDonation) {
      var E = EVENTS[ev];
      var meals = [];
      var dinnerA = 0, dinnerS = 0, dinnerC = 0, lunchA = 0, lunchS = 0, lunchC = 0;
      var ms = mealsOf(ev);
      var grand = 0;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        var on = isOn(m.slot);
        var a = on ? cnt(m.slot, 'A') : 0, s = on ? cnt(m.slot, 'S') : 0, c = on ? cnt(m.slot, 'C') : 0;
        meals.push({ id: 'slot' + (i + 1), label: m.label + ' ' + m.sub, date: m.date, kind: m.kind, isShabbat: m.isShabbat, adult: a, sub: s, child: c });
        if (m.kind === 'dinner') { dinnerA += a; dinnerS += s; dinnerC += c; }
        else { lunchA += a; lunchS += s; lunchC += c; }
        grand += slotCost(m.slot);
      }
      var guests = collectGuestNames();
      var don = carryDonation ? (donationAmount || 0) : 0;
      var disc = discountBy[ev] || 0;
      return {
        shabbos: E.weekName,
        shabbosDateISO: E.startISO,
        shabbosEndDateISO: E.endISO,
        shabbosTitle: E.title,
        eventType: 'holiday',
        name: byId('skmName').value.trim(),
        guestNames: guests.join(', '),
        guestNamesList: guests,
        address: byId('skmAddress').value.trim(),
        email: byId('skmEmail').value.trim(),
        phone: byId('skmPhone').value.trim(),
        notes: byId('skmNotes').value.trim(),
        meals: meals,
        friAdult: dinnerA, friSub: dinnerS, friChild: dinnerC,
        shabAdult: lunchA, shabSub: lunchS, shabChild: lunchC,
        donation: don,
        total: String(Math.max(0, grand + don - disc)),
        discount: disc,
        couponCode: disc > 0 ? appliedCoupon : '',
        paymentId: paymentDetails.id,
        payerEmail: paymentDetails.payer ? paymentDetails.payer.email_address : '',
        source: 'sukkot-meals-page'
      };
    }
    function post(data) {
      return fetch(GOOGLE_SHEET_WEBHOOK, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).catch(function (err) { console.error('Sheet submission failed:', err); });
    }
    // ONE request even when both holidays are booked: the first holiday is the
    // main payload, the rest ride along in extraReservations. The Apps Script
    // writes each into its own tab and sends the guest a single combined email.
    function submitToGoogleSheets(paymentDetails) {
      var evs = [];
      for (var e = 0; e < EVENT_ORDER.length; e++) if (eventHeads(EVENT_ORDER[e]) > 0) evs.push(EVENT_ORDER[e]);
      if (!evs.length) return;
      var main = buildPayload(evs[0], paymentDetails, true);
      main.extraReservations = [];
      for (var i = 1; i < evs.length; i++) main.extraReservations.push(buildPayload(evs[i], paymentDetails, false));
      post(main);
    }
    window.SB_SUKKOT_PAYLOADS = function (details) {   // harness hook: inspect what would be posted
      var out = [];
      for (var e = 0; e < EVENT_ORDER.length; e++) if (eventHeads(EVENT_ORDER[e]) > 0) out.push(buildPayload(EVENT_ORDER[e], details || { id: 'TEST' }, out.length === 0));
      return out;
    };
    function showSuccess() {
      byId('skmForm').style.display = 'none';
      show(byId('skmSuccess'), true);
      byId('skmSuccess').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    byId('skmConfirm').addEventListener('click', function (e) {
      e.preventDefault();
      if (!formOk()) return;
      this.innerText = 'Processing...';
      this.disabled = true;
      submitToGoogleSheets({ id: 'MANUAL_DISCOUNT' });
      csbTrackConversion('m72QCPud9s0dEIXXv8UD', byId('skmSumTotal').innerText, 'MANUAL-' + new Date().getTime());   // Holiday Meal Reservation
      setTimeout(showSuccess, 900);
    });

    // ===== PAYPAL =====
    function initPayPal() {
      var script = document.createElement('script');
      script.src = 'https://www.paypal.com/sdk/js?client-id=' + PAYPAL_CLIENT_ID + amp + 'currency=USD';
      script.onload = function () {
        paypal.Buttons({
          style: { layout: 'vertical', color: 'white', shape: 'rect', label: 'pay', height: 48, tagline: false },
          onClick: function (data, actions) { return ppReady() ? actions.resolve() : actions.reject(); },
          createOrder: function (data, actions) {
            if (!ppReady()) return;
            var total = parseFloat(byId('skmSumTotal').innerText);
            return actions.order.create({
              purchase_units: [{ description: 'Sukkot Meals - Chabad in South Beach', amount: { value: total.toFixed(2) } }]
            });
          },
          onApprove: function (data, actions) {
            return actions.order.capture().then(function (details) {
              submitToGoogleSheets(details);
              csbTrackConversion('m72QCPud9s0dEIXXv8UD', csbPaidAmount(details), details.id);   // Holiday Meal Reservation
              showSuccess();
            });
          },
          onError: function (err) {
            console.error('PayPal error:', err);
            if (ppBlocked) { ppBlocked = false; return; }
            showValidationError('Payment did not go through. Please try again or call us at ' + PHONE_TEXT + ' to reserve.');
          }
        }).render('#skmPaypal');
      };
      document.head.appendChild(script);
    }

    // ===== OPEN / CLOSED STATES =====
    function closeEvent(ev) {
      var E = EVENTS[ev];
      eventOpen[ev] = false;
      var ms = mealsOf(ev);
      for (var i = 0; i < ms.length; i++) { active[ms[i].slot] = false; zero(ms[i].slot); paintMeal(ms[i].slot); }
      if (bundle && !bundleAvailable(bundle)) { bundle = null; zero('B'); }
      show(byId(E.section), false);
    }
    // Returns false when nothing can be booked (form hidden), true otherwise.
    function applyTiming() {
      var now = window.SB_SUKKOT_NOW ? new Date(window.SB_SUKKOT_NOW) : new Date();   // harness override
      var form = byId('skmForm');
      if (now > EVENTS.st.lockEnd) {                       // everything over
        form.style.display = 'none';
        show(byId('skmPassed'), true);
        return false;
      }
      var openCount = 0, closedNames = [], locking = null;
      for (var e = 0; e < EVENT_ORDER.length; e++) {
        var ev = EVENT_ORDER[e], E = EVENTS[ev];
        if (now >= E.lockStart && now <= E.lockEnd) { locking = E; closeEvent(ev); closedNames.push(E.short); }
        else if (now > E.cutoff) { closeEvent(ev); closedNames.push(E.short); }
        else openCount++;
      }
      if (openCount === 0) {
        form.style.display = 'none';
        if (locking) {
          byId('skmLockedTitle').innerText = locking.lockedTitle;
          byId('skmLockedBody').innerText = locking.lockedBody;
          show(byId('skmLocked'), true);
        } else {
          byId('skmCutoff').innerHTML = 'Online reservations for the holiday meals are closed. Please call ' + PHONE_LINK + ' and we will do our best to seat you.';
          show(byId('skmCutoff'), true);
        }
        return false;
      }
      if (closedNames.length) {
        byId('skmCutoff').innerHTML = 'Online reservations for ' + esc(closedNames.join(' and ')) + ' are closed (call ' + PHONE_LINK + '). You can still reserve the remaining holiday meals below.';
        show(byId('skmCutoff'), true);
        var firstOpen = null;
        for (var f = 0; f < EVENT_ORDER.length; f++) if (eventOpen[EVENT_ORDER[f]]) { firstOpen = byId(EVENTS[EVENT_ORDER[f]].section); break; }
        if (firstOpen) { firstOpen.style.marginTop = '0'; firstOpen.style.paddingTop = '0'; firstOpen.style.borderTop = 'none'; }
        if (!eventOpen.sk && eventOpen.st && !active['5'] && !soldOut['5']) { active['5'] = true; setQty('5', 'A', 1); paintMeal('5'); }
      }
      return true;
    }

    // ===== INIT =====
    for (var i = 0; i < MEALS.length; i++) paintMeal(MEALS[i].slot);
    paintBundles();
    updateTotals();
    if (applyTiming()) {
      paintBundles();
      updateTotals();
      loadDiscountCodes();
      loadCaps();
      initPayPal();
    }
  }

  /* ------------------------------------------------------------------
     LULAV ORDER FORM (form-builder page 7511371, html.sb-sukkot): the skin is
     CSS (style.css, "LULAV & ETROG ORDER FORM"); this only adds the schach
     roof class and hides the platform's duplicate Submit row (the builder's
     own "Order My Set" button is kept, both post the same form).
     ------------------------------------------------------------------ */
  /* LULAV FORM GATE (Leibel 2026-09-17: "we are almost out of sets, please call
     or message Rabbi Mann before proceeding"): a modal over the form page that
     only an explicit "I did" click dismisses (remembered for the tab session).
     Turn off by setting LULAV_GATE_ON = false (or window.SB_LULAV_GATE = false
     on the page). Text lives here, not in the CMS. */
  var LULAV_GATE_ON = true;
  var LULAV_GATE = {
    eyebrow: 'Almost sold out',
    title: 'Please check with us before you order',
    text: 'We are almost out of Lulav & Etrog sets. Please call or message Rabbi Mann to make sure a set is still available before placing your order.',
    phone: '786-920-2302',
    tel: '+17869202302',
    wa: 'https://wa.me/17869202302',
    email: 'rabbi@chabadinsouthbeach.com',
    ok: 'I did, take me to the form'
  };
  function showLulavGate() {
    if (!LULAV_GATE_ON || window.SB_LULAV_GATE === false) return;
    try { if (sessionStorage.getItem('sb-lulav-gate') === '1') return; } catch (e) { }
    if (document.querySelector('.sk-gate')) return;
    var o = document.createElement('div');
    o.className = 'sk-gate';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    o.setAttribute('aria-labelledby', 'sk-gate-title');
    o.innerHTML =
      '<div class="sk-gate-card">' +
        '<span class="sk-gate-eyebrow"></span>' +
        '<h2 class="sk-gate-title" id="sk-gate-title"></h2>' +
        '<p class="sk-gate-text"></p>' +
        '<div class="sk-gate-contacts">' +
          '<a class="sk-gate-chip sk-gate-call"><span class="sk-gate-chip-l">Call or text</span><b></b></a>' +
          '<a class="sk-gate-chip sk-gate-wa" target="_blank" rel="noopener"><span class="sk-gate-chip-l">WhatsApp</span><b></b></a>' +
          '<a class="sk-gate-chip sk-gate-mail"><span class="sk-gate-chip-l">Email</span><b></b></a>' +
        '</div>' +
        '<button type="button" class="sk-gate-ok"></button>' +
      '</div>';
    o.querySelector('.sk-gate-eyebrow').textContent = LULAV_GATE.eyebrow;
    o.querySelector('.sk-gate-title').textContent = LULAV_GATE.title;
    o.querySelector('.sk-gate-text').textContent = LULAV_GATE.text;
    var call = o.querySelector('.sk-gate-call'); call.href = 'tel:' + LULAV_GATE.tel; call.querySelector('b').textContent = LULAV_GATE.phone;
    var wa = o.querySelector('.sk-gate-wa'); wa.href = LULAV_GATE.wa; wa.querySelector('b').textContent = LULAV_GATE.phone;
    var mail = o.querySelector('.sk-gate-mail'); mail.href = 'mailto:' + LULAV_GATE.email; mail.querySelector('b').textContent = LULAV_GATE.email;
    var ok = o.querySelector('.sk-gate-ok'); ok.textContent = LULAV_GATE.ok;
    ok.addEventListener('click', function () {
      try { sessionStorage.setItem('sb-lulav-gate', '1'); } catch (e) { }
      document.documentElement.classList.remove('sk-gate-open');
      if (o.parentNode) o.parentNode.removeChild(o);
    });
    document.body.appendChild(o);
    document.documentElement.classList.add('sk-gate-open');
    setTimeout(function () { try { ok.focus(); } catch (e) { } }, 50);
  }

  /* SHABBAT CHANUKAH DISCOUNT CODES (Shabbaton, aid 7629749). Runs only on a
     form that has BOTH a "Discount code" text box and a "(Discount) Amount"
     number field (priced -$1/unit in the builder). The code discounts the
     four seat lines only; sponsor seats and "Or add any amount" stay full.
     The Amount row is hidden with display:none, NOT form-field-hidden:
     the ChabadOne total skips fields carrying that class. */
  function initShabbatDiscount() {
    var f = document.querySelector('form.userform-form');
    if (!f) return;
    function lbl(li) {
      var l = li.querySelector('.form-label-left label, .form-label label, label.form-label');
      if (!l) return '';
      var c = l.cloneNode(true), star = c.querySelector('.form-required');
      if (star) star.parentNode.removeChild(star);
      return String(c.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    }
    var lis = $all('li.form-line', f);
    function byLabel(text) {
      for (var i = 0; i < lis.length; i++) if (lbl(lis[i]) === text) return lis[i];
      return null;
    }
    var codeLi = byLabel('discount code'), amtLi = byLabel('(discount) amount');
    var codeIn = codeLi && codeLi.querySelector('input[type="text"], input:not([type])');
    var amtIn = amtLi && amtLi.querySelector('input');
    if (!codeIn || !amtIn || f.getAttribute('data-sb-shdisc')) return;
    f.setAttribute('data-sb-shdisc', '1');
    amtLi.style.display = 'none';

    /* SOLD OUT seats (owner 2026-12-04: Friday night sold out). The line
       stays visible with a "Sold out" tag, its qty is forced to 0 and the
       +/- buttons are dead. Full Shabbaton includes Friday dinner, so it
       closes with it. Remove a label here to reopen it. */
    var SOLD_OUT = ['friday night: dinner and real talk', 'full shabbaton'];
    SOLD_OUT.forEach(function (label) {
      var li = byLabel(label), inp = li && li.querySelector('input');
      if (!li || !inp) return;
      li.classList.add('sb-soldout');
      inp.value = '0';
      inp.readOnly = true;
      inp.setAttribute('tabindex', '-1');
      fire(inp, ['input', 'change']);
      li.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.qty-btn, button')) { e.preventDefault(); e.stopPropagation(); }
        if (inp.value !== '0') { inp.value = '0'; fire(inp, ['input', 'change']); }
      }, true);
      var lab = li.querySelector('.form-label-left label, .form-label label, label.form-label');
      if (lab && !lab.querySelector('.sb-soldout-tag')) {
        var tag = document.createElement('span');
        tag.className = 'sb-soldout-tag';
        tag.textContent = 'Sold out';
        lab.appendChild(tag);
      }
    });

    var SEATS = [
      ['friday night: dinner and real talk', 100],
      ['shabbat day: kiddush and conversation', 100],
      ['motzei shabbos: havdalah and chanukah kumzitz with rabbi manis', 36],
      ['full shabbaton', 175]
    ].map(function (s) {
      var li = byLabel(s[0]);
      var inp = li && li.querySelector('input');
      var qid = li && /^id_(\d+)$/.exec(li.id || '');
      var fj = window.formJson, per = s[1];
      if (qid && fj && fj[qid[1] + '_pricePerItem'] != null && !isNaN(parseFloat(fj[qid[1] + '_pricePerItem']))) {
        per = parseFloat(fj[qid[1] + '_pricePerItem']);
      }
      return inp ? { input: inp, price: per } : null;
    }).filter(Boolean);
    // codes that were valid once: a gentle note instead of "not recognized"
    var EXPIRED = { LOCAL50: 'This code has expired' };   // retired 2026-12-03
    var CODES = { LOCAL100: { pct: 100, msg: 'Code applied: your seats are covered' },
                  AVI10: { pct: 10, msg: 'Code applied: 10% off your seats' },
                  SUBSIDIZED: { pct: 30, msg: 'Code applied: 30% off your seats' } };

    var msg = document.createElement('div');
    msg.className = 'sb-shdisc-msg';
    msg.style.cssText = 'margin-top:8px;font-size:14px;font-weight:600;line-height:1.4;';
    (codeIn.parentNode || codeLi).appendChild(msg);

    function fire(elm, types) {
      types.forEach(function (t) { elm.dispatchEvent(new Event(t, { bubbles: true })); });
    }
    var busy = false;
    function apply() {
      if (busy) return;
      var raw = String(codeIn.value || '').trim(), def = CODES[raw.toUpperCase()];
      var sub = 0;
      SEATS.forEach(function (s) { sub += (parseFloat(s.input.value) || 0) * s.price; });
      var off = def ? Math.round(sub * def.pct / 100) : 0;
      if (!raw) { msg.textContent = ''; }
      else if (def) { msg.textContent = def.msg; msg.style.color = '#2E9E5B'; }
      else if (EXPIRED[raw.toUpperCase()]) { msg.textContent = EXPIRED[raw.toUpperCase()]; msg.style.color = '#C4C8CA'; }
      else { msg.textContent = 'Code not recognized'; msg.style.color = '#D9776A'; }
      if (amtIn.value !== String(off)) {
        busy = true;
        try { amtIn.value = String(off); fire(amtIn, ['input', 'change', 'keyup']); } finally { busy = false; }
      }
      try { if (typeof window.updateTotals === 'function') window.updateTotals(); } catch (e) { }
    }
    var ins = [codeIn].concat(SEATS.map(function (s) { return s.input; }));
    ins.forEach(function (i) {
      ['input', 'keyup', 'change'].forEach(function (t) { i.addEventListener(t, apply); });
    });
    // the +/- buttons change the qty in script; catch their clicks too
    SEATS.forEach(function (s) {
      var w = s.input.closest && s.input.closest('li');
      if (w) w.addEventListener('click', function () { setTimeout(apply, 0); });
    });
    apply();
  }

  function initLulavForm() {
    if (!document.documentElement.classList.contains('sb-sukkot')) return;
    var f = document.querySelector('form.userform-form');
    if (!f) return;
    f.classList.add('sk-lulav');
    showLulavGate();
    var all = f.querySelector('.form-all');
    if (all) all.classList.add('sk-schach');
    var qs = f.querySelectorAll('li.form-line');
    for (var q = 0; q < qs.length; q++) {
      if (!qs[q].querySelector('.custom-number-wrapper')) continue;
      var sub = qs[q].querySelector('.form-sub-label'), lab = qs[q].querySelector('.form-label-left, .form-label-top, .form-label-right');
      if (sub && lab) lab.setAttribute('data-sub', (sub.textContent || '').trim());
    }
    /* PICKUP ONLY card (Leibel 2026-09-16: "ppl need to know it's pickup only"):
       lift the "All sets are picked up ..." sentence out of the intro text into
       its own bold apricot card, inserted as a full-width row right after the
       intro. Works whether the sentence has its own <p> or shares one. */
    var intro = f.querySelector('li.form-line .form-html');
    if (intro && !f.querySelector('.sk-pickup')) {
      var ps = intro.querySelectorAll('p'), pk = null;
      for (var p = 0; p < ps.length; p++) if (/picked up/i.test(ps[p].textContent || '')) { pk = ps[p]; break; }
      if (pk) {
        var t = (pk.textContent || '').replace(/\s+/g, ' ').trim();
        var at = t.search(/All sets are picked up|picked up/i);
        var before = at > 0 ? t.slice(0, at).trim() : '';
        var body = (at > 0 ? t.slice(at) : t).trim();
        if (before) pk.textContent = before; else pk.parentNode.removeChild(pk);
        var li = document.createElement('li');
        li.className = 'form-line sk-pickup-line';
        li.innerHTML = '<div class="sk-pickup"><span class="sk-pickup-pin">\u00a0</span><div class="sk-pickup-text"><span class="sk-pickup-eyebrow">Pickup only \u00b7 no delivery</span><strong></strong></div></div>';
        li.querySelector('strong').textContent = body;
        var introLi = intro.closest ? intro.closest('li') : intro.parentNode.parentNode;
        introLi.parentNode.insertBefore(li, introLi.nextSibling);
      }
    }
    /* Checkbox groups with a builder "max selections" limit (data-maxselection):
       the platform only WARNS after the fact ("The maximum number of selections
       allowed is 1") and still lets every box be ticked. Enforce it here: when
       the limit is 1 the group behaves like radios (ticking one clears the
       others); for a higher limit the oldest tick is dropped. Runs in the
       capture phase so the platform's validator already sees a legal state. */
    var groups = f.querySelectorAll('li.form-line');
    for (var g = 0; g < groups.length; g++) {
      (function (li) {
        var first = li.querySelector('input.form-checkbox[data-maxselection]');
        if (!first) return;
        var max = parseInt(first.getAttribute('data-maxselection'), 10);
        if (!(max > 0)) return;
        li.classList.add(max === 1 ? 'sk-cb-single' : 'sk-cb-limited');
        var order = [];
        function boxes() { return Array.prototype.slice.call(li.querySelectorAll('input.form-checkbox')); }
        function clearError() {
          var errs = li.querySelectorAll('.form-error-message, .form-validation-error');
          for (var e = 0; e < errs.length; e++) {
            if (errs[e].classList.contains('form-error-message')) { if (errs[e].parentNode) errs[e].parentNode.removeChild(errs[e]); }
            else errs[e].classList.remove('form-validation-error');
          }
          li.classList.remove('form-line-error');
        }
        li.addEventListener('click', function (ev) {
          var t = ev.target;
          if (!t || !t.classList || !t.classList.contains('form-checkbox')) return;
          if (!t.checked) { order = order.filter(function (x) { return x !== t; }); return; }
          order = order.filter(function (x) { return x !== t; }); order.push(t);
          var on = boxes().filter(function (b) { return b.checked; });
          if (on.length <= max) return;
          var victims = max === 1 ? on.filter(function (b) { return b !== t; }) : order.slice(0, on.length - max);
          for (var v = 0; v < victims.length; v++) {
            victims[v].checked = false;
            order = order.filter(function (x) { return x !== victims[v]; });
            var item = victims[v].closest ? victims[v].closest('.form-checkbox-item') : null;
            if (item) item.classList.remove('active-option');
          }
          setTimeout(clearError, 0);
          setTimeout(clearError, 250);
        }, true);
      })(groups[g]);
    }
    var subs = f.querySelectorAll('li.form-line .form-submit-button');
    for (var i = 1; i < subs.length; i++) {
      var li = subs[i].closest ? subs[i].closest('li.form-line') : null;
      if (li) li.classList.add('sk-dupe-submit');
    }
  }

  /* ------------------------------------------------------------------
     SUKKOT SCHEDULE PAGE (paste forms/sukkot-schedule.html): once a holiday
     card's last event has passed, cross it out and dim it (Leibel: "on
     Sept 27 at 7 pm the first days should go away or be crossed out").
     Cards carry data-until; older pastes without it fall back to the same
     times by card order. Override the clock with window.SB_SUKKOT_NOW.
     ------------------------------------------------------------------ */
  function initSukkotSchedule() {
    var root = document.getElementById('sb-sks');
    if (!root) return;
    var now = window.SB_SUKKOT_NOW ? new Date(window.SB_SUKKOT_NOW) : new Date();
    var fallback = ['2026-09-27T19:00:00', '2026-09-28T20:00:00', '2026-10-01T19:00:00', '2026-10-03T06:00:00', '2026-10-04T20:00:00'];   // order of the CURRENT paste; data-until wins when present
    var cards = root.querySelectorAll('.sks-card');
    for (var i = 0; i < cards.length; i++) {
      var until = cards[i].getAttribute('data-until') || fallback[i];
      if (!until) continue;
      if (now > new Date(until)) {
        cards[i].classList.add('sks-past');
        if (!cards[i].querySelector('.sks-past-badge')) {
          var b = document.createElement('span');
          b.className = 'sks-past-badge';
          b.textContent = 'This holiday has passed';
          cards[i].insertBefore(b, cards[i].firstChild);
        }
      }
    }
  }

  /* Sukkot pages on phones: Leibel's phone showed the content column off
     center (fixed header centered, column not), then clipped on the right
     once a layout-width shim was applied, i.e. the LAYOUT viewport and the
     VISUAL viewport disagree on his device. Emulated phones do not
     reproduce it. So: size and place the Sukkot containers against the
     visual viewport (what the screen really shows), re-applying on resize,
     rotation and viewport changes. ?sbdebug=1 prints the measurements. */
  function fixSukkotGutters() {
    var ids = ['sb-skl', 'sb-sks', 'sb-skm'];
    var any = false;
    for (var k = 0; k < ids.length; k++) if (document.getElementById(ids[k])) any = true;
    if (!any) return;
    var vv = window.visualViewport;
    function apply() {
      var lw = document.documentElement.clientWidth;
      var vw = vv ? vv.width : lw;
      var off = vv ? vv.offsetLeft : 0;
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (!el) continue;
        el.style.marginLeft = ''; el.style.width = ''; el.style.maxWidth = '';   // sizing is CSS-only now (the JS sizing overflowed the CMS wrapper)
      }
      if (/sbdebug=1/.test(location.search)) {
        var d = document.getElementById('sbDbg');
        if (!d) { d = document.createElement('pre'); d.id = 'sbDbg'; d.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99999;background:#000;color:#0f0;font:11px/1.4 monospace;padding:6px;margin:0;max-width:100%;white-space:pre-wrap;'; document.body.appendChild(d); }
        var el0 = document.getElementById(ids[0]) || document.getElementById(ids[1]) || document.getElementById(ids[2]);
        var r = el0.getBoundingClientRect();
        var wide = [];
        var all = document.body.querySelectorAll('*');
        for (var a = 0; a < all.length && wide.length < 8; a++) {
          var rr = all[a].getBoundingClientRect();
          if (rr.width > 0 && rr.right > lw + 1 && getComputedStyle(all[a]).position !== 'fixed') wide.push(all[a].tagName.toLowerCase() + (all[a].id ? '#' + all[a].id : '') + '.' + String(all[a].className).split(' ')[0] + ' R' + Math.round(rr.right) + ' W' + Math.round(rr.width));
        }
        d.textContent = 'ovf html ' + getComputedStyle(document.documentElement).overflowX + ' body ' + getComputedStyle(document.body).overflowX + ' scrollX ' + Math.round(window.scrollX) + '\nWIDE: ' + (wide.join(' | ') || 'none') + '\n' + 'clientW ' + lw + ' innerW ' + window.innerWidth + ' vv ' + (vv ? Math.round(vv.width) + 'x' + Math.round(vv.height) + ' scale ' + vv.scale.toFixed(2) + ' off ' + Math.round(vv.offsetLeft) : 'n/a') + ' screen ' + screen.width + ' dpr ' + window.devicePixelRatio + ' docScrollW ' + document.documentElement.scrollWidth + ' bodyW ' + document.body.getBoundingClientRect().width + ' el L ' + Math.round(r.left) + ' W ' + Math.round(r.width) + ' R ' + Math.round(lw - r.right);
      }
    }
    apply();
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', function () { setTimeout(apply, 150); });
    if (vv) { vv.addEventListener('resize', apply); vv.addEventListener('scroll', apply); }
    setTimeout(apply, 600);
    setTimeout(apply, 2000);
  }

  var HH_LANDING = '/7472611';
  var SUKKOT_LANDING = '/7511266';
  function fixHighHolidayLinks() {
    // (the Sept 2026 rewrite of the "Event Reservations" menu link, aid/418840,
    // to HH_LANDING was removed after the holidays: it hijacked the menu)
    $all('.sb-event-card').forEach(function (card) {
      var h = card.querySelector('h3 a');
      if (!h || !/rosh\s*hashan|yom\s*kippur|high\s*holiday/i.test(txt(h))) return;
      $all('a', card).forEach(function (a) { a.setAttribute('href', HH_LANDING); });
    });
  }

  /* ---------------- init ---------------- */

  function init() {
    document.body.classList.remove('sb-nojs');
    document.body.classList.add('sb-js');
    if (isHome()) document.body.classList.add('sb-home');

    safe('hh-theme', applyHHTheme);
    safe('sukkot-theme', applySukkotTheme);
    safe('dark-theme', applyDarkTheme);
    safe('flyer-hero', initFlyerHero);
    safe('tight-flyer', applyTightFlyer);
    safe('past-events', initPastEvents);
    safe('no-title', applyNoTitle);
    safe('page-rules', runPageRules);
    safe('page-theme', applyPageTheme);
    safe('nav-labels', normalizeNavLabels);
    safe('branding', enhanceBranding);
    safe('mobile-menu', initMobileMenu);

    var candles = null;
    safe('candle-data', function () { candles = getCandleData(); });

    var heroImg = null;
    if (isHome()) {
      safe('hero', function () {
        // remember a slide image for the welcome section before rebuilding;
        // prefer a photo (jpg) over graphic flyers (png) for the arched crop
        var imgs = $all('.hp-row-first .promo_slider .slide_wrapper img');
        var photo = imgs.filter(function (im) {
          return /\.jpe?g(\?|$)/i.test(slideImgSrc(im));
        })[0] || imgs[0];
        heroImg = photo ? slideImgSrc(photo) : null;
        buildHero();
      });
      safe('welcome', function () { buildWelcome(heroImg); });
      safe('programs', wrapPrograms);
      safe('events-rail', buildEventsRail);
      safe('shabbat-band', function () { buildShabbatBand(candles); });
      safe('photos', initPhotosMosaic);
      safe('subscribe', enhanceSubscribe);
    }

    safe('footer', buildFooter);
    safe('hh-links', fixHighHolidayLinks);
    safe('feedback-bar', relocateFeedbackBar);
    safe('event-hero', buildEventHero);
    safe('flyer-desc', buildFlyerDesc);
    safe('sponsor-tiers', initSponsorTiers);
    safe('donate-payvia', initDonatePayVia);
    safe('hh-seats', initHHSeats);
    safe('meal-wording', initMealFormWording);
    safe('meal-shabbaton', initMealShabbatonRedirect);
    safe('late-payment', initLatePayment);
    safe('ads-conversions', initAdsConversions);
    safe('sukkot-meals', initSukkotMeals);
    safe('lulav-form', initLulavForm);
    safe('shabbat-discount', initShabbatDiscount);
    safe('sukkot-schedule', initSukkotSchedule);
    safe('sukkot-gutters', fixSukkotGutters);
    safe('membership-standalone', initMembershipStandalone);
    safe('membership-builder', initMembershipBuilder);
    safe('impact-links', fixImpactLinks); // again: the menu and footer copies built above
  }

  // site.js is loaded at the FOOTER position (boot-footer.js) so it runs
  // after the CMS legacy stack - the proven ordering. Do not move to head.
  // Placement-proof scheduling: the CMS's Userform engine (pricing +
  // conditions) initializes in jQuery's ready queue and breaks if we
  // rearrange the form first. Queueing behind jQuery ready + one tick
  // guarantees we run AFTER the legacy stack whether this file loads in
  // the head or the footer, on fast or slow pages.
  function afterLegacy() {
    if (window.jQuery && window.jQuery.fn) {
      window.jQuery(function () { setTimeout(init, 0); });
    } else {
      setTimeout(init, 250);
    }
  }
  if (document.readyState !== 'loading') {
    afterLegacy();
  } else {
    document.addEventListener('DOMContentLoaded', afterLegacy);
  }
})();
