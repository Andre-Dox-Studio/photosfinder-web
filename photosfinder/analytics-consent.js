(() => {
  'use strict';
  const self = document.currentScript;
  const panel = document.querySelector('#dox-analytics-preferences');
  if (!self || !panel) return;
  const key = 'photosfinder-analytics-consent-v1';
  const campaign = 'photosfinder_cz_launch';
  const status = panel.querySelector('[role=status]');
  const allow = panel.querySelector('[data-dox-preference=yes]');
  const decline = panel.querySelector('[data-dox-preference=no]');
  let started = false;
  function show() {
    try {
      if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1') {
        allow.disabled = true;
        status.textContent = 'Měření je vypnuté podle nastavení prohlížeče.';
        return;
      }
      const choice = localStorage.getItem(key);
      status.textContent = choice === 'yes' ? 'Volitelné měření je povolené.' :
        choice === 'no' ? 'Volitelné měření je vypnuté.' : 'Měření je vypnuté, dokud ho nepovolíš.';
      if (choice !== 'yes' || started) return;
      const origin = new URL(self.dataset.doxCollector);
      if (origin.protocol !== 'https:' || origin.origin !== self.dataset.doxCollector ||
          !/^[\w-]{16}$/.test(self.dataset.doxSite)) return;
      // Do not load even the remote script on a URL not eligible for collection.
      const sensitive = /token|secret|session|signature|code|credential|auth|receipt|email|magic|checkout/i;
      if ([...new URLSearchParams(location.search).keys()].some(key=>sensitive.test(key)) || sensitive.test(location.hash)) return;
      const script = document.createElement('script');
      script.src = new URL('/tracker.js', origin).href;
      script.referrerPolicy = 'no-referrer';
      script.dataset.doxSite = self.dataset.doxSite;
      script.dataset.doxPaths = '/photosfinder';
      script.dataset.doxCampaigns = campaign;
      script.dataset.doxConsentKey = key;
      started = true;
      document.head.append(script);
    } catch { status.textContent = 'Měření není k dispozici; web funguje dál.'; }
  }
  for (const [button,choice] of [[allow,'yes'],[decline,'no']]) {
    button.addEventListener('click',()=>{
      try { localStorage.setItem(key,choice); }
      catch { status.textContent = 'Volbu se nepodařilo uložit. Měření zůstává vypnuté.'; return; }
      show();
    });
  }
  window.addEventListener('storage',e=>{ if(e.key===key) show(); });
  show();
})();
