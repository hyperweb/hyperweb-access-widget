/* Runs in the browser: open demo.html?test. Results land in window.testResults and the console. */
(async function () {
  var A = window.AccessWidget, out = [], $ = function (id) { return document.getElementById(id); };
  var cs = function (id) { return getComputedStyle($(id)); };
  var host = function () { return document.querySelector('[data-access-widget=""]'); };
  var ui = function (s) { return host().shadowRoot.querySelector(s); };
  var key = function (k) { return ui('[data-key="' + k + '"]'); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ok = function (name, pass, got) { out.push({ name: name, pass: !!pass, got: pass ? '' : String(got) }); };
  var press = function (k, el, o) { (el || document.body).dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true, composed: true }, o))); };
  var snap = function () { return Array.from(document.querySelectorAll('body,body *')).map(function (e) { var c = getComputedStyle(e); return [c.color, c.backgroundColor, c.backgroundImage, c.fontSize, c.lineHeight, c.letterSpacing, c.fontFamily, c.outlineStyle, c.opacity, c.textAlign, e.getAttribute('style')].join('|'); }); };
  A.reset(); await wait(1300);
  // A hidden tab freezes animation, which would make the motion checks meaningless.
  ok('animation clock is running (keep this tab visible)', document.timeline.currentTime > 0, document.timeline.currentTime);
  var m1 = cs('t-spin').transform; await wait(100); ok('demo animation moves before we stop it', m1 !== cs('t-spin').transform);
  await Promise.all($('t-enter').getAnimations().map(function (x) { return x.finished; }));
  var before = snap(), htmlBefore = document.body.innerHTML;
  var fs = parseFloat(cs('t-card').fontSize), em = parseFloat(cs('t-em').fontSize);

  A.set('fontSize', 50);
  ok('text size +50%', Math.abs(parseFloat(cs('t-card').fontSize) - fs * 1.5) < .1, cs('t-card').fontSize);
  ok('nested text is not enlarged twice', Math.abs(parseFloat(cs('t-em').fontSize) - em * 1.5) < .1, cs('t-em').fontSize);
  ok('fixed line height grows with text', parseFloat(cs('t-h1').lineHeight) >= parseFloat(cs('t-h1').fontSize), cs('t-h1').lineHeight);
  var add = document.createElement('p'); add.id = 't-late'; add.innerHTML = 'Late <b id="t-lateb">text</b>'; $('about').appendChild(add); await wait(400);
  ok('content added later is enlarged once', Math.abs(parseFloat(cs('t-lateb').fontSize) - 17 * 1.5) < .2, cs('t-lateb').fontSize);
  A.set('fontSize', 0); add.remove();
  A.set('lineHeight', 50); ok('line height', parseFloat(cs('t-card').lineHeight) > fs * 2.3, cs('t-card').lineHeight);
  A.set('letterSpacing', 12); ok('letter spacing', parseFloat(cs('t-card').letterSpacing) > 1.9, cs('t-card').letterSpacing);
  A.set('scale', 50); ok('page size', getComputedStyle(document.body).zoom === '1.5', getComputedStyle(document.body).zoom); A.reset();
  A.set('readableFont', true); ok('readable font', /Verdana/.test(cs('t-card').fontFamily)); ok('icon fonts left alone', !/Verdana/.test(cs('t-icon').fontFamily)); A.reset();
  A.set('titles', true); ok('highlight titles', cs('t-h1').outlineStyle === 'solid');
  A.set('links', true); ok('highlight links', cs('t-link').outlineStyle === 'solid'); A.reset();
  ['left', 'center', 'right'].forEach(function (a) { A.set('align', a); ok('align ' + a, cs('t-card').textAlign === a, cs('t-card').textAlign); }); A.reset();

  A.set('contrast', 'dark'); await wait(450);
  ok('dark contrast text', cs('t-card').color === 'rgb(255, 255, 255)', cs('t-card').color);
  ok('dark contrast background', cs('t-card').backgroundColor === 'rgb(18, 18, 18)' && getComputedStyle($('t-card').parentNode).backgroundImage === 'none');
  ok('text over photo gets a solid backing', cs('t-hero').backgroundColor === 'rgb(18, 18, 18)');
  ok('shade over a photo stays see-through', cs('t-scrim').backgroundColor === 'rgba(0, 0, 0, 0)' && /gradient/.test(cs('t-scrim').backgroundImage));
  ok('dark logo gets a light plate', cs('t-logo').backgroundColor === 'rgb(255, 255, 255)', cs('t-logo').backgroundColor);
  ok('icon follows text colour', getComputedStyle($('t-svg').firstElementChild).fill === 'rgb(255, 255, 255)');
  A.set('contrast', 'light'); await wait(450); ok('light contrast', cs('t-hero').color === 'rgb(17, 17, 17)' && cs('t-hero').backgroundColor === 'rgb(255, 255, 255)', cs('t-hero').color);
  A.set('contrast', 'high'); await wait(450); ok('high contrast links', cs('t-link').color === 'rgb(255, 255, 0)', cs('t-link').color); A.reset();
  A.set('textColor', '#0b5cad'); await wait(450); ok('text colour', cs('t-card').color === 'rgb(11, 92, 173)', cs('t-card').color); ok('text colour leaves background alone', cs('t-hero').backgroundColor === 'rgba(0, 0, 0, 0)');
  A.set('titleColor', '#b3261e'); await wait(450); ok('title colour', cs('t-h1').color === 'rgb(179, 38, 30)', cs('t-h1').color); A.reset();
  A.set('bgColor', '#000000'); await wait(450); ok('background colour keeps text readable', cs('t-card').color === 'rgb(255, 255, 255)', cs('t-card').color); A.reset();
  ['high', 'low', 'mono'].forEach(function (v) { A.set('sat', v); ok('saturation ' + v, getComputedStyle(ui('.tint')).backdropFilter !== 'none'); }); A.reset();

  A.set('hideImages', true); ok('hide images', cs('t-img').opacity === '0' && getComputedStyle($('t-hero').parentNode).backgroundImage === 'none'); A.reset();
  A.set('mute', true); ok('mute', $('t-audio').muted); A.set('mute', false); ok('unmute', !$('t-audio').muted);
  A.set('stopMotion', true); await wait(120); var r1 = cs('t-spin').transform; await wait(120);
  ok('animation stopped', r1 === cs('t-spin').transform); ok('entrance animation left visible', cs('t-enter').opacity === '1', cs('t-enter').opacity); A.reset();
  A.set('guide', true); ok('reading guide', ui('.guide').offsetHeight > 0); A.set('mask', true); ok('reading mask', ui('.mask.a').offsetHeight > 0 && ui('.mask.b').offsetHeight > 0); A.reset();
  A.set('cursor', 'black'); ok('large cursor', /svg/.test(cs('t-card').cursor)); A.reset();
  A.set('magnifier', true); $('t-card').dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 200, clientY: 200 })); ok('magnifier', /Hamilton/.test(ui('.lens').textContent) && !ui('.lens').hidden); A.reset();
  ['hover', 'focus'].forEach(function (k) { A.set(k, true); ok(k + ' class', document.documentElement.classList.contains('aw-' + k)); }); A.reset();

  A.setProfile('keyboard', true); ok('linked profiles', A.get().keys && A.get().announce);
  document.activeElement.blur(); press('h'); ok('H jumps to first heading', document.activeElement === $('t-h1'), document.activeElement.id);
  press('h', document.activeElement); ok('H moves on', document.activeElement.textContent === 'Bearings', document.activeElement.textContent);
  press('H', document.activeElement, { shiftKey: true }); ok('Shift+H goes back', document.activeElement === $('t-h1'));
  $('t-input').focus(); press('h', $('t-input')); ok('shortcuts ignored while typing', document.activeElement === $('t-input'));
  A.setProfile('keyboard', false); ok('linked profiles off', !A.get().keys && !A.get().announce);
  ['seizure', 'vision', 'adhd', 'cognitive', 'older'].forEach(function (p) { var d = JSON.stringify(A.get()); A.setProfile(p, true); var on = JSON.stringify(A.get()) !== d; A.setProfile(p, false); ok('profile ' + p, on && JSON.stringify(A.get()) === d); });
  A.setProfile('vision', true); A.set('fontSize', 0); ok('a visitor choice overrides a profile', A.get().fontSize === 0 && A.get().readableFont); A.reset();

  ok('fix: link name', $('t-social').getAttribute('aria-label') === 'LinkedIn'); ok('fix: field label', $('t-input').getAttribute('aria-label') === 'Your email');
  ok('fix: main landmark', $('content').getAttribute('role') === 'main'); ok('fix: zoom allowed', !/scalable|maximum/.test(document.querySelector('meta[name=viewport]').content));
  press('Enter', $('t-click')); ok('fix: clickable div works by keyboard', $('t-click').dataset.hit === '1' && $('t-click').tabIndex === 0);
  ok('missing alt reported, not guessed', !$('t-noalt').hasAttribute('alt') && A.report().needsAttention.some(function (n) { return n.element === $('t-noalt'); }));

  var bar = document.createElement('div'); bar.style.cssText = 'position:fixed;inset:auto 0 0 0;height:200px;z-index:9999;background:#fff'; document.body.appendChild(bar);
  var lr = ui('.launch').getBoundingClientRect(); ok('button stays above a page banner', document.elementFromPoint(lr.left + lr.width / 2, lr.top + lr.height / 2) === host()); bar.remove();
  var both = [host(), document.querySelector('[data-access-widget=skip]')], tall = document.documentElement.scrollHeight;
  var kids = both.map(function (n) { var c = n.shadowRoot.querySelector('.ui'); c.style.display = 'none'; return c; }), bare = document.documentElement.scrollHeight;
  kids.forEach(function (c) { c.style.display = ''; });
  ok('widget adds no height to the page', tall === bare && host().offsetHeight === 0, tall + ' vs ' + bare);
  ui('.launch').click(); ok('panel opens and takes focus', !ui('.panel').hidden && host().shadowRoot.activeElement.id === 'aw-title');
  key('contrast_dark').click(); ok('tile pressed state', key('contrast_dark').getAttribute('aria-pressed') === 'true'); key('contrast_dark').click(); ok('tile switches off', A.get().contrast === '');
  key('fontSize-up').click(); ok('stepper', A.get().fontSize === 10 && ui('.step:nth-of-type(2) output').textContent === '+10%', ui('.step:nth-of-type(2) output').textContent);
  ok('settings saved', JSON.parse(localStorage.getItem('access-widget')).own.fontSize === 10); A.reset();
  ok('useful links filled', ui('#aw-links').options.length === 4, ui('#aw-links').options.length);
  key('statement').click(); ok('statement', /Northfield Supply/.test(ui('dialog').textContent) && /does not replace/.test(ui('dialog').textContent)); ok('statement contact page', !!ui('dialog').querySelector('a[href="/demo.html#contact"]')); ui('dialog').close(); await wait(50);
  key('readMode').click(); var rd = ui('dialog.read'); ok('reading view', /Bearings/.test(rd.textContent) && !/LinkedIn|Send/.test(rd.textContent) && !rd.querySelector('[onclick],script,style'), rd.textContent); rd.close(); await wait(50);
  document.documentElement.lang = 'fr'; await wait(50); ok('follows page language', ui('#aw-title').textContent === 'Options d’accessibilité' && !ui('.panel').hidden); document.documentElement.lang = 'en'; await wait(50);
  key('hide').click(); key('confirm-hide').click(); ok('hide button', ui('.launch').hidden && ui('.panel').hidden);
  press('A', document.body, { altKey: true, shiftKey: true, code: 'KeyA' }); ok('Alt+Shift+A brings it back', !ui('.panel').hidden);
  press('Escape', ui('#aw-title')); ok('Escape closes', ui('.panel').hidden && !ui('.launch').hidden);

  $('t-link').focus(); A.open(); press('Escape', ui('#aw-title')); ok('focus returns to where the visitor was', document.activeElement === $('t-link'), document.activeElement.outerHTML);
  A.reset(); document.activeElement.blur(); $('t-h1').removeAttribute('tabindex'); await wait(700);
  var after = snap(), diff = after.map(function (v, i) { return v === before[i] ? null : i + ': ' + before[i] + '  ->  ' + v; }).filter(Boolean);
  ok('reset restores the page exactly', !diff.length && before.length === after.length, diff.slice(0, 2).join('\n'));
  ok('no leftover classes on <html>', !document.documentElement.className, document.documentElement.className);
  window.testResults = out;
  var bad = out.filter(function (r) { return !r.pass; });
  console.log('Access Widget tests: ' + (out.length - bad.length) + ' passed, ' + bad.length + ' failed', bad);
})().catch(function (e) { window.testResults = [{ name: 'crashed', pass: false, got: e.stack }]; console.error(e); });
