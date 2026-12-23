/* Bazy-Mazy GitHub loader. Keep this file stable. */
(() => {
  const APP = 'https://raw.githubusercontent.com/shadow-of-hossein/game-/main/games/snake/index.html';
  const fallback = () => {
    document.body.innerHTML = '<main style="font:16px sans-serif;padding:24px;direction:rtl;background:#101522;color:#fff"><h2>مازی در دسترس نیست</h2><p>فایل‌های بازی از GitHub دریافت نشدند. دسترسی عمومی مخزن یا واسط امن GitHub را بررسی کنید.</p></main>';
  };
  fetch(APP + '?v=' + Date.now(), { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('GitHub HTTP ' + r.status); return r.text(); })
    .then(markup => {
      const base = '<base href="https://raw.githubusercontent.com/shadow-of-hossein/game-/main/games/snake/">';
      markup = markup.replace(/<head([^>]*)>/i, '<head$1>' + base);
      document.open(); document.write(markup); document.close();
    })
    .catch(err => { console.error('Bazy-Mazy loader:', err); fallback(); });
})();
