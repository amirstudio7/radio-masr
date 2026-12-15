/* راديو مصر — app */
(function () {
  'use strict';

  var STATIONS = (window.STATIONS || []).slice();
  var CATEGORIES = window.CATEGORIES || [];

  /* لينك واتساب المطور — بيتحط هنا زي ما هو، وبيظهر في خانة "معلومات المطور" بس.
     طالما فاضي، الزرار بيظهر كخانة "قريبًا" من غير لينك. */
  var WA_LINK = 'https://wa.me/201108932566?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C+%D8%AC%D8%A7%D9%8A+%D9%85%D9%86+%D9%85%D9%88%D9%82%D8%B9+%D8%B1%D8%A7%D8%AF%D9%8A%D9%88+%D9%85%D8%B5%D8%B1.';

  var audio = document.getElementById('audio');

  var els = {
    clock: document.getElementById('clock'),
    date: document.getElementById('date'),
    hijri: document.getElementById('hijri'),
    wCity: document.getElementById('wCity'),
    wTemp: document.getElementById('wTemp'),
    wDesc: document.getElementById('wDesc'),
    wIcon: document.getElementById('wIcon'),
    wExtra: document.getElementById('wExtra'),
    weatherBtn: document.getElementById('weatherBtn'),
    nowName: document.getElementById('nowName'),
    nowMeta: document.getElementById('nowMeta'),
    nowArt: document.getElementById('nowArt'),
    onAir: document.getElementById('onAir'),
    playBtn: document.getElementById('playBtn'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    vol: document.getElementById('vol'),
    volLabel: document.getElementById('volLabel'),
    volMute: document.getElementById('volMute'),
    sleepChip: document.getElementById('sleepChip'),
    sleepChips: document.getElementById('sleepChips'),
    sleepState: document.getElementById('sleepState'),
    settingsBtn: document.getElementById('settingsBtn'),
    settingsSheet: document.getElementById('settingsSheet'),
    settingsPanel: document.getElementById('settingsPanel'),
    settingsClose: document.getElementById('settingsClose'),
    cityChips: document.getElementById('cityChips'),
    installState: document.getElementById('installState'),
    installAction: document.getElementById('installAction'),
    installCard: document.getElementById('installCard'),
    installYes: document.getElementById('installYes'),
    installNo: document.getElementById('installNo'),
    dialNeedle: document.getElementById('dialNeedle'),
    dialScale: document.getElementById('dialScale'),
    dial: document.getElementById('dial'),
    grid: document.getElementById('grid'),
    chips: document.getElementById('chips'),
    search: document.getElementById('search'),
    count: document.getElementById('count'),
    empty: document.getElementById('empty'),
    viz: document.getElementById('viz'),
    toast: document.getElementById('toast'),
    waLink: document.getElementById('waLink')
  };

  var state = {
    filter: 'all',
    query: '',
    current: -1,
    playing: false,
    favorites: read('re-favs', []),
    volume: read('re-vol', 0.8),
    muted: read('re-muted', false),
    city: read('re-city', 0)
  };

  var CITIES = [
    { name: 'القاهرة',     lat: 30.0444, lon: 31.2357 },
    { name: 'الإسكندرية',  lat: 31.2001, lon: 29.9187 },
    { name: 'الجيزة',      lat: 30.0131, lon: 31.2089 },
    { name: 'المنصورة',    lat: 31.0409, lon: 31.3785 },
    { name: 'بورسعيد',     lat: 31.2653, lon: 32.3019 },
    { name: 'أسوان',       lat: 24.0889, lon: 32.8998 }
  ];

  /* ألوان الخلفيات البديلة لكل تصنيف */
  var CAT_HUE = { music: 32, classics: 12, quran: 150, drama: 282, community: 196 };

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function initials(name) {
    var clean = String(name || '').replace(/[^\u0600-\u06FFA-Za-z0-9 ]/g, ' ').trim();
    if (!clean) return '♪';
    return clean.charAt(0);
  }
  function hueFor(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
    return h;
  }
  function tintFor(s) {
    var base = CAT_HUE[s.cat] !== undefined ? CAT_HUE[s.cat] : 32;
    return (base + (hueFor(s.id) % 17) - 8 + 360) % 360;
  }
  function catLabel(id) {
    var found = CATEGORIES.filter(function (c) { return c.id === id; })[0];
    return found ? found.label : '';
  }

  /* ---------- غلاف المحطة (لوجو أو بديل مصمم) ---------- */
  function placeholderArt(s) {
    var ph = document.createElement('span');
    ph.className = 'art-ph';
    ph.style.setProperty('--h', String(tintFor(s)));
    var ini = document.createElement('span');
    ini.className = 'art-initial';
    ini.textContent = initials(s.name);
    ph.appendChild(ini);
    return ph;
  }

  function fillArt(host, s) {
    var keep = host.querySelector('.ring');
    Array.prototype.slice.call(host.children).forEach(function (c) {
      if (c !== keep) host.removeChild(c);
    });
    var node;
    if (s && s.logo) {
      var img = document.createElement('img');
      img.src = s.logo;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () {
        if (img.parentNode === host) host.replaceChild(placeholderArt(s), img);
      });
      node = img;
    } else {
      node = placeholderArt(s || { id: 'radio', name: '♪', cat: 'music' });
    }
    host.insertBefore(node, keep || null);
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 3800);
  }

  /* ---------- الساعة والتاريخ ---------- */
  var timeFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
  });
  var dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  var hijriFmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
    timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric'
  });

  function tickClock() {
    var now = new Date();
    els.clock.textContent = timeFmt.format(now);
    els.date.textContent = dateFmt.format(now);
    try { els.hijri.textContent = hijriFmt.format(now); } catch (e) { els.hijri.textContent = ''; }
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- الجو ---------- */
  var WEATHER = {
    0: ['صافي', '☀️'], 1: ['صافي إلى حد ما', '🌤️'], 2: ['غيوم متفرقة', '⛅'], 3: ['غائم', '☁️'],
    45: ['شبورة', '🌫️'], 48: ['شبورة متجمدة', '🌫️'],
    51: ['رذاذ خفيف', '🌦️'], 53: ['رذاذ', '🌦️'], 55: ['رذاذ كثيف', '🌦️'],
    56: ['رذاذ متجمد', '🌧️'], 57: ['رذاذ متجمد', '🌧️'],
    61: ['مطر خفيف', '🌦️'], 63: ['مطر', '🌧️'], 65: ['مطر غزير', '🌧️'],
    66: ['مطر متجمد', '🌧️'], 67: ['مطر متجمد', '🌧️'],
    71: ['ثلج خفيف', '🌨️'], 73: ['ثلج', '🌨️'], 75: ['ثلج كثيف', '🌨️'],
    80: ['زخات مطر', '🌦️'], 81: ['زخات مطر', '🌧️'], 82: ['زخات غزيرة', '⛈️'],
    95: ['عاصفة رعدية', '⛈️'], 96: ['رعد وحَبَّات برد', '⛈️'], 99: ['رعد وحَبَّات برد', '⛈️']
  };

  function currentCity() { return CITIES[state.city] || CITIES[0]; }

  function loadWeather() {
    var c = currentCity();
    els.wCity.textContent = c.name;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Africa%2FCairo';
    fetch(url, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('weather'); return r.json(); })
      .then(function (data) {
        var cur = data && data.current;
        if (!cur) throw new Error('weather');
        var w = WEATHER[cur.weather_code] || ['—', '🌡️'];
        els.wTemp.textContent = Math.round(cur.temperature_2m);
        els.wIcon.textContent = w[1];
        els.wDesc.textContent = w[0];
        els.wExtra.textContent = 'محسوس ' + Math.round(cur.apparent_temperature) + '° · رطوبة ' + Math.round(cur.relative_humidity_2m) + '٪';
      })
      .catch(function () {
        els.wDesc.textContent = 'الجو مش متاح دلوقتي';
        els.wExtra.textContent = '';
      });
  }
  loadWeather();
  setInterval(loadWeather, 10 * 60 * 1000);

  els.weatherBtn.addEventListener('click', function () {
    openSettings('city');
  });

  /* ---------- مؤشر التردد ---------- */
  (function buildDial() {
    var min = 88, max = 108;
    for (var f = min; f <= max; f += 2) {
      var s = document.createElement('span');
      s.textContent = f;
      s.style.insetInlineStart = (4 + (f - min) / (max - min) * 92) + '%';
      els.dialScale.appendChild(s);
    }
  })();

  function moveNeedle(index) {
    var n = STATIONS.length;
    if (!n || index < 0) return;
    var pct = 3 + (index / Math.max(1, n - 1)) * 94;
    els.dialNeedle.style.insetInlineStart = pct + '%';
  }

  /* ---------- الرسم البياني للصوت ---------- */
  var vizCtx = els.viz.getContext('2d');
  var bars = 44;
  var levels = new Array(bars).fill(0.08);
  var t = 0;

  function drawViz() {
    var dpr = window.devicePixelRatio || 1;
    var w = els.viz.clientWidth || 600;
    var h = 106;
    if (els.viz.width !== Math.round(w * dpr) || els.viz.height !== Math.round(h * dpr)) {
      els.viz.width = Math.round(w * dpr);
      els.viz.height = Math.round(h * dpr);
    }
    vizCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vizCtx.clearRect(0, 0, w, h);

    var bw = w / bars;
    var energy = state.playing ? 1 : 0.4;
    t += 0.045;
    for (var i = 0; i < bars; i++) {
      var wave = Math.sin(t * 1.6 + i * 0.42) * 0.5 + 0.5;
      var wave2 = Math.sin(t * 0.9 + i * 0.17) * 0.5 + 0.5;
      var target = (0.12 + wave * wave2 * 0.88) * energy;
      levels[i] += (target - levels[i]) * 0.28;
      var bh = Math.max(3, levels[i] * (h - 10));
      var x = i * bw + bw * 0.18;
      var y = h - bh;
      var g = vizCtx.createLinearGradient(0, y, 0, h);
      g.addColorStop(0, 'rgba(255,226,175,.96)');
      g.addColorStop(0.55, 'rgba(233,177,84,.86)');
      g.addColorStop(1, 'rgba(148,96,28,.26)');
      vizCtx.fillStyle = g;
      var r = Math.min(bw * 0.3, 3);
      roundRect(vizCtx, x, y, Math.max(2, bw * 0.64), bh, r);
      vizCtx.fill();
    }
    requestAnimationFrame(drawViz);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  requestAnimationFrame(drawViz);

  /* ---------- الصوت: سلايدر بيتبع الصباع على طول ---------- */
  function applyVolume() {
    audio.volume = state.muted ? 0 : state.volume;
    var pct = Math.round(state.volume * 100);
    els.vol.value = String(pct);
    els.vol.style.setProperty('--v', pct + '%');
    els.volLabel.textContent = state.muted ? 'كتم' : pct + '٪';
    els.volMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    els.volMute.title = state.muted ? 'إلغاء الكتم' : 'كتم الصوت';
    els.volMute.setAttribute('aria-label', state.muted ? 'إلغاء الكتم' : 'كتم الصوت');
    document.body.classList.toggle('muted', state.muted);
  }
  applyVolume();

  els.vol.addEventListener('input', function () {
    state.volume = Number(els.vol.value) / 100;
    if (state.volume > 0 && state.muted) state.muted = false;
    applyVolume();
  });
  els.vol.addEventListener('change', function () {
    save('re-vol', state.volume);
    save('re-muted', state.muted);
  });
  els.volMute.addEventListener('click', function () {
    state.muted = !state.muted;
    if (!state.muted && state.volume === 0) state.volume = 0.5;
    applyVolume();
    save('re-vol', state.volume);
    save('re-muted', state.muted);
  });

  /* ---------- سحب المؤشر ---------- */
  (function dialDrag() {
    var dragging = false;
    function pick(e) {
      var rect = els.dialScale.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var ratio = x / rect.width;
      if (document.dir === 'rtl') ratio = 1 - ratio;
      ratio = Math.min(1, Math.max(0, ratio));
      var idx = Math.round(ratio * (STATIONS.length - 1));
      if (idx !== state.current) play(idx);
    }
    els.dial.addEventListener('pointerdown', function (e) {
      dragging = true; pick(e);
    });
    els.dial.addEventListener('pointermove', function (e) { if (dragging) pick(e); });
    els.dial.addEventListener('pointerup', function () { dragging = false; });
    els.dial.addEventListener('pointercancel', function () { dragging = false; });
  })();

  /* ---------- شبكة المحطات ---------- */
  function visibleStations() {
    var q = state.query.trim().toLowerCase();
    return STATIONS.map(function (s, i) { return { s: s, i: i }; }).filter(function (o) {
      var s = o.s;
      if (state.filter === 'favs') {
        if (state.favorites.indexOf(s.id) === -1) return false;
      } else if (state.filter !== 'all' && s.cat !== state.filter) {
        return false;
      }
      if (!q) return true;
      return (s.name + ' ' + s.sub).toLowerCase().indexOf(q) !== -1;
    });
  }

  function countFor(id) {
    if (id === 'all') return STATIONS.length;
    if (id === 'favs') return state.favorites.length;
    return STATIONS.filter(function (s) { return s.cat === id; }).length;
  }

  function renderChips() {
    els.chips.innerHTML = '';
    var all = CATEGORIES.concat([{ id: 'favs', label: '⭐ المفضلة' }]);
    all.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'chip' + (state.filter === c.id ? ' active' : '');
      var label = document.createElement('span');
      label.textContent = c.label;
      var num = document.createElement('span');
      num.className = 'chip-count';
      num.textContent = countFor(c.id);
      b.appendChild(label);
      b.appendChild(num);
      b.setAttribute('aria-pressed', state.filter === c.id ? 'true' : 'false');
      b.addEventListener('click', function () {
        state.filter = c.id;
        renderChips();
        renderGrid();
      });
      els.chips.appendChild(b);
    });
  }

  function renderGrid() {
    var list = visibleStations();
    els.grid.innerHTML = '';
    els.count.textContent = '(' + list.length + ')';
    els.empty.hidden = list.length > 0;

    list.forEach(function (o) {
      var s = o.s;
      var card = document.createElement('div');
      card.className = 'card' + (o.i === state.current ? ' playing' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.dataset.index = String(o.i);

      var art = document.createElement('span');
      art.className = 'card-art';
      fillArt(art, s);

      var body = document.createElement('span');
      body.className = 'card-body';
      var nm = document.createElement('span');
      nm.className = 'card-name';
      nm.textContent = s.name;
      var meta = document.createElement('span');
      meta.className = 'card-meta';
      var dot = document.createElement('i');
      dot.className = 'cat-dot';
      dot.style.background = 'hsl(' + tintFor(s) + ',64%,58%)';
      var txt = document.createElement('span');
      txt.textContent = (catLabel(s.cat) || s.sub) + (s.bitrate ? ' · ' + s.bitrate + ' kbps' : '');
      txt.style.overflow = 'hidden';
      txt.style.textOverflow = 'ellipsis';
      meta.appendChild(dot);
      meta.appendChild(txt);
      card.title = s.name + ' — ' + s.sub;
      body.appendChild(nm);
      body.appendChild(meta);

      var eq = document.createElement('span');
      eq.className = 'eq';
      eq.innerHTML = '<i></i><i></i><i></i>';

      var fav = document.createElement('button');
      fav.className = 'card-fav' + (state.favorites.indexOf(s.id) !== -1 ? ' on' : '');
      fav.setAttribute('aria-label', 'المفضلة');
      fav.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.8l5.9-.9z"/></svg>';
      fav.addEventListener('click', function (ev) {
        ev.stopPropagation();
        toggleFav(s.id);
      });

      card.appendChild(art);
      card.appendChild(body);
      card.appendChild(eq);
      card.appendChild(fav);
      card.addEventListener('click', function () { play(o.i); });
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); play(o.i); }
      });
      els.grid.appendChild(card);
    });
  }

  function toggleFav(id) {
    var i = state.favorites.indexOf(id);
    if (i === -1) state.favorites.push(id); else state.favorites.splice(i, 1);
    save('re-favs', state.favorites);
    renderChips();
    renderGrid();
  }

  /* ---------- التشغيل ---------- */
  function setLoading(on) {
    document.body.classList.toggle('loading', !!on);
    if (on) els.onAir.innerHTML = '<i></i> جاري توصيل البث';
  }
  function setPlaying(on) {
    state.playing = !!on;
    if (state.playing) els.onAir.innerHTML = '<i></i> بث مباشر';
    else if (state.current !== -1 && !document.body.classList.contains('loading')) els.onAir.innerHTML = '<i></i> اضغط تشغيل';
    document.body.classList.toggle('playing', state.playing);
    els.playBtn.setAttribute('aria-label', state.playing ? 'إيقاف مؤقت' : 'تشغيل');
    if (navigator.mediaSession) {
      navigator.mediaSession.playbackState = state.playing ? 'playing' : 'paused';
    }
  }

  function updateNowPlaying(s) {
    els.nowName.textContent = s.name;
    var label = catLabel(s.cat);
    els.nowMeta.textContent = s.sub + (label ? ' · ' + label : '') + (s.bitrate ? ' · ' + s.bitrate + ' kbps' : '');
    fillArt(els.nowArt, s);
    els.onAir.innerHTML = '<i></i> اضغط تشغيل';
    document.title = s.name + ' — راديو مصر';
    if (navigator.mediaSession && window.MediaMetadata) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: s.sub, album: 'راديو مصر' });
      } catch (e) {}
    }
  }

  var playAttempt = 0;
  function play(index) {
    if (!STATIONS.length) return;
    index = ((index % STATIONS.length) + STATIONS.length) % STATIONS.length;
    var s = STATIONS[index];
    var attempt = ++playAttempt;
    state.current = index;
    save('re-last', s.id);

    updateNowPlaying(s);
    moveNeedle(index);
    setLoading(true);
    setPlaying(false);

    retriedOnce = false;
    audio.pause();
    audio.src = s.url;
    audio.load();
    var p = audio.play();
    if (p && p.catch) {
      p.then(function () {
        if (attempt !== playAttempt) return;
        setLoading(false);
        setPlaying(true);
      }).catch(function (err) {
        if (attempt !== playAttempt || err.name === 'AbortError') return;
        setLoading(false);
        setPlaying(false);
        toast('مش قادر أشغّل «' + s.name + '». جرّب محطة تانية.');
      });
    }
    highlightCards();
  }

  function highlightCards() {
    var cards = els.grid.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle('playing', Number(cards[i].dataset.index) === state.current);
    }
  }

  els.playBtn.addEventListener('click', function () {
    if (state.current === -1 || !audio.getAttribute('src') || audio.error) {
      play(state.current === -1 ? 0 : state.current); return;
    }
    if (audio.paused) {
      setLoading(true);
      var attempt = ++playAttempt;
      var p = audio.play();
      if (p && p.catch) {
        p.then(function () { if (attempt === playAttempt) { setLoading(false); setPlaying(true); } })
         .catch(function (err) {
           if (attempt !== playAttempt || err.name === 'AbortError') return;
           setLoading(false);
           setPlaying(false);
           toast('مش قادر أكمل التشغيل. جرّب محطة تانية.');
         });
      }
    } else {
      audio.pause();
    }
  });

  els.prevBtn.addEventListener('click', function () {
    play(state.current === -1 ? 0 : state.current - 1);
  });
  els.nextBtn.addEventListener('click', function () {
    play(state.current === -1 ? 0 : state.current + 1);
  });

  audio.addEventListener('playing', function () { setLoading(false); setPlaying(true); });
  audio.addEventListener('pause', function () { setPlaying(false); });
  audio.addEventListener('waiting', function () { if (state.current !== -1) setLoading(true); });
  audio.addEventListener('stalled', function () { if (state.current !== -1) setLoading(true); });
  /* لو البث قطع مرة واحدة، بنجرب تاني لوحدنا قبل ما نقول للمستخدم إنها واقفة */
  var retriedOnce = false;
  audio.addEventListener('error', function () {
    if (state.current === -1) return;
    var s = STATIONS[state.current];
    if (!retriedOnce) {
      retriedOnce = true;
      setLoading(true);
      setTimeout(function () {
        if (state.current === -1 || STATIONS[state.current] !== s) return;
        audio.load();
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      }, 2200);
      return;
    }
    setLoading(false);
    setPlaying(false);
    toast('«' + s.name + '» واقفة دلوقتي. جرّب محطة تانية.');
  });

  if (navigator.mediaSession && navigator.mediaSession.setActionHandler) {
    try {
      navigator.mediaSession.setActionHandler('play', function () { els.playBtn.click(); });
      navigator.mediaSession.setActionHandler('pause', function () { els.playBtn.click(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { els.prevBtn.click(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { els.nextBtn.click(); });
    } catch (e) {}
  }

  /* ---------- البحث ---------- */
  els.search.addEventListener('input', function () {
    state.query = els.search.value;
    renderGrid();
  });

  /* ---------- الكيبورد ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (settingsOpen) return;
    if (e.code === 'Space') { e.preventDefault(); els.playBtn.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); els.prevBtn.click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); els.nextBtn.click(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); state.muted = false; state.volume = Math.min(1, state.volume + 0.05); applyVolume(); save('re-vol', state.volume); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); state.volume = Math.max(0, state.volume - 0.05); applyVolume(); save('re-vol', state.volume); }
  });

  /* ---------- خانة التواصل (واتساب) في معلومات المطور ---------- */
  (function wireDevContact() {
    if (!els.waLink) return;
    if (WA_LINK) {
      els.waLink.href = WA_LINK;
      els.waLink.hidden = false;
      els.waLink.classList.remove('is-pending');
      els.waLink.setAttribute('aria-label', 'تواصل مع المطور على واتساب');
      els.waLink.title = 'تواصل مع المطور على واتساب';
    } else {
      els.waLink.removeAttribute('href');
      els.waLink.hidden = true;
      els.waLink.classList.add('is-pending');
      els.waLink.setAttribute('aria-disabled', 'true');
      els.waLink.title = 'رقم التواصل قريبًا';
    }
  })();

  /* ---------- مؤقت النوم ---------- */
  var SLEEP_OPTIONS = [0, 15, 30, 60, 90];
  var sleepMinutes = 0;
  var sleepEnd = 0;

  function clockLeft(ms) {
    var left = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(left / 60);
    var s = left % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function setSleep(min) {
    sleepMinutes = min || 0;
    sleepEnd = sleepMinutes ? Date.now() + sleepMinutes * 60000 : 0;
    renderSleep();
  }

  function renderSleep() {
    var on = sleepEnd > 0;
    var active = on ? sleepMinutes : 0;
    if (els.sleepChips) {
      var chips = els.sleepChips.querySelectorAll('.set-chip');
      for (var i = 0; i < chips.length; i++) {
        var isOn = Number(chips[i].dataset.min) === active;
        chips[i].classList.toggle('on', isOn);
        chips[i].setAttribute('aria-pressed', isOn ? 'true' : 'false');
      }
    }
    if (els.sleepState) {
      els.sleepState.textContent = on
        ? 'بيطفي التشغيل بعد ' + clockLeft(sleepEnd - Date.now()) + ' — تقدر تلغيه أو تغيّر المدة من هنا.'
        : 'التشغيل بيقف لوحده بعد المدة اللي تختارها.';
    }
    if (els.sleepChip) {
      els.sleepChip.hidden = !on;
      if (on) els.sleepChip.querySelector('span').textContent = 'بيطفي بعد ' + clockLeft(sleepEnd - Date.now());
    }
  }

  setInterval(function () {
    if (!sleepEnd) return;
    if (Date.now() >= sleepEnd) {
      var wasPlaying = !audio.paused;
      sleepEnd = 0;
      sleepMinutes = 0;
      renderSleep();
      if (wasPlaying) { audio.pause(); setPlaying(false); }
      toast('مؤقت النوم خلص');
      return;
    }
    renderSleep();
  }, 1000);

  /* ---------- إضافة التطبيق على الشاشة الرئيسية ---------- */
  var INSTALL_KEY = 're-install';
  var INSTALL_MIN_SECONDS = 60;
  var INSTALL_SNOOZE_DAYS = 30;
  var installPrefs = read(INSTALL_KEY, { dismissed: 0, at: 0, done: false });
  var installDeferred = null;
  var installCardShown = false;
  var installListened = 0;
  var installLastTick = 0;

  function isStandalone() {
    try { if (window.matchMedia('(display-mode: standalone)').matches) return true; } catch (e) {}
    try { if (window.matchMedia('(display-mode: fullscreen)').matches) return true; } catch (e) {}
    return navigator.standalone === true;
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    return /Macintosh/i.test(ua) && 'ontouchend' in document;
  }
  function onPhone() {
    return /Android|iPhone|iPad|iPod|Mobile|SamsungBrowser/i.test(navigator.userAgent || '');
  }
  function installRemember(kind) {
    if (kind === 'done') installPrefs.done = true;
    else installPrefs.dismissed += 1;
    installPrefs.at = Date.now();
    save(INSTALL_KEY, installPrefs);
  }
  function installSkip() {
    if (installPrefs.done || isStandalone()) return true;
    if (installPrefs.dismissed >= 2) return true;
    if (installPrefs.dismissed > 0 && (Date.now() - installPrefs.at) < INSTALL_SNOOZE_DAYS * 86400000) return true;
    if (!installDeferred && !onPhone()) return true;
    return false;
  }
  function hideInstallCard() {
    if (!els.installCard) return;
    els.installCard.classList.remove('show');
    els.installCard.setAttribute('aria-hidden', 'true');
  }
  function showInstallCard() {
    if (!els.installCard) return;
    var mode = installDeferred ? 'native' : (isIOS() ? 'ios' : 'manual');
    els.installCard.classList.remove('is-native', 'is-ios', 'is-manual');
    els.installCard.classList.add('is-' + mode);
    els.installCard.setAttribute('aria-hidden', 'false');
    els.installCard.classList.add('show');
    installCardShown = true;
  }
  function renderInstallRow() {
    if (!els.installState || !els.installAction) return;
    if (installPrefs.done || isStandalone()) {
      els.installState.textContent = 'التطبيق متضاف على شاشتك بالفعل.';
      els.installAction.hidden = true;
      return;
    }
    if (installDeferred) {
      els.installState.textContent = 'تفتحه بضغطة واحدة زي أي تطبيق، من غير ما تدور على اللينك.';
      els.installAction.hidden = false;
      return;
    }
    els.installAction.hidden = true;
    els.installState.textContent = isIOS()
      ? 'من سفاري: زرار المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».'
      : 'من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
  }
  function promptInstall() {
    var ev = installDeferred;
    if (!ev) { renderInstallRow(); return; }
    installDeferred = null;
    try { ev.prompt(); } catch (e) { renderInstallRow(); return; }
    Promise.resolve(ev.userChoice).then(function (res) {
      if (res && res.outcome === 'accepted') installRemember('done');
      else installRemember('later');
    }).catch(function () {
      installRemember('later');
    }).then(function () {
      hideInstallCard();
      renderInstallRow();
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    installDeferred = e;
    if (!installCardShown && installListened >= INSTALL_MIN_SECONDS && !installSkip()) showInstallCard();
    renderInstallRow();
  });
  window.addEventListener('appinstalled', function () {
    installRemember('done');
    hideInstallCard();
    renderInstallRow();
  });

  setInterval(function () {
    if (installCardShown) return;
    if (!state.playing) { installLastTick = 0; return; }
    var now = Date.now();
    if (installLastTick) installListened += (now - installLastTick) / 1000;
    installLastTick = now;
    if (installListened >= INSTALL_MIN_SECONDS && !installSkip()) showInstallCard();
  }, 1000);

  if (els.installNo) els.installNo.addEventListener('click', function () { installRemember('later'); hideInstallCard(); });
  if (els.installYes) els.installYes.addEventListener('click', promptInstall);
  if (els.installAction) els.installAction.addEventListener('click', promptInstall);

  /* ---------- الإعدادات ---------- */
  var settingsOpen = false;
  var settingsLastFocus = null;

  function fillChips(host, items) {
    if (!host) return;
    host.innerHTML = '';
    items.forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'set-chip';
      b.textContent = item.label;
      if (item.min !== undefined) b.dataset.min = String(item.min);
      b.addEventListener('click', item.pick);
      host.appendChild(b);
    });
  }

  function renderCityChips() {
    if (!els.cityChips) return;
    fillChips(els.cityChips, CITIES.map(function (c, i) {
      return { label: c.name, pick: function () { selectCity(i); } };
    }));
    var chips = els.cityChips.querySelectorAll('.set-chip');
    for (var i = 0; i < chips.length; i++) {
      var on = i === state.city;
      chips[i].classList.toggle('on', on);
      chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function renderSleepChips() {
    fillChips(els.sleepChips, SLEEP_OPTIONS.map(function (min) {
      return { label: min ? min + ' دقيقة' : 'بدون', min: min, pick: function () { setSleep(min); } };
    }));
    renderSleep();
  }

  function selectCity(i) {
    state.city = ((i % CITIES.length) + CITIES.length) % CITIES.length;
    save('re-city', state.city);
    els.wTemp.textContent = '--';
    els.wDesc.textContent = 'بنجيب الجو…';
    els.wExtra.textContent = '';
    loadWeather();
    renderCityChips();
  }

  function openSettings(where) {
    if (!els.settingsSheet || settingsOpen) return;
    settingsLastFocus = document.activeElement;
    renderInstallRow();
    renderSleepChips();
    renderCityChips();
    els.settingsSheet.hidden = false;
    document.body.classList.add('sheet-open');
    settingsOpen = true;
    setTimeout(function () {
      var first = where === 'city' && els.cityChips ? els.cityChips.querySelector('.set-chip') : els.settingsClose;
      if (first) first.focus();
    }, 40);
  }

  function closeSettings() {
    if (!settingsOpen) return;
    els.settingsSheet.hidden = true;
    document.body.classList.remove('sheet-open');
    settingsOpen = false;
    if (settingsLastFocus && settingsLastFocus.focus) settingsLastFocus.focus();
  }

  els.settingsBtn.addEventListener('click', function () { openSettings(); });
  els.settingsClose.addEventListener('click', closeSettings);
  els.settingsSheet.addEventListener('click', function (e) {
    if (e.target === els.settingsSheet) closeSettings();
  });
  els.sleepChip.addEventListener('click', function () { openSettings(); });
  document.addEventListener('keydown', function (e) {
    if (!settingsOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSettings(); return; }
    if (e.key !== 'Tab' || !els.settingsPanel) return;
    var items = els.settingsPanel.querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])');
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- service worker: التطبيق يفتح من غير نت ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  /* ---------- البداية ---------- */
  renderChips();
  renderGrid();
  var last = read('re-last', null);
  if (last) {
    for (var i = 0; i < STATIONS.length; i++) {
      if (STATIONS[i].id === last) {
        state.current = i;
        updateNowPlaying(STATIONS[i]);
        els.onAir.innerHTML = '<i></i> اضغط تشغيل';
        moveNeedle(i);
        highlightCards();
        break;
      }
    }
  }
  window.addEventListener('resize', function () { highlightCards(); });
})();
