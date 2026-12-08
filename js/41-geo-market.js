/*
  EverLights – Geo landing (un solo URL para todos los mercados de Search)
  Cambia según la ubicación del visitante: teléfono (enlaces tel: y textos, incluido el
  "(480) 418-8341" del formulario; el corporativo (385) 233-0220 no se toca), eyebrow rosa
  "XXX'S #1 CHOICE", H1, subtítulo e imagen de fondo del hero.
  Orden de decisión: ?market=xxx en la URL → caché 30 días → ubicación por IP y del navegador
  → si está a más de MAX_DISTANCE_KM de todas las ciudades de referencia: SoCal.
*/
(function () {
  'use strict';

  /* ======================= CONFIGURACIÓN ======================= */
  var DEFAULT_MARKET = 'socal';      // mercado si no se puede ubicar al usuario
  var MAX_DISTANCE_KM = 100;         // fuera de este radio de las ciudades de referencia = DEFAULT_MARKET (SoCal)
  var USE_BROWSER_GEO = true;        // pide permiso de ubicación al navegador
  var USE_IP_FALLBACK = true;        // si no hay permiso, usa ubicación por IP
  var IP_LOOKUP_URL = 'https://ipapi.co/json/'; // devuelve latitude/longitude
  var BROWSER_TIMEOUT_MS = 8000;     // espera máxima a la respuesta del navegador
  var REVEAL_MS = 1500;              // después de esto se muestra el hero aunque no haya respuesta
  var CACHE_DAYS = 30;
  var CORPORATE_PHONE = '3852330220';// nunca se reemplaza
  var IMG = 'https://myeverlights.com/wp-content/uploads/2025/03/';

  var MARKETS = {
    utah: {
      phone: '8014576469',
      eyebrow: 'UTAH’S #1 CHOICE',
      h1: 'Get permanent holiday lights installed in Salt Lake City',
      sub: 'Bright, beautiful, and built to last through Utah weather.',
      bg: IMG + 'no-utah-idaho-hero.webp',
      points: [[40.76, -111.89], [40.23, -111.66], [41.22, -111.97]] // SLC, Provo, Ogden
    },
    denver: {
      phone: '7206154310',
      eyebrow: 'DENVER’S #1 CHOICE',
      h1: 'Permanent Christmas & Holiday Light Installation in Denver',
      sub: 'Bright, beautiful, and built to last through Colorado weather.',
      bg: IMG + 'denver-hero.webp',
      points: [[39.74, -104.99], [38.83, -104.82], [40.59, -105.08]] // Denver, Colorado Springs, Fort Collins
    },
    phoenix: {
      phone: '6027309710',
      eyebrow: 'PHOENIX\'S #1 CHOICE',
      h1: 'Desert lights, permanently bright',
      sub: 'Bright, beautiful, and built to last through the Arizona heat.',
      bg: IMG + 'header-hero-az.jpg',
      points: [[33.45, -112.07], [33.42, -111.83]] // Phoenix, Mesa
    },
    socal: {
      phone: '2132860536',
      eyebrow: 'SOUTHERN CALIFORNIA’S #1 CHOICE',
      h1: 'Free Christmas Light Installation Quotes in Southern California',
      sub: 'Bright, beautiful, and built to last through California weather.',
      bg: IMG + 'socal-hero.webp',
      points: [[34.05, -118.24], [32.72, -117.16], [33.95, -117.40], [34.42, -119.70]] // LA, San Diego, Riverside, Santa Barbara
    },
    bayarea: {
      phone: '6282151108',
      eyebrow: 'CALIFORNIA\'S #1 CHOICE',
      h1: 'Christmas Light Installation in San Francisco and the Bay Area',
      sub: 'Bright, beautiful, and built to last through California weather.',
      bg: IMG + 'los-angeles-hero.webp',
      points: [[37.77, -122.42], [37.80, -122.27], [37.34, -121.89], [38.58, -121.49]] // SF, Oakland, San Jose, Sacramento
    },
    reno: {
      phone: '7752080729',
      eyebrow: 'RENO’S #1 CHOICE',
      h1: 'Holiday and Christmas Light Installation in Reno',
      sub: 'Bright, beautiful, and built to last through the Nevada weather.',
      bg: IMG + 'no-utah-idaho-hero.webp',
      points: [[39.53, -119.81], [39.16, -119.77]] // Reno, Carson City
    },
    vegas: {
      phone: '7252576673',
      eyebrow: 'LAS VEGAS & ST GEORGE\'S #1 CHOICE',
      h1: 'Christmas Holiday Light Installation in Las Vegas',
      sub: 'Bright, beautiful, and built to last through the Nevada heat.',
      bg: IMG + 'so-utah-vegas-hero.webp',
      points: [[36.17, -115.14], [37.10, -113.58]] // Las Vegas, St. George
    }
  };
  // Números que pueden venir en la página copiada y deben cambiarse por el del mercado
  var EXTRA_PHONES_TO_REPLACE = ['4804188341'];
  /* ============================================================= */

  var CACHE_KEY = 'evl_geo_market';
  var root = document.documentElement;
  var applied = null;

  function digits(s) { return String(s || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); }
  function fmt(d) { return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6); }
  function phoneRegex(d) {
    // (213) 286-0536 · 213-286-0536 · 213.286.0536 · 213 286 0536 · +1 213...
    return new RegExp('(\\+?1[\\s.-]?)?\\(?' + d.slice(0, 3) + '\\)?[\\s.-]?' + d.slice(3, 6) + '[\\s.-]?' + d.slice(6), 'g');
  }

  function distKm(a, b) {
    var R = 6371, toR = Math.PI / 180;
    var dLat = (b[0] - a[0]) * toR, dLon = (b[1] - a[1]) * toR;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(a[0] * toR) * Math.cos(b[0] * toR) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function nearestMarket(lat, lon) {
    var best = null, bestD = Infinity;
    Object.keys(MARKETS).forEach(function (k) {
      MARKETS[k].points.forEach(function (p) {
        var d = distKm([lat, lon], p);
        if (d < bestD) { bestD = d; best = k; }
      });
    });
    return bestD <= MAX_DISTANCE_KM ? best : DEFAULT_MARKET;
  }

  function heroRow() {
    var h1 = document.querySelector('h1');
    if (!h1) return null;
    return h1.closest('.wpb_row:not(.inner_row)') || h1.closest('.wpb_row') || h1.parentElement;
  }

  function allPhones() {
    var list = EXTRA_PHONES_TO_REPLACE.slice();
    Object.keys(MARKETS).forEach(function (k) { list.push(MARKETS[k].phone); });
    return list;
  }

  function replacePhoneText(node, target) {
    var phones = allPhones();
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    var t;
    while ((t = walker.nextNode())) {
      var v = t.nodeValue, nv = v;
      phones.forEach(function (d) {
        if (d === target) return;
        nv = nv.replace(phoneRegex(d), fmt(target));
      });
      if (nv !== v) t.nodeValue = nv;
    }
  }

  function apply(key, source) {
    var m = MARKETS[key] || MARKETS[DEFAULT_MARKET];
    if (!m) return;
    applied = key;

    // 1) Teléfonos
    var phones = allPhones();
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      var d = digits(a.getAttribute('href'));
      if (d === CORPORATE_PHONE) return;
      if (phones.indexOf(d) !== -1) a.setAttribute('href', 'tel:+1' + m.phone);
    });
    replacePhoneText(document.body, m.phone);

    // 2) Textos del hero
    var row = heroRow();
    if (row) {
      row.classList.add('evl-geo-hero');
      var h1 = row.querySelector('h1');
      var h3 = row.querySelector('h3');
      var p = Array.prototype.filter.call(row.querySelectorAll('p'), function (x) {
        return x.textContent.trim().length > 0;
      })[0];
      if (h1) h1.textContent = m.h1;
      if (h3) h3.textContent = m.eyebrow;
      if (p) p.textContent = m.sub;

      // 3) Imagen de fondo del hero (Salient: .row-bg con background-image)
      row.querySelectorAll('.row-bg').forEach(function (bg) {
        if (/background-image/.test(bg.getAttribute('style') || '') || bg.classList.contains('using-image')) {
          bg.style.backgroundImage = 'url("' + m.bg + '")';
        }
      });
    }

    root.classList.remove('evl-geo-pending');
    root.setAttribute('data-evl-market', key);
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'evl_geo_market', evl_market: key, evl_geo_source: source });
    } catch (e) {}
  }

  function save(key) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ k: key, t: Date.now() })); } catch (e) {}
  }
  function cached() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && MARKETS[c.k] && Date.now() - c.t < CACHE_DAYS * 864e5) return c.k;
    } catch (e) {}
    return null;
  }

  function byIP(done) {
    if (!USE_IP_FALLBACK || !window.fetch) return done(null);
    fetch(IP_LOOKUP_URL, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var lat = parseFloat(j.latitude), lon = parseFloat(j.longitude);
        done(isFinite(lat) && isFinite(lon) ? nearestMarket(lat, lon) : null);
      })
      .catch(function () { done(null); });
  }

  function byBrowser(done) {
    if (!USE_BROWSER_GEO || !navigator.geolocation) return done(null);
    var finished = false;
    var guard = setTimeout(function () { if (!finished) { finished = true; done(null); } }, BROWSER_TIMEOUT_MS);
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (finished) return; finished = true; clearTimeout(guard);
      done(nearestMarket(pos.coords.latitude, pos.coords.longitude));
    }, function () {
      if (finished) return; finished = true; clearTimeout(guard);
      done(null);
    }, { enableHighAccuracy: false, timeout: BROWSER_TIMEOUT_MS, maximumAge: 6 * 36e5 });
  }

  function start() {
    // a) parámetro de URL
    var q = new URLSearchParams(location.search).get('market');
    if (q && MARKETS[q.toLowerCase()]) { apply(q.toLowerCase(), 'url'); return; }

    // caché de una visita anterior
    var c = cached();
    if (c) { apply(c, 'cache'); return; }

    // mientras tanto, si nadie responde, se muestra el mercado por defecto
    var reveal = setTimeout(function () { if (!applied) apply(DEFAULT_MARKET, 'default'); }, REVEAL_MS);

    // IP primero en paralelo (rápido, sin permiso) y navegador después (más preciso)
    byIP(function (k) {
      if (k && (!applied || applied === DEFAULT_MARKET)) { clearTimeout(reveal); apply(k, 'ip'); save(k); }
    });
    byBrowser(function (k) {
      if (k) { clearTimeout(reveal); if (k !== applied) apply(k, 'browser'); save(k); }
    });
  }

  root.classList.add('evl-geo-pending');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // Por si algún script (rastreo de llamadas, animaciones) reescribe el hero/teléfono después:
  window.addEventListener('load', function () { if (applied) apply(applied, 'reapply'); });

  // Para pruebas desde la consola: evlGeo.set('reno')
  window.evlGeo = { set: function (k) { apply(k, 'manual'); }, markets: MARKETS, nearest: nearestMarket };
})();
