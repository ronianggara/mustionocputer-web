/* =========================================================
   SEKOLAHPRO - API client & utilitas frontend
   ========================================================= */
window.SP = window.SP || {};
(function (SP) {
  var CFG = window.SEKOLAHPRO_CONFIG || {};
  SP.cfg = CFG;
  SP.offline = false;
  SP.authKey = 'sp_admin_token';

  /* ---------- Token ---------- */
  SP.token = {
    get: function () { try { return localStorage.getItem(SP.authKey) || ''; } catch (e) { return ''; } },
    set: function (t) { try { localStorage.setItem(SP.authKey, t); } catch (e) { } if (SP.cacheClear) SP.cacheClear(); },
    clear: function () { try { localStorage.removeItem(SP.authKey); } catch (e) { } if (SP.cacheClear) SP.cacheClear(); }
  };

  SP.hasApi = function () {
    return !!(CFG.API_URL && CFG.API_URL.indexOf('script.google.com') !== -1);
  };

  /* ---------- Revisi data & cache ---------- */
  var WRITE_SET = {};
  ('crud.save crud.delete ppdb.register ppdb.save ppdb.uploadDoc ppdb.deleteDoc ppdb.submit ppdb.reregister ' +
    'ppdb.verifyDoc ppdb.select.apply ppdb.select.reset ppdb.announce ppdb.promote ppdb.finalize ' +
    'pay.upload pay.verify pay.cash pay.cancel academic.promote academic.graduate library.loan library.renew ' +
    'library.return docs.letter users.save users.toggle settings.save notif.read notif.broadcast complaint.create ' +
    'complaint.reply contact.send download.hit auth.logout auth.password upload')
    .split(' ').forEach(function (a) { WRITE_SET[a] = 1; });

  var NO_CACHE = {
    'auth.login': 1, 'auth.logout': 1, 'auth.me': 1, 'auth.password': 1,
    'crud.schema': 1, 'upload': 1, 'file.get': 1,
    'ppdb.register': 1, 'ppdb.save': 1, 'ppdb.uploadDoc': 1, 'ppdb.deleteDoc': 1, 'ppdb.submit': 1,
    'ppdb.reregister': 1, 'ppdb.verifyDoc': 1, 'ppdb.select.apply': 1, 'ppdb.select.reset': 1,
    'ppdb.announce': 1, 'ppdb.promote': 1, 'ppdb.finalize': 1,
    'pay.upload': 1, 'pay.verify': 1, 'pay.cash': 1, 'pay.cancel': 1, 'pay.receipt': 1,
    'academic.promote': 1, 'academic.graduate': 1,
    'library.loan': 1, 'library.renew': 1, 'library.return': 1,
    'docs.letter': 1, 'docs.studentCard': 1, 'docs.participantCard': 1,
    'reports.pdf': 1, 'reports.csv': 1,
    'users.save': 1, 'users.toggle': 1, 'settings.save': 1,
    'notif.read': 1, 'notif.broadcast': 1, 'complaint.create': 1, 'complaint.reply': 1,
    'contact.send': 1, 'download.hit': 1, 'data.version': 1
  };

  var REV_KEY = 'sp_db_rev';
  var CACHE_PREFIX = 'sp_cache:';
  var CACHE_MAX = 150;
  var CACHE_ITEM_MAX = 200000;
  var revAt = 0;
  var revInflight = null;

  function readLS(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function writeLS(key, val) { try { localStorage.setItem(key, val); return true; } catch (e) { return false; } }
  function delLS(key) { try { localStorage.removeItem(key); } catch (e) { } }
  function revNum(r) { return parseInt(String(r || '0').split('-')[0], 10) || 0; }

  SP.rev = readLS(REV_KEY) || '';

  SP.cacheClear = function () {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(CACHE_PREFIX) === 0) keys.push(k);
      }
      for (var j = 0; j < keys.length; j++) {
        try { localStorage.removeItem(keys[j]); } catch (e) { }
      }
    } catch (e) { }
  };

  function setRev(rev, notify) {
    if (!rev || rev === SP.rev) return;
    if (revNum(rev) < revNum(SP.rev)) return;
    SP.rev = String(rev);
    writeLS(REV_KEY, SP.rev);
    SP.cacheClear();
    if (notify) {
      try { document.dispatchEvent(new CustomEvent('sp:dbchange')); } catch (e) { }
    }
  }

  function cacheKey(action, data, token) {
    var tk = String(token === undefined ? SP.token.get() : (token || ''));
    var h = 5381;
    for (var i = 0; i < tk.length; i++) h = ((h << 5) + h + tk.charCodeAt(i)) | 0;
    return CACHE_PREFIX + action + ':' + (h >>> 0).toString(36) + ':' + JSON.stringify(data || {});
  }

  function cacheGet(key) {
    var raw = readLS(key);
    if (!raw) return null;
    var obj;
    try { obj = JSON.parse(raw); } catch (e) { delLS(key); return null; }
    if (!obj || obj.r !== SP.rev) return null;
    return obj;
  }

  function cacheTrim() {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(CACHE_PREFIX) === 0) keys.push(k);
      }
      if (keys.length <= CACHE_MAX) return;
      var list = keys.map(function (key) {
        var t = 0;
        try { t = (JSON.parse(localStorage.getItem(key)) || {}).t || 0; } catch (e) { }
        return { k: key, t: t };
      });
      list.sort(function (a, b) { return a.t - b.t; });
      var drop = list.length - CACHE_MAX + 20;
      for (var j = 0; j < drop; j++) {
        try { localStorage.removeItem(list[j].k); } catch (e) { }
      }
    } catch (e) { }
  }

  function cachePut(key, data) {
    if (!SP.rev) return;
    var text;
    try { text = JSON.stringify({ r: SP.rev, t: Date.now(), d: data }); } catch (e) { return; }
    if (text.length > CACHE_ITEM_MAX) return;
    if (!writeLS(key, text)) { cacheTrim(); writeLS(key, text); }
    cacheTrim();
  }

  /* ---------- Request ---------- */
  function rawApi(action, data, token) {
    if (!SP.hasApi()) {
      return Promise.reject(Object.assign(new Error('Backend belum dikonfigurasi. Isi API_URL pada assets/js/config.js.'), { code: 'NO_API' }));
    }
    var body = JSON.stringify({ action: action, token: token === undefined ? SP.token.get() : token, data: data || {} });
    return fetch(CFG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: body,
      redirect: 'follow'
    }).catch(function (err) {
      throw Object.assign(new Error('Tidak dapat terhubung ke server. Periksa koneksi internet dan pastikan Web App sudah di-deploy (akses: Anyone).'), { code: 'NETWORK', cause: err });
    }).then(function (res) {
      return res.text().then(function (txt) {
        var json;
        try { json = JSON.parse(txt); }
        catch (e) { throw Object.assign(new Error('Respons server tidak valid. Periksa deployment Web App (akses: Anyone).'), { code: 'BAD_RESPONSE' }); }
        if (json.rev) {
          revAt = Date.now();
          setRev(json.rev, !WRITE_SET[action] && action !== 'data.version');
        }
        if (!json.ok) {
          if (json.code === 'AUTH' && document.body.getAttribute('data-app') === 'admin') {
            document.dispatchEvent(new CustomEvent('sp:auth'));
          }
          throw Object.assign(new Error(json.error || 'Terjadi kesalahan.'), { code: json.code || 'ERR' });
        }
        return json.data;
      });
    });
  }

  SP.api = function (action, data, token) {
    var useCache = SP.hasApi() && !SP.offline && !NO_CACHE[action];
    var key = useCache ? cacheKey(action, data, token) : '';
    if (useCache) {
      var hit = cacheGet(key);
      if (hit) return Promise.resolve(hit.d);
    }
    var startRev = SP.rev;
    return rawApi(action, data, token).then(function (res) {
      if (useCache && (!startRev || SP.rev === startRev)) cachePut(key, res);
      return res;
    }, function (err) {
      if (useCache && err && err.code === 'NETWORK') {
        var stale = readLS(key);
        if (stale) {
          try { return JSON.parse(stale).d; } catch (e) { }
        }
      }
      throw err;
    });
  };

  /* Cek revisi database; cache hanya dipakai selama revisi tidak berubah. */
  SP.checkRev = function (force) {
    if (!SP.hasApi() || SP.offline) return Promise.resolve(SP.rev);
    var now = Date.now();
    if (!force && (revInflight || now - revAt < 20000)) return revInflight || Promise.resolve(SP.rev);
    revAt = now;
    revInflight = rawApi('data.version', {}, '').then(function () {
      revInflight = null;
      return SP.rev;
    }, function (err) {
      revInflight = null;
      if (err && err.code === 'NOTFOUND') {
        SP.rev = '';
        writeLS(REV_KEY, '');
        SP.cacheClear();
      }
      return SP.rev;
    });
    return revInflight;
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () { if (!document.hidden) SP.checkRev(); });
    window.addEventListener('focus', function () { SP.checkRev(); });
    setInterval(function () { if (!document.hidden) SP.checkRev(); }, 60000);
  }

  SP.getJsonp = function (action, data, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (!SP.hasApi()) return reject(new Error('NO_API'));
      var name = 'spcb_' + Math.random().toString(36).slice(2);
      var script = document.createElement('script');
      var timer = setTimeout(function () { cleanup(); reject(new Error('Waktu koneksi habis.')); }, timeoutMs || 15000);
      function cleanup() {
        clearTimeout(timer);
        delete window[name];
        if (script.parentNode) script.parentNode.removeChild(script);
      }
      window[name] = function (res) {
        cleanup();
        if (res && res.ok) resolve(res.data);
        else reject(new Error((res && res.error) || 'Gagal memuat data.'));
      };
      script.onerror = function () { cleanup(); reject(new Error('Gagal terhubung ke server.')); };
      script.src = CFG.API_URL + '?action=' + encodeURIComponent(action) +
        '&payload=' + encodeURIComponent(JSON.stringify(data || {})) +
        '&callback=' + name;
      document.body.appendChild(script);
    });
  };

  SP.loadSite = function () {
    if (!SP.hasApi()) { SP.offline = true; return Promise.resolve(SP.demoSite()); }
    var revBefore = SP.rev;
    var site = SP.api('site', {}, '').catch(function () {
      return SP.getJsonp('site', {}).catch(function () { SP.offline = true; return SP.demoSite(); });
    });
    return Promise.all([site, SP.checkRev(true)]).then(function (res) {
      if (!SP.offline && revBefore && SP.rev && revBefore !== SP.rev) {
        return SP.api('site', {}, '').catch(function () { return res[0]; });
      }
      return res[0];
    });
  };

  /* ---------- Format ---------- */
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  SP.rp = function (n) {
    n = Math.round(Number(n) || 0);
    return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  SP.tgl = function (s) {
    if (!s) return '-';
    var p = String(s).slice(0, 10).split('-');
    if (p.length !== 3) return String(s);
    return Number(p[2]) + ' ' + BULAN[Number(p[1]) - 1] + ' ' + p[0];
  };
  SP.tglPendek = function (s) {
    if (!s) return '-';
    var p = String(s).slice(0, 10).split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  };
  SP.waktu = function (s) {
    if (!s) return '-';
    var str = String(s);
    if (str.length <= 10) return SP.tgl(str);
    return SP.tgl(str.slice(0, 10)) + ', ' + str.slice(11, 16);
  };
  SP.hari = function (s) {
    var d = new Date(String(s).slice(0, 10) + 'T00:00:00+07:00');
    return isNaN(d) ? '' : HARI[d.getDay()];
  };
  SP.esc = function (s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  SP.initials = function (s) {
    return String(s || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
  };
  SP.today = function () {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  };
  SP.addDays = function (iso, n) {
    var d = new Date(iso + 'T00:00:00+07:00');
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  };
  SP.isEmail = function (s) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(s || '')); };
  SP.validPhone = function (s) { return /^[0-9+\-\s()]{8,20}$/.test(String(s || '')); };
  SP.slugify = function (s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
  };
  SP.debounce = function (fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms || 250); };
  };

  /* ---------- Icons ---------- */
  var ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 5a3 3 0 0 1 0 6M17.5 14.6c2.4.5 4 2.3 4 5.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    'user-check': '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3.5-6 7-6s7 2 7 6"/><path d="m16 11 2 2 4-4"/>',
    graduation: '<path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="M6 11v5c0 2 3 4 6 4s6-2 6-4v-5"/><path d="M22 8v6"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17.5H6.5A2.5 2.5 0 0 0 4 22V4.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/>',
    wallet: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M16 14h2"/>',
    receipt: '<path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.4L10 21l-2.5-1.5L5 21V3z"/><path d="M9 8h6M9 12h6"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 3h14"/>',
    check: '<path d="m5 13 4 4L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 3 2 21h20L12 3z"/><path d="M12 9v5M12 17.5v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    'map-pin': '<path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    pie: '<path d="M21 12A9 9 0 1 1 12 3v9h9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15V3.5z"/>',
    'id-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2.2"/><path d="M4.5 16.5c.6-1.6 1.9-2.4 3.5-2.4s2.9.8 3.5 2.4M14 9h5M14 13h4"/>',
    'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',
    'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-left': '<path d="m15 6-6 6 6 6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.3M21 3v6h-6"/>',
    external: '<path d="M14 3h7v7M21 3l-9 9"/><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
    message: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    shield: '<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5l-8-3z"/><path d="m9 12 2 2 4-4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    'bars': '<path d="M4 20V10M10 20V4M16 20v-7M22 20V8"/>'
  };
  SP.icon = function (name, size) {
    var p = ICONS[name] || ICONS.info;
    return '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  };

  /* ---------- Toast ---------- */
  var lastToast = { msg: '', at: 0 };
  SP.toast = function (msg, type) {
    var now = Date.now();
    if (lastToast.msg === msg && now - lastToast.at < 2500) return;
    lastToast = { msg: msg, at: now };
    var wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    while (wrap.children.length >= 3) wrap.removeChild(wrap.firstChild);
    var el = document.createElement('div');
    el.className = 'toast ' + (type === 'error' ? 'err' : type === 'ok' ? 'ok' : '');
    var ic = type === 'error' ? 'alert' : type === 'ok' ? 'check' : 'info';
    el.innerHTML = SP.icon(ic, 17) + '<div>' + SP.esc(msg) + '</div>';
    wrap.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 3600);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4000);
  };

  /* ---------- Modal ---------- */
  SP.openModal = function (opts) {
    var root = document.getElementById('modalRoot');
    if (!root) return null;
    var size = opts.size === 'wide' ? ' wide' : opts.size === 'slim' ? ' slim' : '';
    root.innerHTML =
      '<div class="modal' + size + '">' +
      '<div class="modal-head"><h3>' + (opts.title || '') + '</h3>' +
      '<button class="icon-btn" data-mclose aria-label="Tutup">' + SP.icon('x') + '</button></div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div>' +
      (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') +
      '</div>';
    root.classList.add('open');
    function close() { root.classList.remove('open'); root.innerHTML = ''; document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    root.querySelectorAll('[data-mclose]').forEach(function (b) { b.onclick = close; });
    root.onclick = function (e) { if (e.target === root) close(); };
    return { root: root, close: close };
  };
  SP.closeModal = function () {
    var root = document.getElementById('modalRoot');
    if (root) { root.classList.remove('open'); root.innerHTML = ''; }
  };
  SP.confirm = function (message, okLabel, danger) {
    return new Promise(function (resolve) {
      var m = SP.openModal({
        title: 'Konfirmasi', size: 'slim',
        body: '<p style="margin:0;color:var(--muted)">' + SP.esc(message) + '</p>',
        footer: '<button class="btn btn-outline" data-cancel>Tidak</button>' +
          '<button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" data-ok>' + SP.esc(okLabel || 'Ya, lanjutkan') + '</button>'
      });
      if (!m) return resolve(false);
      m.root.querySelector('[data-ok]').onclick = function () { m.close(); resolve(true); };
      m.root.querySelector('[data-cancel]').onclick = function () { m.close(); resolve(false); };
    });
  };

  /* ---------- File ---------- */
  SP.readFile = function (file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var s = String(reader.result || '');
        var base64 = s.indexOf(',') !== -1 ? s.split(',')[1] : s;
        resolve({ base64: base64, mime: file.type || 'application/octet-stream', filename: file.name, size: file.size });
      };
      reader.onerror = function () { reject(new Error('Gagal membaca berkas.')); };
      reader.readAsDataURL(file);
    });
  };
  SP.downloadBase64 = function (base64, filename, mime) {
    var bin = atob(base64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename || 'unduhan';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  };
  SP.downloadText = function (text, filename, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename || 'unduhan.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  };
  SP.printHtml = function (html) {
    var w = window.open('', '_blank');
    if (!w) { SP.toast('Popup diblokir browser. Izinkan popup untuk mencetak.', 'error'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.onload = function () { setTimeout(function () { w.focus(); w.print(); }, 300); };
  };

  /* ---------- Demo Data (pratinjau tanpa backend) ---------- */
  function d(offset) { return SP.addDays(SP.today(), offset); }
  SP.demoSite = function () {
    var school = (window.SEKOLAHPRO_CONFIG && window.SEKOLAHPRO_CONFIG.SCHOOL_NAME) || 'SMA Nusantara Cendekia';
    return {
      settings: {
        school_name: school, tagline: 'Unggul dalam Prestasi, Berakhlak Mulia',
        motto: 'Belajar Hari Ini, Pemimpin Esok Hari',
        description: 'SMA Nusantara Cendekia berkomitmen mencetak generasi unggul, berkarakter, dan siap menghadapi tantangan global melalui pembelajaran modern dan pembinaan karakter.',
        address: 'Jl. Pendidikan No. 123, Kecamatan Sukamaju, Kabupaten Nusantara 43123',
        phone: '(0260) 123-4567', wa: '6281234567890', email: 'info@smanusantaracendekia.sch.id',
        website: '', headmaster: 'Drs. H. Ahmad Fauzi, M.Pd.', headmaster_nip: '19700101 199501 1 001',
        accreditation: 'A', founded: '1985', logo_url: '', map_embed: '',
        instagram: 'https://instagram.com', facebook: 'https://facebook.com', youtube: 'https://youtube.com',
        ppdb_open: '1', ppdb_info: 'Pendaftaran peserta didik baru tahun ajaran 2026/2027 telah dibuka.',
        announcement_published: '0', announcement_text: 'Hasil seleksi akan diumumkan sesuai jadwal.',
        reregister_fee: '250000', bank_name: 'Bank Jatim', bank_account: '0123456789', bank_holder: 'SMA Nusantara Cendekia',
        seo_default_desc: 'Website resmi sekolah.', ga_id: '', theme_color: '#047857'
      },
      sliders: [
        { id: 's1', title: 'Selamat Datang di ' + school, subtitle: 'Mencetak generasi unggul, berkarakter, dan siap bersaing di era global.', image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1800&q=80', cta_text: 'Daftar PPDB Online', cta_link: '#/ppdb', sort: 1 },
        { id: 's2', title: 'Fasilitas Belajar Modern', subtitle: 'Laboratorium, perpustakaan digital, dan ruang kelas multimedia.', image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1800&q=80', cta_text: 'Lihat Fasilitas', cta_link: '#/fasilitas', sort: 2 },
        { id: 's3', title: 'PPDB 2026/2027 Dibuka', subtitle: 'Daftar sekarang melalui portal PPDB online. Mudah, transparan, tanpa antre.', image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1800&q=80', cta_text: 'Informasi PPDB', cta_link: '#/ppdb', sort: 3 }
      ],
      posts: [
        { id: 'p1', title: 'Raih Juara Umum OSN Tingkat Provinsi', slug: 'juara-umum-osn', type: 'berita', category_id: 'c2', excerpt: 'Tim olimpiade sains kembali mengharumkan nama sekolah dengan meraih juara umum pada OSN tingkat provinsi.', content: '<p>Kabar membanggakan datang dari tim olimpiade sains. Pada ajang Olimpiade Sains Nasional tingkat provinsi, kontingen sekolah berhasil meraih <strong>juara umum</strong> dengan 5 medali emas, 3 perak, dan 2 perunggu.</p><p>Prestasi ini merupakan hasil pembinaan intensif sejak awal semester.</p><blockquote>“Kerja keras dan doa adalah kunci.”</blockquote>', image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80', author: 'Humas Sekolah', published_at: d(-1) + ' 09:00', status: 'publish', views: 128, featured: true, seo_score: 86 },
        { id: 'p2', title: 'Pengumuman Jadwal PPDB 2026/2027', slug: 'jadwal-ppdb-2026', type: 'pengumuman', category_id: 'c3', excerpt: 'Pendaftaran dibuka dalam dua gelombang. Simak jadwal dan persyaratan lengkapnya.', content: '<p>Pendaftaran PPDB dibuka dalam dua gelombang.</p><ul><li><strong>Gelombang 1:</strong> 1 Mei – 15 Juni</li><li><strong>Gelombang 2:</strong> 16 Juni – 5 Juli</li></ul><p>Pendaftaran dilakukan sepenuhnya online.</p>', image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80', author: 'Panitia PPDB', published_at: d(-3) + ' 08:00', status: 'publish', views: 342, featured: true, seo_score: 78 },
        { id: 'p3', title: 'Mengenal Program Peminatan MIPA, IIS, dan Bahasa', slug: 'program-peminatan', type: 'artikel', category_id: 'c1', excerpt: 'Tiga program peminatan dengan kurikulum merdeka yang fleksibel dan berorientasi masa depan.', content: '<p>Tiga program peminatan tersedia sesuai minat dan bakat siswa.</p><h3>MIPA</h3><p>Fokus matematika, fisika, kimia, dan biologi.</p><h3>IIS</h3><p>Fokus ekonomi, sosiologi, geografi, dan sejarah.</p><h3>Bahasa</h3><p>Fokus bahasa asing dan budaya.</p>', image: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80', author: 'Humas Sekolah', published_at: d(-6) + ' 10:00', status: 'publish', views: 76, featured: false, seo_score: 71 },
        { id: 'p4', title: 'Pekan Literasi: Menumbuhkan Budaya Membaca', slug: 'pekan-literasi', type: 'berita', category_id: 'c1', excerpt: 'Bedah buku, lomba menulis cerpen, pojok baca kelas, dan bazar buku digelar selama sepekan.', content: '<p>Pekan Literasi mengusung tema “Membaca Hari Ini, Berdaya Esok Hari”.</p>', image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80', author: 'Humas Sekolah', published_at: d(-9) + ' 07:30', status: 'publish', views: 54, featured: false, seo_score: 66 }
      ],
      pages: [
        { id: 'pg1', title: 'Visi & Misi', slug: 'visi-misi', content: '<h2>Visi</h2><p>Menjadi sekolah unggul yang menghasilkan lulusan beriman, berkarakter, kompeten, dan berwawasan global.</p><h2>Misi</h2><ol><li>Menyelenggarakan pembelajaran aktif dan inovatif.</li><li>Mengembangkan potensi akademik dan non-akademik.</li><li>Membentuk karakter berintegritas.</li><li>Meningkatkan kompetensi guru berkelanjutan.</li></ol>', status: 'publish' },
        { id: 'pg2', title: 'Sejarah Sekolah', slug: 'sejarah', content: '<p>Berdiri sejak 1985 dan telah meluluskan lebih dari 12.000 alumni.</p><p>Kini memiliki kampus modern dengan akreditasi A.</p>', status: 'publish' },
        { id: 'pg3', title: 'Struktur Organisasi', slug: 'struktur-organisasi', content: '<h3>Kepala Sekolah</h3><p>Drs. H. Ahmad Fauzi, M.Pd.</p><h3>Wakil Kepala</h3><p>Kurikulum, Kesiswaan, Sarana Prasarana, dan Humas.</p>', status: 'publish' }
      ],
      categories: [{ id: 'c1', name: 'Kegiatan Sekolah' }, { id: 'c2', name: 'Prestasi' }, { id: 'c3', name: 'Pengumuman' }],
      agenda: [
        { id: 'a1', title: 'Rapat Wali Murid Kelas XII', start_date: d(3), start_time: '08:00', end_time: '11:00', location: 'Aula Serbaguna' },
        { id: 'a2', title: 'Try Out Ujian Nasional', start_date: d(8), start_time: '07:30', end_time: '12:00', location: 'Seluruh Ruang Kelas' },
        { id: 'a3', title: 'Pentas Seni dan Budaya', start_date: d(15), start_time: '08:00', end_time: '16:00', location: 'Lapangan Sekolah' },
        { id: 'a4', title: 'Jumat Bersih & Jumat Sehat', start_date: d(21), start_time: '07:00', end_time: '09:00', location: 'Lingkungan Sekolah' },
        { id: 'a5', title: 'Peringatan Hari Guru', start_date: d(25), start_time: '08:00', end_time: '12:00', location: 'Aula Serbaguna' }
      ],
      gallery: [
        { id: 'g1', title: 'Kegiatan Belajar Mengajar', date: d(-10), cover: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80', items: [
          { id: 'gi1', image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80', caption: 'Kegiatan belajar di kelas' },
          { id: 'gi2', image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80', caption: 'Praktikum laboratorium' },
          { id: 'gi3', image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80', caption: 'Perpustakaan' }
        ] },
        { id: 'g2', title: 'Pentas Seni 2026', date: d(-30), cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80', items: [
          { id: 'gi4', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80', caption: 'Penampilan band siswa' },
          { id: 'gi5', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80', caption: 'Pertandingan olahraga' },
          { id: 'gi6', image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=1200&q=80', caption: 'Panggung utama' }
        ] }
      ],
      achievements: [
        { id: 'ac1', title: 'Juara Umum OSN Provinsi', student_name: 'Tim Olimpiade Sains', level: 'provinsi', rank: 'Juara Umum', year: 2026, image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80' },
        { id: 'ac2', title: 'Juara 1 Lomba Cerdas Cermat', student_name: 'Aditya Pratama', level: 'kabupaten', rank: 'Juara 1', year: 2026, image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=800&q=80' },
        { id: 'ac3', title: 'Medali Emas KSN Matematika', student_name: 'Bunga Lestari', level: 'nasional', rank: 'Medali Emas', year: 2026, image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80' },
        { id: 'ac4', title: 'Juara 2 Futsal Pelajar', student_name: 'Tim Futsal', level: 'kabupaten', rank: 'Juara 2', year: 2026, image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80' }
      ],
      teachers: [
        { id: 't1', name: 'Drs. H. Ahmad Fauzi, M.Pd.', subject: 'Matematika', position: 'Kepala Sekolah', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80' },
        { id: 't2', name: 'Siti Rahmawati, S.Pd.', subject: 'Bahasa Indonesia', position: 'Wakil Kepala Kurikulum', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80' },
        { id: 't3', name: 'Budi Santoso, S.Pd., M.Si.', subject: 'Fisika', position: 'Guru Fisika', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80' },
        { id: 't4', name: 'Rina Kusumawati, S.Pd.', subject: 'Biologi', position: 'Guru Biologi', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80' }
      ],
      facilities: [
        { id: 'f1', name: 'Ruang Kelas Multimedia', desc: 'Ruang kelas ber-AC dengan proyektor dan akses internet.', image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80' },
        { id: 'f2', name: 'Laboratorium IPA', desc: 'Lab fisika, kimia, dan biologi dengan peralatan lengkap.', image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80' },
        { id: 'f3', name: 'Perpustakaan Digital', desc: 'Koleksi buku fisik dan digital dengan ruang baca nyaman.', image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80' }
      ],
      extracurricular: [
        { id: 'e1', name: 'Pramuka', coach: 'Kak Hendra', schedule: 'Sabtu, 08.00–10.00', desc: 'Membentuk karakter dan jiwa kepemimpinan.' },
        { id: 'e2', name: 'Futsal', coach: 'Kak Andi', schedule: 'Selasa, 15.30–17.30', desc: 'Meningkatkan kebugaran dan kerja sama tim.' },
        { id: 'e3', name: 'Karya Ilmiah Remaja', coach: 'Bu Rina', schedule: 'Rabu, 14.00–16.00', desc: 'Melatih riset, menulis, dan presentasi ilmiah.' }
      ],
      alumni: [
        { id: 'al1', name: 'Rizky Aditya, S.T.', graduation_year: 2022, program_name: 'MIPA', university: 'Institut Teknologi Bandung', occupation: 'Engineer', testimonial: 'Sekolah ini mengajarkan saya berpikir dan bermimpi besar.' },
        { id: 'al2', name: 'Putri Maharani, S.E.', graduation_year: 2023, program_name: 'IIS', university: 'Universitas Indonesia', occupation: 'Analis Keuangan', testimonial: 'Guru-guru sangat suportif mendorong potensi siswa.' }
      ],
      books: [
        { id: 'b1', code: 'B-001', title: 'Matematika Dasar Kelas X', author: 'Kemendikbud', category: 'Matematika', stock: 10, available: 8, year: 2026 },
        { id: 'b2', code: 'B-002', title: 'Laskar Pelangi', author: 'Andrea Hirata', category: 'Novel', stock: 5, available: 3, year: 2005 },
        { id: 'b3', code: 'B-003', title: 'Fisika untuk SMA', author: 'Tim Penulis', category: 'Fisika', stock: 8, available: 8, year: 2026 },
        { id: 'b4', code: 'B-004', title: 'Bumi Manusia', author: 'Pramoedya A. Toer', category: 'Novel', stock: 4, available: 4, year: 1980 }
      ],
      downloads: [
        { id: 'dl1', title: 'Kalender Akademik 2026/2027', category: 'Akademik', file_url: '#', desc: 'Jadwal kegiatan akademik satu tahun.' },
        { id: 'dl2', title: 'Juknis PPDB 2026/2027', category: 'PPDB', file_url: '#', desc: 'Petunjuk teknis pelaksanaan PPDB.' }
      ],
      redirects: [],
      stats: { students: 1080, teachers: 68, alumni: 12000, programs: 3, achievements: 42, books: 5400 },
      ppdb: {
        open: true, info: 'Pendaftaran peserta didik baru tahun ajaran 2026/2027 telah dibuka.',
        year: { id: 'y1', name: '2026/2027' },
        programs: [{ id: 'pr1', code: 'MIPA', name: 'MIPA', desc: 'Matematika dan Ilmu Pengetahuan Alam' }, { id: 'pr2', code: 'IIS', name: 'IIS', desc: 'Ilmu-Ilmu Sosial' }, { id: 'pr3', code: 'BHS', name: 'Bahasa', desc: 'Bahasa dan Budaya' }],
        jalur: [{ id: 'j1', name: 'Zonasi', desc: 'Berdasarkan jarak domisili', fee: 100000 }, { id: 'j2', name: 'Prestasi', desc: 'Berdasarkan prestasi', fee: 150000 }, { id: 'j3', name: 'Afirmasi', desc: 'Keluarga ekonomi tidak mampu', fee: 0 }, { id: 'j4', name: 'Perpindahan Orang Tua', desc: 'Pindah tugas orang tua', fee: 150000 }, { id: 'j5', name: 'Mandiri', desc: 'Seleksi mandiri sekolah', fee: 200000 }],
        waves: [{ id: 'w1', name: 'Gelombang 1', start_date: d(-10), end_date: d(20), fee: 150000, status: 'buka' }, { id: 'w2', name: 'Gelombang 2', start_date: d(21), end_date: d(50), fee: 200000, status: 'buka' }],
        docs: [
          { id: 'dr1', name: 'Kartu Keluarga', required: true, max_mb: 5 }, { id: 'dr2', name: 'Akta Kelahiran', required: true, max_mb: 5 },
          { id: 'dr3', name: 'Ijazah / SKL', required: true, max_mb: 5 }, { id: 'dr4', name: 'Rapor Semester 1-5', required: true, max_mb: 10 },
          { id: 'dr5', name: 'Pas Foto 3x4', required: true, max_mb: 2 }, { id: 'dr6', name: 'KIP / PIP', required: false, max_mb: 5 }
        ],
        quotas: [
          { program_id: 'pr1', program: 'MIPA', program_code: 'MIPA', jalur_id: 'j1', jalur: 'Zonasi', quota: 36, used: 12, remaining: 24 },
          { program_id: 'pr1', program: 'MIPA', program_code: 'MIPA', jalur_id: 'j2', jalur: 'Prestasi', quota: 18, used: 9, remaining: 9 },
          { program_id: 'pr1', program: 'MIPA', program_code: 'MIPA', jalur_id: 'j3', jalur: 'Afirmasi', quota: 7, used: 2, remaining: 5 },
          { program_id: 'pr1', program: 'MIPA', program_code: 'MIPA', jalur_id: 'j4', jalur: 'Perpindahan Orang Tua', quota: 4, used: 1, remaining: 3 },
          { program_id: 'pr1', program: 'MIPA', program_code: 'MIPA', jalur_id: 'j5', jalur: 'Mandiri', quota: 7, used: 7, remaining: 0 },
          { program_id: 'pr2', program: 'IIS', program_code: 'IIS', jalur_id: 'j1', jalur: 'Zonasi', quota: 36, used: 18, remaining: 18 },
          { program_id: 'pr2', program: 'IIS', program_code: 'IIS', jalur_id: 'j2', jalur: 'Prestasi', quota: 18, used: 7, remaining: 11 },
          { program_id: 'pr3', program: 'Bahasa', program_code: 'BHS', jalur_id: 'j1', jalur: 'Zonasi', quota: 18, used: 6, remaining: 12 },
          { program_id: 'pr3', program: 'Bahasa', program_code: 'BHS', jalur_id: 'j2', jalur: 'Prestasi', quota: 9, used: 4, remaining: 5 }
        ],
        total_quota: 153, total_used: 66, announcement_published: false,
        bank: { name: 'Bank Jatim', account: '0123456789', holder: 'SMA Nusantara Cendekia' },
        fee_reregister: 250000,
        contact: { phone: '(0260) 123-4567', wa: '6281234567890', email: 'info@smanusantaracendekia.sch.id' }
      }
    };
  };
})(window.SP);
