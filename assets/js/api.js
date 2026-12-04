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

  SP.apiPeek = function (action, data, token) {
    if (!SP.hasApi() || SP.offline || NO_CACHE[action]) return null;
    var hit = cacheGet(cacheKey(action, data, token));
    return hit ? hit.d : null;
  };

  var inflight = {};
  SP.api = function (action, data, token) {
    var useCache = SP.hasApi() && !SP.offline && !NO_CACHE[action];
    var key = useCache ? cacheKey(action, data, token) : '';
    if (useCache) {
      var hit = cacheGet(key);
      if (hit) return Promise.resolve(hit.d);
    }
    var ikey = key || (action + ':' + String(token === undefined ? SP.token.get() : (token || '')) + ':' + JSON.stringify(data || {}));
    if (inflight[ikey]) return inflight[ikey];
    var startRev = SP.rev;
    var p = rawApi(action, data, token).then(function (res) {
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
    inflight[ikey] = p;
    p.then(function () { delete inflight[ikey]; }, function () { delete inflight[ikey]; });
    return p;
  };

  /* Muat banyak data di latar belakang dengan antrean terbatas. */
  SP.warm = function (items, concurrency) {
    if (!SP.hasApi() || SP.offline) return Promise.resolve();
    var i = 0, active = 0, limit = concurrency || 3;
    return new Promise(function (resolve) {
      function next() {
        if (i >= items.length && active === 0) return resolve();
        while (active < limit && i < items.length) {
          active++;
          (function (job) {
            SP.api(job.action, job.data || {}).catch(function () { return null; }).then(function () {
              active--; next();
            });
          })(items[i++]);
        }
      }
      next();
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
    var school = (window.SEKOLAHPRO_CONFIG && window.SEKOLAHPRO_CONFIG.SCHOOL_NAME) || 'SMP Katolik Santa Maria Kediri';
    return {
      settings: {
        school_name: school, tagline: 'Cerdas, Terampil dan Berkarakter',
        motto: 'Sederhana, Rendah Hati, dan Melayani',
        description: 'SMP Katolik Santa Maria Kediri adalah sekolah menengah pertama Katolik di bawah Yayasan Santa Louisa yang berkomitmen membentuk peserta didik yang cerdas, terampil, berkarakter Pancasila, dan berwawasan global berlandaskan semangat Vinsensian.',
        address: 'Jl. Brawijaya No.63, Pakelan, Kec. Kota, Kota Kediri, Jawa Timur 64129',
        phone: '(0354) 687084', wa: '6282189800063', email: 'smpksantamariakdr@yahoo.com',
        website: 'https://smpksantamariakdr.sch.id', headmaster: 'Yohanes Sucipto, S.Ag.', headmaster_nip: '',
        accreditation: 'A', founded: '1947', logo_url: 'assets/img/logo-smpk.png', map_embed: '',
        instagram: 'https://www.instagram.com/smpk_sanmar_kediri/', facebook: 'https://www.facebook.com/smpksanmarkdr', youtube: 'https://www.youtube.com/channel/UCvvUPP9qvrH8FOiIMIlNDEA',
        ppdb_open: '1', ppdb_info: 'Pendaftaran peserta didik baru SMP Katolik Santa Maria Kediri dibuka. Silakan daftar online melalui portal PPDB.',
        announcement_published: '0', announcement_text: 'Hasil seleksi PPDB akan diumumkan melalui website dan portal PPDB.',
        reregister_fee: '0', bank_name: '', bank_account: '', bank_holder: 'SMP Katolik Santa Maria Kediri',
        seo_default_desc: 'Website resmi SMP Katolik Santa Maria Kediri.', ga_id: '', theme_color: '#0e7490'
      },
      sliders: [
        { id: 's1', title: 'Selamat Datang di ' + school, subtitle: 'Cerdas, terampil, dan berkarakter berlandaskan semangat Vinsensian.', image: 'assets/img/hero-upacara.jpg', cta_text: 'Daftar PPDB Online', cta_link: '#/ppdb', sort: 1 },
        { id: 's2', title: 'Cerdas, Terampil dan Berkarakter', subtitle: 'Pembelajaran kreatif, menyenangkan, dan berwawasan global bagi setiap peserta didik.', image: 'assets/img/hero-pengibaran.jpg', cta_text: 'Profil Sekolah', cta_link: '#/profil', sort: 2 },
        { id: 's3', title: 'PPDB Dibuka', subtitle: 'Bergabunglah bersama SMP Katolik Santa Maria Kediri. Daftar online melalui portal PPDB.', image: 'assets/img/hero-dirigen.jpg', cta_text: 'Informasi PPDB', cta_link: '#/ppdb', sort: 3 }
      ],
      posts: [
        { id: 'p1', title: 'Upacara Kemerdekaan Republik Indonesia (17 Agustus 2023)', slug: 'upacara-kemerdekaan-17-agustus-2023', type: 'berita', category_id: 'c1', excerpt: 'Peserta didik, guru, dan tenaga kependidikan mengikuti upacara bendera dalam rangka HUT ke-78 Kemerdekaan Republik Indonesia dengan khidmat.', content: '<p>Pada 17 Agustus 2023, keluarga besar SMP Katolik Santa Maria Kediri menggelar upacara bendera dalam rangka HUT ke-78 Kemerdekaan Republik Indonesia.</p><p>Upacara berlangsung khidmat di lapangan sekolah dan diikuti oleh seluruh peserta didik, guru, serta tenaga kependidikan.</p>', image: 'assets/img/hero-pengibaran.jpg', author: 'Humas Sekolah', published_at: '2023-08-17 08:00', status: 'publish', views: 128, featured: true, seo_score: 86 },
        { id: 'p2', title: 'Hari Ulang Tahun SMP Katolik Santa Maria Kediri ke-76 (1 Agustus 2023)', slug: 'hut-ke-76-smpk-santa-maria-kediri', type: 'berita', category_id: 'c1', excerpt: 'SMP Katolik Santa Maria Kediri merayakan hari ulang tahun ke-76 dengan rangkaian kegiatan syukur dan pentas kreativitas siswa.', content: '<p>Pada 1 Agustus 2023, SMP Katolik Santa Maria Kediri merayakan HUT ke-76. Sekolah yang berdiri sejak 1 Agustus 1947 ini terus berkomitmen mendidik generasi cerdas, terampil, dan berkarakter.</p><p>Perayaan diisi dengan misa syukur, potong tumpeng, penampilan siswa, dan berbagai kegiatan kebersamaan warga sekolah.</p>', image: 'assets/img/kegiatan-hut76.jpg', author: 'Humas Sekolah', published_at: '2023-08-01 09:00', status: 'publish', views: 342, featured: true, seo_score: 82 },
        { id: 'p3', title: 'Peringatan Hari Pramuka ke-62 (13–14 Agustus 2023)', slug: 'peringatan-hari-pramuka-ke-62', type: 'berita', category_id: 'c1', excerpt: 'Peserta didik mengikuti kegiatan kepramukaan dalam rangka memperingati Hari Pramuka ke-62.', content: '<p>SMP Katolik Santa Maria Kediri memperingati Hari Pramuka ke-62 melalui kegiatan kepramukaan pada 13–14 Agustus 2023.</p><p>Kegiatan ini melatih kemandirian, kedisiplinan, kepemimpinan, dan kerja sama peserta didik.</p>', image: 'assets/img/fasilitas-pramuka.jpg', author: 'Humas Sekolah', published_at: '2023-08-14 09:00', status: 'publish', views: 76, featured: false, seo_score: 71 },
        { id: 'p4', title: 'Penerimaan Peserta Didik Baru (PPDB) Dibuka', slug: 'penerimaan-peserta-didik-baru-dibuka', type: 'pengumuman', category_id: 'c3', excerpt: 'Pendaftaran peserta didik baru SMP Katolik Santa Maria Kediri dibuka secara online melalui portal PPDB sekolah.', content: '<p>SMP Katolik Santa Maria Kediri membuka pendaftaran peserta didik baru secara online melalui portal PPDB sekolah.</p><p>Silakan membuat akun pendaftar, melengkapi berkas, dan memantau status seleksi melalui menu Cek Hasil Seleksi.</p>', image: 'assets/img/fasilitas-kelas.jpg', author: 'Panitia PPDB', published_at: d(-2) + ' 08:00', status: 'publish', views: 54, featured: true, seo_score: 78 }
      ],
      pages: [
        { id: 'pg1', title: 'Visi & Misi', slug: 'visi-misi', content: '<h2>Visi</h2><blockquote><p>TERWUJUDNYA INSAN PENDIDIKAN YANG CERDAS, BERWAWASAN GLOBAL, KOMPETITIF, BERKARAKTER PANCASILA YANG BERLANDASKAN SEMANGAT VINSENSIAN.</p></blockquote><h2>Misi</h2><ol><li>Mewujudkan insan pendidikan yang cerdas.</li><li>Mewujudkan pendidikan yang berkarakter Profil Pelajar Pancasila.</li><li>Mewujudkan insan pendidikan berwawasan global.</li><li>Mewujudkan insan pendidikan yang kompetitif.</li><li>Mewujudkan pendidikan yang berkarakter nilai-nilai Vinsensian.</li></ol>', status: 'publish' },
        { id: 'pg2', title: 'Sejarah Sekolah', slug: 'sejarah', content: '<p>SMP Katolik Santa Maria Kediri berdiri pada 1 Agustus 1947 dengan nama SMP Katolik Kediri. Pendirian sekolah ini diprakarsai oleh R.J. Soebardji yang terinspirasi oleh pengabdian Sr. Genoveva, PK.</p><p>Mulai 1 Januari 1967, pengelolaan sekolah diserahkan kepada Yayasan Santa Louisa. Sejak 1 Juli 2002, sekolah mulai menerima peserta didik laki-laki dan berganti nama menjadi SMP Katolik Santa Maria Kediri pada 22 Januari 2002.</p>', status: 'publish' },
        { id: 'pg3', title: 'Struktur Organisasi', slug: 'struktur-organisasi', content: '<h3>Kepala Sekolah</h3><p>Yohanes Sucipto, S.Ag.</p><h3>Wakil Kepala Sekolah</h3><p>Rosariana Wulandari, S.Pd.</p><h3>Sie Kurikulum</h3><p>Khosmas Aditya, S.Pd.</p><h3>Sie Kesiswaan</h3><p>Theresia Rusdiwardani, S.Pd.</p><h3>Sie Sarana Prasarana</h3><p>Gregorius Wahyu Purwoko, S.Pd.</p><h3>Sie Hubungan Masyarakat</h3><p>Maria Winarsih, S.Pd.</p>', status: 'publish' },
        { id: 'pg4', title: 'Makna dan Arti Logo', slug: 'makna-dan-arti-logo', content: '<p>Logo SMP Katolik Santa Maria Kediri memuat simbol dan warna yang memiliki makna mendalam.</p><ul><li><strong>Burung Merpati:</strong> lambang Roh Kudus yang menaungi setiap pelayanan sekolah.</li><li><strong>Salib:</strong> lambang cinta kasih Kristus dan pengorbanan.</li><li><strong>Bunga Teratai:</strong> ilmu pengetahuan dan kebijaksanaan.</li><li><strong>Warna Kuning:</strong> kemuliaan dan keabadian.</li><li><strong>Warna Merah:</strong> semangat pekerja yang rajin dan berani.</li><li><strong>Warna Putih:</strong> kesederhanaan, kemurnian, dan keadilan.</li><li><strong>Warna Hijau:</strong> pengharapan, kesejukan, dan kedamaian.</li></ul>', status: 'publish' }
      ],
      categories: [{ id: 'c1', name: 'Kegiatan Sekolah' }, { id: 'c2', name: 'Prestasi' }, { id: 'c3', name: 'Pengumuman' }],
      agenda: [
        { id: 'a1', title: 'Rapat Wali Murid', start_date: d(3), start_time: '08:00', end_time: '11:00', location: 'Aula Sekolah' },
        { id: 'a2', title: 'Penilaian Sumatif Akhir Semester', start_date: d(8), start_time: '07:30', end_time: '12:00', location: 'Seluruh Ruang Kelas' },
        { id: 'a3', title: 'Pentas Seni dan Budaya', start_date: d(15), start_time: '08:00', end_time: '16:00', location: 'Lapangan Sekolah' },
        { id: 'a4', title: 'Jumat Bersih & Jumat Sehat', start_date: d(21), start_time: '07:00', end_time: '09:00', location: 'Lingkungan Sekolah' },
        { id: 'a5', title: 'Peringatan Hari Guru', start_date: d(25), start_time: '08:00', end_time: '12:00', location: 'Aula Sekolah' }
      ],
      gallery: [
        { id: 'g1', title: 'Kegiatan Belajar Mengajar', date: d(-10), cover: 'assets/img/fasilitas-kelas.jpg', items: [
          { id: 'gi1', image: 'assets/img/fasilitas-kelas.jpg', caption: 'Kegiatan belajar di ruang kelas' },
          { id: 'gi2', image: 'assets/img/fasilitas-lab-komputer.jpg', caption: 'Pembelajaran di laboratorium komputer' },
          { id: 'gi3', image: 'assets/img/fasilitas-perpustakaan.jpg', caption: 'Kegiatan di perpustakaan' }
        ] },
        { id: 'g2', title: 'Kegiatan dan Perayaan Sekolah', date: d(-30), cover: 'assets/img/hero-upacara.jpg', items: [
          { id: 'gi4', image: 'assets/img/hero-pengibaran.jpg', caption: 'Upacara bendera HUT Kemerdekaan RI' },
          { id: 'gi5', image: 'assets/img/kegiatan-hut76.jpg', caption: 'Perayaan HUT ke-76 sekolah' },
          { id: 'gi6', image: 'assets/img/kegiatan-drumband.jpg', caption: 'Penampilan drumband sekolah' }
        ] }
      ],
      achievements: [
        { id: 'ac1', title: 'Siswa Berprestasi — Samuel Jason Santoso', student_name: 'Samuel Jason Santoso', level: 'sekolah', rank: 'Siswa Berprestasi', year: 2023, image: '' },
        { id: 'ac2', title: 'Siswa Berprestasi — Bryan Evan Haryanto', student_name: 'Bryan Evan Haryanto', level: 'sekolah', rank: 'Siswa Berprestasi', year: 2023, image: '' },
        { id: 'ac3', title: 'Siswa Berprestasi — Jesslyn Susanto', student_name: 'Jesslyn Susanto', level: 'sekolah', rank: 'Siswa Berprestasi', year: 2023, image: '' },
        { id: 'ac4', title: 'Siswa Berprestasi — Aurielle Stephney Surya Winata', student_name: 'Aurielle Stephney Surya Winata', level: 'sekolah', rank: 'Siswa Berprestasi', year: 2023, image: '' },
        { id: 'ac5', title: 'Siswa Berprestasi — Gabriela Remalya Avrilyn Sahitya', student_name: 'Gabriela Remalya Avrilyn Sahitya', level: 'sekolah', rank: 'Siswa Berprestasi', year: 2023, image: '' }
      ],
      teachers: [
        { id: 't1', name: 'Yohanes Sucipto, S.Ag.', subject: 'Pendidikan Agama', position: 'Kepala Sekolah', photo: '' },
        { id: 't2', name: 'Rosariana Wulandari, S.Pd.', subject: 'Pendidikan Pancasila / PPKn', position: 'Wakil Kepala Sekolah, Wali Kelas 8B', photo: '' },
        { id: 't3', name: 'Khosmas Aditya, S.Pd.', subject: 'Matematika', position: 'Sie Kurikulum, Wali Kelas 8C', photo: '' },
        { id: 't4', name: 'Theresia Rusdiwardani, S.Pd.', subject: 'Bahasa Inggris', position: 'Sie Kesiswaan, Wali Kelas 9A', photo: '' },
        { id: 't5', name: 'Eva Lamria Aritonang, S.Pd., M.Pd.', subject: 'IPA', position: 'Wali Kelas 7A', photo: '' }
      ],
      facilities: [
        { id: 'f1', name: 'Ruang Kelas', desc: 'Ruang kelas nyaman dengan LCD dan pojok literasi.', image: 'assets/img/fasilitas-kelas.jpg' },
        { id: 'f2', name: 'Laboratorium IPA', desc: 'Praktikum IPA dengan peralatan pendukung pembelajaran.', image: 'assets/img/fasilitas-lab-ipa.jpg' },
        { id: 'f3', name: 'Perpustakaan', desc: 'Koleksi buku pelajaran, referensi, dan buku bacaan peserta didik.', image: 'assets/img/fasilitas-perpustakaan.jpg' },
        { id: 'f4', name: 'Laboratorium Komputer', desc: 'Lab komputer untuk pembelajaran informatika dan literasi digital.', image: 'assets/img/fasilitas-lab-komputer.jpg' },
        { id: 'f5', name: 'Aula', desc: 'Kegiatan rapat, pentas seni, dan acara sekolah.', image: 'assets/img/fasilitas-aula.jpg' },
        { id: 'f6', name: 'Lapangan Olahraga', desc: 'Lapangan untuk kegiatan olahraga dan upacara sekolah.', image: 'assets/img/fasilitas-lapangan.jpg' }
      ],
      extracurricular: [
        { id: 'e1', name: 'Pramuka', coach: 'Pembina Pramuka', schedule: 'Sesuai jadwal sekolah', desc: 'Membentuk kemandirian, kedisiplinan, dan jiwa kepemimpinan.', image: 'assets/img/fasilitas-pramuka.jpg' },
        { id: 'e2', name: 'Basket', coach: 'Pembina Basket', schedule: 'Sesuai jadwal sekolah', desc: 'Mengembangkan keterampilan basket dan kerja sama tim.', image: 'assets/img/fasilitas-lapangan.jpg' },
        { id: 'e3', name: 'Drumband', coach: 'Pembina Drumband', schedule: 'Sesuai jadwal sekolah', desc: 'Melatih kekompakan dan keterampilan bermusik dalam formasi drumband.', image: 'assets/img/fasilitas-drumband.jpg' },
        { id: 'e4', name: 'English Club', coach: 'Pembina English Club', schedule: 'Sesuai jadwal sekolah', desc: 'Meningkatkan kemampuan bahasa Inggris melalui percakapan dan presentasi.', image: 'assets/img/fasilitas-kelas.jpg' },
        { id: 'e5', name: 'Karawitan', coach: 'Pembina Karawitan', schedule: 'Sesuai jadwal sekolah', desc: 'Melestarikan seni musik tradisional Jawa.', image: 'assets/img/fasilitas-seni.jpg' },
        { id: 'e6', name: 'Wushu', coach: 'Pembina Wushu', schedule: 'Sesuai jadwal sekolah', desc: 'Olahraga bela diri wushu untuk kebugaran dan prestasi.', image: 'assets/img/fasilitas-lapangan.jpg' }
      ],
      alumni: [
        { id: 'al1', name: 'Antonius Bagas Prakoso', graduation_year: 2022, program_name: 'Reguler', university: 'SMA Katolik Santa Maria Kediri', occupation: 'Pelajar SMA', testimonial: 'Nilai-nilai Vinsensian membentuk cara saya bersikap dan melayani sesama.' },
        { id: 'al2', name: 'Theresia Ayu Lestari', graduation_year: 2023, program_name: 'Reguler', university: 'SMA Negeri 2 Kediri', occupation: 'Pelajar SMA', testimonial: 'Guru-guru mendampingi setiap siswa untuk menemukan potensinya.' }
      ],
      books: [
        { id: 'b1', code: 'B-001', title: 'Matematika untuk SMP Kelas VII', author: 'Kemendikbudristek', category: 'Matematika', stock: 10, available: 8, year: 2026 },
        { id: 'b2', code: 'B-002', title: 'Laskar Pelangi', author: 'Andrea Hirata', category: 'Novel', stock: 5, available: 3, year: 2005 },
        { id: 'b3', code: 'B-003', title: 'Ilmu Pengetahuan Alam untuk SMP Kelas VII', author: 'Kemendikbudristek', category: 'IPA', stock: 8, available: 8, year: 2026 },
        { id: 'b4', code: 'B-004', title: 'Bahasa Indonesia untuk SMP Kelas VII', author: 'Kemendikbudristek', category: 'Bahasa Indonesia', stock: 8, available: 8, year: 2026 }
      ],
      downloads: [
        { id: 'dl1', title: 'Kalender Akademik', category: 'Akademik', file_url: '#', desc: 'Jadwal kegiatan akademik satu tahun.' },
        { id: 'dl2', title: 'Juknis PPDB', category: 'PPDB', file_url: '#', desc: 'Petunjuk teknis pelaksanaan PPDB.' }
      ],
      redirects: [],
      stats: { students: 288, teachers: 32, alumni: 500, programs: 1, achievements: 5, books: 10 },
      ppdb: {
        open: true, info: 'Pendaftaran peserta didik baru SMP Katolik Santa Maria Kediri dibuka. Silakan daftar online melalui portal PPDB.',
        year: { id: 'y1', name: '2026/2027' },
        programs: [{ id: 'pr1', code: 'REG', name: 'Reguler', desc: 'Program pendidikan jenjang SMP dengan Kurikulum Merdeka dan penguatan karakter Vinsensian.' }],
        jalur: [{ id: 'j1', name: 'Prestasi Akademik', desc: 'Seleksi berdasarkan nilai rapor dan prestasi akademik', fee: 0 }, { id: 'j2', name: 'Prestasi Non-Akademik', desc: 'Seleksi berdasarkan prestasi seni, olahraga, atau bidang lain', fee: 0 }, { id: 'j3', name: 'Umum', desc: 'Pendaftaran reguler calon peserta didik baru', fee: 0 }],
        waves: [{ id: 'w1', name: 'Gelombang 1', start_date: d(-10), end_date: d(20), fee: 0, status: 'buka' }, { id: 'w2', name: 'Gelombang 2', start_date: d(21), end_date: d(50), fee: 0, status: 'buka' }],
        docs: [
          { id: 'dr1', name: 'Kartu Keluarga', required: true, max_mb: 5 }, { id: 'dr2', name: 'Akta Kelahiran', required: true, max_mb: 5 },
          { id: 'dr3', name: 'Ijazah / SKL SD-MI', required: true, max_mb: 5 }, { id: 'dr4', name: 'Rapor Semester 1-5', required: true, max_mb: 10 },
          { id: 'dr5', name: 'Pas Foto 3x4', required: true, max_mb: 2 }, { id: 'dr6', name: 'KIP / PIP', required: false, max_mb: 5 }
        ],
        quotas: [
          { program_id: 'pr1', program: 'Reguler', program_code: 'REG', jalur_id: 'j1', jalur: 'Prestasi Akademik', quota: 51, used: 0, remaining: 51 },
          { program_id: 'pr1', program: 'Reguler', program_code: 'REG', jalur_id: 'j2', jalur: 'Prestasi Non-Akademik', quota: 26, used: 0, remaining: 26 },
          { program_id: 'pr1', program: 'Reguler', program_code: 'REG', jalur_id: 'j3', jalur: 'Umum', quota: 51, used: 0, remaining: 51 }
        ],
        total_quota: 128, total_used: 0, announcement_published: false,
        bank: { name: '', account: '', holder: 'SMP Katolik Santa Maria Kediri' },
        fee_reregister: 0,
        contact: { phone: '(0354) 687084', wa: '6282189800063', email: 'smpksantamariakdr@yahoo.com' }
      }
    };
  };
})(window.SP);
