(function () {
  'use strict';

  /* ---------- sticky header ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '收起菜单' : '展开菜单');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  /* ---------- real downloads ---------- */
  var labels = {
    'hero-exe': 'Windows EXE 轻量版',
    'bottom-exe': 'Windows EXE 轻量版',
    'card-exe': 'Windows EXE 轻量版',
    'card-jar': '通用 JAR 版'
  };
  document.querySelectorAll('a[download]').forEach(function (link) {
    var key = link.getAttribute('data-track');
    if (!key) return;
    link.addEventListener('click', function () {
      showToast('已开始下载 ' + labels[key] + ' · 若浏览器未响应，请右键选择「链接另存为」');
    });
  });

  /* ---------- platform hint ---------- */
  var hint = document.getElementById('platformHint');
  var ua = navigator.userAgent || '';
  // 只在明确识别出非 Windows 平台时提示，避免无头浏览器 / 精简 UA 误报
  var nonWindows = /Mac OS X|Macintosh|Linux|Android|iPhone|iPad|CrOS/i.test(ua)
    && !/Windows NT/i.test(ua);
  if (hint && nonWindows && !/iPad|iPhone|Android/i.test(ua)) {
    hint.hidden = false;
  }

  /* ---------- theme preview tabs ---------- */
  var themeButtons = document.querySelectorAll('.theme-btn');
  var themeImages = document.querySelectorAll('.preview-img');
  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var theme = btn.getAttribute('data-theme');
      themeButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      themeImages.forEach(function (img) {
        img.classList.toggle('is-active', img.getAttribute('data-theme-img') === theme);
      });
    });
  });

  /* ---------- copy checksum ---------- */
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy'));
      if (!target) return;
      var value = target.textContent.trim();
      var done = function () {
        btn.textContent = '已复制';
        btn.classList.add('copied');
        showToast('SHA-256 已复制到剪贴板');
        setTimeout(function () {
          btn.textContent = '复制';
          btn.classList.remove('copied');
        }, 2200);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); }
        catch (err) { showToast('复制失败，请手动选中校验值'); }
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- reveal on scroll ---------- */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 70 + 'ms';
      observer.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- active nav link ---------- */
  var sections = ['features', 'preview', 'download', 'faq'];
  var links = {};
  sections.forEach(function (id) {
    var a = document.querySelector('.nav-links a[href="#' + id + '"]');
    if (a) links[id] = a;
  });
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = links[entry.target.id];
        if (a && entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          a.classList.add('active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }
})();
