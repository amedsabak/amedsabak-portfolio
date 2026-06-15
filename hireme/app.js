/* hireme.amedsabak.com — all client logic lives here (external file) so the
   Content-Security-Policy can be script-src 'self' with NO inline JS.
   Open source: https://github.com/amedsabak/amedsabak-portfolio  */

// Vercel Web Analytics queue shim (cookieless). Real script loads from /_vercel/insights/.
window.va = window.va || function(){ (window.vaq = window.vaq || []).push(arguments); };

(function(){
  // ┌──────────────────────────────────────────────────────────────┐
  // │ FILL THESE 2 VALUES (each = a free 2-min signup).             │
  // │ Until filled, both features fall back to email/links safely.  │
  // └──────────────────────────────────────────────────────────────┘
  var CONFIG = {
    WEB3FORMS_KEY: 'PASTE_WEB3FORMS_KEY', // web3forms.com → enter email → access key
    CAL_LINK:      'PASTE_CAL_LINK'       // cal.com handle, e.g. 'amedsabak/15min'
  };
  var isSet = function(v){ return v && v.indexOf('PASTE_') !== 0; };

  /* Countdown — pure theatrics, resets each midnight */
  var cd = document.getElementById('cd');
  function tick(){
    var now = new Date(), end = new Date(now); end.setHours(24,0,0,0);
    var d = Math.max(0, Math.floor((end - now) / 1000));
    cd.textContent = [Math.floor(d/3600), Math.floor((d%3600)/60), d%60]
      .map(function(n){ return String(n).padStart(2,'0'); }).join(':');
  }
  if (cd){ tick(); setInterval(tick, 1000); }

  /* Book-a-Meet → Cal.com (else the href keeps its email fallback) */
  var bm = document.getElementById('bookMeet');
  if (bm && isSet(CONFIG.CAL_LINK)) bm.href = 'https://cal.com/' + CONFIG.CAL_LINK;

  /* Hire modal open/close */
  var modal = document.getElementById('hireModal');
  document.querySelectorAll('[data-hire]').forEach(function(b){
    b.addEventListener('click', function(e){
      e.preventDefault();
      modal.classList.add('show');
      if (window.va) window.va('event', { name: 'hire_now_open' });
    });
  });
  document.getElementById('hireClose').onclick = function(){ modal.classList.remove('show'); };
  modal.addEventListener('click', function(e){ if (e.target === modal) modal.classList.remove('show'); });

  /* Hire form → Web3Forms email (else mailto fallback) */
  var form = document.getElementById('hireForm'), msg = document.getElementById('hireMsg');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (window.va) window.va('event', { name: 'hire_now_submit' });
    var name = document.getElementById('hn').value,
        email = document.getElementById('he').value,
        message = document.getElementById('hm').value;
    if (!isSet(CONFIG.WEB3FORMS_KEY)) {
      window.location.href = 'mailto:amedsabak@gmail.com?subject=' +
        encodeURIComponent('Hiring Amed Sabak — ' + name) +
        '&body=' + encodeURIComponent(message + '\n\nFrom: ' + name + ' <' + email + '>');
      return;
    }
    msg.style.color = 'var(--text-2)'; msg.textContent = 'Sending…';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: CONFIG.WEB3FORMS_KEY,
        subject: '🟢 New opportunity from hireme.amedsabak.com',
        from_name: 'hireme.amedsabak.com',
        name: name, email: email, message: message
      })
    })
    .then(function(r){ return r.json(); })
    .then(function(d){
      if (d.success){ msg.style.color = 'var(--green)'; msg.textContent = '✓ Sent! Amed will reply shortly.'; form.reset(); }
      else { msg.style.color = 'var(--red)'; msg.textContent = 'Failed — email amedsabak@gmail.com directly.'; }
    })
    .catch(function(){ msg.style.color = 'var(--red)'; msg.textContent = 'Network error — email amedsabak@gmail.com directly.'; });
  });
})();
