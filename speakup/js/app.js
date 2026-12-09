/* ===== SpeakUp! boot ===== */
hdr();route();
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.addEventListener('online',updMicHint);window.addEventListener('offline',updMicHint);
