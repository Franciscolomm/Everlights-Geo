/* js/20-inline-script.js — orden 20 */
(function () {
        var BUNDLE_URL = "https://myeverlights.com/product/clicklights-bundle/";

        var LEN_ACTIVE = '.cl-opt[data-len].is-active, .cl-opt[data-len][aria-pressed="true"], .cl-opt[data-len][aria-checked="true"]';
        var COLOR_ACTIVE = '.cl-opt[data-color].is-active, .cl-opt[data-color][aria-pressed="true"], .cl-opt[data-color][aria-checked="true"]';

        var bar = document.getElementById('sticky-buy');
        var priceOut = document.getElementById('sticky-buy-price');
        var oldOut = document.getElementById('sticky-buy-old');
        var lengthOut = document.getElementById('sticky-buy-length');
        var btn = document.getElementById('sticky-buy-btn');
        var msg = document.getElementById('sticky-buy-msg');
        var money = /\$[\d,]+(\.\d{2})?/;
        var msgTimer;

        function setText(el, val) { if (el.textContent !== val) el.textContent = val; }

        function sync() {
            var cta = document.getElementById('cl-cta');
            bar.classList.toggle('is-simple', !cta); // no bundle block on this page

            if (!cta) {
                setText(btn, 'Shop ClickLights →');
                btn.classList.remove('is-busy');
                return;
            }

            var box = document.getElementById('cl-price') || document.querySelector('.cl-price');
            if (box) {
                var nw = box.querySelector('.cl-price-new, ins');
                var old = box.querySelector('.cl-price-old, del');
                var cur = (nw || box).textContent.match(money);
                var was = old && old.textContent.match(money);
                setText(priceOut, cur ? cur[0] : '');
                setText(oldOut, was ? was[0] : '');
            }

            var l = document.querySelector(LEN_ACTIVE);
            setText(lengthOut, (l ? l.getAttribute('data-len') : '100') + 'ft');

            var busy = cta.classList.contains('is-loading');
            btn.classList.toggle('is-busy', busy);
            setText(btn, busy ? 'Adding…' : 'Buy Now →');
        }

        function showMsg() {
            msg.classList.add('is-on');
            clearTimeout(msgTimer);
            msgTimer = setTimeout(function () { msg.classList.remove('is-on'); }, 3500);
        }

        sync();
        setInterval(sync, 300);

        btn.addEventListener('click', function () {
            var cta = document.getElementById('cl-cta');

            if (!cta) { window.location.href = BUNDLE_URL; return; }
            if (cta.classList.contains('is-loading')) return;

            if (!document.querySelector(COLOR_ACTIVE)) {
                var swatch = document.querySelector('.cl-opt[data-color]');
                var target = (swatch && swatch.parentElement) || document.getElementById('cl-price');
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                showMsg();
                return;
            }
            cta.click();
        });
    })();
