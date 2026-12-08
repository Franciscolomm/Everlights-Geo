/* js/40-inline-script.js — orden 40 */
(function () {
        'use strict';
        if (window.__clBundleToastV4) { return; }
        window.__clBundleToastV4 = true;

        function start() {
            if (!window.wp || !wp.data || !wp.data.subscribe || !wp.data.dispatch || !wp.data.select) {
                return setTimeout(start, 250);
            }

            var NOTICES_STORE = 'core/notices';
            var CART_CONTEXT = 'wc/cart';
            var CONSOLIDATED_ID = 'clicklights-bundle-removed';
            // Matches any '"Parent → Child" was removed from your cart.' notice,
			// regardless of what the parent product is named
			var BUNDLE_PATTERN = /^"[^"]*→[^"]*"\s*was removed from your cart\.$/;

            var seen = {};
            var burstCount = 0;
            var burstTimer = null;

            function endBurst() {
                if (burstCount > 0) {
                    try {
                        wp.data.dispatch(NOTICES_STORE).createInfoNotice(
                            'Bundle removed from your cart.',
                            { id: CONSOLIDATED_ID, context: CART_CONTEXT, type: 'snackbar', speak: true, isDismissible: true }
                        );
                    } catch (e) { /* noop */ }
                }
                burstCount = 0;
                burstTimer = null;
            }

            wp.data.subscribe(function () {
                var notices = wp.data.select(NOTICES_STORE).getNotices(CART_CONTEXT) || [];
                notices.forEach(function (notice) {
                    if (seen[notice.id] || notice.id === CONSOLIDATED_ID) { return; }
                    seen[notice.id] = true;

                    var content = typeof notice.content === 'string' ? notice.content : '';
                    if (BUNDLE_PATTERN.test(content)) {
                        try {
                            wp.data.dispatch(NOTICES_STORE).removeNotice(notice.id, CART_CONTEXT);
                        } catch (e) { /* noop */ }

                        burstCount++;
                        if (burstTimer) { clearTimeout(burstTimer); }
                        burstTimer = setTimeout(endBurst, 300);
                    }
                });
            });

            if (window.console) { console.log('[CL bundle toast v4] subscribe-based suppressor installed'); }
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', start);
        } else { start(); }
    })();
