/* js/21-inline-script.js — orden 21 */
document.addEventListener('DOMContentLoaded', function() {
      const phoneLink = document.querySelector('.track-phone-link a[href^="tel:3852330220"]');
      if (phoneLink) {
        phoneLink.addEventListener('click', function() {
          if (typeof adroll !== 'undefined' && typeof adroll.track === 'function') {
            adroll.track("pageView", {
              segment_name: "9a5c5349"
            });
          }
          console.log('Phone link clicked:', phoneLink.href);
        });
      }
    });
