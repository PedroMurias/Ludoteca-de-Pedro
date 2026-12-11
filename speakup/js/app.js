/* ===== SpeakUp! boot ===== */
if(canMic())document.body.classList.add('hasmic');
hdr();route();cloudResume();cloudRedirect();
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.addEventListener('online',updMicHint);window.addEventListener('offline',updMicHint);
