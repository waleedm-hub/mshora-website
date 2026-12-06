(function () {
  'use strict';

  var html = document.documentElement;
  var LANG_KEY = 'mshora-lang';
  var titles = {
    ar: 'شركة عنوان المشورة للمحاماة | محامون ومستشارون قانونيون',
    en: 'Onwan Almashora Law Firm | Attorneys & Legal Counsel'
  };

  /* ---------- language ---------- */
  function setLang(lang) {
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = titles[lang];
    document.querySelectorAll('option[data-ar]').forEach(function (o) {
      o.textContent = o.getAttribute('data-' + lang);
    });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
  var fromUrl = new URLSearchParams(location.search).get('lang');
  setLang(fromUrl === 'en' || fromUrl === 'ar' ? fromUrl : (saved || 'ar'));
  document.getElementById('langToggle').addEventListener('click', function () {
    setLang(html.lang === 'ar' ? 'en' : 'ar');
  });

  /* ---------- header / back-to-top ---------- */
  var header = document.querySelector('.site-header');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    toTop.classList.toggle('show', y > window.innerHeight);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  document.getElementById('menuBtn').addEventListener('click', function () {
    document.body.classList.toggle('menu-open');
  });
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
  });

  /* ---------- active nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var hasIO = 'IntersectionObserver' in window;
  if (hasIO) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) navObs.observe(s); });
  }

  /* ---------- counters ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null, dur = 1800;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- reveal ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');
  var counters = document.querySelectorAll('[data-count]');
  if (hasIO && !reduce) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { obs.observe(el); });

    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        animateCount(e.target);
        cObs.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- services tabs ---------- */
  var svcBtns = document.querySelectorAll('.svc-list button');
  svcBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-svc');
      svcBtns.forEach(function (b) { b.classList.toggle('on', b === btn); });
      document.querySelectorAll('.svc-panel').forEach(function (p) {
        p.classList.toggle('on', p.getAttribute('data-panel') === id);
      });
      if (window.innerWidth <= 980) {
        var panel = document.querySelector('.svc-panel.on');
        if (panel) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- client tabs ---------- */
  document.querySelectorAll('.tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b === btn); });
      document.querySelectorAll('.board').forEach(function (b) {
        b.classList.toggle('on', b.id === 'board-' + btn.getAttribute('data-board'));
        b.classList.add('in');
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img');
  function closeLb() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  document.querySelectorAll('.gallery figure').forEach(function (f) {
    f.addEventListener('click', function () {
      var img = f.querySelector('img');
      lbImg.src = img.src; lbImg.alt = img.alt;
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    });
  });
  lb.addEventListener('click', function (e) { if (e.target !== lbImg) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeLb(); document.body.classList.remove('menu-open'); }
  });

  /* ---------- contact form (opens the visitor's mail app) ---------- */
  var form = document.getElementById('contactForm');
  var msg = document.getElementById('formMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ar = html.lang === 'ar';
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    if (!name || !phone) {
      msg.textContent = ar ? 'فضلاً أدخل الاسم ورقم الجوال.' : 'Please enter your name and mobile number.';
      return;
    }
    var subject = (ar ? 'طلب استشارة — ' : 'Consultation request — ') + form.service.value;
    var body = [
      (ar ? 'الاسم: ' : 'Name: ') + name,
      (ar ? 'الجوال: ' : 'Mobile: ') + phone,
      (ar ? 'البريد: ' : 'E-mail: ') + form.email.value.trim(),
      (ar ? 'صفة العميل: ' : 'Client type: ') + form.type.value,
      (ar ? 'الخدمة: ' : 'Service: ') + form.service.value,
      (ar ? 'نوع الطلب: ' : 'Request type: ') + form.req.value,
      (ar ? 'طريقة الاستشارة: ' : 'Consultation mode: ') + modeLabels[form.mode.value][ar ? 'ar' : 'en'],
      '',
      form.message.value.trim()
    ].join('\n');
    window.location.href = 'mailto:info@mshora.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    msg.textContent = ar ? 'شكراً لكم — سيُفتح بريدكم لإرسال الطلب إلى فريقنا.' : 'Thank you — your mail app will open to send the request to our team.';
  });

  /* ---------- consultation mode cards ---------- */
  var modeInput = document.getElementById('f-mode');
  var modeLabels = {
    office: { ar: 'في المقر', en: 'In person' },
    phone: { ar: 'اتصال هاتفي', en: 'By phone' },
    video: { ar: 'اجتماع مرئي', en: 'Video meeting' }
  };
  document.querySelectorAll('.mode').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.mode').forEach(function (b) { b.classList.toggle('on', b === btn); });
      modeInput.value = btn.getAttribute('data-mode');
    });
  });

  /* ---------- deep links that preselect things ---------- */
  document.querySelectorAll('[data-prefill="invest"]').forEach(function (a) {
    a.addEventListener('click', function () { document.getElementById('f-req').selectedIndex = 3; });
  });
  document.querySelectorAll('[data-svc-go]').forEach(function (a) {
    a.addEventListener('click', function () {
      var btn = document.querySelector('.svc-list button[data-svc="' + a.getAttribute('data-svc-go') + '"]');
      if (btn) btn.click();
    });
  });

  /* ---------- newsletter (opens mail app) ---------- */
  var nl = document.getElementById('nlForm');
  nl.addEventListener('submit', function (e) {
    e.preventDefault();
    var ar = html.lang === 'ar';
    var email = nl.email.value.trim();
    var out = document.getElementById('nlMsg');
    if (!/^\S+@\S+\.\S+$/.test(email)) { out.textContent = ar ? 'فضلاً أدخل بريداً إلكترونياً صحيحاً.' : 'Please enter a valid e-mail.'; return; }
    var topics = Array.prototype.slice.call(nl.querySelectorAll('input[name="topic"]:checked')).map(function (i) { return i.value; });
    var body = (ar ? 'أرغب في الاشتراك في النشرة القانونية.\nالبريد: ' : 'Please subscribe me to the legal bulletin.\nE-mail: ') + email +
      (topics.length ? (ar ? '\nالمجالات: ' : '\nTopics: ') + topics.join('، ') : '');
    window.location.href = 'mailto:info@mshora.com?subject=' + encodeURIComponent(ar ? 'اشتراك في النشرة القانونية' : 'Legal bulletin subscription') + '&body=' + encodeURIComponent(body);
    out.textContent = ar ? 'شكراً — سيُفتح بريدكم لإتمام الاشتراك.' : 'Thank you — your mail app will open to complete the subscription.';
  });

  /* ---------- WhatsApp: set the firm's WhatsApp number (international format, digits only) to enable ---------- */
  var WHATSAPP = '966920006294';
  var wa = document.getElementById('waFloat');
  function updateWa() {
    if (!WHATSAPP) return;
    var t = html.lang === 'ar' ? 'السلام عليكم، أرغب في استشارة قانونية.' : 'Hello, I would like a legal consultation.';
    wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(t);
    wa.hidden = false;
  }
  updateWa();
  document.getElementById('langToggle').addEventListener('click', updateWa);

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
