/* js/02-pys-pbid-prefetch.js — orden 02 */
(function(){if(!window.fetch){return;}if(/(^|;\s*)pbid=/.test(document.cookie)){return;}try{window.pysPbidPrefetch=window.fetch("https:\/\/myeverlights.com\/wp-admin\/admin-ajax.php?action=pys_get_pbid",{credentials:"same-origin"}).then(function(r){return r.json();});}catch(e){}})();
