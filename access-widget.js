/*!
 * Access Widget 0.1.1
 * Self-contained visitor accessibility preferences panel. No dependencies, no network calls.
 *
 * Settings come from window.AccessWidgetConfig (see README.md). Keep site-specific
 * values there, never in this file, so every site and the future WordPress plugin
 * can run the same engine unchanged.
 *
 * This is an aid for visitors. It does not make a website WCAG or AODA compliant.
 */
(function () {
  'use strict';
  if (window.AccessWidget) return;

  var VERSION = '0.1.3';
  var root = document.documentElement;

  /* ------------------------------------------------------------------ *
   * Configuration
   * ------------------------------------------------------------------ */
  var config = Object.assign({
    position: 'right',          // 'right' | 'left'
    offsetX: 20,
    offsetY: 20,
    size: 52,                   // launcher size in px (minimum 44)
    color: '#1b3a6b',           // brand colour; text on it is chosen automatically
    zIndex: 2147483000,
    language: 'auto',           // 'auto' follows <html lang>, or 'en' / 'fr'
    organization: '',           // used in the accessibility statement
    contactEmail: '',
    contactPhone: '',
    contactUrl: '',
    statementUrl: '',           // link to your own page instead of the built-in statement
    statementDate: '',
    knownIssues: [],            // plain-text list shown in the statement
    usefulLinks: null,          // [{label, url}] or null to read the site navigation
    mainSelector: '',           // main content, if the site has no <main>
    autoFixes: true,            // fill in missing names/labels where the answer is certain
    skipLinks: true,
    hideFeatures: [],           // setting keys to leave out, e.g. ['cursor']
    translations: {},           // {es: {_name: 'Español', title: '…'}}
    storageKey: 'access-widget'
  }, window.AccessWidgetConfig || {});

  /* ------------------------------------------------------------------ *
   * Text
   * ------------------------------------------------------------------ */
  var TEXT = {
    en: {
      _name: 'English',
      open: 'Accessibility options', title: 'Accessibility options', close: 'Close',
      reset: 'Reset all', statement: 'Statement', hide: 'Hide button', language: 'Language',
      skip: 'Skip to main content', srMode: 'Turn on screen reader support',
      sProfiles: 'Quick profiles', sContent: 'Text and content', sColor: 'Colour', sTools: 'Reading and navigation',
      p_seizure: 'Seizure safe', p_seizure_d: 'Stops motion and softens colour',
      p_vision: 'Low vision', p_vision_d: 'Larger, clearer text and stronger colour',
      p_adhd: 'ADHD focus', p_adhd_d: 'Fewer distractions and a reading window',
      p_cognitive: 'Reading support', p_cognitive_d: 'Clear font with titles and links marked',
      p_keyboard: 'Keyboard use', p_keyboard_d: 'Strong focus outline and shortcut keys',
      p_reader: 'Screen reader', p_reader_d: 'Quiets the page and announces page changes',
      p_older: 'Older adults', p_older_d: 'Bigger text, more spacing, large cursor',
      linked: 'Keyboard use and Screen reader switch on together.',
      kbdHelp: 'Shortcut keys: H headings, M menus, F form fields, B buttons, G graphics. Add Shift to go back.',
      scale: 'Page size', fontSize: 'Text size', lineHeight: 'Line height', letterSpacing: 'Letter spacing',
      readableFont: 'Readable font', titles: 'Highlight titles', links: 'Highlight links', magnifier: 'Text magnifier',
      align_left: 'Align left', align_center: 'Align centre', align_right: 'Align right',
      contrast_dark: 'Dark contrast', contrast_light: 'Light contrast', contrast_high: 'High contrast',
      sat_high: 'High saturation', sat_low: 'Low saturation', sat_mono: 'Monochrome',
      textColor: 'Text colour', titleColor: 'Title colour', bgColor: 'Background colour', clear: 'Clear',
      mute: 'Mute sounds', hideImages: 'Hide images', readMode: 'Reading view', guide: 'Reading guide',
      mask: 'Reading mask', stopMotion: 'Stop animations', hover: 'Highlight hover', focus: 'Highlight focus',
      cursor_black: 'Large black cursor', cursor_white: 'Large white cursor',
      usefulLinks: 'Useful links', choose: 'Choose a page', go: 'Go',
      increase: 'Increase', decrease: 'Decrease', standard: 'Default',
      c_blue: 'Blue', c_purple: 'Purple', c_red: 'Red', c_orange: 'Orange', c_teal: 'Teal', c_green: 'Green', c_white: 'White', c_black: 'Black',
      on: 'on', off: 'off', wasReset: 'All settings reset', end: 'No more items of this type',
      hideTitle: 'Hide the accessibility button?',
      hideBody: 'The button will stay hidden on this device. To bring it back, press Alt + Shift + A, or press Tab at the top of any page and choose Accessibility options.',
      cancel: 'Cancel', confirmHide: 'Hide button', newTab: 'Opens in a new tab',
      stTitle: 'Accessibility statement', theOrg: 'This organization',
      stCommit: '{org} wants everyone, including people with disabilities, to be able to use this website.',
      stStdH: 'Our standard',
      stStd: 'We are working toward the Web Content Accessibility Guidelines (WCAG) 2.0 Level AA, the standard referenced by Ontario’s Accessibility for Ontarians with Disabilities Act (AODA).',
      stToolH: 'Accessibility options panel',
      stTool: 'The panel on this site lets you change text, colour, motion and navigation to suit you. Your choices are saved only in your browser. The panel is an added convenience. It does not replace accessible design, and it is not a claim that every page meets the standard.',
      stIssuesH: 'Known issues', stContactH: 'Feedback and accessible formats',
      stContact: 'Tell us if something on this site is hard to use, or if you need information in another format or with communication support. We will work with you to provide it.',
      stEmail: 'Email', stPhone: 'Phone', stPage: 'Use our contact page', stUpdated: 'Last updated'
    },
    fr: {
      _name: 'Français',
      open: 'Options d’accessibilité', title: 'Options d’accessibilité', close: 'Fermer',
      reset: 'Tout réinitialiser', statement: 'Déclaration', hide: 'Masquer le bouton', language: 'Langue',
      skip: 'Passer au contenu principal', srMode: 'Activer la prise en charge du lecteur d’écran',
      sProfiles: 'Profils rapides', sContent: 'Texte et contenu', sColor: 'Couleur', sTools: 'Lecture et navigation',
      p_seizure: 'Sécurité épilepsie', p_seizure_d: 'Arrête les animations et adoucit les couleurs',
      p_vision: 'Basse vision', p_vision_d: 'Texte plus grand et plus net, couleurs plus vives',
      p_adhd: 'Concentration TDAH', p_adhd_d: 'Moins de distractions et fenêtre de lecture',
      p_cognitive: 'Aide à la lecture', p_cognitive_d: 'Police claire, titres et liens mis en évidence',
      p_keyboard: 'Navigation au clavier', p_keyboard_d: 'Focus bien visible et touches de raccourci',
      p_reader: 'Lecteur d’écran', p_reader_d: 'Réduit le bruit et annonce les changements de page',
      p_older: 'Personnes aînées', p_older_d: 'Texte agrandi, plus d’espace, grand curseur',
      linked: 'Navigation au clavier et Lecteur d’écran s’activent ensemble.',
      kbdHelp: 'Raccourcis : H titres, M menus, F champs, B boutons, G images. Ajoutez Maj pour revenir en arrière.',
      scale: 'Taille de la page', fontSize: 'Taille du texte', lineHeight: 'Interligne', letterSpacing: 'Espacement des lettres',
      readableFont: 'Police lisible', titles: 'Surligner les titres', links: 'Surligner les liens', magnifier: 'Loupe de texte',
      align_left: 'Aligner à gauche', align_center: 'Centrer', align_right: 'Aligner à droite',
      contrast_dark: 'Contraste sombre', contrast_light: 'Contraste clair', contrast_high: 'Contraste élevé',
      sat_high: 'Saturation élevée', sat_low: 'Saturation faible', sat_mono: 'Monochrome',
      textColor: 'Couleur du texte', titleColor: 'Couleur des titres', bgColor: 'Couleur de l’arrière-plan', clear: 'Effacer',
      mute: 'Couper le son', hideImages: 'Masquer les images', readMode: 'Mode lecture', guide: 'Guide de lecture',
      mask: 'Masque de lecture', stopMotion: 'Arrêter les animations', hover: 'Surligner au survol', focus: 'Surligner le focus',
      cursor_black: 'Grand curseur noir', cursor_white: 'Grand curseur blanc',
      usefulLinks: 'Liens utiles', choose: 'Choisir une page', go: 'Aller',
      increase: 'Augmenter', decrease: 'Diminuer', standard: 'Par défaut',
      c_blue: 'Bleu', c_purple: 'Violet', c_red: 'Rouge', c_orange: 'Orange', c_teal: 'Sarcelle', c_green: 'Vert', c_white: 'Blanc', c_black: 'Noir',
      on: 'activé', off: 'désactivé', wasReset: 'Tous les réglages sont réinitialisés', end: 'Aucun autre élément de ce type',
      hideTitle: 'Masquer le bouton d’accessibilité?',
      hideBody: 'Le bouton restera masqué sur cet appareil. Pour le rétablir, appuyez sur Alt + Maj + A, ou appuyez sur Tab en haut d’une page et choisissez Options d’accessibilité.',
      cancel: 'Annuler', confirmHide: 'Masquer le bouton', newTab: 'S’ouvre dans un nouvel onglet',
      stTitle: 'Déclaration d’accessibilité', theOrg: 'Cette organisation',
      stCommit: '{org} souhaite que tout le monde, y compris les personnes handicapées, puisse utiliser ce site Web.',
      stStdH: 'Notre norme',
      stStd: 'Nous travaillons à respecter les Règles pour l’accessibilité des contenus Web (WCAG) 2.0, niveau AA, la norme visée par la Loi de 2005 sur l’accessibilité pour les personnes handicapées de l’Ontario (LAPHO).',
      stToolH: 'Panneau d’options d’accessibilité',
      stTool: 'Le panneau de ce site vous permet d’adapter le texte, les couleurs, les animations et la navigation. Vos choix sont enregistrés uniquement dans votre navigateur. Ce panneau est une aide supplémentaire. Il ne remplace pas une conception accessible et ne garantit pas que chaque page respecte la norme.',
      stIssuesH: 'Problèmes connus', stContactH: 'Commentaires et formats accessibles',
      stContact: 'Dites-nous si une partie du site est difficile à utiliser, ou si vous avez besoin d’un autre format ou d’une aide à la communication. Nous travaillerons avec vous pour vous l’offrir.',
      stEmail: 'Courriel', stPhone: 'Téléphone', stPage: 'Utiliser notre page de contact', stUpdated: 'Dernière mise à jour'
    }
  };
  Object.keys(config.translations).forEach(function (k) {
    TEXT[k] = Object.assign({}, TEXT.en, TEXT[k], config.translations[k]);
  });

  /* ------------------------------------------------------------------ *
   * State
   * ------------------------------------------------------------------ */
  var DEFAULTS = {
    scale: 0, fontSize: 0, lineHeight: 0, letterSpacing: 0,
    readableFont: false, titles: false, links: false, magnifier: false, align: '',
    contrast: '', sat: '', textColor: '', titleColor: '', bgColor: '',
    mute: false, hideImages: false, guide: false, mask: false, stopMotion: false,
    hover: false, focus: false, cursor: '', keys: false, announce: false
  };
  var STEPS = {
    scale: { min: -30, max: 100, step: 10 },
    fontSize: { min: -20, max: 100, step: 10 },
    lineHeight: { min: 0, max: 150, step: 10 },
    letterSpacing: { min: 0, max: 30, step: 3 }
  };
  var PROFILES = {
    seizure: { stopMotion: true, sat: 'low' },
    vision: { fontSize: 20, readableFont: true, sat: 'high', focus: true },
    adhd: { mask: true, stopMotion: true },
    cognitive: { readableFont: true, titles: true, links: true },
    keyboard: { keys: true, focus: true },
    reader: { mute: true, stopMotion: true, announce: true },
    older: { fontSize: 20, lineHeight: 20, letterSpacing: 3, cursor: 'black' }
  };
  var LINKED = { keyboard: 'reader', reader: 'keyboard' };

  var state = load();
  var lang = pickLanguage();

  function fresh() { return { profiles: {}, own: {}, hidden: false, lang: '' }; }
  function load() {
    var s = fresh();
    try {
      var raw = JSON.parse(localStorage.getItem(config.storageKey) || '{}');
      if (raw && typeof raw === 'object') {
        Object.keys(PROFILES).forEach(function (p) { if (raw.profiles && raw.profiles[p] === true) s.profiles[p] = true; });
        // Only accept known keys holding the expected type.
        Object.keys(DEFAULTS).forEach(function (k) {
          if (raw.own && typeof raw.own[k] === typeof DEFAULTS[k]) s.own[k] = raw.own[k];
        });
        s.hidden = raw.hidden === true;
        s.lang = TEXT[raw.lang] ? raw.lang : '';
      }
    } catch (e) { /* storage blocked: run without saving */ }
    return s;
  }
  function save() { try { localStorage.setItem(config.storageKey, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  // Defaults, then active profiles, then anything the visitor set directly.
  function current() {
    var out = Object.assign({}, DEFAULTS);
    Object.keys(PROFILES).forEach(function (p) { if (state.profiles[p]) Object.assign(out, PROFILES[p]); });
    return Object.assign(out, state.own);
  }
  function set(key, value) {
    if (!(key in DEFAULTS)) return;
    state.own[key] = value;
    commit();
  }
  function setProfile(name, on) {
    if (!PROFILES[name]) return;
    [name, LINKED[name]].forEach(function (p) {
      if (!p) return;
      if (on) state.profiles[p] = true; else delete state.profiles[p];
      Object.keys(PROFILES[p]).forEach(function (k) { delete state.own[k]; });
    });
    commit();
  }
  function reset() {
    state = Object.assign(fresh(), { lang: state.lang, hidden: state.hidden });
    commit();
    say(t('wasReset'));
  }
  function commit() { save(); apply(); syncPanel(); }

  function pickLanguage() {
    if (state.lang) return state.lang;
    var want = config.language === 'auto' ? (root.lang || 'en') : config.language;
    want = String(want).toLowerCase();
    return TEXT[want] ? want : (TEXT[want.split('-')[0]] ? want.split('-')[0] : 'en');
  }
  function t(k) { return (TEXT[lang] && TEXT[lang][k]) || TEXT.en[k] || k; }

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    [].concat(kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function each(sel, fn, scope) { Array.prototype.forEach.call((scope || document).querySelectorAll(sel), fn); }
  function parseColor(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return null;
    var p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function hexToRgb(x) {
    var s = String(x).replace('#', '');
    if (s.length === 3) s = s.replace(/./g, '$&$&');
    var n = parseInt(s, 16);
    return { r: n >> 16 & 255, g: n >> 8 & 255, b: n & 255, a: 1 };
  }
  function luminance(c) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function inkOn(hex) { return luminance(hexToRgb(hex)) > 0.179 ? '#000000' : '#ffffff'; }
  function visible(el) {
    if (el.checkVisibility) return el.checkVisibility({ checkVisibilityCSS: true });
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }
  // Constructed sheets keep working under a strict Content-Security-Policy.
  function addCss(target, css) {
    try {
      var sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      target.adoptedStyleSheets = Array.prototype.slice.call(target.adoptedStyleSheets).concat(sheet);
    } catch (e) {
      (target === document ? document.head : target).appendChild(h('style', { text: css }));
    }
  }

  /* ------------------------------------------------------------------ *
   * Page styles. Everything is gated by a class on <html>, so with no
   * settings active the page is untouched. The widget sits outside <body>.
   * ------------------------------------------------------------------ */
  function cursorUrl(fill, line, hand) {
    var shape = hand
      ? '<path d="M17 4c2 0 3 1.300 3 3v11l2-.4c1.500-.2 2.500.6 2.800 1.800l1.700-.2c1.500 0 2.400.8 2.600 2l1.200-.1c1.800 0 2.700 1.200 2.700 3v8c0 6-3.500 10-9.500 10h-3c-4 0-6.500-2-8.500-5l-6-9.500c-1-1.700-.6-3.200.7-4 1.300-.8 2.800-.4 4 .9l3.300 3.500V7c0-1.700 1-3 3-3z"/>'
      : '<path d="M6 3v34l9-8 6 14 7-3-6-14h12z"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g fill="' + fill + '" stroke="' + line + '" stroke-width="2.500" stroke-linejoin="round">' + shape + '</g></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") ' + (hand ? '17 4' : '6 3') + ',' + (hand ? 'pointer' : 'auto');
  }
  var CLICKABLE = ':is(a[href],button,select,summary,label,[role=button],[role=link],[role=tab],[onclick],input[type=submit],input[type=button],input[type=checkbox],input[type=radio])';
  function cursorCss(name, fill, line) {
    return 'html.aw-cursor-' + name + ',html.aw-cursor-' + name + ' *{cursor:' + cursorUrl(fill, line) + '!important}' +
      'html.aw-cursor-' + name + ' ' + CLICKABLE + ',html.aw-cursor-' + name + ' ' + CLICKABLE + ' *{cursor:' + cursorUrl(fill, line, true) + '!important}';
  }
  var HEADS = ':is(h1,h2,h3,h4,h5,h6,[role=heading])';
  var FIELDS = ':is(input,select,textarea,button)';

  var PAGE_CSS = [
    'html.aw-measure,html.aw-measure *,html.aw-measure *::before,html.aw-measure *::after{transition:none!important}',
    'html.aw-scale body{zoom:var(--aw-zoom)}',
    'html.aw-font [data-aw-t="1"]{font-family:"Atkinson Hyperlegible",Verdana,Tahoma,Arial,sans-serif!important}',
    'html.aw-titles body ' + HEADS + '{outline:2px solid #c2410c!important;outline-offset:3px!important}',
    'html.aw-links body a[href]{outline:2px solid #1d4ed8!important;outline-offset:2px!important;text-decoration:underline!important}',
    'html.aw-align-left body *{text-align:left!important}',
    'html.aw-align-center body *{text-align:center!important}',
    'html.aw-align-right body *{text-align:right!important}',
    'html.aw-hover body ' + CLICKABLE + ':hover{outline:3px solid #c2410c!important;outline-offset:2px!important}',
    // Two-tone ring stays visible on light and dark backgrounds.
    'html.aw-focus body :focus-visible{outline:3px solid #111!important;outline-offset:2px!important;box-shadow:0 0 0 2px #fff,0 0 0 8px #ffbf00!important}',
    // Opacity (not visibility) so alternative text still reaches screen readers.
    'html.aw-noimg body :is(img,picture,video){opacity:0!important}',
    'html.aw-noimg body img[data-aw-big]{opacity:1!important;object-position:-99999px 0!important;background:#767676!important}',
    'html.aw-noimg body [data-aw-url]{background-image:none!important}',
    'html.aw-noimg body [data-aw-url="light"]{background-color:#333!important}',
    // Jump to the final frame instead of pausing, so entrance effects never leave content invisible.
    'html.aw-still,html.aw-still body *,html.aw-still body *::before,html.aw-still body *::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001s!important;transition-delay:0s!important;scroll-behavior:auto!important}',
    // Colours
    'html.aw-bg,html.aw-bg body{background:var(--aw-bg)!important}',
    'html.aw-bg body [data-aw-bg]{background-color:var(--aw-bg)!important;-webkit-background-clip:border-box!important;background-clip:border-box!important}',
    'html.aw-bg body [data-aw-bg="gradient"]{background-image:none!important}',
    'html.aw-bg body [data-aw-t]{background-color:var(--aw-bg)!important}',
    'html.aw-bg body img[data-aw-plate]{background-color:var(--aw-plate)!important;box-shadow:0 0 0 6px var(--aw-plate)!important}',
    'html.aw-text body,html.aw-text body [data-aw-t]{color:var(--aw-text)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}',
    'html.aw-text body ' + FIELDS + '::placeholder{color:var(--aw-text)!important;opacity:.85!important}',
    'html.aw-text body [data-aw-fill]{fill:var(--aw-text)!important}',
    'html.aw-text body [data-aw-stroke]{stroke:var(--aw-text)!important}',
    'html.aw-link body a[href][data-aw-t],html.aw-link body a[href] [data-aw-t]{color:var(--aw-link)!important;text-decoration:underline!important}',
    'html.aw-link body :is(' + FIELDS + ',[role=button],a[data-aw-bg]){border:1px solid var(--aw-text)!important}',
    'html.aw-title body ' + HEADS + '[data-aw-t],html.aw-title body ' + HEADS + ' [data-aw-t]{color:var(--aw-title)!important;-webkit-text-fill-color:currentColor!important}',
    cursorCss('black', '#000', '#fff'),
    cursorCss('white', '#fff', '#000')
  ].join('\n');

  var PALETTES = {
    dark: { bg: '#121212', text: '#ffffff', link: '#9ecbff', title: '#ffffff' },
    light: { bg: '#ffffff', text: '#111111', link: '#0b3d91', title: '#111111' },
    high: { bg: '#000000', text: '#ffffff', link: '#ffff00', title: '#00ffff' }
  };
  var SWATCHES = [['blue', '#0b5cad'], ['purple', '#6b3fa0'], ['red', '#b3261e'], ['orange', '#b45309'], ['teal', '#0f766e'], ['green', '#2f6b1f'], ['white', '#ffffff'], ['black', '#000000']];

  /* ------------------------------------------------------------------ *
   * Page scan: tags elements so the CSS above only touches what it should
   * ------------------------------------------------------------------ */
  var ICON_FONT = /icon|awesome|symbol|glyph|dashicons/i;
  var resized = [];

  function hasOwnText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true;
    return false;
  }
  function scan(s) {
    if (!document.body) return;
    var writes = [], pageBg = coloursFor(s).bg;
    var sizing = s.fontSize || s.lineHeight || s.letterSpacing;
    var els = [document.body].concat(Array.prototype.slice.call(document.body.getElementsByTagName('*')));

    // Read everything first, then write, to avoid repeated layout work.
    els.forEach(function (el) {
      var tag = el.localName;
      if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'template') return;
      if (el.namespaceURI === 'http://www.w3.org/2000/svg') {
        if (tag === 'svg') scanIcon(el, writes);
        return;
      }
      var cs = getComputedStyle(el);
      var bg = parseColor(cs.backgroundColor), img = cs.backgroundImage;
      if (img.indexOf('url(') > -1) {
        var ink = parseColor(cs.color);
        writes.push([el, 'data-aw-url', ink && luminance(ink) > 0.5 ? 'light' : 'dark']);
      }
      // See-through layers usually shade a photo behind them. Making those solid would hide
      // the photo, and text already gets its own backing, so leave them as they are.
      if (img.indexOf('gradient(') > -1) {
        if (!/rgba\(|transparent|\/\s*0?\./.test(img)) writes.push([el, 'data-aw-bg', 'gradient']);
      } else if (!bg || bg.a > 0.95 || (bg.a > 0.1 && /\S/.test(el.textContent))) writes.push([el, 'data-aw-bg', 'solid']);
      if (tag === 'img' && pageBg && blendsIn(el, pageBg)) writes.push([el, 'data-aw-plate', '']);
      if (tag === 'img' && el.clientWidth > innerWidth * 0.5 && el.clientHeight > 250) writes.push([el, 'data-aw-big', '']);

      var field = /^(input|select|textarea|button)$/.test(tag);
      if (!field && !hasOwnText(el)) return;
      var icon = ICON_FONT.test(cs.fontFamily.split(',')[0]);
      writes.push([el, 'data-aw-t', icon ? 'icon' : '1']);

      if (!sizing) return;
      var fs = parseFloat(cs.fontSize), next = fs * (1 + s.fontSize / 100), css = {};
      if (s.fontSize) css['font-size'] = next.toFixed(2) + 'px';
      if (!icon && (s.lineHeight || s.fontSize)) {
        // Unitless, so fixed pixel line heights grow with the text.
        var ratio = (parseFloat(cs.lineHeight) || fs * 1.2) / fs;
        css['line-height'] = (ratio * (1 + s.lineHeight / 100)).toFixed(3);
      }
      if (!icon && s.letterSpacing) {
        css['letter-spacing'] = ((parseFloat(cs.letterSpacing) || 0) + next * s.letterSpacing / 100).toFixed(2) + 'px';
      }
      writes.push([el, null, css]);
    });

    writes.forEach(function (w) {
      if (w[1]) { if (w[0].getAttribute(w[1]) !== w[2]) w[0].setAttribute(w[1], w[2]); return; }
      var before = {};
      Object.keys(w[2]).forEach(function (p) {
        before[p] = [w[0].style.getPropertyValue(p), w[0].style.getPropertyPriority(p)];
        // Spacing stays overridable so a visitor's own stylesheet still wins.
        w[0].style.setProperty(p, w[2][p], p === 'font-size' ? 'important' : '');
      });
      resized.push([w[0], before, w[2]]);
    });
  }
  // A dark logo on a dark background vanishes. Sample small images and, if they would blend in,
  // give them a contrasting plate. Images from other domains cannot be sampled and are skipped.
  function blendsIn(img, bg) {
    if (!img.complete || !img.naturalWidth || !img.clientWidth || img.clientWidth > 420 || img.clientHeight > 200) return false;
    try {
      var c = h('canvas', { width: 24, height: 24 }), g = c.getContext('2d');
      g.drawImage(img, 0, 0, 24, 24);
      var d = g.getImageData(0, 0, 24, 24).data, sum = 0, n = 0;
      for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { sum += luminance({ r: d[i], g: d[i + 1], b: d[i + 2] }); n++; }
      if (!n || n > 560) return false;      // no transparency: it is a photo with its own background
      var a = sum / n, b = luminance(hexToRgb(bg));
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 3;
    } catch (e) { return false; }
  }
  // Recolour single-colour icons only; logos and illustrations keep their colours.
  function scanIcon(svg, writes) {
    var box = svg.getBoundingClientRect();
    if (box.width > 64 || box.height > 64) return;
    var colours = {}, hits = [];
    each('path,circle,rect,line,polyline,polygon,ellipse,use', function (s) {
      var cs = getComputedStyle(s);
      if (cs.fill !== 'none') { colours[cs.fill] = 1; hits.push([s, 'data-aw-fill', '']); }
      if (cs.stroke !== 'none') { colours[cs.stroke] = 1; hits.push([s, 'data-aw-stroke', '']); }
    }, svg);
    if (Object.keys(colours).length === 1) Array.prototype.push.apply(writes, hits);
  }
  function unsize() {
    resized.forEach(function (r) {
      Object.keys(r[1]).forEach(function (p) {
        if (r[1][p][0]) r[0].style.setProperty(p, r[1][p][0], r[1][p][1]); else r[0].style.removeProperty(p);
      });
      if (!r[0].getAttribute('style')) r[0].removeAttribute('style');
    });
    resized = [];
  }
  function untag() {
    ['t', 'bg', 'url', 'big', 'fill', 'stroke', 'plate'].forEach(function (n) {
      each('[data-aw-' + n + ']', function (el) { el.removeAttribute('data-aw-' + n); });
    });
  }

  /* ------------------------------------------------------------------ *
   * Applying settings
   * ------------------------------------------------------------------ */
  var active = {};      // last applied settings
  function classesFor(s) {
    var c = [];
    if (s.scale) c.push('scale');
    if (s.readableFont) c.push('font');
    ['titles', 'links', 'hover', 'focus'].forEach(function (k) { if (s[k]) c.push(k); });
    if (s.align) c.push('align-' + s.align);
    if (s.hideImages) c.push('noimg');
    if (s.stopMotion) c.push('still');
    if (s.cursor) c.push('cursor-' + s.cursor);
    return c;
  }
  function coloursFor(s) {
    var p = Object.assign({}, PALETTES[s.contrast] || {});
    if (s.bgColor) {
      p.bg = s.bgColor;
      // Changing only the background must not make the text unreadable.
      p.text = p.link = p.title = inkOn(s.bgColor);
    }
    if (s.textColor) p.text = s.textColor;
    if (s.titleColor) p.title = s.titleColor; else if (s.textColor && !s.contrast && !s.bgColor) delete p.title;
    return p;
  }
  function clearClasses() {
    Array.prototype.slice.call(root.classList).forEach(function (c) { if (/^aw-/.test(c) && c !== 'aw-measure') root.classList.remove(c); });
  }
  function apply() {
    var s = current(), colours = coloursFor(s), cls = classesFor(s);
    var needsScan = Object.keys(colours).length || s.readableFont || s.hideImages || s.fontSize || s.lineHeight || s.letterSpacing;

    root.classList.add('aw-measure');     // no transitions while measuring, or we would read half-way values
    clearClasses();
    unsize();
    untag();
    if (needsScan) scan(s);

    root.style.setProperty('--aw-zoom', String(1 + s.scale / 100));
    ['bg', 'text', 'link', 'title'].forEach(function (k) {
      if (colours[k]) { root.style.setProperty('--aw-' + k, colours[k]); cls.push(k); } else root.style.removeProperty('--aw-' + k);
    });
    if (colours.bg) root.style.setProperty('--aw-plate', inkOn(colours.bg)); else root.style.removeProperty('--aw-plate');
    if (!s.scale) root.style.removeProperty('--aw-zoom');
    if (!root.getAttribute('style')) root.removeAttribute('style');
    cls.forEach(function (c) { root.classList.add('aw-' + c); });
    void root.offsetWidth;
    root.classList.remove('aw-measure');
    if (!root.getAttribute('class')) root.removeAttribute('class');

    active = s;
    setMotion(s.stopMotion);
    setMute(s.mute);
    if (ui) {
      ui.tint.className = 'tint ' + (s.sat || '');
      ui.guide.hidden = !s.guide;
      ui.maskTop.hidden = ui.maskBottom.hidden = !s.mask;
      if (!s.magnifier) ui.lens.hidden = true;
      if (s.guide || s.mask) moveReader(lastY);
    }
    // Lets a site react to things CSS cannot reach, such as canvas or GSAP animation.
    document.dispatchEvent(new CustomEvent('accesswidget:change', { detail: Object.assign({}, s) }));
  }

  /* Motion -------------------------------------------------------------- */
  var frozen = [], pausedVideos = [], pausedAnims = [];
  function setMotion(stop) {
    if (stop) {
      each('video', function (v) { if (!v.paused && (v.autoplay || v.loop) && pausedVideos.indexOf(v) < 0) { v.pause(); pausedVideos.push(v); } });
      if (document.getAnimations) document.getAnimations().forEach(function (a) {
        // CSS animations are handled by the stylesheet; this is for element.animate().
        if (a.constructor.name !== 'Animation' || (a.effect && a.effect.target && a.effect.target.getRootNode() !== document)) return;
        try { a.finish(); } catch (e) { a.pause(); pausedAnims.push(a); }
      });
      each('img[src*=".gif"]', freeze);
      each('marquee', function (m) { if (m.stop) m.stop(); });
      each('.swiper', function (el) { if (el.swiper && el.swiper.autoplay) el.swiper.autoplay.stop(); });
    } else {
      pausedVideos.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      pausedAnims.forEach(function (a) { a.play(); });
      frozen.forEach(function (f) { f[0].src = f[1]; if (f[2]) f[0].setAttribute('srcset', f[2]); });
      each('marquee', function (m) { if (m.start) m.start(); });
      pausedVideos = []; pausedAnims = []; frozen = [];
    }
  }
  function freeze(img) {
    if (frozen.some(function (f) { return f[0] === img; })) return;
    var go = function () {
      if (!active.stopMotion || !img.naturalWidth) return;
      try {
        var c = h('canvas', { width: img.naturalWidth, height: img.naturalHeight });
        c.getContext('2d').drawImage(img, 0, 0);
        var still = c.toDataURL();
        frozen.push([img, img.getAttribute('src'), img.getAttribute('srcset')]);
        img.removeAttribute('srcset');
        img.src = still;
      } catch (e) { /* image from another domain: the browser will not let us copy a frame */ }
    };
    if (img.complete) go(); else img.addEventListener('load', go, { once: true });
  }

  /* Sound --------------------------------------------------------------- */
  var muted = [];
  function muteOne(m) {
    if (m.muted) return;
    m.muted = true;
    if (muted.indexOf(m) < 0) muted.push(m);
  }
  function setMute(on) {
    if (on) each('audio,video', muteOne);
    else { muted.forEach(function (m) { m.muted = false; }); muted = []; }
    if (on || setMute.used) each('iframe', function (f) {
      var host = '';
      try { host = new URL(f.src).hostname; } catch (e) { return; }
      if (!f.contentWindow) return;
      if (/(^|\.)youtube(-nocookie)?\.com$/.test(host)) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: on ? 'mute' : 'unMute', args: [] }), 'https://' + host);
      if (host === 'player.vimeo.com') f.contentWindow.postMessage({ method: 'setVolume', value: on ? 0 : 1 }, 'https://player.vimeo.com');
    });
    setMute.used = on;
  }
  document.addEventListener('play', function (e) {
    if (active.mute) muteOne(e.target);
    if (active.stopMotion && e.target.localName === 'video' && e.target.autoplay && !e.target.controls && pausedVideos.indexOf(e.target) < 0) {
      e.target.pause(); pausedVideos.push(e.target);
    }
  }, true);

  /* Reading guide, mask and magnifier ------------------------------------ */
  var lastY = innerHeight / 2;
  function moveReader(y) {
    lastY = y;
    if (!ui) return;
    if (active.guide) ui.guide.style.transform = 'translateY(' + (y + 12) + 'px)';
    if (active.mask) {
      var half = Math.min(90, innerHeight * 0.15);
      ui.maskTop.style.height = Math.max(0, y - half) + 'px';
      ui.maskBottom.style.top = Math.min(innerHeight, y + half) + 'px';
    }
  }
  function magnify(el, x, y) {
    if (!active.magnifier || !el || el === ui.host || el.nodeType !== 1) return;
    var src = el.closest('p,li,h1,h2,h3,h4,h5,h6,a,button,label,td,th,figcaption,blockquote,span,img,input,textarea,select,dt,dd') || (hasOwnText(el) ? el : null);
    var txt = !src ? '' : src.localName === 'img' ? src.alt
      : /^(input|textarea|select)$/.test(src.localName) ? (src.type === 'password' ? '' : src.value || src.placeholder || src.getAttribute('aria-label') || '')
        : src.innerText;
    txt = (txt || '').replace(/\s+/g, ' ').trim();
    ui.lens.hidden = !txt;
    if (!txt) return;
    ui.lens.textContent = txt.length > 280 ? txt.slice(0, 280) + '…' : txt;
    var w = ui.lens.offsetWidth, hh = ui.lens.offsetHeight;
    ui.lens.style.left = Math.max(8, Math.min(x + 20, innerWidth - w - 8)) + 'px';
    ui.lens.style.top = (y + 28 + hh > innerHeight ? Math.max(8, y - hh - 20) : y + 28) + 'px';
  }
  document.addEventListener('pointermove', function (e) {
    if (active.guide || active.mask) moveReader(e.clientY);
    if (active.magnifier && ui) magnify(e.target, e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('focusin', function (e) {
    if (!ui || e.target === ui.host || !e.target.getBoundingClientRect) return;
    var r = e.target.getBoundingClientRect();
    if (active.guide || active.mask) moveReader(r.top + Math.min(r.height, 120) / 2);
    if (active.magnifier && e.target.matches(':focus-visible')) magnify(e.target, r.left, r.bottom - 20);
  });

  /* Keyboard ------------------------------------------------------------- */
  var KEYS = {
    h: 'h1,h2,h3,h4,h5,h6,[role=heading]',
    m: 'nav,[role=navigation],[role=menu],[role=menubar]',
    f: 'input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea,[role=textbox],[role=combobox]',
    b: 'button,[role=button],input[type=submit],input[type=button]',
    g: 'img[alt]:not([alt=""]),[role=img],svg[aria-label]'
  };
  document.addEventListener('keydown', function (e) {
    if (e.altKey && e.shiftKey && e.code === 'KeyA') { e.preventDefault(); show(); openPanel(); return; }
    if (e.key === 'Escape' && ui && !ui.lens.hidden) ui.lens.hidden = true;
    if (!active.keys || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    var el = e.target;
    if (el.isContentEditable || (el.matches && el.matches('input,select,textarea,[role=textbox],[role=combobox],[role=menu] *,[role=listbox] *')) || (ui && el === ui.host)) return;
    var sel = KEYS[e.key.toLowerCase()];
    if (!sel) return;
    e.preventDefault();
    jump(sel, e.shiftKey);
  });
  function jump(sel, back) {
    var list = Array.prototype.filter.call(document.querySelectorAll(sel), visible);
    var from = document.activeElement, on = from && from !== document.body && from !== root && from !== (ui && ui.host);
    if (back) list.reverse();
    var next = list.filter(function (el) {
      return !on || !!(from.compareDocumentPosition(el) & (back ? 2 : 4));
    })[0];
    if (!next) { say(t('end')); return; }
    focusOn(next);
  }
  function focusOn(el) {
    el.focus({ focusVisible: true });
    if (document.activeElement !== el) {
      el.setAttribute('tabindex', '-1');
      el.focus({ focusVisible: true });
    }
    el.scrollIntoView({ block: 'center' });
  }

  /* ------------------------------------------------------------------ *
   * Automatic fixes. Only where something is missing AND the right answer
   * is already on the page. It never guesses image descriptions.
   * ------------------------------------------------------------------ */
  var fixLog = [];
  function note(el, attr, value, why) {
    el.setAttribute(attr, value);
    el.setAttribute('data-aw-fixed', why);
    fixLog.push({ fix: why, value: value, element: el });
  }
  function named(el) {
    if ((el.getAttribute('aria-label') || '').trim() || (el.getAttribute('title') || '').trim()) return true;
    if (el.getAttribute('aria-labelledby')) return true;
    if (/\S/.test(el.textContent)) return true;
    return Array.prototype.some.call(el.querySelectorAll('img[alt],[aria-label],svg title'), function (n) {
      return (n.getAttribute('alt') || n.getAttribute('aria-label') || n.textContent || '').trim();
    });
  }
  var SITES = { 'facebook.com': 'Facebook', 'instagram.com': 'Instagram', 'linkedin.com': 'LinkedIn', 'youtube.com': 'YouTube', 'x.com': 'X', 'twitter.com': 'X (Twitter)', 'tiktok.com': 'TikTok', 'pinterest.com': 'Pinterest' };
  function linkName(a) {
    var href = a.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) return t('stEmail') + ' ' + href.slice(7).split('?')[0];
    if (/^tel:/i.test(href)) return t('stPhone') + ' ' + href.slice(4);
    var host = (a.hostname || '').replace(/^(www|m|ca)\./, '');
    return SITES[host] || '';
  }
  function fixes() {
    if (!config.autoFixes || !document.body) return;
    var vp = document.querySelector('meta[name=viewport]');
    if (vp && /user-scalable\s*=\s*(no|0)|maximum-scale/i.test(vp.content)) {
      note(vp, 'content', vp.content.split(',').filter(function (p) { return !/user-scalable|maximum-scale/i.test(p); }).join(','), 'pinch zoom allowed');
    }
    if (!document.querySelector('main,[role=main]')) {
      var m = findMain();
      if (m && m !== document.body) note(m, 'role', 'main', 'main landmark');
    }
    each('a[href]', function (a) {
      if (!named(a)) { var n = linkName(a); if (n) note(a, 'aria-label', n, 'link name'); }
      if (a.target === '_blank' && !a.hasAttribute('aria-describedby') && ui) {
        a.setAttribute('aria-describedby', 'aw-new-tab');
      }
    });
    each('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),select,textarea', function (f) {
      if ((f.labels && f.labels.length) || f.getAttribute('aria-label') || f.getAttribute('aria-labelledby') || f.title) return;
      if (f.placeholder) note(f, 'aria-label', f.placeholder, 'field label from placeholder');
    });
    each('[onclick]:not(a[href],button,input,select,textarea,summary,label,[tabindex])', function (el) {
      if (el === document.body || el.querySelector('a[href],button,input')) return;
      note(el, 'tabindex', '0', 'keyboard access');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      el.addEventListener('keydown', function (e) {
        if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
      });
    });
    each('iframe:not([title]):not([aria-hidden=true])', function (f) {
      var host = '';
      try { host = new URL(f.src).hostname.replace(/^www\./, ''); } catch (e) { return; }
      if (host) note(f, 'title', host, 'frame title');
    });
  }
  function findMain() {
    var sel = [config.mainSelector, 'main', '[role=main]', '#main', '#main-content', '#content', '.site-main'].filter(Boolean);
    for (var i = 0; i < sel.length; i++) {
      try { var el = document.querySelector(sel[i]); if (el) return el; } catch (e) { /* bad selector in config */ }
    }
    return null;
  }
  // A developer aid: what was filled in, and what still needs a person.
  function report() {
    var open = [];
    each('img:not([alt])', function (el) { open.push({ problem: 'Image has no alt attribute', element: el }); });
    each('a[href],button,[role=button]', function (el) { if (!named(el)) open.push({ problem: 'Link or button has no name', element: el }); });
    each('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]),select,textarea', function (f) {
      if (!(f.labels && f.labels.length) && !f.getAttribute('aria-label') && !f.getAttribute('aria-labelledby') && !f.title) open.push({ problem: 'Form field has no label', element: f });
    });
    if (!root.lang) open.push({ problem: 'Page language is not set', element: root });
    return { fixed: fixLog.filter(function (f) { return f.element.isConnected; }), needsAttention: open };
  }

  /* ------------------------------------------------------------------ *
   * Interface
   * ------------------------------------------------------------------ */
  var ICONS = {
    person: '<circle cx="12" cy="4.500" r="2"/><path d="M4 8.500l8 1.500 8-1.500M12 10v5M12 15l-3.500 6.500M12 15l3.500 6.500"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    seizure: '<path d="M13 3L6 13h5l-1 8 8-11h-6z"/>', vision: '<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>',
    adhd: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
    cognitive: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
    reader: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>',
    older: '<circle cx="6.500" cy="14" r="3.500"/><circle cx="17.500" cy="14" r="3.500"/><path d="M10 14c1-1 3-1 4 0M3 13l2-6M21 13l-2-6"/>',
    scale: '<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/>', fontSize: '<path d="M2 19L7 6l5 13M4 15h6M14 19l3.500-8 3.500 8M15 16.500h5"/>',
    lineHeight: '<path d="M5 4v16M2.500 6.500L5 4l2.500 2.500M2.500 17.500L5 20l2.500-2.500M11 6h10M11 12h10M11 18h10"/>',
    letterSpacing: '<path d="M3 4v16M21 4v16M8 17l4-10 4 10M9.500 13.500h5"/>',
    readableFont: '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>', titles: '<path d="M6 4v12M18 4v12M6 10h12M4 20.500h16"/>',
    links: '<path d="M10 14a4 4 0 005.700 0l3-3A4 4 0 0013 5.300l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1"/>',
    magnifier: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M10.500 8v5M8 10.500h5"/>',
    align_left: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', align_center: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', align_right: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
    contrast_dark: '<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z"/>',
    contrast_light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
    contrast_high: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/>',
    sat_high: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3z" fill="currentColor"/>', sat_low: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3z"/>',
    sat_mono: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3z"/><path d="M12 3v18a6.500 6.500 0 01-6.500-6.500C5.500 10 12 3 12 3z" fill="currentColor"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>', hideImages: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 8 8M3 3l18 18"/>',
    readMode: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.500 8h7M8.500 12h7M8.500 16h4"/>', guide: '<path d="M2 17h20M5 7h14M5 11h9"/>',
    mask: '<path d="M3 4h18v4H3zM3 16h18v4H3z" fill="currentColor"/><path d="M6 12h12"/>', stopMotion: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9v6M14.500 9v6"/>',
    hover: '<path d="M4 9V4h5M15 4h5v5M4 15v5h5"/><path d="M12 11l8 3.500-3.500 1.500L15 19.500z"/>', focus: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><rect x="8.500" y="8.500" width="7" height="7" rx="1"/>',
    cursor_black: '<path d="M6 3v15l4-3.500 2.800 6 3-1.400L13 13.500h5z" fill="currentColor"/>', cursor_white: '<path d="M6 3v15l4-3.500 2.800 6 3-1.400L13 13.500h5z"/>'
  };
  function icon(name) {
    // Static strings from the table above only; no page or user content reaches this.
    var span = document.createElement('span');
    span.className = 'ic';
    span.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
    return span;
  }

  var brandInk = inkOn(config.color);
  // The brand colour is used as text on white, so fall back if it is too pale.
  var accent = (1.05 / (luminance(hexToRgb(config.color)) + 0.05)) >= 4.5 ? config.color : '#1f2937';
  var size = Math.max(44, config.size), side = config.position === 'left' ? 'left' : 'right';
  var UI_CSS = [
    // The reset beats inline styles, so stacking has to be set here too or page elements can cover the widget.
    ':host{all:initial!important;display:block!important;position:relative!important;z-index:' + (+config.zIndex || 2147483000) + '!important}',
    '*{box-sizing:border-box}[hidden]{display:none!important}',
    '.ui{--brand:' + config.color + ';--ink:' + brandInk + ';--ac:' + accent + ';font:400 15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1b1f27;letter-spacing:normal;text-align:left}',
    'button,select{font:inherit;color:inherit;cursor:pointer}',
    'h2,h3,p,ul{margin:0}',
    ':focus-visible{outline:3px solid #111;outline-offset:2px;box-shadow:0 0 0 2px #fff,0 0 0 7px #ffbf00}',
    'h2:focus-visible{outline:0;box-shadow:none}',
    '.ic{display:inline-flex;flex:none}.ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.900;stroke-linecap:round;stroke-linejoin:round}',
    '.launch{position:fixed;' + side + ':' + config.offsetX + 'px;bottom:' + config.offsetY + 'px;width:' + size + 'px;height:' + size + 'px;border-radius:50%;border:2px solid #fff;background:var(--brand);color:var(--ink);display:grid;place-items:center;padding:0;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:3}',
    '.launch .ic svg{width:' + Math.round(size * 0.62) + 'px;height:' + Math.round(size * 0.62) + 'px;stroke-width:2.200}',
    '.launch .dot{position:absolute;top:-3px;right:-3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#14532d;border:2px solid #14532d;display:grid;place-items:center}.launch .dot svg{width:12px;height:12px;stroke-width:4}',
    '.panel{position:fixed;' + side + ':16px;top:16px;bottom:16px;width:min(420px,calc(100vw - 32px));background:#fff;border-radius:14px;box-shadow:0 12px 48px rgba(0,0,0,.38);display:flex;flex-direction:column;overflow:hidden;z-index:4}',
    '.head{display:flex;align-items:center;gap:8px;padding:14px 14px 14px 18px;background:var(--brand);color:var(--ink)}',
    '.head h2{font-size:19px;line-height:1.25;font-weight:650;flex:1}',
    '.head button{width:44px;height:44px;border:0;background:transparent;border-radius:8px;display:grid;place-items:center}',
    '.bar{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #d5d9e0}',
    '.bar button{border:0;border-right:1px solid #d5d9e0;background:#f5f6f8;padding:8px 6px;min-height:44px;font-size:14px;font-weight:600}.bar button:last-child{border-right:0}.bar button:hover{background:#e8ebf0}',
    '.bar button:focus-visible,.head button:focus-visible{outline-offset:-4px;box-shadow:inset 0 0 0 7px #ffbf00}',
    '.body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 18px 22px}',
    'section+section{margin-top:26px}h3{font-size:16px;font-weight:650;margin-bottom:10px}',
    '.note{font-size:13px;color:#4a5160;margin-top:8px}',
    '.row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;border-top:1px solid #e3e6eb;padding:10px 0;min-height:56px}.row:first-of-type{border-top:0}',
    '.row .txt{flex:1}.row b{display:block;font-weight:600}.row small{display:block;font-size:13px;color:#4a5160}',
    '.sw{flex:none;width:46px;height:26px;border-radius:13px;background:#6b7280;position:relative}.sw::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff}',
    '.row[aria-checked=true] .sw{background:var(--ac)}.row[aria-checked=true] .sw::after{left:23px}',
    '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '.tile{position:relative;border:1px solid #858c99;border-radius:10px;background:#fff;min-height:78px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:13px;line-height:1.25;text-align:center}',
    '.tile:hover{background:#f1f3f6}.tile .tick{display:none;position:absolute;top:5px;right:5px}.tile .tick svg{width:15px;height:15px;stroke-width:3.500}',
    '.tile[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:#fff}.tile[aria-pressed=true] .tick{display:block}',
    '.step{display:flex;align-items:center;gap:8px;padding:6px 0;margin-bottom:4px}.step .name{flex:1;display:flex;align-items:center;gap:10px}',
    '.step button{width:44px;height:44px;border:1px solid #858c99;border-radius:10px;background:#fff;display:grid;place-items:center}.step button:hover{background:#f1f3f6}.step button[aria-disabled=true]{color:#8b919c;border-color:#d5d9e0}',
    '.step output{min-width:66px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums}',
    '.col{border:0;padding:0;margin:14px 0 0}.col legend{padding:0;margin-bottom:6px}.col div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.dotc{width:32px;height:32px;border-radius:50%;border:2px solid #6b7280;padding:0;display:grid;place-items:center}.dotc .ic{display:none}.dotc .ic svg{width:18px;height:18px;stroke-width:3.500}.dotc[aria-pressed=true]{border-color:#111}.dotc[aria-pressed=true] .ic{display:block}',
    '.txtb{border:0;background:none;text-decoration:underline;min-height:32px;padding:4px 6px}',
    '.pick{display:flex;gap:8px;margin-top:6px}.pick select{flex:1;min-width:0}',
    'select{min-height:44px;border:1px solid #858c99;border-radius:10px;background:#fff;padding:0 10px}',
    '.btn{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #858c99;background:#fff;font-weight:600}.btn.main{background:var(--ac);border-color:var(--ac);color:#fff}',
    '.field{margin-top:16px}.field label{display:block;font-weight:600}',
    'dialog{border:0;border-radius:14px;padding:0;width:min(640px,calc(100vw - 32px));max-height:calc(100vh - 32px);color:#1b1f27;background:#fff;box-shadow:0 12px 48px rgba(0,0,0,.4)}dialog::backdrop{background:rgba(0,0,0,.6)}',
    'dialog .in{padding:24px 26px 28px}dialog h2{font-size:23px;line-height:1.25;font-weight:650;margin-bottom:12px;padding-right:48px}dialog h3{font-size:17px;margin:20px 0 6px}dialog p,dialog li{font-size:16px;line-height:1.6}dialog a{color:#0b3d91}dialog ul{padding-left:22px}',
    'dialog .x{position:absolute;top:14px;right:14px;width:44px;height:44px;border:0;background:#fff;border-radius:8px;display:grid;place-items:center}.acts{display:flex;gap:10px;justify-content:flex-end;margin-top:22px;flex-wrap:wrap}',
    'dialog.read{width:100vw;max-width:none;height:100vh;height:100dvh;max-height:none;border-radius:0;background:#fbfaf7}dialog.read .in{max-width:44em;margin:0 auto;padding:36px 24px 96px;font-size:20px;line-height:1.7}dialog.read .x{position:fixed;background:#fbfaf7}',
    'dialog.read :is(p,li,td,th){font-size:20px;line-height:1.7;margin:0 0 1em}dialog.read h2{font-size:32px;padding-right:60px}dialog.read h3{font-size:25px;margin:1.400em 0 .5em}dialog.read h4{font-size:21px;margin:1.300em 0 .4em}dialog.read img{max-width:100%;height:auto;border-radius:6px}dialog.read table{border-collapse:collapse;display:block;overflow-x:auto}dialog.read :is(td,th){border:1px solid #858c99;padding:6px 10px}dialog.read pre{overflow-x:auto;font-size:16px}',
    '.skip{position:fixed;top:8px;left:8px;display:flex;gap:8px;z-index:5}.skip :is(a,button){position:absolute;left:-9999px;white-space:nowrap;background:#fff;color:#111;border:2px solid #111;border-radius:8px;padding:12px 18px;font-weight:600;text-decoration:none}.skip :is(a,button):focus{position:static}',
    '.sr{position:absolute;bottom:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
    '.tint{position:fixed;inset:0;pointer-events:none;display:none;z-index:1}.tint.high,.tint.low,.tint.mono{display:block}',
    '.tint.high{-webkit-backdrop-filter:saturate(2);backdrop-filter:saturate(2)}.tint.low{-webkit-backdrop-filter:saturate(.45);backdrop-filter:saturate(.45)}.tint.mono{-webkit-backdrop-filter:grayscale(1);backdrop-filter:grayscale(1)}',
    '.guide{position:fixed;left:0;right:0;top:0;height:10px;background:#111;border:2px solid #ffbf00;border-width:2px 0;pointer-events:none;z-index:2}',
    '.mask{position:fixed;left:0;right:0;background:rgba(0,0,0,.65);pointer-events:none;z-index:2}.mask.a{top:0;border-bottom:4px solid #ffbf00}.mask.b{bottom:0;border-top:4px solid #ffbf00}',
    '.lens{position:fixed;max-width:min(560px,calc(100vw - 16px));background:#111;color:#fff;border:2px solid #fff;border-radius:10px;padding:12px 16px;font-size:28px;line-height:1.35;pointer-events:none;z-index:2;overflow-wrap:anywhere}',
    '@media (max-width:480px){.panel{left:0;right:0;top:auto;bottom:0;width:100%;height:85vh;height:85dvh;border-radius:14px 14px 0 0}}',
    '@media (forced-colors:active){.tile[aria-pressed=true],.row[aria-checked=true] .sw{forced-color-adjust:none;background:Highlight;color:HighlightText}}',
    '@media print{.ui{display:none}}'
  ].join('\n');

  var ui = null, controls = [], opener = null;

  function build() {
    var wasOpen = ui && !ui.panel.hidden;
    if (ui) { ui.host.remove(); ui.skipHost.remove(); }
    controls = [];
    ui = {};
    ui.host = h('div', { 'data-access-widget': '', lang: lang });
    var sh = ui.host.attachShadow({ mode: 'open' });
    addCss(sh, UI_CSS);
    var box = h('div', { 'class': 'ui' });
    sh.appendChild(box);
    ui.box = box;

    ui.tint = h('div', { 'class': 'tint' });
    ui.guide = h('div', { 'class': 'guide', hidden: true });
    ui.maskTop = h('div', { 'class': 'mask a', hidden: true });
    ui.maskBottom = h('div', { 'class': 'mask b', hidden: true });
    ui.lens = h('div', { 'class': 'lens', 'aria-hidden': 'true', hidden: true });
    ui.live = h('div', { 'class': 'sr', role: 'status' });
    ui.dot = h('span', { 'class': 'dot', hidden: true }, icon('check'));
    ui.launch = h('button', { type: 'button', 'class': 'launch', 'aria-label': t('open'), 'aria-expanded': 'false', 'aria-haspopup': 'dialog', onclick: openPanel }, [icon('person'), ui.dot]);
    ui.panel = buildPanel();
    [ui.tint, ui.guide, ui.maskTop, ui.maskBottom, ui.lens, ui.live, ui.launch, ui.panel].forEach(function (n) { box.appendChild(n); });

    // Skip links must come before the page, so they get their own host ahead of <body>.
    ui.skipHost = h('div', { 'data-access-widget': 'skip', lang: lang });
    var sk = ui.skipHost.attachShadow({ mode: 'open' });
    addCss(sk, UI_CSS);
    sk.appendChild(h('div', { 'class': 'ui' }, h('div', { 'class': 'skip' }, [
      findMain() && !hasSkipLink() ? h('button', { type: 'button', text: t('skip'), onclick: function () { focusOn(findMain()); } }) : null,
      h('button', { type: 'button', text: t('srMode'), onclick: function () { setProfile('reader', true); say(t('p_reader') + ' ' + t('on')); } }),
      h('button', { type: 'button', text: t('open'), onclick: function () { show(); openPanel(); } })
    ])));
    var tip = document.getElementById('aw-new-tab');
    if (tip) tip.textContent = t('newTab');
    else document.body.appendChild(h('span', { id: 'aw-new-tab', hidden: true, text: t('newTab') }));
    attach();
    ui.launch.hidden = state.hidden;
    if (wasOpen) { ui.panel.hidden = false; ui.launch.hidden = true; }
    pin();
  }
  function attach() {
    if (!ui.host.isConnected) root.appendChild(ui.host);
    if (config.skipLinks && !ui.skipHost.isConnected) root.insertBefore(ui.skipHost, document.body);
  }
  function hasSkipLink() {
    return Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]'), 0, 3).some(function (a) {
      return /skip|aller au|passer/i.test(a.textContent) && document.getElementById(a.hash.slice(1));
    });
  }

  function shown(key) { return config.hideFeatures.indexOf(key) < 0; }
  function tile(key, value) {
    if (!shown(key)) return null;
    var name = value === undefined ? key : key + '_' + value, off = DEFAULTS[key];
    var b = h('button', { type: 'button', 'class': 'tile', 'data-key': name, 'aria-pressed': 'false' }, [icon(name), h('span', { text: t(name) }), h('span', { 'class': 'tick' }, icon('check'))]);
    var isOn = function (s) { return value === undefined ? !!s[key] : s[key] === value; };
    b.addEventListener('click', function () {
      var now = isOn(current());
      set(key, now ? off : (value === undefined ? true : value));
    });
    controls.push(function (s) { b.setAttribute('aria-pressed', String(isOn(s))); });
    return b;
  }
  function stepper(key) {
    if (!shown(key)) return null;
    var c = STEPS[key], out = h('output', { 'aria-live': 'polite' });
    var move = function (dir) {
      var v = Math.max(c.min, Math.min(c.max, current()[key] + dir * c.step));
      if (v !== current()[key]) set(key, v);
    };
    var down = h('button', { type: 'button', 'data-key': key + '-down', 'aria-label': t(key) + ', ' + t('decrease'), onclick: function () { move(-1); } }, icon('minus'));
    var up = h('button', { type: 'button', 'data-key': key + '-up', 'aria-label': t(key) + ', ' + t('increase'), onclick: function () { move(1); } }, icon('plus'));
    controls.push(function (s) {
      var v = s[key];
      var label = !v ? t('standard') : (v > 0 ? '+' : '−') + Math.abs(v) + (lang === 'fr' ? '\u00a0%' : '%');
      if (out.textContent !== label) out.textContent = label;
      down.setAttribute('aria-disabled', String(v <= c.min));
      up.setAttribute('aria-disabled', String(v >= c.max));
    });
    return h('div', { 'class': 'step', role: 'group', 'aria-label': t(key) }, [h('span', { 'class': 'name' }, [icon(key), t(key)]), down, out, up]);
  }
  function swatches(key) {
    if (!shown(key)) return null;
    var wrap = h('div');
    SWATCHES.forEach(function (sw) {
      var b = h('button', { type: 'button', 'class': 'dotc', 'data-key': key + '-' + sw[0], 'aria-label': t('c_' + sw[0]), 'aria-pressed': 'false', onclick: function () { set(key, current()[key] === sw[1] ? '' : sw[1]); } }, icon('check'));
      b.style.background = sw[1];
      b.style.color = inkOn(sw[1]);
      controls.push(function (s) { b.setAttribute('aria-pressed', String(s[key] === sw[1])); });
      wrap.appendChild(b);
    });
    wrap.appendChild(h('button', { type: 'button', 'class': 'txtb', 'aria-label': t(key) + ', ' + t('clear'), text: t('clear'), onclick: function () { set(key, ''); } }));
    return h('fieldset', { 'class': 'col' }, [h('legend', { text: t(key) }), wrap]);
  }
  function profileRow(p) {
    if (!shown('profile_' + p)) return null;
    var b = h('button', { type: 'button', role: 'switch', 'class': 'row', 'data-key': 'p_' + p, 'aria-checked': 'false', onclick: function () { setProfile(p, !state.profiles[p]); } }, [
      icon(p), h('span', { 'class': 'txt' }, [h('b', { text: t('p_' + p) }), h('small', { text: t('p_' + p + '_d') })]), h('span', { 'class': 'sw' })]);
    controls.push(function () { b.setAttribute('aria-checked', String(!!state.profiles[p])); });
    return b;
  }
  function section(key, kids) { return h('section', { 'aria-labelledby': 'aw-' + key }, [h('h3', { id: 'aw-' + key, text: t(key) })].concat(kids)); }

  function siteLinks() {
    var seen = {}, out = [];
    var add = function (label, url) {
      label = (label || '').replace(/\s+/g, ' ').trim();
      var u;
      try { u = new URL(url, location.href); } catch (e) { return; }
      if (!label || label.length > 60 || !/^https?:$/.test(u.protocol) || seen[u.href]) return;
      seen[u.href] = 1;
      out.push({ label: label, url: u.href });
    };
    if (config.usefulLinks) config.usefulLinks.forEach(function (l) { add(l.label, l.url); });
    else each('nav a[href],header a[href],[role=navigation] a[href]', function (a) { if (out.length < 25) add(a.textContent, a.href); });
    return out;
  }
  function linkPicker() {
    if (!shown('usefulLinks')) return null;
    var sel = h('select', { id: 'aw-links' });
    ui.fillLinks = function () {
      sel.textContent = '';
      sel.appendChild(h('option', { value: '', text: t('choose') }));
      siteLinks().forEach(function (l) { sel.appendChild(h('option', { value: l.url, text: l.label })); });
      sel.parentNode.parentNode.hidden = sel.options.length < 2;
    };
    // A separate Go button, so arrowing through the list never navigates by surprise.
    return h('div', { 'class': 'field' }, [h('label', { 'for': 'aw-links', text: t('usefulLinks') }),
      h('div', { 'class': 'pick' }, [sel, h('button', { type: 'button', 'class': 'btn', text: t('go'), onclick: function () { if (sel.value) location.assign(sel.value); } })])]);
  }
  function buildPanel() {
    var langSel = h('select', { id: 'aw-lang', onchange: function () { state.lang = langSel.value; save(); setLanguage(langSel.value); ui.box.querySelector('#aw-lang').focus(); } });
    Object.keys(TEXT).forEach(function (l) { langSel.appendChild(h('option', { value: l, lang: l, text: TEXT[l]._name || l, selected: l === lang })); });
    var read = !shown('readMode') ? null : h('button', { type: 'button', 'class': 'tile', 'data-key': 'readMode', onclick: openReader }, [icon('readMode'), h('span', { text: t('readMode') })]);
    var help = h('p', { 'class': 'note', text: t('kbdHelp') });
    controls.push(function (s) { help.hidden = !s.keys; });

    var panel = h('div', { 'class': 'panel', role: 'dialog', 'aria-labelledby': 'aw-title', hidden: true }, [
      h('div', { 'class': 'head' }, [h('h2', { id: 'aw-title', tabindex: '-1', text: t('title') }), h('button', { type: 'button', 'data-key': 'close', 'aria-label': t('close'), onclick: closePanel }, icon('close'))]),
      h('div', { 'class': 'bar' }, [
        h('button', { type: 'button', 'data-key': 'reset', text: t('reset'), onclick: reset }),
        h('button', { type: 'button', 'data-key': 'statement', text: t('statement'), onclick: openStatement }),
        h('button', { type: 'button', 'data-key': 'hide', text: t('hide'), onclick: confirmHide })
      ]),
      h('div', { 'class': 'body' }, [
        section('sProfiles', Object.keys(PROFILES).map(profileRow).concat([h('p', { 'class': 'note', text: t('linked') }), help])),
        section('sContent', ['scale', 'fontSize', 'lineHeight', 'letterSpacing'].map(stepper).concat(
          h('div', { 'class': 'grid' }, [tile('readableFont'), tile('titles'), tile('links'), tile('align', 'left'), tile('align', 'center'), tile('align', 'right'), tile('magnifier')]))),
        section('sColor', [h('div', { 'class': 'grid' }, [tile('contrast', 'dark'), tile('contrast', 'light'), tile('contrast', 'high'), tile('sat', 'high'), tile('sat', 'low'), tile('sat', 'mono')]),
          swatches('textColor'), swatches('titleColor'), swatches('bgColor')]),
        section('sTools', [h('div', { 'class': 'grid' }, [read, tile('guide'), tile('mask'), tile('stopMotion'), tile('mute'), tile('hideImages'), tile('hover'), tile('focus'), tile('cursor', 'black'), tile('cursor', 'white')]), linkPicker()]),
        h('div', { 'class': 'field' }, [h('label', { 'for': 'aw-lang', text: t('language') }), h('div', { 'class': 'pick' }, langSel)])
      ])
    ]);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closePanel(); } });
    return panel;
  }

  function syncPanel() {
    if (!ui) return;
    var s = current();
    controls.forEach(function (fn) { fn(s); });
    ui.dot.hidden = !Object.keys(DEFAULTS).some(function (k) { return s[k] !== DEFAULTS[k]; });
  }
  // When a page is wider than a phone's screen, "fixed" means fixed to the page's
  // overflowing width, which can put our controls off-screen. Move them back in view.
  function pin() {
    var v = window.visualViewport;
    if (!ui || !v) return;
    var wide = v.scale <= 1.01 && innerWidth - v.width > 1 && root.scrollWidth > root.clientWidth + 1;
    [[ui.launch, Math.min(config.offsetX, 8), Math.min(config.offsetY, 8)], [ui.panel, 0, 0]].forEach(function (x) {
      var n = x[0], st = n.style;
      st.translate = st.maxWidth = st.maxHeight = '';
      if (!wide || n.hidden) return;
      if (n === ui.panel) { st.maxWidth = v.width + 'px'; st.maxHeight = v.height + 'px'; }
      var b = n.getBoundingClientRect(), dx = 0, dy = 0, right = v.offsetLeft + v.width, bottom = v.offsetTop + v.height;
      if (b.right > right) dx = right - x[1] - b.right;
      if (b.left + dx < v.offsetLeft) dx = v.offsetLeft - b.left;
      if (b.bottom > bottom) dy = bottom - x[2] - b.bottom;
      if (dx || dy) st.translate = dx + 'px ' + dy + 'px';
    });
  }
  function openPanel() {
    if (!ui) return;
    // Look inside shadow roots too, so focus can return to our own skip links.
    opener = document.activeElement;
    while (opener && opener.shadowRoot && opener.shadowRoot.activeElement) opener = opener.shadowRoot.activeElement;
    if (ui.fillLinks) ui.fillLinks();
    ui.panel.hidden = false;
    ui.launch.hidden = true;
    ui.launch.setAttribute('aria-expanded', 'true');
    pin();
    ui.panel.querySelector('#aw-title').focus();
  }
  function closePanel() {
    ui.panel.hidden = true;
    ui.launch.hidden = state.hidden;
    ui.launch.setAttribute('aria-expanded', 'false');
    pin();
    if (opener && opener !== document.body && opener.isConnected && visible(opener)) opener.focus();
    else ui.launch.focus();
    opener = null;
  }
  function show() { if (state.hidden) { state.hidden = false; save(); ui.launch.hidden = false; pin(); } }
  function hide() { state.hidden = true; save(); closePanel(); }
  function say(msg) {
    if (!ui) return;
    ui.live.textContent = '';
    setTimeout(function () { ui.live.textContent = msg; }, 60);
  }

  function dialog(cls, label, kids) {
    var back = ui.host.shadowRoot.activeElement;
    var d = h('dialog', { 'class': cls, 'aria-label': label }, [
      h('div', { 'class': 'in' }, kids),
      h('button', { type: 'button', 'class': 'x', 'aria-label': t('close'), onclick: function () { d.close(); } }, icon('close'))]);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });
    d.addEventListener('close', function () { d.remove(); if (back && back.isConnected) back.focus(); });
    ui.box.appendChild(d);
    d.showModal();
    var first = d.querySelector('h2');
    if (first) { first.tabIndex = -1; first.focus(); }
    d.scrollTop = 0;
    return d;
  }
  function confirmHide() {
    var d = dialog('', t('hideTitle'), [h('h2', { text: t('hideTitle') }), h('p', { text: t('hideBody') }),
      h('div', { 'class': 'acts' }, [h('button', { type: 'button', 'class': 'btn', text: t('cancel'), onclick: function () { d.close(); } }),
        h('button', { type: 'button', 'class': 'btn main', 'data-key': 'confirm-hide', text: t('confirmHide'), onclick: function () { d.close(); hide(); } })])]);
  }
  function openStatement() {
    if (/^(https?:\/\/|\/)/i.test(config.statementUrl)) { location.assign(config.statementUrl); return; }
    var org = config.organization || t('theOrg'), contact = [];
    if (config.contactEmail) contact.push(h('li', {}, [t('stEmail') + (lang === 'fr' ? ' : ' : ': '), h('a', { href: 'mailto:' + config.contactEmail, text: config.contactEmail })]));
    if (config.contactPhone) contact.push(h('li', {}, [t('stPhone') + (lang === 'fr' ? ' : ' : ': '), h('a', { href: 'tel:' + config.contactPhone.replace(/[^\d+]/g, ''), text: config.contactPhone })]));
    if (/^(https?:\/\/|\/(?!\/))/i.test(config.contactUrl)) contact.push(h('li', {}, h('a', { href: config.contactUrl, text: t('stPage') })));
    dialog('', t('stTitle'), [
      h('h2', { text: t('stTitle') }), h('p', { text: t('stCommit').replace('{org}', function () { return org; }) }),
      h('h3', { text: t('stStdH') }), h('p', { text: t('stStd') }),
      h('h3', { text: t('stToolH') }), h('p', { text: t('stTool') }),
      config.knownIssues.length ? h('h3', { text: t('stIssuesH') }) : null,
      config.knownIssues.length ? h('ul', {}, config.knownIssues.map(function (i) { return h('li', { text: i }); })) : null,
      h('h3', { text: t('stContactH') }), h('p', { text: t('stContact') }), contact.length ? h('ul', {}, contact) : null,
      config.statementDate ? h('p', { 'class': 'note', text: t('stUpdated') + (lang === 'fr' ? ' : ' : ': ') + config.statementDate }) : null
    ]);
  }

  /* Reading view: rebuilds the page as plain elements, copying text only ---- */
  var KEEP = { p: 'p', ul: 'ul', ol: 'ol', li: 'li', blockquote: 'blockquote', pre: 'pre', table: 'table', thead: 'thead', tbody: 'tbody', tr: 'tr', td: 'td', th: 'th', dl: 'ul', dt: 'li', dd: 'li', h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h4', h5: 'h4', h6: 'h4' };
  var INLINE = { strong: 'strong', b: 'strong', em: 'em', i: 'em', code: 'code', sup: 'sup', sub: 'sub' };
  var DROP = 'nav,footer,script,style,noscript,template,svg,canvas,iframe,video,audio,form,button,input,select,textarea,dialog,[aria-hidden=true],[hidden],[role=navigation],[role=dialog]';
  function simplify(node, into) {
    Array.prototype.forEach.call(node.childNodes, function (n) {
      if (n.nodeType === 3) {
        if (/\S/.test(n.nodeValue)) {
          // Loose text sitting directly in a layout box becomes its own paragraph.
          var home = into;
          if (into.hasAttribute('data-block')) { home = into.lastChild && into.lastChild.loose ? into.lastChild : into.appendChild(document.createElement('p')); home.loose = true; }
          home.appendChild(document.createTextNode(n.nodeValue.replace(/\s+/g, ' ')));
        }
        return;
      }
      if (n.nodeType !== 1 || n.matches(DROP)) return;
      var cs = getComputedStyle(n);
      if (cs.display === 'none') return;
      var tag = n.localName, el;
      if (tag === 'img') {
        if (n.alt && /^(https?|data):/.test(n.currentSrc || n.src)) into.appendChild(h('img', { src: n.currentSrc || n.src, alt: n.alt }));
      } else if (tag === 'br') into.appendChild(document.createElement('br'));
      else if (tag === 'a' && /^(https?|mailto|tel):/.test(n.href)) {
        el = h('a', { href: n.href }); simplify(n, el);
        if (el.textContent.trim() || el.querySelector('img')) {
          if (into.hasAttribute('data-block')) into.appendChild(h('p', {}, el)); else into.appendChild(el);
        }
      } else if (KEEP[tag] || INLINE[tag]) {
        el = document.createElement(KEEP[tag] || INLINE[tag]); simplify(n, el);
        if (el.textContent.trim() || el.querySelector('img')) into.appendChild(el);
      } else if (into.hasAttribute('data-block') && cs.display !== 'inline') {
        el = h('div', { 'data-block': '' }); simplify(n, el);
        while (el.firstChild) { el.firstChild.loose = false; into.appendChild(el.firstChild); }
      } else simplify(n, into);
    });
  }
  function openReader() {
    var out = h('div', { 'data-block': '' });
    simplify(findMain() || document.querySelector('article') || document.body, out);
    if (!out.querySelector('h2')) out.insertBefore(h('h2', { text: document.title }), out.firstChild);
    dialog('read', t('readMode'), out);
  }

  /* ------------------------------------------------------------------ *
   * Start-up and keeping up with page changes
   * ------------------------------------------------------------------ */
  function setLanguage(l) {
    if (!TEXT[l]) return;
    lang = l;
    build(); apply(); syncPanel();
  }
  var pending = 0, title = document.title;
  function pageChanged() {
    clearTimeout(pending);
    pending = setTimeout(function () {
      attach();
      pin();
      fixes();
      var s = active;
      if (s.fontSize || s.lineHeight || s.letterSpacing || s.readableFont || s.hideImages || s.contrast || s.textColor || s.titleColor || s.bgColor || s.stopMotion || s.mute) apply();
      if (document.title !== title) { title = document.title; if (s.announce) say(title); }
    }, 250);
  }
  function start() {
    addCss(document, PAGE_CSS);
    build(); fixes(); apply(); syncPanel();
    new MutationObserver(function (list) {
      if (list.some(function (m) { return m.type === 'childList' && m.addedNodes.length; }) || !ui.host.isConnected) pageChanged();
    }).observe(root, { childList: true, subtree: true });
    new MutationObserver(function () { if (!state.lang && config.language === 'auto' && pickLanguage() !== lang) setLanguage(pickLanguage()); })
      .observe(root, { attributes: true, attributeFilter: ['lang'] });
    if (window.visualViewport) ['resize', 'scroll'].forEach(function (n) { visualViewport.addEventListener(n, pin); });
    addEventListener('load', pin);
    var width = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== width) { width = innerWidth; pageChanged(); } });
    // Any element with data-access-widget-open works as a launcher, e.g. a footer link.
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-access-widget-open]');
      if (b) { e.preventDefault(); openPanel(); }
    });
    addEventListener('storage', function (e) { if (e.key === config.storageKey) { state = load(); apply(); syncPanel(); } });
    document.dispatchEvent(new CustomEvent('accesswidget:ready'));
  }

  window.AccessWidget = {
    version: VERSION, open: openPanel, close: closePanel, show: show, reset: reset,
    set: set, setProfile: setProfile, get: current, setLanguage: setLanguage, report: report
  };

  function ready() {
    // Next.js compares the page with its own copy at start-up; wait until it has finished.
    if (window.__NEXT_DATA__ || window.__next_f) {
      var later = function () { setTimeout(start, 300); };
      if (document.readyState === 'complete') later(); else addEventListener('load', later);
    } else start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
