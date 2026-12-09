/* PLABS demo guide — renders the 6-point brief panel from window.PL_GUIDE.
   No dependencies. Everything it writes stays inside .plg-* elements. */
(function () {
  'use strict';
  var G = window.PL_GUIDE;
  if (!G) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function list(arr, cls) {
    if (!arr || !arr.length) return '';
    return '<ul class="' + (cls || '') + '">' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }
  function tags(arr) {
    if (!arr || !arr.length) return '';
    return '<div class="plg-tags">' + arr.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>';
  }

  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'plg-fab';
  fab.id = 'plgFab';
  fab.setAttribute('aria-haspopup', 'dialog');
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'plgPanel');
  fab.innerHTML = '<span class="plg-dot" aria-hidden="true"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg> 데모 안내';

  var ov = document.createElement('div');
  ov.className = 'plg-ov';
  ov.id = 'plgOverlay';

  var panel = document.createElement('div');
  panel.className = 'plg-panel';
  panel.id = 'plgPanel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'plgTitle');
  panel.setAttribute('aria-hidden', 'true');

  var steps = G.try || [];
  var howto = G.howto || [];

  panel.innerHTML =
    '<div class="plg-head">' +
      '<p class="plg-kicker">PLABS 제작 샘플 · 데모 안내</p>' +
      '<h2 id="plgTitle">' + esc(G.title || '데모 안내') + '</h2>' +
      '<p>' + esc(G.sub || '') + '</p>' +
      '<button type="button" class="plg-x" id="plgClose" aria-label="데모 안내 닫기">×</button>' +
    '</div>' +
    '<div class="plg-body">' +
      '<section class="plg-sec"><h3><span class="plg-no">01</span>해결하는 업무 문제</h3><p>' + esc(G.problem || '') + '</p></section>' +
      '<section class="plg-sec"><h3><span class="plg-no">02</span>주요 개발 기능</h3>' + list(G.features) + '</section>' +
      '<section class="plg-sec try"><h3><span class="plg-no">03</span>이 화면에서 직접 해 보세요</h3>' + list(steps) + '</section>' +
      '<section class="plg-sec"><h3><span class="plg-no">04</span>사용 방법 · 납품 후 운영</h3>' + list(howto) + '</section>' +
      '<section class="plg-sec"><h3><span class="plg-no">05</span>적용 가능한 업종</h3>' + tags(G.industries) + '</section>' +
      '<section class="plg-sec"><h3><span class="plg-no">06</span>맞춤 개발 범위</h3><p>' + esc(G.scope || '') + '</p>' +
        (G.price ? '<div class="plg-price">' + G.price + '</div>' : '') +
      '</section>' +
    '</div>' +
    '<div class="plg-foot">' +
      '<p class="plg-note">' + esc(G.note || '이 데모는 플랩스가 직접 제작한 샘플입니다. 실제 고객 납품 사례가 아니며, 화면의 회사·인물·수치는 모두 가상입니다.') + '</p>' +
      '<div class="plg-cta">' +
        '<a class="plg-primary" href="https://plabs-official.github.io/#direct-inquiry" target="_blank" rel="noopener">맞춤 제작 문의</a>' +
        '<a class="plg-ghost" href="https://kmong.com/@Plabs" target="_blank" rel="noopener">크몽 견적 보기</a>' +
      '</div>' +
    '</div>';

  document.body.appendChild(fab);
  document.body.appendChild(ov);
  document.body.appendChild(panel);

  var lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    panel.classList.add('on'); ov.classList.add('on');
    panel.setAttribute('aria-hidden', 'false');
    fab.setAttribute('aria-expanded', 'true');
    document.body.classList.add('plg-lock');
    var c = document.getElementById('plgClose');
    if (c) setTimeout(function () { c.focus(); }, 60);
  }
  function close() {
    panel.classList.remove('on'); ov.classList.remove('on');
    panel.setAttribute('aria-hidden', 'true');
    fab.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('plg-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (location.hash === '#demo-guide') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
  }
  /* 데모 페이지에 고정 하단 바가 있으면 그 위로 올린다 */
  function placeFab() {
    if (G.fabOffset && window.matchMedia('(max-width:680px)').matches) {
      fab.style.bottom = 'calc(' + G.fabOffset + 'px + env(safe-area-inset-bottom))';
    } else {
      fab.style.bottom = '';
    }
  }
  placeFab();
  window.addEventListener('resize', placeFab);

  fab.addEventListener('click', open);
  ov.addEventListener('click', close);
  document.getElementById('plgClose').addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('on')) close();
    if (e.key === 'Tab' && panel.classList.contains('on')) {
      var f = panel.querySelectorAll('button, a[href]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  function fromHash() {
    if (location.hash === '#demo-guide') open();
  }
  window.addEventListener('hashchange', function () {
    if (location.hash === '#demo-guide') open();
  });
  fromHash();
})();
