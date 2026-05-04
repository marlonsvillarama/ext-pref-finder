console.log('document_start: Content script loaded - START');
let s = document.createElement('script');
s.src = chrome.runtime.getURL('scripts/init_prefs.js');
// s.onload = function () { this.remove(); }

(document.head || document.documentElement).appendChild(s);
console.log('document_start: Content script loaded - END');
