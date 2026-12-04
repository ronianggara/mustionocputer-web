/* =========================================================
   SEKOLAHPRO - Website publik (hash router)
   ========================================================= */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var S = null;
  var SELF = null;
  var W = { self: null, step: 1 };
  var heroTimer = null;
  var beritaState = { type: '', cat: '', q: '' };
  var TOK_KEY = 'sp_app_token';
  var MB = 1024 * 1024;

  var PH = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10"><rect width="16" height="10" fill="#e8f5ee"/><circle cx="8" cy="3.6" r="1.3" fill="#9dcab6"/><path d="M1.5 10.2 6 5.5l2.8 2.8 2.6-2.6 3.1 3.1v1.4z" fill="#c7e5d6"/></svg>');

  var RELIGION = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
  var PRESTASI = [['none', 'Tidak ada'], ['sekolah', 'Tingkat Sekolah'], ['kecamatan', 'Tingkat Kecamatan'], ['kabupaten', 'Tingkat Kabupaten/Kota'], ['provinsi', 'Tingkat Provinsi'], ['nasional', 'Tingkat Nasional'], ['internasional', 'Tingkat Internasional']];
  var STATUS_LABEL = {
    DRAFT: 'Draf', TERKIRIM: 'Terkirim', TERVERIFIKASI: 'Terverifikasi', LULUS: 'Lulus', CADANGAN: 'Cadangan',
    TIDAK_LULUS: 'Tidak Lulus', DAFTAR_ULANG: 'Daftar Ulang', SISWA: 'Siswa'
  };
  var STATUS_TONE = {
    DRAFT: 'badge', TERKIRIM: 'badge-blue', TERVERIFIKASI: 'badge-blue', LULUS: 'badge-green',
    CADANGAN: 'badge-amber', TIDAK_LULUS: 'badge-red', DAFTAR_ULANG: 'badge-gold', SISWA: 'badge-green'
  };
  var INV_LABEL = { BELUM_BAYAR: 'Belum Bayar', MENUNGGU_VERIFIKASI: 'Menunggu Verifikasi', LUNAS: 'Lunas', BATAL: 'Dibatalkan' };
  var INV_TONE = { BELUM_BAYAR: 'badge-red', MENUNGGU_VERIFIKASI: 'badge-amber', LUNAS: 'badge-green', BATAL: 'badge' };
  var DOC_LABEL = { PENDING: 'Menunggu', VERIFIED: 'Terverifikasi', REJECTED: 'Ditolak' };
  var DOC_TONE = { PENDING: 'badge-amber', VERIFIED: 'badge-green', REJECTED: 'badge-red' };

  /* ---------- util ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function tok() { try { return localStorage.getItem(TOK_KEY) || ''; } catch (e) { return ''; } }
  function setTok(t) { try { localStorage.setItem(TOK_KEY, t); } catch (e) { } if (SP.cacheClear) SP.cacheClear(); }
  function clearTok() { try { localStorage.removeItem(TOK_KEY); } catch (e) { } if (SP.cacheClear) SP.cacheClear(); }
  function esc(s) { return SP.esc(s); }
  function num(n) { return Number(n || 0).toLocaleString('id-ID'); }
  function tahunAjaran(v) {
    var s = String(v == null ? '' : v);
    var m = s.match(/\d{4}\s*\/\s*\d{4}/);
    if (m) return m[0].replace(/\s+/g, '');
    var y = new Date().getFullYear();
    return y + '/' + (y + 1);
  }
  function offline() { return SP.offline || !SP.hasApi(); }
  function img(src, alt, cls) {
    return '<img src="' + esc(src || PH) + '" alt="' + esc(alt || '') + '" loading="lazy"' + (cls ? ' class="' + cls + '"' : '') + ' onerror="SP.imgFail(this)">';
  }
  function catName(id) { var c = (S.categories || []).filter(function (x) { return String(x.id) === String(id); })[0]; return c ? c.name : 'Umum'; }
  function empty(t, sub) {
    return '<div class="empty">' + SP.icon('info', 26) + '<div style="margin-top:10px;font-weight:700;color:var(--ink-2)">' + esc(t) + '</div>' + (sub ? '<div style="margin-top:4px;font-size:12.5px">' + esc(sub) + '</div>' : '') + '</div>';
  }
  function loading(t) { return '<div class="loading"><span class="spinner"></span> ' + esc(t || 'Memuat…') + '</div>'; }
  function offlineNote(txt) {
    return '<div class="form-note" style="border:1px solid var(--warn);border-left:4px solid var(--warn);margin-bottom:18px">' +
      '<b>Mode pratinjau.</b> ' + esc(txt || 'Backend Google Sheets belum terhubung. Isi API_URL pada assets/js/config.js untuk mengaktifkan fitur ini.') + '</div>';
  }
  function setMeta(attr, key, val) {
    var el = document.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute('content', val || '');
  }
  function setSEO(title, desc, image, type) {
    var st = S.settings || {};
    var school = st.school_name || 'Sekolah';
    var full = title ? title + ' — ' + school : school + ' — ' + (st.tagline || 'Website Resmi Sekolah');
    var d = desc || st.description || '';
    document.title = full;
    setMeta('name', 'description', d);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', d);
    setMeta('property', 'og:type', type || 'website');
    setMeta('property', 'og:image', image || ((SP.cfg.SITE_URL || '') + '/assets/img/og-default.svg'));
    setMeta('property', 'og:url', (SP.cfg.SITE_URL || location.origin + location.pathname) + location.hash);
    setMeta('name', 'twitter:title', full);
    setMeta('name', 'twitter:description', d);
    var ld = document.getElementById('ldSchool');
    if (ld) {
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org', '@type': 'School', name: school,
        url: SP.cfg.SITE_URL || '', logo: (SP.cfg.SITE_URL || '') + '/assets/img/favicon.svg',
        description: st.description || '', telephone: st.phone || '',
        email: st.email || '',
        address: { '@type': 'PostalAddress', streetAddress: st.address || '', addressCountry: 'ID' }
      });
    }
  }
  function pageHero(opts) {
    var crumbs = '<a href="#/">Beranda</a>';
    (opts.crumb || []).forEach(function (c) {
      crumbs += '<span>/</span>' + (c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span>' + esc(c[0]) + '</span>');
    });
    return '<section class="page-hero"><div class="container">' +
      '<div class="breadcrumb">' + crumbs + '</div>' +
      (opts.kicker ? '<div class="kicker" style="color:#6ee7b7">' + esc(opts.kicker) + '</div>' : '') +
      '<h1>' + esc(opts.title) + '</h1>' +
      (opts.sub ? '<p>' + esc(opts.sub) + '</p>' : '') +
      (opts.actions ? '<div class="hero-actions" style="margin-top:22px">' + opts.actions + '</div>' : '') +
      '</div></section>';
  }
  function sectionHead(kicker, title, sub, center) {
    return '<div class="section-head' + (center ? ' center' : '') + '">' +
      (kicker ? '<div class="kicker">' + esc(kicker) + '</div>' : '') +
      '<h2 class="section-title">' + esc(title) + '</h2>' +
      (sub ? '<p class="section-sub">' + esc(sub) + '</p>' : '') + '</div>';
  }
  function statusBadge(st) { return '<span class="' + (STATUS_TONE[st] || 'badge') + '">' + esc(STATUS_LABEL[st] || st || '-') + '</span>'; }
  function invBadge(st) { return '<span class="' + (INV_TONE[st] || 'badge') + '">' + esc(INV_LABEL[st] || st) + '</span>'; }
  function copyText(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { SP.toast('Disalin ke papan klip.', 'ok'); });
    else SP.toast('Salin manual: ' + t);
  }
  var SOCIAL = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2zm5.3 14.1c-.2.7-1.3 1.3-1.8 1.4-.5 0-1 .2-3.4-.8s-3.9-3.6-4-3.8c-.2-.2-1-1.3-1-2.5s.6-1.8.8-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.6c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.1 1 2 .8 2.3.7.2-.1.4-.3.6-.5l.7-.9c.2-.2.4-.2.6-.1l2 1c.3.1.5.2.5.3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12s0-3.2-.4-4.7c-.2-.9-.9-1.5-1.7-1.7C18.3 5.2 12 5.2 12 5.2s-6.3 0-7.9.4c-.8.2-1.5.8-1.7 1.7C2 8.8 2 12 2 12s0 3.2.4 4.7c.2.9.9 1.5 1.7 1.7 1.6.4 7.9.4 7.9.4s6.3 0 7.9-.4c.8-.2 1.5-.8 1.7-1.7.4-1.5.4-4.7.4-4.7zM10 15.5v-7l6 3.5-6 3.5z"/></svg>'
  };

  /* ---------- tema ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('sp_theme', t); } catch (e) { }
  }
  function initTheme() {
    var t = 'light';
    try { t = localStorage.getItem('sp_theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) { }
    applyTheme(t);
    var b = document.getElementById('themeBtn');
    if (b) b.onclick = function () {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    };
  }

  /* ---------- chrome ---------- */
  var NAV = [
    ['#/', 'Beranda', ''], ['#/profil', 'Profil', 'profil'], ['#/berita', 'Berita', 'berita'],
    ['#/agenda', 'Agenda', 'agenda'], ['#/galeri', 'Galeri', 'galeri'], ['#/kontak', 'Kontak', 'kontak']
  ];
  var MOBILE = [
    ['#/', 'Beranda'], ['#/profil', 'Profil Sekolah'], ['#/guru', 'Guru & Staf'], ['#/fasilitas', 'Fasilitas'],
    ['#/ekskul', 'Ekstrakurikuler'], ['#/alumni', 'Alumni'], ['#/berita', 'Berita & Pengumuman'], ['#/agenda', 'Agenda'],
    ['#/galeri', 'Galeri'], ['#/perpustakaan', 'Perpustakaan Online'], ['#/unduhan', 'Pusat Unduhan'],
    ['#/kontak', 'Kontak'], ['#/pengaduan', 'Pengaduan'], ['#/lacak', 'Lacak Tiket'], ['#/ppdb', 'PPDB Online'],
    ['#/ppdb/hasil', 'Cek Hasil Seleksi'], ['#/ppdb/portal', 'Portal Pendaftar']
  ];
  function hydrateChrome() {
    var st = S.settings || {};
    var school = st.school_name || 'Sekolah';
    document.getElementById('brandName').textContent = school;
    document.getElementById('brandTag').textContent = st.tagline || 'Website Resmi Sekolah';
    document.getElementById('footName').textContent = school;
    document.getElementById('footName2').textContent = school;
    document.getElementById('footTag').textContent = st.tagline || '';
    document.getElementById('footDesc').textContent = st.description || '';
    var initials = SP.initials(school) || 'SP';
    var logoHtml = st.logo_url ? '<img src="' + esc(st.logo_url) + '" alt="Logo">' : esc(initials);
    document.getElementById('brandLogo').innerHTML = logoHtml;
    document.getElementById('footLogo').innerHTML = logoHtml;
    var addr = document.getElementById('tbAddress');
    if (addr) addr.innerHTML = SP.icon('map-pin', 14) + '<span>' + esc(st.address || 'Alamat sekolah') + '</span>';
    var em = document.getElementById('tbEmail');
    if (em) em.innerHTML = SP.icon('mail', 14) + '<span>' + esc(st.email || '') + '</span>';
    var open = S.ppdb && S.ppdb.open;
    var tbOpen = document.getElementById('tbOpen');
    if (tbOpen) tbOpen.textContent = open ? 'PPDB ' + tahunAjaran(S.ppdb && S.ppdb.year && S.ppdb.year.name) + ' dibuka' : 'PPDB ditutup';
    document.getElementById('mainNav').innerHTML = NAV.map(function (n) {
      return '<a href="' + n[0] + '" data-nav="' + n[2] + '">' + n[1] + '</a>';
    }).join('');
    document.getElementById('mobileLinks').innerHTML = MOBILE.map(function (n) {
      return '<a href="' + n[0] + '">' + n[1] + '</a>';
    }).join('');
    document.getElementById('footAddress').textContent = st.address || '—';
    document.getElementById('footContact').innerHTML = esc(st.phone || '') + (st.email ? '<br>' + esc(st.email) : '');
    var soc = '';
    if (st.wa) soc += '<a href="https://wa.me/' + esc(String(st.wa).replace(/\D/g, '')) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + SOCIAL.wa + '</a>';
    if (st.instagram) soc += '<a href="' + esc(st.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram">' + SOCIAL.ig + '</a>';
    if (st.facebook) soc += '<a href="' + esc(st.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook">' + SOCIAL.fb + '</a>';
    if (st.youtube) soc += '<a href="' + esc(st.youtube) + '" target="_blank" rel="noopener" aria-label="YouTube">' + SOCIAL.yt + '</a>';
    if (st.email) soc += '<a href="mailto:' + esc(st.email) + '" aria-label="Email">' + SP.icon('mail') + '</a>';
    document.getElementById('footSocial').innerHTML = soc;
    document.getElementById('footYear').textContent = new Date().getFullYear();
    var ppdbBtn = document.querySelector('.nav-actions .btn-primary span');
    if (ppdbBtn && S.ppdb && S.ppdb.year) ppdbBtn.textContent = 'PPDB ' + tahunAjaran(S.ppdb.year.name).split('/')[0];
    if (st.ga_id && /^G-/.test(st.ga_id)) {
      var gs = document.createElement('script');
      gs.async = true; gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(st.ga_id);
      document.head.appendChild(gs);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', st.ga_id);
    }
  }
  function setActiveNav(top) {
    $$('#mainNav a').forEach(function (a) {
      var k = a.getAttribute('data-nav');
      var on = (k === '' && (top === '' || top === undefined)) || (k && top === k);
      a.classList.toggle('active', on);
    });
  }
  function setupGlobal() {
    var menuBtn = document.getElementById('menuBtn');
    var mobileNav = document.getElementById('mobileNav');
    var menuClose = document.getElementById('menuClose');
    if (menuBtn) menuBtn.onclick = function () { mobileNav.classList.add('open'); };
    if (menuClose) menuClose.onclick = function () { mobileNav.classList.remove('open'); };
    if (mobileNav) mobileNav.addEventListener('click', function (e) {
      if (e.target === mobileNav || e.target.tagName === 'A') mobileNav.classList.remove('open');
    });
    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lightboxImg');
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-lightbox]') : null;
      if (a) { e.preventDefault(); lbImg.src = a.getAttribute('data-lightbox'); lb.classList.add('open'); }
    });
    function closeLb() { lb.classList.remove('open'); lbImg.src = ''; }
    document.getElementById('lightboxClose').onclick = closeLb;
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
    SP.imgFail = function (el) { el.onerror = null; el.src = PH; };
    document.body.setAttribute('data-app', 'public');
  }

  /* ---------- router ---------- */
  function parts() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    return h.split('?')[0].split('/').filter(Boolean);
  }
  function go(path) { location.hash = path; }
  function route() {
    if (!S) return;
    renderRoute();
    SP.checkRev();
  }
  function renderRoute() {
    window.clearInterval(heroTimer);
    var p = parts();
    var top = p[0] || '';
    window.scrollTo(0, 0);
    setActiveNav(top);
    switch (top) {
      case '': return renderHome();
      case 'profil': return renderProfil();
      case 'halaman': return renderHalaman(p[1]);
      case 'guru': return renderGuru();
      case 'fasilitas': return renderFasilitas();
      case 'ekskul': return renderEkskul();
      case 'alumni': return renderAlumni();
      case 'perpustakaan': return renderPerpus();
      case 'unduhan': return renderUnduhan();
      case 'berita': return p[1] ? renderPost(p[1]) : renderBerita();
      case 'agenda': return renderAgenda();
      case 'galeri': return renderGaleri();
      case 'kontak': return renderKontak();
      case 'pengaduan': return renderPengaduan();
      case 'lacak': return renderLacak();
      case 'ppdb': return routePpdb(p[1] || '');
      case 'login': location.replace('#/ppdb/portal'); return;
      default: return render404(p.join('/'));
    }
  }
  function render404(path) {
    var redirect = (S.redirects || []).filter(function (r) { return String(r.from || '').replace(/^#?\/?/, '') === path; })[0];
    if (redirect && redirect.to) { location.replace('#' + (String(redirect.to).charAt(0) === '#' ? String(redirect.to).slice(1) : '/' + String(redirect.to))); return; }
    setSEO('Halaman tidak ditemukan', 'Halaman yang Anda cari tidak tersedia.');
    app.innerHTML = pageHero({ title: '404 — Halaman Tidak Ditemukan', sub: 'Halaman yang Anda tuju tidak ada atau sudah dipindahkan.' }) +
      '<section class="section"><div class="container"><a class="btn btn-primary" href="#/">' + SP.icon('arrow-right') + ' Kembali ke Beranda</a></div></section>';
  }

  /* ---------- beranda ---------- */
  function renderHome() {
    var st = S.settings || {};
    var pp = S.ppdb || {};
    var year = tahunAjaran(pp.year && pp.year.name);
    var posts = S.posts || [];
    var agenda = (S.agenda || []).filter(function (a) { return String(a.start_date) >= SP.today(); });
    if (!agenda.length) agenda = (S.agenda || []).slice(0, 4);
    agenda = agenda.slice(0, 4);
    var photos = [];
    (S.gallery || []).forEach(function (g) { (g.items || []).forEach(function (it) { photos.push({ img: it.image, cap: it.caption || g.title }); }); });
    var headmaster = (S.teachers || []).filter(function (t) { return t.name === st.headmaster; })[0] || (S.teachers || [])[0];
    setSEO('', st.description, '', 'website');

    var slides = (S.sliders || []);
    if (!slides.length) slides = [{ title: st.school_name || 'Selamat Datang', subtitle: st.tagline || '', image: '', cta_text: '', cta_link: '' }];
    var hero = '<section class="hero">' + slides.map(function (sl, i) {
      return '<div class="hero-slide' + (i === 0 ? ' active' : '') + '">' +
        '<div class="bg" style="background-image:url(\'' + esc(sl.image || PH).replace(/'/g, '%27') + '\')"></div><div class="shade"></div>' +
        '<div class="container hero-stage"><div class="hero-inner">' +
        '<span class="hero-kicker"><span class="pulse"></span>' + esc(pp.open ? 'PPDB ' + year + ' dibuka' : 'Terakreditasi ' + (st.accreditation || 'A')) + '</span>' +
        '<h1>' + esc(sl.title) + '</h1>' +
        (sl.subtitle ? '<p>' + esc(sl.subtitle) + '</p>' : '') +
        '<div class="hero-actions">' +
        (sl.cta_text ? '<a class="btn btn-primary" href="' + esc(sl.cta_link || '#/ppdb') + '">' + esc(sl.cta_text) + SP.icon('arrow-right') + '</a>' : '') +
        '<a class="btn btn-outline" href="#/profil">Profil Sekolah</a></div></div></div></div>';
    }).join('') +
      (slides.length > 1 ? '<button class="hero-arrow prev" aria-label="Sebelumnya">' + SP.icon('chevron-left') + '</button><button class="hero-arrow next" aria-label="Berikutnya">' + SP.icon('chevron-right') + '</button><div class="hero-dots">' + slides.map(function (_, i) { return '<button class="' + (i === 0 ? 'active' : '') + '"></button>'; }).join('') + '</div><div class="hero-index">01 / ' + ('0' + slides.length).slice(-2) + '</div>' : '') +
      '</section>';

    var st8 = S.stats || {};
    var stats = '<section class="section tight" style="margin-top:-44px;position:relative;z-index:4"><div class="container"><div class="stats-band">' +
      [['Siswa Aktif', num(st8.students)], ['Guru & Staf', num(st8.teachers)], ['Alumni', num(st8.alumni)], ['Prestasi', num(st8.achievements)]].map(function (s) {
        return '<div class="stat-item"><b>' + s[1] + '</b><span>' + s[0] + '</span></div>';
      }).join('') + '</div></div></section>';

    var welcome = '<section class="section welcome-sec"><div class="container"><div class="welcome">' +
      '<div class="welcome-photo"><div class="frame">' + img(headmaster && headmaster.photo, st.headmaster || 'Kepala Sekolah') + '</div>' +
      '<div class="nameplate"><b>' + esc(st.headmaster || 'Kepala Sekolah') + '</b><span>Kepala Sekolah</span></div></div>' +
      '<div class="welcome-body"><div class="kicker">Sambutan Kepala Sekolah</div><h2 class="section-title">Membangun Generasi Unggul dan Berkarakter</h2>' +
      '<p>' + esc(st.description || '') + '</p>' +
      (st.motto ? '<div class="quote">“' + esc(st.motto) + '”</div>' : '') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">' +
      '<a class="btn btn-primary" href="#/profil">Tentang Sekolah' + SP.icon('arrow-right') + '</a>' +
      '<a class="btn btn-outline" href="#/guru">Guru &amp; Staf</a></div></div></div></div></section>';

    var programs = '<section class="section" style="background:var(--bg-2)"><div class="container">' +
      sectionHead('Program Peminatan', 'Pilih Jalur Terbaikmu', 'Kurikulum Merdeka dengan tiga program peminatan yang fleksibel.') +
      '<div class="grid grid-3">' + (pp.programs || []).map(function (p) {
        return '<div class="program-card"><div class="code">' + esc(p.code || '') + '</div><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc || '') + '</p><div class="meta"><span class="badge badge-green">Kurikulum Merdeka</span><span class="badge">Akreditasi A</span></div></div>';
      }).join('') + '</div></div></section>';

    var feat = posts[0];
    var news = '<section class="section"><div class="container">' +
      sectionHead('Informasi Terbaru', 'Berita & Pengumuman', 'Ikuti kabar terbaru seputar kegiatan dan prestasi sekolah.') +
      (posts.length ? '<div class="news-grid">' +
        (feat ? '<article class="news-card news-hero"><div class="thumb">' + img(feat.image, feat.title) + '</div><div class="body">' +
          '<span class="tag">' + esc(catName(feat.category_id)) + '</span><h3><a href="#/berita/' + esc(feat.slug) + '">' + esc(feat.title) + '</a></h3>' +
          '<div class="meta"><span>' + SP.tgl(feat.published_at || feat.created_at) + '</span><span>' + esc(feat.author || 'Humas') + '</span></div>' +
          '<p>' + esc(feat.excerpt || '') + '</p><a class="btn btn-outline btn-sm" href="#/berita/' + esc(feat.slug) + '" style="align-self:flex-start;margin-top:6px">Baca Selengkapnya</a></div></article>' : '') +
        '<div class="news-stack">' + posts.slice(1, 3).map(postCard).join('') + '</div></div>' : empty('Belum ada berita.')) +
      '<div style="text-align:center;margin-top:26px"><a class="btn btn-outline" href="#/berita">Lihat Semua Berita' + SP.icon('arrow-right') + '</a></div></div></section>';

    var agendaHtml = '<div class="panel"><div class="panel-head"><h3>' + SP.icon('calendar', 18) + ' Agenda Terdekat</h3><a class="btn btn-ghost btn-sm" href="#/agenda">Semua</a></div><div class="panel-body">' +
      (agenda.length ? '<div class="agenda-list">' + agenda.map(agendaRow).join('') + '</div>' : empty('Belum ada agenda.')) + '</div></div>';
    var galHtml = '<div class="panel"><div class="panel-head"><h3>' + SP.icon('image', 18) + ' Galeri Kegiatan</h3><a class="btn btn-ghost btn-sm" href="#/galeri">Semua</a></div><div class="panel-body">' +
      (photos.length ? '<div class="gallery-grid">' + photos.slice(0, 5).map(function (p) {
        return '<a href="#" data-lightbox="' + esc(p.img) + '">' + img(p.img, p.cap) + '<span class="cap">' + esc(p.cap) + '</span></a>';
      }).join('') + '</div>' : empty('Belum ada foto.')) + '</div></div>';

    var awards = '<section class="section" style="background:var(--bg-2)"><div class="container">' +
      sectionHead('Prestasi', 'Penghargaan & Juara', 'Capaian siswa kami di berbagai tingkat kompetisi.') +
      '<div class="grid grid-4">' + (S.achievements || []).slice(0, 4).map(function (a) {
        return '<div class="award-card"><div class="thumb">' + img(a.image, a.title) + '</div><div class="body"><h3>' + esc(a.title) + '</h3><div class="meta"><span class="medal">' + SP.icon('award', 14) + ' ' + esc(a.rank || a.level || '') + '</span><span>' + esc(a.year || '') + '</span></div></div></div>';
      }).join('') + '</div></div></section>';

    var cta = '<section class="section"><div class="container"><div class="cta-band"><div class="cta-inner"><div>' +
      '<div class="kicker" style="color:#6ee7b7">PPDB Online ' + esc(year) + '</div>' +
      '<h2>Bergabunglah Bersama Kami</h2><p>' + esc(pp.info || 'Pendaftaran peserta didik baru dibuka secara online, mudah dan transparan.') + '</p>' +
      '<div class="cta-stats"><div><b>' + num(pp.total_quota || 0) + '</b><span>Total Kuota</span></div><div><b>' + num(pp.total_used || 0) + '</b><span>Pendaftar</span></div><div><b>' + (pp.programs || []).length + '</b><span>Program</span></div></div></div>' +
      '<div class="cta-actions"><a class="btn btn-gold" href="#/ppdb/daftar">Daftar Sekarang' + SP.icon('arrow-right') + '</a><a class="btn btn-outline" href="#/ppdb/hasil" style="border-color:rgba(255,255,255,.4);color:#fff">Cek Hasil Seleksi</a></div></div></div></div></section>';

    app.innerHTML = hero + stats + welcome + programs + news +
      '<section class="section tight"><div class="container"><div class="grid grid-2">' + agendaHtml + galHtml + '</div></div></section>' + awards + cta;
    initHero();
  }
  function postCard(p) {
    return '<article class="news-card"><div class="thumb">' + img(p.image, p.title) + '</div><div class="body">' +
      '<span class="tag">' + esc(catName(p.category_id)) + '</span><h3><a href="#/berita/' + esc(p.slug) + '">' + esc(p.title) + '</a></h3>' +
      '<div class="meta"><span>' + SP.tgl(p.published_at || p.created_at) + '</span></div>' +
      '<p>' + esc(p.excerpt || '') + '</p></div></article>';
  }
  function agendaRow(a) {
    var d = String(a.start_date || '').slice(8, 10) || '--';
    var m = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'][Number(String(a.start_date || '').slice(5, 7)) - 1] || '';
    return '<div class="agenda-row"><div class="agenda-date"><b>' + esc(d) + '</b><span>' + m + '</span></div><div class="agenda-main"><b>' + esc(a.title) + '</b><span>' +
      '<i>' + SP.icon('clock', 13) + ' ' + esc(SP.hari(a.start_date)) + ', ' + esc(SP.tgl(a.start_date)) + (a.start_time ? ' · ' + esc(String(a.start_time).slice(0, 5)) : '') + '</i>' +
      (a.location ? '<i>' + SP.icon('map-pin', 13) + ' ' + esc(a.location) + '</i>' : '') + '</span></div></div>';
  }
  function initHero() {
    var slides = $$('.hero .hero-slide');
    if (slides.length < 2) return;
    var dots = $$('.hero-dots button');
    var idx = 0;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
      var ix = $('.hero-index');
      if (ix) ix.textContent = ('0' + (idx + 1)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
    }
    $('.hero-arrow.next').onclick = function () { show(idx + 1); };
    $('.hero-arrow.prev').onclick = function () { show(idx - 1); };
    dots.forEach(function (d, i) { d.onclick = function () { show(i); }; });
    heroTimer = setInterval(function () { show(idx + 1); }, 6500);
  }

  /* ---------- profil & halaman ---------- */
  function renderProfil() {
    setSEO('Profil Sekolah', (S.settings || {}).description);
    var pages = S.pages || [];
    app.innerHTML = pageHero({ title: 'Profil Sekolah', sub: S.settings.tagline || '', kicker: 'Tentang Kami' }) +
      '<section class="section"><div class="container"><div class="article-grid"><div>' +
      (pages.length ? '<div class="panel"><div class="panel-head" style="gap:8px">' + pages.map(function (p, i) {
        return '<button class="chip' + (i === 0 ? ' active' : '') + '" data-page-tab="' + esc(p.slug) + '">' + esc(p.title) + '</button>';
      }).join('') + '</div><div class="panel-body"><div class="prose" id="pageContent"></div></div></div>' : empty('Halaman profil belum tersedia.')) +
      '</div><aside class="stack-16"><div class="panel"><div class="panel-body" style="text-align:center">' +
      '<div class="logo-mark" style="margin:0 auto 12px;width:64px;height:64px;font-size:20px">' + esc(SP.initials(S.settings.school_name)) + '</div>' +
      '<h3 style="margin:0 0 4px;font-family:var(--font)">' + esc(S.settings.school_name) + '</h3><p class="muted" style="font-size:12.5px;margin:0 0 14px">' + esc(S.settings.tagline) + '</p>' +
      '<div style="display:grid;gap:9px;text-align:left;font-size:13px">' +
      '<div>' + SP.icon('map-pin', 15) + ' ' + esc(S.settings.address || '-') + '</div>' +
      '<div>' + SP.icon('phone', 15) + ' ' + esc(S.settings.phone || '-') + '</div>' +
      '<div>' + SP.icon('mail', 15) + ' ' + esc(S.settings.email || '-') + '</div>' +
      '<div>' + SP.icon('shield', 15) + ' Akreditasi ' + esc(S.settings.accreditation || 'A') + '</div></div>' +
      '<a class="btn btn-outline btn-block" href="#/kontak" style="margin-top:16px">Hubungi Kami</a></div></div>' +
      '<div class="panel"><div class="panel-body"><h3 style="margin-top:0;font-family:var(--font);font-size:15px">Tautan Cepat</h3>' +
      ['#/guru|Guru & Staf', '#/fasilitas|Fasilitas', '#/ekskul|Ekstrakurikuler', '#/alumni|Alumni', '#/unduhan|Pusat Unduhan'].map(function (x) {
        var p2 = x.split('|');
        return '<a href="' + p2[0] + '" style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line);font-size:13.5px;font-weight:600">' + p2[1] + SP.icon('chevron-right', 15) + '</a>';
      }).join('') + '</div></div></aside></div></div></section>';
    function showPage(slug) {
      var pg = pages.filter(function (p) { return p.slug === slug; })[0] || pages[0];
      var el = document.getElementById('pageContent');
      if (pg) el.innerHTML = pg.content || '<p>—</p>';
      $$('[data-page-tab]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-page-tab') === (pg && pg.slug)); });
    }
    $$('[data-page-tab]').forEach(function (b) { b.onclick = function () { showPage(b.getAttribute('data-page-tab')); }; });
    if (pages.length) showPage(pages[0].slug);
  }
  function renderHalaman(slug) {
    var pg = (S.pages || []).filter(function (p) { return p.slug === slug; })[0];
    if (!pg) return render404('halaman/' + slug);
    setSEO(pg.meta_title || pg.title, pg.meta_desc || pg.excerpt);
    app.innerHTML = pageHero({ title: pg.title, crumb: [[pg.title, '']] }) +
      '<section class="section"><div class="container" style="max-width:820px"><div class="prose">' + (pg.content || '') + '</div></div></section>';
  }

  /* ---------- guru & staf ---------- */
  function renderGuru() {
    setSEO('Guru & Staf', 'Profil guru dan staf ' + S.settings.school_name);
    app.innerHTML = pageHero({ title: 'Guru & Staf', sub: 'Tenaga pendidik profesional dan berdedikasi.', kicker: 'Sumber Daya Manusia' }) +
      '<section class="section"><div class="container">' +
      '<div class="toolbar" style="margin-bottom:20px"><div class="search">' + SP.icon('search', 16) + '<input id="guruSearch" placeholder="Cari nama atau mata pelajaran…"></div></div>' +
      '<div class="grid grid-4" id="guruGrid">' +
      (S.teachers || []).map(function (t) {
        return '<div class="teacher-card" data-search="' + esc((t.name + ' ' + (t.subject || '') + ' ' + (t.position || '')).toLowerCase()) + '">' +
          '<div class="photo">' + (t.photo ? img(t.photo, t.name) : esc(SP.initials(t.name))) + '</div>' +
          '<div class="body"><h3>' + esc(t.name) + '</h3><div class="role">' + esc(t.position || 'Guru') + '</div><div class="sub">' + esc(t.subject || '') + '</div></div></div>';
      }).join('') + '</div></div></section>';
    var input = document.getElementById('guruSearch');
    input.oninput = SP.debounce(function () {
      var q = input.value.toLowerCase().trim();
      $$('#guruGrid .teacher-card').forEach(function (c) {
        c.style.display = !q || c.getAttribute('data-search').indexOf(q) !== -1 ? '' : 'none';
      });
    }, 180);
  }

  /* ---------- fasilitas, ekskul, alumni ---------- */
  function renderFasilitas() {
    setSEO('Fasilitas Sekolah', 'Sarana dan prasarana pendukung pembelajaran.');
    app.innerHTML = pageHero({ title: 'Fasilitas', sub: 'Sarana dan prasarana untuk pembelajaran yang nyaman dan modern.', kicker: 'Sarana Prasarana' }) +
      '<section class="section"><div class="container">' +
      ((S.facilities || []).length ? (S.facilities || []).map(function (f) {
        return '<div class="facility-row"><div class="facility-media">' + img(f.image, f.name) + '</div><div class="facility-body"><span class="tag">Fasilitas</span><h3>' + esc(f.name) + '</h3><p>' + esc(f.desc || '') + '</p></div></div>';
      }).join('') : empty('Data fasilitas belum tersedia.')) + '</div></section>';
  }
  function renderEkskul() {
    setSEO('Ekstrakurikuler', 'Kegiatan pengembangan bakat dan minat siswa.');
    app.innerHTML = pageHero({ title: 'Ekstrakurikuler', sub: 'Wadah pengembangan bakat, minat, dan kepemimpinan siswa.', kicker: 'Pengembangan Diri' }) +
      '<section class="section"><div class="container"><div class="grid grid-3">' +
      ((S.extracurricular || []).length ? (S.extracurricular || []).map(function (e) {
        return '<div class="card card-pad"><div class="doc-icon" style="margin-bottom:14px">' + SP.icon('star', 20) + '</div><h3 style="font-family:var(--font);font-size:18px;margin:0 0 6px">' + esc(e.name) + '</h3><p class="muted" style="font-size:13.5px;margin:0 0 12px">' + esc(e.desc || '') + '</p>' +
          '<div style="display:grid;gap:6px;font-size:12.5px;color:var(--muted)">' +
          (e.coach ? '<span>' + SP.icon('user', 13) + ' Pembina: ' + esc(e.coach) + '</span>' : '') +
          (e.schedule ? '<span>' + SP.icon('clock', 13) + ' ' + esc(e.schedule) + '</span>' : '') + '</div></div>';
      }).join('') : empty('Data ekstrakurikuler belum tersedia.')) + '</div></div></section>';
  }
  function renderAlumni() {
    setSEO('Alumni', 'Kisah dan testimoni alumni sekolah.');
    app.innerHTML = pageHero({ title: 'Alumni', sub: 'Mereka yang telah melangkah, membawa nama sekolah.', kicker: 'Keluarga Besar' }) +
      '<section class="section"><div class="container"><div class="grid grid-2">' +
      ((S.alumni || []).length ? (S.alumni || []).map(function (a) {
        return '<div class="card card-pad"><div class="between" style="justify-content:flex-start;gap:14px;margin-bottom:12px">' +
          '<div class="logo-mark" style="border-radius:50%;width:48px;height:48px;font-size:15px">' + esc(SP.initials(a.name)) + '</div>' +
          '<div><b style="font-size:15px">' + esc(a.name) + '</b><div class="muted" style="font-size:12px">Angkatan ' + esc(a.graduation_year || '-') + ' · ' + esc(a.program_name || '') + '</div></div></div>' +
          (a.testimonial ? '<p style="font-family:var(--display);font-size:16.5px;margin:0 0 12px">“' + esc(a.testimonial) + '”</p>' : '') +
          '<div class="muted" style="font-size:12.5px">' + esc(a.university || '') + (a.occupation ? ' · ' + esc(a.occupation) : '') + '</div></div>';
      }).join('') : empty('Data alumni belum tersedia.')) + '</div></div></section>';
  }

  /* ---------- perpustakaan & unduhan ---------- */
  function renderPerpus() {
    setSEO('Perpustakaan Online', 'Katalog koleksi perpustakaan sekolah.');
    app.innerHTML = pageHero({ title: 'Perpustakaan Online', sub: 'Telusuri koleksi buku perpustakaan sekolah.', kicker: 'Literasi' }) +
      '<section class="section"><div class="container">' +
      '<div class="form-note" style="margin-bottom:20px">' + SP.icon('info', 15) + ' Peminjaman dilakukan di perpustakaan sekolah. Hubungi pustakawan untuk perpanjangan dan pengembalian.</div>' +
      '<div class="toolbar" style="margin-bottom:20px"><div class="search">' + SP.icon('search', 16) + '<input id="bookSearch" placeholder="Cari judul, penulis, atau kategori…"></div></div>' +
      '<div class="grid grid-4" id="bookGrid">' +
      ((S.books || []).length ? (S.books || []).map(function (b) {
        return '<div class="book-card" data-search="' + esc((b.title + ' ' + (b.author || '') + ' ' + (b.category || '')).toLowerCase()) + '"><div class="spine"></div>' +
          '<div class="cat">' + esc(b.category || 'Umum') + '</div><h3>' + esc(b.title) + '</h3><div class="author">' + esc(b.author || '-') + '</div>' +
          '<div class="between" style="margin-top:auto;padding-top:8px"><span class="badge ' + (b.available > 0 ? 'badge-green' : 'badge-red') + '">' + (b.available > 0 ? 'Tersedia ' + b.available : 'Habis dipinjam') + '</span><span class="muted" style="font-size:11.5px">Stok ' + (b.stock || 0) + '</span></div></div>';
      }).join('') : empty('Katalog buku belum tersedia.')) + '</div></div></section>';
    var input = document.getElementById('bookSearch');
    input.oninput = SP.debounce(function () {
      var q = input.value.toLowerCase().trim();
      $$('#bookGrid .book-card').forEach(function (c) { c.style.display = !q || c.getAttribute('data-search').indexOf(q) !== -1 ? '' : 'none'; });
    }, 180);
  }
  function renderUnduhan() {
    setSEO('Pusat Unduhan', 'Unduh dokumen, formulir, dan informasi sekolah.');
    app.innerHTML = pageHero({ title: 'Pusat Unduhan', sub: 'Dokumen, formulir, dan informasi resmi sekolah.', kicker: 'Layanan' }) +
      '<section class="section"><div class="container" style="max-width:900px"><div class="agenda-list">' +
      ((S.downloads || []).length ? (S.downloads || []).map(function (d) {
        return '<div class="download-row"><div class="file-badge">' + esc((d.category || 'DOC').slice(0, 3).toUpperCase()) + '</div>' +
          '<div class="info"><b>' + esc(d.title) + '</b><span>' + esc(d.desc || '') + (d.category ? ' · ' + esc(d.category) : '') + '</span></div>' +
          '<button class="btn btn-outline btn-sm" data-dl="' + esc(d.id) + '">' + SP.icon('download') + ' Unduh</button></div>';
      }).join('') : empty('Belum ada berkas unduhan.')) + '</div></div></section>';
    $$('[data-dl]').forEach(function (b) {
      b.onclick = function () {
        var d = (S.downloads || []).filter(function (x) { return String(x.id) === b.getAttribute('data-dl'); })[0];
        if (!d) return;
        SP.api('download.hit', { id: d.id }, '').catch(function () { });
        if (-1 !== String(d.file_url || '').indexOf('http')) window.open(d.file_url, '_blank');
        else SP.toast('Berkas contoh belum tersedia pada mode pratinjau.');
      };
    });
  }

  /* ---------- berita ---------- */
  function renderBerita() {
    setSEO('Berita & Pengumuman', 'Kabar terbaru seputar kegiatan, prestasi, dan pengumuman sekolah.');
    var cats = S.categories || [];
    app.innerHTML = pageHero({ title: 'Berita & Pengumuman', sub: 'Informasi terbaru dari sekolah.', kicker: 'Kabar Sekolah' }) +
      '<section class="section"><div class="container"><div class="toolbar" style="margin-bottom:20px">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap" id="typeChips">' +
      [['', 'Semua'], ['berita', 'Berita'], ['pengumuman', 'Pengumuman'], ['artikel', 'Artikel']].map(function (t) {
        return '<button class="chip' + (t[0] === '' ? ' active' : '') + '" data-type="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><select class="input" id="catFilter" style="width:auto"><option value="">Semua Kategori</option>' +
      cats.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<div class="search">' + SP.icon('search', 16) + '<input id="newsSearch" placeholder="Cari berita…"></div></div></div>' +
      '<div class="between" style="margin-bottom:14px"><span class="muted" id="newsCount" style="font-size:12.5px"></span></div>' +
      '<div class="news-stack" id="newsList"></div></div></section>';
    function draw() {
      var list = (S.posts || []).filter(function (p) {
        if (beritaState.type && p.type !== beritaState.type) return false;
        if (beritaState.cat && String(p.category_id) !== beritaState.cat) return false;
        if (beritaState.q && (p.title + ' ' + (p.excerpt || '')).toLowerCase().indexOf(beritaState.q) === -1) return false;
        return true;
      });
      document.getElementById('newsList').innerHTML = list.length ? list.map(postCard).join('') : empty('Tidak ada berita yang cocok.', 'Coba ubah filter atau kata kunci pencarian.');
      document.getElementById('newsCount').textContent = list.length + ' artikel ditemukan';
    }
    $$('#typeChips [data-type]').forEach(function (b) {
      b.onclick = function () {
        beritaState.type = b.getAttribute('data-type');
        $$('#typeChips [data-type]').forEach(function (x) { x.classList.toggle('active', x === b); });
        draw();
      };
    });
    document.getElementById('catFilter').onchange = function () { beritaState.cat = this.value; draw(); };
    var inp = document.getElementById('newsSearch');
    inp.oninput = SP.debounce(function () { beritaState.q = inp.value.toLowerCase().trim(); draw(); }, 180);
    draw();
  }
  function renderPost(slug) {
    var p = (S.posts || []).filter(function (x) { return x.slug === slug; })[0];
    if (!p) return render404('berita/' + slug);
    setSEO(p.meta_title || p.title, p.meta_desc || p.excerpt, p.image, 'article');
    var related = (S.posts || []).filter(function (x) { return x.slug !== p.slug; }).slice(0, 3);
    var wa = 'https://wa.me/?text=' + encodeURIComponent(p.title + ' — ' + (SP.cfg.SITE_URL || '') + '/#/berita/' + p.slug);
    function relatedSide(x) {
      return '<a class="news-side" href="#/berita/' + esc(x.slug) + '">' + img(x.image, x.title) +
        '<div style="min-width:0"><b>' + esc(x.title) + '</b><span>' + SP.tgl(x.published_at || x.created_at) + '</span></div></a>';
    }
    app.innerHTML = pageHero({ kicker: catName(p.category_id), title: p.title, crumb: [[catName(p.category_id), '#/berita'], [p.title, '']] }) +
      '<section class="section"><div class="container"><div class="article-grid"><article>' +
      (p.image ? '<div style="border-radius:16px;overflow:hidden;margin-bottom:22px;box-shadow:var(--shadow)">' + img(p.image, p.title) + '</div>' : '') +
      '<div class="between" style="justify-content:flex-start;gap:16px;font-size:12.5px;color:var(--muted);margin-bottom:18px">' +
      '<span>' + SP.icon('calendar', 14) + ' ' + SP.tgl(p.published_at || p.created_at) + '</span><span>' + SP.icon('user', 14) + ' ' + esc(p.author || 'Humas') + '</span><span>' + SP.icon('eye', 14) + ' ' + num(p.views || 0) + ' kali dibaca</span></div>' +
      '<div class="prose">' + (p.content || '') + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:28px;padding-top:18px;border-top:1px solid var(--line)">' +
      '<span class="muted" style="font-size:12.5px;align-self:center">Bagikan:</span>' +
      '<a class="btn btn-outline btn-sm" href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' +
      '<button class="btn btn-outline btn-sm" data-copy-link>Salin Tautan</button></div>' +
      '</article><aside class="stack-16"><div class="panel"><div class="panel-head"><h3>Berita Lainnya</h3></div><div class="panel-body">' +
      related.map(relatedSide).join('') + '</div></div></aside></div></div></section>';
    var cp = $('[data-copy-link]');
    if (cp) cp.onclick = function () { copyText(location.href); };
  }

  /* ---------- agenda & galeri ---------- */
  function renderAgenda() {
    setSEO('Agenda Sekolah', 'Jadwal kegiatan sekolah.');
    var rows = (S.agenda || []).slice().sort(function (a, b) { return String(a.start_date).localeCompare(String(b.start_date)); });
    app.innerHTML = pageHero({ title: 'Agenda Sekolah', sub: 'Jadwal kegiatan dan acara sekolah.', kicker: 'Kalender Kegiatan' }) +
      '<section class="section"><div class="container" style="max-width:900px">' +
      (rows.length ? '<div class="agenda-list">' + rows.map(function (a) {
        var past = String(a.start_date) < SP.today();
        return '<div class="agenda-row" style="' + (past ? 'opacity:.6' : '') + '">' + agendaRow(a).replace(/^<div class="agenda-row"[^>]*>/, '').replace(/<\/div>$/, '') + '</div>';
      }).join('') + '</div>' : empty('Belum ada agenda.')) + '</div></section>';
  }
  function renderGaleri() {
    setSEO('Galeri', 'Dokumentasi kegiatan sekolah.');
    app.innerHTML = pageHero({ title: 'Galeri', sub: 'Dokumentasi kegiatan dan momen sekolah.', kicker: 'Album Foto' }) +
      '<section class="section"><div class="container">' +
      ((S.gallery || []).length ? '<div class="grid grid-3">' + (S.gallery || []).map(function (g) {
        return '<div class="card" style="cursor:pointer" data-album="' + esc(g.id) + '"><div style="height:220px;overflow:hidden">' + img(g.cover || (g.items && g.items[0] && g.items[0].image), g.title) + '</div>' +
          '<div class="card-pad"><h3 style="font-family:var(--font);font-size:17px;margin:0 0 4px">' + esc(g.title) + '</h3>' +
          '<div class="muted" style="font-size:12.5px">' + (g.items || []).length + ' foto' + (g.date ? ' · ' + SP.tgl(g.date) : '') + '</div></div></div>';
      }).join('') + '</div>' : empty('Belum ada album galeri.')) + '</div></section>';
    $$('[data-album]').forEach(function (c) {
      c.onclick = function () {
        var g = (S.gallery || []).filter(function (x) { return String(x.id) === c.getAttribute('data-album'); })[0];
        if (!g) return;
        var body = '<div class="gallery-grid">' + (g.items || []).map(function (it) {
          return '<a href="#" data-lightbox="' + esc(it.image) + '">' + img(it.image, it.caption) + '<span class="cap">' + esc(it.caption || '') + '</span></a>';
        }).join('') + '</div>';
        var m = SP.openModal({ title: g.title, body: body, size: 'wide' });
        if (m) m.root.querySelectorAll('[data-lightbox]').forEach(function (a) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            document.getElementById('lightboxImg').src = a.getAttribute('data-lightbox');
            document.getElementById('lightbox').classList.add('open');
          });
        });
      };
    });
  }

  /* ---------- kontak & pengaduan ---------- */
  function renderKontak() {
    setSEO('Kontak', 'Hubungi sekolah melalui telepon, email, atau formulir.');
    var st = S.settings || {};
    var map = st.map_embed && String(st.map_embed).indexOf('iframe') !== -1 ? st.map_embed :
      '<iframe src="https://www.google.com/maps?q=' + encodeURIComponent(st.address || st.school_name) + '&output=embed" loading="lazy" style="border:0;width:100%;height:320px;border-radius:14px"></iframe>';
    app.innerHTML = pageHero({ title: 'Kontak', sub: 'Kami siap membantu. Hubungi kami melalui kanal berikut.', kicker: 'Hubungi Kami' }) +
      '<section class="section"><div class="container"><div class="grid grid-2" style="align-items:start"><div>' +
      '<div class="panel"><div class="panel-head"><h3>Informasi Kontak</h3></div><div class="panel-body" style="display:grid;gap:14px">' +
      [[SP.icon('map-pin'), 'Alamat', st.address], [SP.icon('phone'), 'Telepon', st.phone], [SP.icon('message'), 'WhatsApp', st.wa], [SP.icon('mail'), 'Email', st.email], [SP.icon('clock'), 'Jam Layanan', 'Senin–Jumat, 07.00–15.00 WIB']].map(function (x) {
        return '<div style="display:flex;gap:12px"><div class="doc-icon">' + x[0] + '</div><div><b style="font-size:13px;display:block">' + x[1] + '</b><span class="muted" style="font-size:13px">' + esc(x[2] || '-') + '</span></div></div>';
      }).join('') + '</div></div>' +
      '<div class="panel" style="margin-top:18px"><div class="panel-body" style="padding:0"><div class="map-frame">' + map + '</div></div></div>' +
      '</div><div class="panel"><div class="panel-head"><h3>Kirim Pesan</h3></div><div class="panel-body">' +
      (offline() ? offlineNote() : '') +
      '<form id="contactForm" novalidate><div class="form-grid">' +
      '<div class="field"><label>Nama <span class="req">*</span></label><input name="name" placeholder="Nama lengkap"><div class="err"></div></div>' +
      '<div class="field"><label>Kontak (HP/Email) <span class="req">*</span></label><input name="contact" placeholder="08xx atau email"><div class="err"></div></div>' +
      '<div class="field full"><label>Email</label><input name="email" type="email" placeholder="opsional"><div class="err"></div></div>' +
      '<div class="field full"><label>Subjek</label><input name="subject" placeholder="Subjek pesan"><div class="err"></div></div>' +
      '<div class="field full"><label>Pesan <span class="req">*</span></label><textarea name="message" placeholder="Tulis pesan Anda…"></textarea><div class="err"></div></div>' +
      '</div><button class="btn btn-primary btn-block" style="margin-top:16px"' + (offline() ? ' disabled' : '') + '>Kirim Pesan</button></form>' +
      '</div></div></div></div></section>';
    var f = document.getElementById('contactForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = readForm(f);
      var ok = true;
      ok = fieldReq(f, 'name', d.name) && ok;
      ok = fieldReq(f, 'contact', d.contact) && ok;
      ok = fieldReq(f, 'message', d.message) && ok;
      if (d.email && !SP.isEmail(d.email)) { fieldErr(f, 'email', 'Format email tidak valid.'); ok = false; }
      if (!ok) return;
      var btn = f.querySelector('button');
      btn.disabled = true; btn.textContent = 'Mengirim…';
      SP.api('contact.send', { name: d.name, contact: d.contact, email: d.email, subject: d.subject, message: d.message }, '').then(function () {
        f.reset(); SP.toast('Pesan terkirim. Terima kasih!', 'ok');
      }).catch(function (err) { SP.toast(err.message, 'error'); })
        .then(function () { btn.disabled = false; btn.textContent = 'Kirim Pesan'; });
    };
  }
  function renderPengaduan() {
    setSEO('Pengaduan', 'Sampaikan pengaduan atau masukan untuk sekolah.');
    app.innerHTML = pageHero({ title: 'Pengaduan & Masukan', sub: 'Sampaikan laporan atau masukan. Anda akan menerima nomor tiket.', kicker: 'Layanan Aspirasi' }) +
      '<section class="section"><div class="container" style="max-width:760px">' +
      (offline() ? offlineNote() : '') +
      '<div class="panel"><div class="panel-body"><form id="aduanForm" novalidate><div class="form-grid">' +
      '<div class="field"><label>Nama <span class="req">*</span></label><input name="name"><div class="err"></div></div>' +
      '<div class="field"><label>Kontak (HP/Email) <span class="req">*</span></label><input name="contact"><div class="err"></div></div>' +
      '<div class="field"><label>Email</label><input name="email" type="email"><div class="err"></div></div>' +
      '<div class="field"><label>Kategori</label><select name="category">' + ['Umum', 'Akademik', 'Sarana & Prasarana', 'Pelayanan', 'Kesiswaan', 'Lainnya'].map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select><div class="err"></div></div>' +
      '<div class="field full"><label>Subjek <span class="req">*</span></label><input name="subject"><div class="err"></div></div>' +
      '<div class="field full"><label>Isi Pengaduan <span class="req">*</span></label><textarea name="body" style="min-height:130px" placeholder="Jelaskan secara rinci…"></textarea><div class="err"></div></div>' +
      '</div><button class="btn btn-primary btn-block" style="margin-top:16px"' + (offline() ? ' disabled' : '') + '>Kirim Pengaduan</button></form></div></div>' +
      '<div class="form-note" style="margin-top:16px">Simpan nomor tiket untuk melacak status melalui menu <a href="#/lacak" style="text-decoration:underline">Lacak Tiket</a>.</div></div></section>';
    var f = document.getElementById('aduanForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = readForm(f);
      var ok = true;
      ok = fieldReq(f, 'name', d.name) && ok;
      ok = fieldReq(f, 'contact', d.contact) && ok;
      ok = fieldReq(f, 'subject', d.subject) && ok;
      ok = fieldReq(f, 'body', d.body) && ok;
      if (!ok) return;
      var btn = f.querySelector('button');
      btn.disabled = true;
      SP.api('complaint.create', { name: d.name, contact: d.contact, email: d.email, category: d.category, subject: d.subject, body: d.body }, '').then(function (res) {
        f.reset();
        SP.openModal({
          title: 'Pengaduan Terkirim', size: 'slim',
          body: '<p style="margin:0 0 10px;color:var(--muted)">Simpan nomor tiket berikut untuk melacak status pengaduan Anda:</p>' +
            '<div style="font-family:var(--font);font-size:24px;font-weight:800;letter-spacing:.05em;background:var(--g-50);color:var(--g-700);border-radius:12px;padding:14px;text-align:center">' + esc(res.ticket) + '</div>',
          footer: '<button class="btn btn-outline" data-copy>Salin</button><a class="btn btn-primary" href="#/lacak" data-mclose2>Lacak Tiket</a>'
        }).root.addEventListener('click', function (ev) {
          if (ev.target.closest('[data-copy]')) copyText(res.ticket);
          if (ev.target.closest('[data-mclose2]')) SP.closeModal();
        });
      }).catch(function (err) { SP.toast(err.message, 'error'); });
      btn.disabled = false;
    };
  }
  function renderLacak() {
    setSEO('Lacak Tiket', 'Pantau status pengaduan Anda.');
    app.innerHTML = pageHero({ title: 'Lacak Tiket', sub: 'Masukkan nomor tiket pengaduan Anda.', kicker: 'Pelacakan' }) +
      '<section class="section"><div class="container" style="max-width:640px"><div class="panel"><div class="panel-body">' +
      (offline() ? offlineNote() : '') +
      '<form id="trackForm" class="between" style="gap:12px;align-items:flex-end"><div class="field" style="flex:1"><label>Nomor Tiket</label><input name="ticket" placeholder="TKT-20260101-0001" style="text-transform:uppercase"></div><button class="btn btn-primary"' + (offline() ? ' disabled' : '') + '>' + SP.icon('search') + ' Lacak</button></form>' +
      '<div id="trackResult" style="margin-top:20px"></div></div></div></div></section>';
    var f = document.getElementById('trackForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var t = f.ticket.value.trim();
      if (!t) { f.ticket.focus(); return; }
      var out = document.getElementById('trackResult');
      out.innerHTML = loading('Mencari tiket…');
      SP.api('complaint.track', { ticket: t }, '').then(function (r) {
        var steps = ['BARU', 'DIPROSES', 'SELESAI'];
        var cur = Math.max(0, steps.indexOf(r.status));
        out.innerHTML = '<div class="card card-pad"><div class="between" style="margin-bottom:14px"><div><b style="font-family:var(--font)">' + esc(r.subject) + '</b><div class="muted" style="font-size:12.5px">' + esc(r.ticket) + ' · ' + esc(r.category) + '</div></div><span class="' + (r.status === 'SELESAI' ? 'badge-green' : r.status === 'DIPROSES' ? 'badge-blue' : 'badge-amber') + '">' + esc(r.status) + '</span></div>' +
          '<div class="timeline">' + steps.map(function (s, i) {
            return '<div class="tl-item"><b style="' + (i > cur ? 'color:var(--muted)' : '') + '">' + s + '</b><span>' + (i === 0 ? 'Dikirim ' + SP.waktu(r.created_at) : i === cur ? 'Status saat ini' : '') + '</span></div>';
          }).join('') + '</div>' +
          (r.reply ? '<div class="form-note" style="margin-top:6px"><b>Tanggapan sekolah:</b><br>' + esc(r.reply) + '</div>' : '') + '</div>';
      }).catch(function (err) { out.innerHTML = '<div class="empty">' + esc(err.message) + '</div>'; });
    };
  }

  /* ---------- PPDB ---------- */
  function routePpdb(sub) {
    switch (sub) {
      case '': return renderPpdbInfo();
      case 'daftar': return renderPpdbDaftar();
      case 'hasil': return renderPpdbHasil();
      case 'portal': case 'masuk': return renderPortal();
      default: return render404('ppdb/' + sub);
    }
  }
  function renderPpdbInfo() {
    var pp = S.ppdb || {};
    setSEO('PPDB Online ' + tahunAjaran(pp.year && pp.year.name), pp.info || 'Pendaftaran peserta didik baru secara online.');
    var year = tahunAjaran(pp.year && pp.year.name);
    var groups = {};
    (pp.quotas || []).forEach(function (q) { (groups[q.program] = groups[q.program] || []).push(q); });
    var quotaHtml = Object.keys(groups).map(function (name) {
      var rows = groups[name];
      var total = rows.reduce(function (a, b) { return a + b.quota; }, 0);
      var used = rows.reduce(function (a, b) { return a + b.used; }, 0);
      return '<div class="panel" style="margin-bottom:16px"><div class="panel-head"><h3>' + esc(name) + '</h3><span class="muted" style="font-size:12px">' + used + ' / ' + total + ' terisi</span></div><div class="panel-body" style="padding:0"><div class="table-wrap" style="border:0;border-radius:0"><table class="quota-table"><thead><tr><th>Jalur</th><th style="width:90px">Kuota</th><th style="width:90px">Terisi</th><th style="width:140px">Sisa</th></tr></thead><tbody>' +
        rows.map(function (q) {
          var pct = q.quota ? Math.round(q.used / q.quota * 100) : 0;
          return '<tr><td><b>' + esc(q.jalur) + '</b></td><td>' + q.quota + '</td><td>' + q.used + '</td><td><div style="display:flex;align-items:center;gap:8px"><div class="quota-bar" style="flex:1"><i style="width:' + Math.min(100, pct) + '%"></i></div><b>' + q.remaining + '</b></div></td></tr>';
        }).join('') + '</tbody></table></div></div></div>';
    }).join('');
    var jalur = (pp.jalur || []).map(function (j) {
      return '<div class="card card-pad"><h3 style="font-family:var(--font);font-size:16px;margin:0 0 5px">' + esc(j.name) + '</h3><p class="muted" style="font-size:13px;margin:0 0 10px">' + esc(j.desc || '') + '</p><span class="badge badge-green">Biaya: ' + SP.rp(j.fee || 0) + '</span></div>';
    }).join('');
    var waves = (pp.waves || []).map(function (w) {
      return '<div class="card card-pad" style="margin-bottom:10px;padding:14px 16px">' +
        '<div class="between" style="flex-wrap:nowrap"><b style="font-size:14px">' + esc(w.name) + '</b><span class="' + (w.status === 'buka' ? 'badge-green' : 'badge-red') + '">' + esc(w.status === 'buka' ? 'Dibuka' : 'Ditutup') + '</span></div>' +
        '<div class="muted" style="font-size:12px;margin-top:5px">' + SP.tgl(w.start_date) + ' – ' + SP.tgl(w.end_date) + '</div>' +
        '<div style="font-size:12.5px;margin-top:6px">Biaya: <b>' + SP.rp(w.fee) + '</b></div></div>';
    }).join('');
    var docs = (pp.docs || []).map(function (d) {
      return '<div class="doc-row"><div class="doc-icon">' + SP.icon('file-text') + '</div><div class="doc-main"><b>' + esc(d.name) + '</b><span>' + (d.required ? 'Wajib' : 'Opsional') + ' · maks. ' + d.max_mb + ' MB</span></div>' + (d.required ? '<span class="badge badge-amber">Wajib</span>' : '<span class="badge">Opsional</span>') + '</div>';
    }).join('');
    var steps = ['Buat akun pendaftar', 'Isi formulir bertahap', 'Unggah dokumen', 'Verifikasi panitia', 'Seleksi otomatis', 'Pengumuman hasil', 'Daftar ulang'];
    app.innerHTML = pageHero({
      title: 'PPDB Online ' + year, kicker: 'Penerimaan Peserta Didik Baru',
      sub: pp.info || 'Pendaftaran peserta didik baru secara online.',
      actions: (pp.open ? '<a class="btn btn-gold" href="#/ppdb/daftar">Daftar Sekarang' + SP.icon('arrow-right') + '</a>' : '<span class="badge badge-red" style="padding:8px 14px">Pendaftaran ditutup</span>') +
        '<a class="btn btn-outline" href="#/ppdb/hasil">Cek Hasil Seleksi</a><a class="btn btn-outline" href="#/ppdb/portal">Portal Pendaftar</a>'
    }) +
      '<section class="section"><div class="container"><div class="stats-band" style="margin-bottom:30px"><div class="stat-item"><b>' + num(pp.total_quota || 0) + '</b><span>Total Kuota</span></div><div class="stat-item"><b>' + num(pp.total_used || 0) + '</b><span>Sudah Mendaftar</span></div><div class="stat-item"><b>' + (pp.programs || []).length + '</b><span>Program Peminatan</span></div><div class="stat-item"><b>' + (pp.jalur || []).length + '</b><span>Jalur Pendaftaran</span></div></div>' +
      '<div class="article-grid"><div>' +
      '<div class="panel" style="margin-bottom:22px"><div class="panel-head"><h3>' + SP.icon('clipboard', 18) + ' Alur Pendaftaran</h3></div><div class="panel-body"><div class="timeline">' +
      steps.map(function (s, i) { return '<div class="tl-item"><b>Langkah ' + (i + 1) + '. ' + esc(s) + '</b><span>' + ['Akun menggunakan email aktif.', 'Lengkapi data pribadi, akademik, dan pilihan program.', 'Format JPG/PNG/PDF sesuai ketentuan.', 'Panitia memeriksa keabsahan berkas.', 'Perankingan berdasarkan nilai rapor dan prestasi.', 'Hasil dapat dicek di menu Cek Hasil Seleksi.', 'Unggah bukti pembayaran atau bayar tunai di sekolah.'][i] + '</span></div>'; }).join('') + '</div></div></div>' +
      '<h2 class="section-title" style="font-size:24px">Kuota per Program & Jalur</h2>' + (quotaHtml || empty('Kuota belum diatur.')) +
      '<h2 class="section-title" style="font-size:24px;margin-top:26px">Jalur Pendaftaran</h2><div class="grid grid-3" style="margin-bottom:22px">' + jalur + '</div>' +
      '<h2 class="section-title" style="font-size:24px">Dokumen Persyaratan</h2><div style="margin-bottom:22px">' + (docs || empty('Belum ada syarat dokumen.')) + '</div>' +
      '</div><aside class="stack-16"><div class="panel"><div class="panel-head"><h3>Gelombang</h3></div><div class="panel-body"><div class="agenda-list">' + (waves || empty('Belum ada gelombang.')) + '</div></div></div>' +
      '<div class="panel"><div class="panel-head"><h3>Informasi Biaya</h3></div><div class="panel-body" style="font-size:13px;display:grid;gap:8px">' +
      '<div class="between"><span class="muted">Biaya daftar ulang</span><b>' + SP.rp(pp.fee_reregister || 0) + '</b></div>' +
      '<div class="between"><span class="muted">Bank</span><b>' + esc((pp.bank && pp.bank.name) || '-') + '</b></div>' +
      '<div class="between"><span class="muted">No. Rekening</span><b>' + esc((pp.bank && pp.bank.account) || '-') + '</b></div>' +
      '<div class="between"><span class="muted">Atas Nama</span><b>' + esc((pp.bank && pp.bank.holder) || '-') + '</b></div>' +
      '<div class="form-note" style="margin-top:6px">Pembayaran diverifikasi oleh bendahara. Kuitansi bernomor diterbitkan otomatis.</div></div></div>' +
      '<div class="panel"><div class="panel-body"><h3 style="margin-top:0;font-family:var(--font);font-size:15px">Butuh bantuan?</h3><p class="muted" style="font-size:12.5px">Hubungi panitia PPDB:</p><div style="font-size:13px;display:grid;gap:7px"><span>' + SP.icon('phone', 14) + ' ' + esc((pp.contact && pp.contact.phone) || '-') + '</span><span>' + SP.icon('message', 14) + ' ' + esc((pp.contact && pp.contact.wa) || '-') + '</span><span>' + SP.icon('mail', 14) + ' ' + esc((pp.contact && pp.contact.email) || '-') + '</span></div></div></div>' +
      '</aside></div></div></section>';
  }

  function renderPpdbDaftar() {
    setSEO('Formulir Pendaftaran PPDB', 'Daftar PPDB online.');
    if (!tok()) {
      app.innerHTML = pageHero({ title: 'Daftar PPDB', kicker: 'Buat Akun Pendaftar', sub: 'Buat akun untuk memulai pendaftaran.' }) +
        '<section class="section"><div class="container"><div class="auth-wrap" style="padding:0"><div class="auth-card" style="width:min(480px,100%)">' +
        (offline() ? offlineNote() : '') +
        '<h2>Buat Akun Pendaftar</h2><p class="sub">Gunakan email aktif. Nomor pendaftaran dibuat otomatis.</p>' +
        '<form id="regForm" novalidate><div class="form-grid">' +
        '<div class="field full"><label>Nama Lengkap <span class="req">*</span></label><input name="name"><div class="err"></div></div>' +
        '<div class="field full"><label>Email <span class="req">*</span></label><input name="email" type="email"><div class="err"></div></div>' +
        '<div class="field"><label>No. HP/WhatsApp <span class="req">*</span></label><input name="phone" inputmode="tel"><div class="err"></div></div>' +
        '<div class="field"><label>Kata Sandi <span class="req">*</span></label><input name="password" type="password"><div class="err"></div></div>' +
        '<div class="field full"><label>Ulangi Kata Sandi <span class="req">*</span></label><input name="password2" type="password"><div class="err"></div></div>' +
        '</div><button class="btn btn-primary btn-block" style="margin-top:16px"' + (offline() ? ' disabled' : '') + '>Buat Akun &amp; Mulai Daftar</button></form>' +
        '<div class="auth-links"><span>Sudah punya akun?</span><a href="#/ppdb/portal" style="font-weight:700">Masuk Portal →</a></div>' +
        '</div></div></div></section>';
      var f = document.getElementById('regForm');
      f.onsubmit = function (e) {
        e.preventDefault();
        var d = readForm(f);
        var ok = true;
        ok = fieldReq(f, 'name', d.name) && ok;
        if (!SP.isEmail(d.email)) { fieldErr(f, 'email', 'Format email tidak valid.'); ok = false; } else clearFieldErr(f, 'email');
        ok = fieldReq(f, 'phone', d.phone) && ok;
        if (!d.password || d.password.length < 6) { fieldErr(f, 'password', 'Minimal 6 karakter.'); ok = false; } else clearFieldErr(f, 'password');
        if (d.password !== d.password2) { fieldErr(f, 'password2', 'Kata sandi tidak sama.'); ok = false; } else clearFieldErr(f, 'password2');
        if (!ok) return;
        var btn = f.querySelector('button');
        btn.disabled = true; btn.textContent = 'Memproses…';
        SP.api('ppdb.register', { name: d.name, email: d.email, phone: d.phone, password: d.password }, '').then(function (res) {
          setTok(res.token);
          SP.toast('Akun dibuat. Nomor pendaftaran: ' + res.reg_no, 'ok');
          renderPpdbDaftar();
        }).catch(function (err) {
          SP.toast(err.message, 'error');
          btn.disabled = false; btn.textContent = 'Buat Akun & Mulai Daftar';
        });
      };
      return;
    }
    app.innerHTML = pageHero({ title: 'Formulir PPDB', kicker: 'Pendaftaran', sub: 'Lengkapi formulir secara bertahap. Data dapat disimpan sementara.' }) +
      '<section class="section"><div class="container">' + loading('Memuat data pendaftaran…') + '</div></section>';
    SP.api('ppdb.self', {}, tok()).then(function (self) {
      SELF = self;
      W.self = self;
      if (!self.applicant) { clearTok(); renderPpdbDaftar(); return; }
      if (['TERKIRIM', 'TERVERIFIKASI', 'LULUS', 'CADANGAN', 'TIDAK_LULUS', 'DAFTAR_ULANG', 'SISWA'].indexOf(self.applicant.status) !== -1) {
        location.replace('#/ppdb/portal'); return;
      }
      renderWizard(self, Math.min(5, Math.max(1, Number(self.applicant.step) || 1)));
    }).catch(function (err) {
      if (err.code === 'AUTH') { clearTok(); renderPpdbDaftar(); return; }
      app.querySelector('.container').innerHTML = empty('Gagal memuat data', err.message);
    });
  }

  var STEP_TITLES = ['Data Pribadi', 'Orang Tua & Asal Sekolah', 'Nilai & Prestasi', 'Program & Jalur', 'Dokumen & Kirim'];
  var FIELDS = {
    full_name: { label: 'Nama Lengkap', req: true, col: 'full' },
    nisn: { label: 'NISN', req: true, inputmode: 'numeric', help: 'Nomor Induk Siswa Nasional (10 digit).' },
    gender: { label: 'Jenis Kelamin', type: 'select', req: true, options: [['L', 'Laki-laki'], ['P', 'Perempuan']] },
    birth_place: { label: 'Tempat Lahir', req: true },
    birth_date: { label: 'Tanggal Lahir', type: 'date', req: true },
    religion: { label: 'Agama', type: 'select', req: true, options: RELIGION.map(function (r) { return [r, r]; }) },
    address: { label: 'Alamat Lengkap', type: 'textarea', req: true, col: 'full' },
    city: { label: 'Kabupaten/Kota', req: true },
    province: { label: 'Provinsi', req: true },
    phone: { label: 'No. HP/WhatsApp', inputmode: 'tel', req: true },
    email: { label: 'Email', type: 'email' },
    parent_name: { label: 'Nama Ayah/Wali', req: true },
    parent_phone: { label: 'No. HP Orang Tua', inputmode: 'tel', req: true },
    parent_job: { label: 'Pekerjaan Ayah/Wali' },
    mother_name: { label: 'Nama Ibu' },
    school_origin: { label: 'Asal Sekolah', req: true },
    school_address: { label: 'Alamat Asal Sekolah', col: 'full' },
    graduation_year: { label: 'Tahun Lulus', type: 'number', req: true, attrs: ' min="2000" max="2035"' },
    rapor_mat: { label: 'Rapor Matematika', type: 'number', req: true, attrs: ' min="0" max="100" step="0.01"' },
    rapor_ipa: { label: 'Rapor IPA', type: 'number', req: true, attrs: ' min="0" max="100" step="0.01"' },
    rapor_ips: { label: 'Rapor IPS', type: 'number', req: true, attrs: ' min="0" max="100" step="0.01"' },
    rapor_bind: { label: 'Rapor Bahasa Indonesia', type: 'number', req: true, attrs: ' min="0" max="100" step="0.01"' },
    rapor_ing: { label: 'Rapor Bahasa Inggris', type: 'number', req: true, attrs: ' min="0" max="100" step="0.01"' },
    prestasi_level: { label: 'Tingkat Prestasi', type: 'select', options: PRESTASI },
    prestasi_note: { label: 'Catatan Prestasi', col: 'full', help: 'Contoh: Juara 1 OSN Matematika Kabupaten 2025.' }
  };
  var STEP_FIELDS = [
    ['full_name', 'nisn', 'gender', 'birth_place', 'birth_date', 'religion', 'address', 'city', 'province', 'phone', 'email'],
    ['parent_name', 'parent_phone', 'parent_job', 'mother_name', 'school_origin', 'school_address', 'graduation_year'],
    ['rapor_mat', 'rapor_ipa', 'rapor_ips', 'rapor_bind', 'rapor_ing', 'prestasi_level', 'prestasi_note'],
    ['program_id', 'jalur_id', 'wave_id'],
    []
  ];
  function fieldHtml(name, def, val) {
    var req = def.req ? ' <span class="req">*</span>' : '';
    var v = val === undefined || val === null ? '' : String(val);
    var control;
    if (def.type === 'select') {
      control = '<select name="' + name + '"><option value="">Pilih…</option>' + def.options.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select>';
    } else if (def.type === 'textarea') {
      control = '<textarea name="' + name + '" placeholder="' + esc(def.label) + '">' + esc(v) + '</textarea>';
    } else {
      control = '<input type="' + (def.type || 'text') + '" name="' + name + '" value="' + esc(v) + '"' + (def.inputmode ? ' inputmode="' + def.inputmode + '"' : '') + (def.attrs || '') + '>';
    }
    return '<div class="field' + (def.col === 'full' ? ' full' : '') + '"><label>' + def.label + req + '</label>' + control + '<div class="err"></div>' + (def.help ? '<div class="help">' + esc(def.help) + '</div>' : '') + '</div>';
  }
  function renderWizard(self, step) {
    var a = self.applicant || {};
    var info = self.info || S.ppdb || {};
    W.self = self; W.step = step;
    var maxStep = Math.min(5, Math.max(1, Number(a.step) || 1));
    if (step > maxStep) step = maxStep;
    W.step = step;
    var stepsBar = '<div class="steps">' + STEP_TITLES.map(function (t, i) {
      var n = i + 1;
      var cls = n < step ? 'done' : n === step ? 'active' : '';
      return '<div class="step ' + cls + '"><span class="num">' + (n < step ? '✓' : n) + '</span>' + esc(t) + '</div>';
    }).join('') + '</div>';
    var body = '';
    if (step <= 3) {
      body = '<div class="form-grid">' + STEP_FIELDS[step - 1].map(function (f) { return fieldHtml(f, FIELDS[f], a[f]); }).join('') + '</div>';
    } else if (step === 4) {
      var qs = info.quotas || [];
      body = '<div class="form-grid">' +
        '<div class="field full"><label>Program Peminatan <span class="req">*</span></label><select name="program_id"><option value="">Pilih program…</option>' +
        (info.programs || []).map(function (p) { return '<option value="' + esc(p.id) + '"' + (String(a.program_id) === String(p.id) ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select><div class="err"></div></div>' +
        '<div class="field full"><label>Jalur Pendaftaran <span class="req">*</span></label><select name="jalur_id"><option value="">Pilih jalur…</option>' +
        (info.jalur || []).map(function (j) { return '<option value="' + esc(j.id) + '"' + (String(a.jalur_id) === String(j.id) ? ' selected' : '') + '>' + esc(j.name) + ' — biaya ' + SP.rp(j.fee) + '</option>'; }).join('') + '</select><div class="err"></div></div>' +
        '<div class="field full"><label>Gelombang <span class="req">*</span></label><select name="wave_id"><option value="">Pilih gelombang…</option>' +
        (info.waves || []).map(function (w) { return '<option value="' + esc(w.id) + '"' + (String(a.wave_id) === String(w.id) ? ' selected' : '') + (w.status !== 'buka' ? ' disabled' : '') + '>' + esc(w.name) + ' (' + SP.tgl(w.start_date) + ' – ' + SP.tgl(w.end_date) + ')' + (w.status !== 'buka' ? ' — ditutup' : '') + '</option>'; }).join('') + '</select><div class="err"></div></div>' +
        '</div><div id="quotaPreview" class="form-note" style="margin-top:14px"></div>';
    } else {
      var docs = info.docs || [];
      var uploads = self.docs || [];
      var inv = (self.invoices || []).filter(function (i) { return i.type === 'PENDAFTARAN' && i.status !== 'BATAL'; })[0];
      body = '<div class="panel" style="margin-bottom:18px"><div class="panel-head"><h3>Ringkasan Data</h3><a class="btn btn-ghost btn-sm" href="#" data-goto-step="1">Ubah</a></div><div class="panel-body form-grid" style="gap:10px;font-size:13px">' +
        [['Nama', a.full_name], ['NISN', a.nisn], ['Program', self.program || '-'], ['Jalur', self.jalur || '-'], ['Gelombang', self.wave || '-'], ['Rata-rata Nilai', a.avg_score || 0]].map(function (x) {
          return '<div><span class="muted" style="font-size:11.5px;display:block">' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>';
        }).join('') + '</div></div>' +
        '<div class="panel-head" style="padding:0 0 10px"><h3 style="font-size:15px">Unggah Dokumen</h3><span class="muted" style="font-size:12px">JPG, PNG, atau PDF</span></div>' +
        (docs.length ? docs.map(function (d) {
          var up = uploads.filter(function (u) { return String(u.doc_id) === String(d.id); })[0];
          return '<div class="doc-row" style="margin-bottom:10px"><div class="doc-icon">' + SP.icon('file-text') + '</div>' +
            '<div class="doc-main"><b>' + esc(d.name) + (d.required ? ' <span class="req">*</span>' : '') + '</b><span>' + (up ? esc(up.filename) : 'Belum diunggah') + ' · maks. ' + d.max_mb + ' MB</span>' +
            (up && up.note && up.status === 'REJECTED' ? '<span style="color:var(--danger)">Catatan: ' + esc(up.note) + '</span>' : '') + '</div>' +
            (up ? '<span class="' + (DOC_TONE[up.status] || 'badge') + '">' + esc(DOC_LABEL[up.status] || up.status) + '</span>' : '') +
            '<button class="btn btn-outline btn-sm" data-upload="' + esc(d.id) + '">' + (up ? 'Ganti' : 'Unggah') + '</button></div>';
        }).join('') : empty('Belum ada syarat dokumen.')) +
        '<div class="form-note" style="margin-top:16px">' + SP.icon('info', 15) + ' Setelah dikirim, formulir dan dokumen tidak dapat diubah. Pastikan seluruh data benar.</div>';
    }
    var nav = '<div class="between" style="margin-top:20px">' +
      (step > 1 ? '<button class="btn btn-outline" data-wiz-back>' + SP.icon('chevron-left') + ' Kembali</button>' : '<span></span>') +
      '<div style="display:flex;gap:10px">' +
      (step < 5 ? '<button class="btn btn-primary" data-wiz-next>Simpan &amp; Lanjut' + SP.icon('arrow-right') + '</button>'
        : '<button class="btn btn-gold" data-wiz-submit>' + SP.icon('check') + ' Kirim Pendaftaran</button>') +
      '</div></div>';
    app.innerHTML = pageHero({ title: 'Formulir PPDB', kicker: 'Pendaftaran ' + tahunAjaran(info.year && info.year.name), sub: 'Langkah ' + step + ' dari 5 — ' + STEP_TITLES[step - 1] }) +
      '<section class="section"><div class="container" style="max-width:860px"><div class="panel"><div class="panel-body"><div class="between" style="margin-bottom:16px"><div>' +
      '<span class="muted" style="font-size:12px">No. Pendaftaran</span><b style="display:block;font-family:var(--font);font-size:18px">' + esc(a.reg_no) + '</b></div>' + statusBadge(a.status) + '</div>' +
      stepsBar + '<form id="wizForm">' + body + '</form>' + nav + '</div></div>' +
      '<div class="form-note" style="margin-top:14px">Butuh bantuan? Hubungi panitia PPDB di ' + esc(S.settings.phone || '-') + '.</div></div></section>';
    bindWizard(self, step);
  }
  function bindWizard(self, step) {
    var info = self.info || {};
    if (step === 4) {
      var sel = $$('#wizForm select');
      function updateQ() {
        var p = $('#wizForm [name=program_id]').value, j = $('#wizForm [name=jalur_id]').value;
        var q = (info.quotas || []).filter(function (x) { return String(x.program_id) === p && String(x.jalur_id) === j; })[0];
        var el = document.getElementById('quotaPreview');
        if (!p || !j) { el.textContent = 'Pilih program dan jalur untuk melihat sisa kuota.'; el.style.color = ''; return; }
        if (!q) { el.textContent = 'Kuota untuk kombinasi ini belum tersedia. Pilih kombinasi lain.'; el.style.color = 'var(--warn)'; return; }
        el.style.color = q.remaining > 0 ? '' : 'var(--danger)';
        el.innerHTML = '<b>Kuota ' + esc(q.program) + ' — ' + esc(q.jalur) + ':</b> ' + q.used + ' dari ' + q.quota + ' terisi, sisa <b>' + q.remaining + '</b> kursi.' + (q.remaining <= 0 ? ' <b>Kuota penuh, pilih jalur lain.</b>' : '');
      }
      sel.forEach(function (s) { s.addEventListener('change', updateQ); });
      updateQ();
    }
    $$('[data-goto-step]').forEach(function (b) {
      b.onclick = function (e) { e.preventDefault(); renderWizard(self, Number(b.getAttribute('data-goto-step')) || 1); };
    });
    $$('[data-upload]').forEach(function (b) {
      b.onclick = function () {
        var docId = b.getAttribute('data-upload');
        var doc = (info.docs || []).filter(function (d) { return String(d.id) === docId; })[0];
        var inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp,application/pdf';
        inp.onchange = function () {
          var file = inp.files[0];
          if (!file) return;
          if (file.size > (doc.max_mb || 5) * MB) { SP.toast('Ukuran berkas maksimal ' + (doc.max_mb || 5) + ' MB.', 'error'); return; }
          b.disabled = true; b.textContent = 'Mengunggah…';
          SP.readFile(file).then(function (f) {
            return SP.api('ppdb.uploadDoc', { doc_id: docId, base64: f.base64, mime: f.mime, filename: f.filename }, tok());
          }).then(function () {
            SP.toast('Dokumen terunggah.', 'ok');
            return SP.api('ppdb.self', {}, tok());
          }).then(function (s) {
            renderWizard(s, step);
            document.querySelector('.steps').scrollIntoView({ behavior: 'smooth', block: 'center' });
          }).catch(function (err) {
            SP.toast(err.message, 'error');
            b.disabled = false; b.textContent = 'Unggah';
          });
        };
        inp.click();
      };
    });
    var back = $('[data-wiz-back]');
    if (back) back.onclick = function () { collectAndSave(step, Math.max(1, step - 1), false); };
    var next = $('[data-wiz-next]');
    if (next) next.onclick = function () { collectAndSave(step, step + 1, true); };
    var submit = $('[data-wiz-submit]');
    if (submit) submit.onclick = function () { submitPpdb(submit); };
  }
  function collectAndSave(fromStep, toStep, validate) {
    var fields = {};
    var ok = true;
    if (fromStep <= 4) {
      var form = document.getElementById('wizForm');
      STEP_FIELDS[fromStep - 1].forEach(function (name) {
        var el = form.querySelector('[name="' + name + '"]');
        if (!el) return;
        fields[name] = el.value.trim();
      });
      if (validate) {
        STEP_FIELDS[fromStep - 1].forEach(function (name) {
          var el = form.querySelector('[name="' + name + '"]');
          if (!el) return;
          var def = FIELDS[name] || {};
          var val = fields[name];
          if (def.req && !val) { fieldErr(form, name, 'Wajib diisi.'); ok = false; return; }
          clearFieldErr(form, name);
          if (def.type === 'number' && val !== '') {
            var n = Number(val);
            if (isNaN(n)) { fieldErr(form, name, 'Harus berupa angka.'); ok = false; }
            else if (name.indexOf('rapor_') === 0 && (n < 0 || n > 100)) { fieldErr(form, name, 'Nilai 0–100.'); ok = false; }
          }
          if (name === 'email' && val && !SP.isEmail(val)) { fieldErr(form, name, 'Format email tidak valid.'); ok = false; }
        });
        if (fromStep === 1 && fields.nisn && !/^\d{8,12}$/.test(fields.nisn)) { fieldErr(form, 'nisn', 'NISN berupa 8–12 digit angka.'); ok = false; }
        if (fromStep === 1 && fields.phone && !SP.validPhone(fields.phone)) { fieldErr(form, 'phone', 'Nomor HP tidak valid.'); ok = false; }
        if (fromStep === 2 && fields.parent_phone && !SP.validPhone(fields.parent_phone)) { fieldErr(form, 'parent_phone', 'Nomor HP tidak valid.'); ok = false; }
        if (fromStep === 4) {
          ['program_id', 'jalur_id', 'wave_id'].forEach(function (p) {
            if (!fields[p]) { fieldErr(form, p, 'Wajib dipilih.'); ok = false; }
          });
          var p = fields.program_id, j = fields.jalur_id;
          if (p && j) {
            var q = ((W.self && W.self.info ? W.self.info.quotas : []) || []).filter(function (x) { return String(x.program_id) === p && String(x.jalur_id) === j; })[0];
            if (q && q.remaining <= 0) { fieldErr(form, 'jalur_id', 'Kuota jalur ini sudah penuh.'); ok = false; }
          }
        }
      }
    }
    if (!ok) { var first = document.querySelector('#wizForm .field.invalid input, #wizForm .field.invalid select'); if (first) first.focus(); return; }
    var btn = document.querySelector('[data-wiz-next], [data-wiz-back]');
    if (btn) btn.disabled = true;
    SP.api('ppdb.save', { fields: fields, step: toStep }, tok()).then(function () {
      return SP.api('ppdb.self', {}, tok());
    }).then(function (self) {
      W.self = self; SELF = self;
      renderWizard(self, toStep);
      document.querySelector('.steps').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function (err) {
      SP.toast(err.message, 'error');
      if (btn) btn.disabled = false;
    });
  }
  function submitPpdb(btn) {
    var self = W.self;
    var info = self.info || {};
    var uploads = self.docs || [];
    var missing = (info.docs || []).filter(function (d) { return d.required; }).filter(function (d) {
      return !uploads.some(function (u) { return String(u.doc_id) === String(d.id) && u.status !== 'REJECTED'; });
    });
    if (missing.length) { SP.toast('Dokumen wajib belum lengkap: ' + missing.map(function (d) { return d.name; }).join(', '), 'error'); return; }
    SP.confirm('Kirim pendaftaran sekarang? Formulir dan dokumen tidak dapat diubah setelah dikirim.', 'Ya, kirim').then(function (yes) {
      if (!yes) return;
      btn.disabled = true;
      SP.api('ppdb.submit', {}, tok()).then(function () {
        SP.toast('Pendaftaran berhasil dikirim.', 'ok');
        location.hash = '#/ppdb/portal';
        renderPortal();
      }).catch(function (err) {
        SP.toast(err.message, 'error');
        btn.disabled = false;
      });
    });
  }

  function renderPpdbHasil() {
    setSEO('Cek Hasil Seleksi PPDB', 'Cek hasil seleksi PPDB secara online.');
    app.innerHTML = pageHero({ title: 'Cek Hasil Seleksi', kicker: 'Pengumuman PPDB', sub: 'Masukkan nomor pendaftaran dan tanggal lahir untuk melihat hasil.' }) +
      '<section class="section"><div class="container" style="max-width:640px">' +
      (offline() ? offlineNote() : '') +
      '<div class="panel"><div class="panel-body"><form id="hasilForm"><div class="form-grid">' +
      '<div class="field full"><label>Nomor Pendaftaran <span class="req">*</span></label><input name="reg_no" placeholder="PPDB-2026-0001" style="text-transform:uppercase"><div class="err"></div></div>' +
      '<div class="field full"><label>Tanggal Lahir <span class="req">*</span></label><input name="birth_date" type="date"><div class="err"></div></div>' +
      '</div><button class="btn btn-primary btn-block" style="margin-top:16px"' + (offline() ? ' disabled' : '') + '>' + SP.icon('search') + ' Cek Hasil</button></form>' +
      '<div id="hasilOut" style="margin-top:20px"></div></div></div></div></section>';
    var f = document.getElementById('hasilForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = readForm(f);
      var ok = true;
      ok = fieldReq(f, 'reg_no', d.reg_no) && ok;
      ok = fieldReq(f, 'birth_date', d.birth_date) && ok;
      if (!ok) return;
      var out = document.getElementById('hasilOut');
      out.innerHTML = loading('Memeriksa hasil…');
      SP.api('ppdb.check', { reg_no: d.reg_no.toUpperCase(), birth_date: d.birth_date }, '').then(function (r) {
        if (!r.published) {
          out.innerHTML = '<div class="panel" style="border-left:4px solid var(--warn)"><div class="panel-body"><b>Hasil belum diumumkan</b><p class="muted" style="margin:6px 0 0;font-size:13.5px">' + esc(r.message) + '</p></div></div>';
          return;
        }
        var tone = r.status === 'LULUS' || r.status === 'SISWA' ? 'var(--ok)' : r.status === 'CADANGAN' ? 'var(--warn)' : r.status === 'TIDAK_LULUS' ? 'var(--danger)' : 'var(--info)';
        out.innerHTML = '<div class="card card-pad" style="border-left:4px solid ' + tone + '"><div class="between" style="margin-bottom:10px"><div><span class="muted" style="font-size:12px">Hasil Seleksi</span><h3 style="margin:2px 0 0;font-family:var(--font)">' + esc(r.name) + '</h3></div>' + statusBadge(r.status) + '</div>' +
          '<div class="form-grid" style="gap:10px;font-size:13px;margin-bottom:12px">' +
          '<div><span class="muted" style="font-size:11.5px;display:block">No. Pendaftaran</span><b>' + esc(r.reg_no) + '</b></div>' +
          '<div><span class="muted" style="font-size:11.5px;display:block">Nilai Seleksi</span><b>' + esc(r.score) + '</b></div>' +
          '<div><span class="muted" style="font-size:11.5px;display:block">Program</span><b>' + esc(r.program || '-') + '</b></div>' +
          '<div><span class="muted" style="font-size:11.5px;display:block">Jalur</span><b>' + esc(r.jalur || '-') + '</b></div>' +
          (r.student_nis ? '<div><span class="muted" style="font-size:11.5px;display:block">NIS</span><b>' + esc(r.student_nis) + '</b></div>' : '') + '</div>' +
          '<div class="form-note">' + esc(r.message) + '</div>' +
          (r.status === 'LULUS' || r.status === 'DAFTAR_ULANG' ? '<a class="btn btn-primary btn-block" style="margin-top:14px" href="#/ppdb/portal">Masuk Portal untuk Daftar Ulang</a>' : '') + '</div>';
      }).catch(function (err) { out.innerHTML = '<div class="empty">' + esc(err.message) + '</div>'; });
    };
  }

  /* ---------- portal pendaftar ---------- */
  function renderPortal() {
    if (!tok()) return renderPortalLogin();
    setSEO('Portal Pendaftar', 'Portal pendaftar PPDB.');
    app.innerHTML = pageHero({ title: 'Portal Pendaftar', kicker: 'Akun Saya', sub: 'Pantau status pendaftaran, dokumen, dan tagihan Anda.' }) +
      '<section class="section"><div class="container">' + loading('Memuat data akun…') + '</div></section>';
    SP.api('ppdb.self', {}, tok()).then(function (self) {
      SELF = self;
      drawPortal(self);
    }).catch(function (err) {
      if (err.code === 'AUTH') { clearTok(); renderPortalLogin(err.message); return; }
      app.querySelector('.container').innerHTML = empty('Gagal memuat portal', err.message);
    });
  }
  function renderPortalLogin(msg) {
    setSEO('Masuk Portal Pendaftar', 'Masuk ke portal pendaftar PPDB.');
    app.innerHTML = pageHero({ title: 'Portal Pendaftar', kicker: 'Masuk', sub: 'Gunakan email dan kata sandi akun PPDB Anda.' }) +
      '<section class="section"><div class="container"><div class="auth-wrap" style="padding:0"><div class="auth-card">' +
      (offline() ? offlineNote() : '') +
      (msg ? '<div class="form-note" style="border-left:4px solid var(--warn);margin-bottom:14px">' + esc(msg) + '</div>' : '') +
      '<h2>Masuk Portal</h2><p class="sub">Belum punya akun? <a href="#/ppdb/daftar" style="font-weight:700">Daftar PPDB</a>.</p>' +
      '<form id="loginForm" novalidate><div class="field"><label>Email</label><input name="email" type="email" autocomplete="username"><div class="err"></div></div>' +
      '<div class="field" style="margin-top:12px"><label>Kata Sandi</label><input name="password" type="password" autocomplete="current-password"><div class="err"></div></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:16px"' + (offline() ? ' disabled' : '') + '>Masuk</button></form>' +
      '<div class="auth-links"><a href="#/ppdb/hasil">Cek hasil tanpa akun →</a><a href="#/ppdb">Info PPDB</a></div></div></div></div></section>';
    var f = document.getElementById('loginForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = readForm(f);
      var ok = fieldReq(f, 'email', d.email) && fieldReq(f, 'password', d.password);
      if (!ok) return;
      var btn = f.querySelector('button');
      btn.disabled = true; btn.textContent = 'Memproses…';
      SP.api('auth.login', { username: d.email, password: d.password }, '').then(function (res) {
        if (!res.user || res.user.role !== 'pendaftar') {
          SP.toast('Akun staf terdeteksi. Gunakan halaman admin.', 'error');
          btn.disabled = false; btn.textContent = 'Masuk';
          return;
        }
        setTok(res.token);
        location.hash = '#/ppdb/portal';
        renderPortal();
      }).catch(function (err) {
        SP.toast(err.message, 'error');
        btn.disabled = false; btn.textContent = 'Masuk';
      });
    };
  }
  function drawPortal(self) {
    var a = self.applicant || {};
    var info = self.info || {};
    var invoices = self.invoices || [];
    var msgs = {
      DRAFT: { t: 'Lengkapi formulir pendaftaran Anda', tone: 'var(--warn)' },
      TERKIRIM: { t: 'Pendaftaran terkirim — menunggu verifikasi berkas', tone: 'var(--info)' },
      TERVERIFIKASI: { t: 'Berkas terverifikasi — menunggu proses seleksi', tone: 'var(--info)' },
      LULUS: { t: 'Selamat! Anda dinyatakan LULUS. Silakan lakukan daftar ulang.', tone: 'var(--ok)' },
      CADANGAN: { t: 'Anda masuk daftar cadangan. Pantau portal secara berkala.', tone: 'var(--warn)' },
      TIDAK_LULUS: { t: 'Mohon maaf, Anda belum lulus seleksi.', tone: 'var(--danger)' },
      DAFTAR_ULANG: { t: 'Anda sedang menyelesaikan daftar ulang. Selesaikan pembayaran untuk menjadi siswa.', tone: 'var(--info)' },
      SISWA: { t: 'Selamat! Anda resmi terdaftar sebagai siswa baru.', tone: 'var(--ok)' }
    };
    var msg = msgs[a.status] || { t: '', tone: 'var(--info)' };
    var needRereg = a.status === 'LULUS' && !invoices.some(function (i) { return i.type === 'DAFTAR_ULANG' && i.status !== 'BATAL'; });
    var invHtml = invoices.length ? invoices.map(invoiceCard).join('') : '<div class="empty" style="padding:20px">Belum ada tagihan.</div>';
    var docsHtml = (info.docs || []).map(function (d) {
      var up = (self.docs || []).filter(function (u) { return String(u.doc_id) === String(d.id); })[0];
      return '<div class="doc-row" style="margin-bottom:8px"><div class="doc-icon">' + SP.icon('file-text') + '</div>' +
        '<div class="doc-main"><b>' + esc(d.name) + (d.required ? ' <span class="req">*</span>' : '') + '</b><span>' + (up ? esc(up.filename) + ' · ' + SP.waktu(up.uploaded_at) : 'Belum diunggah') + '</span>' +
        (up && up.note ? '<span style="color:' + (up.status === 'REJECTED' ? 'var(--danger)' : 'var(--muted)') + '">' + esc(up.note) + '</span>' : '') + '</div>' +
        (up ? '<span class="' + (DOC_TONE[up.status] || 'badge') + '">' + esc(DOC_LABEL[up.status] || up.status) + '</span>' : '<span class="badge">Kosong</span>') + '</div>';
    }).join('');
    var notifHtml = '<div id="notifBox">' + loading('Memuat notifikasi…') + '</div>';
    app.innerHTML = pageHero({ title: 'Portal Pendaftar', kicker: 'No. Pendaftaran ' + (a.reg_no || ''), sub: (a.full_name || '') + ' · ' + (self.program || 'Program belum dipilih') }) +
      '<section class="section"><div class="container"><div class="portal-grid"><div><div class="panel" style="border-left:4px solid ' + msg.tone + ';margin-bottom:18px"><div class="panel-body between"><div><b style="font-size:15px">' + esc(msg.t) + '</b><div class="muted" style="font-size:12.5px;margin-top:3px">Nilai seleksi saat ini: <b>' + esc(a.avg_score || 0) + '</b>' + (a.verified_at ? ' · diverifikasi ' + SP.waktu(a.verified_at) : '') + '</div></div>' + statusBadge(a.status) + '</div></div>' +
      '<div class="kpi-grid" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="kpi green"><div class="label">Program</div><div class="value" style="font-size:18px">' + esc(self.program || '-') + '</div><div class="sub">' + esc(self.jalur || 'Jalur belum dipilih') + '</div></div>' +
      '<div class="kpi blue"><div class="label">Gelombang</div><div class="value" style="font-size:18px">' + esc(self.wave || '-') + '</div><div class="sub">' + esc(tahunAjaran(info.year && info.year.name)) + '</div></div>' +
      '<div class="kpi amber"><div class="label">Dokumen</div><div class="value" style="font-size:18px">' + (self.docs || []).length + ' / ' + (info.docs || []).length + '</div><div class="sub">Terunggah</div></div></div>' +
      '<div class="panel" style="margin-bottom:18px"><div class="panel-head"><h3>Data Pendaftaran</h3>' +
      (a.status === 'DRAFT' ? '<a class="btn btn-primary btn-sm" href="#/ppdb/daftar">' + SP.icon('edit') + ' Lengkapi Formulir</a>' : '') + '</div><div class="panel-body form-grid" style="gap:12px;font-size:13px">' +
      [['Nama Lengkap', a.full_name], ['NISN', a.nisn], ['Jenis Kelamin', a.gender === 'L' ? 'Laki-laki' : a.gender === 'P' ? 'Perempuan' : '-'], ['Tempat, Tanggal Lahir', (a.birth_place || '-') + ', ' + (a.birth_date ? SP.tgl(a.birth_date) : '-')], ['Asal Sekolah', a.school_origin], ['No. HP', a.phone], ['Email', a.email || '-'], ['Nama Orang Tua', a.parent_name]].map(function (x) {
        return '<div><span class="muted" style="font-size:11.5px;display:block">' + x[0] + '</span><b>' + esc(x[1] || '-') + '</b></div>';
      }).join('') + '</div></div>' +
      '<div class="panel" style="margin-bottom:18px"><div class="panel-head"><h3>Dokumen Persyaratan</h3></div><div class="panel-body">' + (docsHtml || empty('Belum ada syarat dokumen.')) + '</div></div>' +
      '<div class="panel"><div class="panel-head"><h3>Notifikasi</h3></div><div class="panel-body">' + notifHtml + '</div></div>' +
      '</div><aside class="stack-16"><div class="panel"><div class="panel-head"><h3>Tagihan &amp; Pembayaran</h3></div><div class="panel-body">' +
      (a.status === 'SISWA' ? '<div class="form-note" style="border-left:4px solid var(--ok);margin-bottom:12px">NIS Anda: <b id="portalNis">memuat…</b></div>' : '') +
      (needRereg ? '<div class="form-note" style="border-left:4px solid var(--warn);margin-bottom:12px">Anda dinyatakan LULUS. Lakukan daftar ulang dengan biaya ' + SP.rp(info.fee_reregister || 0) + '.<button class="btn btn-primary btn-block" style="margin-top:10px" id="btnRereg">Mulai Daftar Ulang</button></div>' : '') +
      invHtml + '</div></div>' +
      '<div class="panel"><div class="panel-body"><h3 style="margin-top:0;font-family:var(--font);font-size:15px">Butuh Bantuan?</h3><div style="font-size:13px;display:grid;gap:6px"><span>' + SP.icon('phone', 14) + ' ' + esc((info.contact && info.contact.phone) || '-') + '</span><span>' + SP.icon('message', 14) + ' ' + esc((info.contact && info.contact.wa) || '-') + '</span></div>' +
      '<button class="btn btn-outline btn-block" style="margin-top:14px" id="btnLogout">' + SP.icon('logout') + ' Keluar</button></div></div></aside></div></div></section>';
    if (a.status === 'SISWA' && a.birth_date) {
      SP.api('ppdb.check', { reg_no: a.reg_no, birth_date: String(a.birth_date).slice(0, 10) }, '').then(function (r) {
        var n = document.getElementById('portalNis');
        if (n) n.textContent = r.student_nis || '-';
      }).catch(function () { var n = document.getElementById('portalNis'); if (n) n.textContent = '-'; });
    }
    var rb = document.getElementById('btnRereg');
    if (rb) rb.onclick = function () {
      SP.confirm('Mulai daftar ulang? Tagihan biaya daftar ulang akan dibuat.', 'Ya, mulai').then(function (yes) {
        if (!yes) return;
        rb.disabled = true;
        SP.api('ppdb.reregister', {}, tok()).then(function () {
          SP.toast('Tagihan daftar ulang dibuat.', 'ok');
          return SP.api('ppdb.self', {}, tok());
        }).then(function (s) { SELF = s; drawPortal(s); })
          .catch(function (err) { SP.toast(err.message, 'error'); rb.disabled = false; });
      });
    };
    var lo = document.getElementById('btnLogout');
    if (lo) lo.onclick = function () {
      SP.api('auth.logout', {}, tok()).catch(function () { }).then(function () {
        clearTok(); SELF = null; renderPortalLogin('Anda telah keluar.');
      });
    };
    $$('[data-proof]').forEach(function (b) { b.onclick = function () { openProof(self, b.getAttribute('data-proof')); }; });
    SP.api('notif.list', {}, tok()).then(function (r) {
      var box = document.getElementById('notifBox');
      if (!box) return;
      var rows = (r.rows || []).slice(0, 6);
      box.innerHTML = rows.length ? rows.map(function (n) {
        return '<div style="padding:9px 0;border-bottom:1px solid var(--line)"><div class="between"><b style="font-size:12.5px">' + esc(n.title) + '</b><span class="muted" style="font-size:11px">' + SP.waktu(n.created_at) + '</span></div><div class="muted" style="font-size:12px">' + esc(n.body) + '</div></div>';
      }).join('') : '<div class="empty" style="padding:14px">Belum ada notifikasi.</div>';
    }).catch(function () {
      var box = document.getElementById('notifBox');
      if (box) box.innerHTML = '<div class="muted" style="font-size:12px">Notifikasi tidak tersedia.</div>';
    });
  }
  function invoiceCard(inv) {
    var pays = inv.payments || [];
    var canPay = inv.status !== 'LUNAS' && inv.status !== 'BATAL';
    return '<div class="invoice-card" style="margin-bottom:12px"><div class="between" style="margin-bottom:6px"><div><span class="muted" style="font-size:11.5px">' + esc(inv.number || '') + '</span><b style="display:block;font-size:13px">' + esc(inv.description || inv.type) + '</b></div>' + invBadge(inv.status) + '</div>' +
      '<div class="between"><span class="amt">' + SP.rp(inv.amount) + '</span><span class="muted" style="font-size:11.5px">Jatuh tempo ' + SP.tgl(inv.due_date) + '</span></div>' +
      (pays.filter(function (p) { return p.status !== 'DITOLAK'; }).map(function (p) {
        return '<div class="muted" style="font-size:11.5px;margin-top:8px">' + SP.icon('upload', 12) + ' ' + SP.rp(p.amount) + ' · ' + esc(p.method || 'TRANSFER') + ' · ' + esc(p.status) + (p.receipt_no ? ' · Kuitansi ' + esc(p.receipt_no) : '') + (p.note && p.status === 'DITOLAK' ? ' — ' + esc(p.note) : '') + '</div>';
      }).join('')) +
      (canPay ? '<button class="btn btn-outline btn-sm" style="margin-top:10px" data-proof="' + esc(inv.id) + '">' + SP.icon('upload') + (inv.status === 'MENUNGGU_VERIFIKASI' ? ' Ganti Bukti' : ' Unggah Bukti') + '</button>' : '') + '</div>';
  }
  function openProof(self, invoiceId) {
    if (offline()) { SP.toast('Backend belum terhubung.', 'error'); return; }
    var inv = (self.invoices || []).filter(function (i) { return String(i.id) === invoiceId; })[0];
    if (!inv) return;
    var bank = (self.info && self.info.bank) || {};
    var m = SP.openModal({
      title: 'Unggah Bukti Transfer',
      body: '<div class="form-note" style="margin-bottom:14px">Transfer ke <b>' + esc(bank.name || '-') + ' ' + esc(bank.account || '') + '</b> a.n. <b>' + esc(bank.holder || '-') + '</b> sebesar <b>' + SP.rp(inv.amount) + '</b>.</div>' +
        '<form id="proofForm"><div class="form-grid">' +
        '<div class="field"><label>Bank Pengirim</label><input name="bank" placeholder="Contoh: BRI"></div>' +
        '<div class="field"><label>Nominal</label><input name="amount" type="number" value="' + (inv.amount || '') + '"></div>' +
        '<div class="field"><label>Nama Pengirim</label><input name="sender" value="' + esc(self.applicant.full_name || '') + '"></div>' +
        '<div class="field"><label>Tanggal Transfer</label><input name="paid_at" type="date" value="' + SP.today() + '"></div>' +
        '<div class="field full"><label>Berkas Bukti <span class="req">*</span></label><label class="upload-box"><span class="doc-icon">' + SP.icon('upload') + '</span><span><b id="proofName">Pilih berkas JPG/PNG/PDF</b><span>Maksimal 5 MB</span></span><input class="file-input" type="file" id="proofFile" accept="image/jpeg,image/png,image/webp,application/pdf"></label><div class="err"></div></div>' +
        '</div></form>',
      footer: '<button class="btn btn-outline" data-mclose>Batal</button><button class="btn btn-primary" id="proofSend">Kirim Bukti</button>'
    });
    if (!m) return;
    var file = null;
    m.root.querySelector('#proofFile').onchange = function () {
      file = this.files[0];
      if (file) m.root.querySelector('#proofName').textContent = file.name;
    };
    m.root.querySelector('#proofSend').onclick = function () {
      var f = m.root.querySelector('#proofForm');
      if (!file) { SP.toast('Pilih berkas bukti transfer.', 'error'); return; }
      if (file.size > 5 * MB) { SP.toast('Ukuran berkas maksimal 5 MB.', 'error'); return; }
      var btn = this; btn.disabled = true; btn.textContent = 'Mengirim…';
      var d = readForm(f);
      SP.readFile(file).then(function (rf) {
        return SP.api('pay.upload', {
          invoice_id: invoiceId, base64: rf.base64, mime: rf.mime, filename: rf.filename,
          bank: d.bank, sender: d.sender, amount: d.amount, paid_at: d.paid_at
        }, tok());
      }).then(function () {
        SP.closeModal();
        SP.toast('Bukti pembayaran terkirim. Menunggu verifikasi bendahara.', 'ok');
        return SP.api('ppdb.self', {}, tok());
      }).then(function (s) { SELF = s; if ((location.hash || '').indexOf('#/ppdb/daftar') === 0) renderWizard(s, 5); else drawPortal(s); })
        .catch(function (err) { SP.toast(err.message, 'error'); btn.disabled = false; btn.textContent = 'Kirim Bukti'; });
    };
  }

  /* ---------- form helpers ---------- */
  function readForm(f) {
    var d = {};
    $$('input[name],select[name],textarea[name]', f).forEach(function (el) { d[el.name] = el.value; });
    return d;
  }
  function fieldWrap(f, name) { return f.querySelector('[name="' + name + '"]'); }
  function fieldErr(f, name, msg) {
    var el = fieldWrap(f, name);
    if (!el) return;
    var wrap = el.closest('.field');
    if (!wrap) return;
    wrap.classList.add('invalid');
    var e = wrap.querySelector('.err');
    if (e) e.textContent = msg;
  }
  function clearFieldErr(f, name) {
    var el = fieldWrap(f, name);
    if (!el) return;
    var wrap = el.closest('.field');
    if (wrap) { wrap.classList.remove('invalid'); var e = wrap.querySelector('.err'); if (e) e.textContent = ''; }
  }
  function fieldReq(f, name, val) {
    if (!val || !String(val).trim()) { fieldErr(f, name, 'Wajib diisi.'); return false; }
    clearFieldErr(f, name);
    return true;
  }

  /* ---------- init ---------- */
  function init() {
    initTheme();
    SP.loadSite().then(function (data) {
      S = data;
      S.settings = S.settings || {};
      hydrateChrome();
      setupGlobal();
      window.addEventListener('hashchange', route);
      route();
      if (SP.offline && location.protocol !== 'file:') {
        setTimeout(function () { SP.toast('Mode pratinjau aktif — isi API_URL di config.js untuk data live.', 'ok'); }, 900);
      }
    }).catch(function (err) {
      app.innerHTML = '<div class="container" style="padding:80px 0;text-align:center"><h2>Website tidak dapat dimuat</h2><p class="muted">' + esc(err.message) + '</p><button class="btn btn-primary" onclick="location.reload()">Muat Ulang</button></div>';
    });
  }
  init();
})();
