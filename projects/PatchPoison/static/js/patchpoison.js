/* PatchPoison project page: "More Research" menu, before/after slider, tabs, lightbox, BibTeX copy. */
(function () {
  'use strict';

  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  /* ---------- "More Research" menu: close on an outside click or Escape ---------- */
  var more = document.querySelector('.nav-more');
  if (more) {
    document.addEventListener('click', function (e) {
      if (more.open && !more.contains(e.target)) more.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && more.open) {
        more.open = false;
        more.querySelector('summary').focus();
      }
    });
  }

  /* ---------- before/after comparison with scene picker ---------- */
  var compare = document.getElementById('compare');
  if (compare) {
    var base = compare.getAttribute('data-base') || 'static/images/compare/';
    var ba = compare.querySelector('.ba');
    var before = compare.querySelector('.ba-before');
    var after = compare.querySelector('.ba-after');
    var handle = compare.querySelector('.ba-handle');
    var buttons = compare.querySelectorAll('.scene-btn');
    var rows = compare.querySelectorAll('tr[data-scene]');
    var pos = 50;
    var dragging = false;

    var setPos = function (p) {
      pos = Math.max(0, Math.min(100, p));
      ba.style.setProperty('--pos', pos + '%');
      handle.setAttribute('aria-valuenow', String(Math.round(pos)));
      handle.setAttribute('aria-valuetext', Math.round(pos) + '% clean, ' + (100 - Math.round(pos)) + '% PatchPoison');
    };
    var fromPointer = function (e) {
      var r = ba.getBoundingClientRect();
      if (r.width > 0) setPos((e.clientX - r.left) / r.width * 100);
    };

    ba.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      try { ba.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      fromPointer(e);
      if (e.pointerType === 'mouse') e.preventDefault();   // no text selection or image drag
    });
    ba.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
    var stop = function () { dragging = false; };
    ba.addEventListener('pointerup', stop);
    ba.addEventListener('pointercancel', stop);
    ba.addEventListener('lostpointercapture', stop);

    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setPos(pos - step);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setPos(pos + step);
      else if (e.key === 'PageDown') setPos(pos - 10);
      else if (e.key === 'PageUp') setPos(pos + 10);
      else if (e.key === 'Home') setPos(0);
      else if (e.key === 'End') setPos(100);
      else return;
      e.preventDefault();
    });

    var show = function (scene) {
      before.src = base + scene + '_clean.jpg';
      before.alt = scene + ': 3DGS trained on clean images';
      after.src = base + scene + '_poisoned.jpg';
      after.alt = scene + ': 3DGS trained on PatchPoison images';
      each(buttons, function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-scene') === scene));
      });
      each(rows, function (r) {
        r.classList.toggle('is-active', r.getAttribute('data-scene') === scene);
      });
    };
    each(buttons, function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-scene')); });
    });
    each(rows, function (r) {
      r.addEventListener('click', function () { show(r.getAttribute('data-scene')); });
    });
    setPos(50);
  }

  /* ---------- tabs (results tables) ---------- */
  each(document.querySelectorAll('[data-tabs]'), function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var select = function (i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length;
        var j = e.key === 'ArrowRight' ? (i + 1) % n
          : e.key === 'ArrowLeft' ? (i - 1 + n) % n
          : e.key === 'Home' ? 0
          : e.key === 'End' ? n - 1
          : -1;
        if (j < 0) return;
        e.preventDefault();
        select(j, true);
      });
    });
    box.classList.add('is-ready');
    select(0);
  });

  /* ---------- lightbox for figures ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var lastFocus = null;
    var openLb = function (img) {
      lastFocus = document.activeElement;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightbox.querySelector('.lightbox-close').focus();
    };
    var closeLb = function () {
      lightbox.hidden = true;
      lbImg.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    document.addEventListener('click', function (e) {
      var img = e.target.closest('img[data-zoom]');
      if (img) openLb(img);
    });
    document.addEventListener('keydown', function (e) {
      var img = e.target.closest && e.target.closest('img[data-zoom]');
      if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLb(img); }
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'Tab') { e.preventDefault(); lightbox.querySelector('.lightbox-close').focus(); }   // keep focus in the dialog
    });
    lightbox.addEventListener('click', closeLb);
  }

  /* ---------- copy BibTeX ---------- */
  var copyBtn = document.querySelector('.copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var code = document.getElementById(copyBtn.getAttribute('data-target'));
      var text = code ? code.textContent : '';
      var done = function () {
        copyBtn.textContent = 'Copied!';
        copyBtn.classList.add('done');
        setTimeout(function () { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('done'); }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
    document.body.removeChild(ta);
  }
})();
