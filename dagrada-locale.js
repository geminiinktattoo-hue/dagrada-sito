(() => {
  const valid = new Set(['it','en','de','es','ru','zh','ar']);
  const normalize = value => String(value || '').toLowerCase().split(/[-_]/)[0];
  const find = value => valid.has(normalize(value)) ? normalize(value) : null;
  let stored; try { stored = localStorage.getItem('dagrada_lang'); } catch {}
  const requested = find(new URL(location.href).searchParams.get('lang')) || find(stored) || find(navigator.language) || 'en';
  const active = requested === 'it' ? 'it' : 'en';
  document.documentElement.lang = active; document.documentElement.dir = 'ltr';
  function links(lang = requested) {
    document.querySelectorAll('a[href]:not([data-dg-lang-switch])').forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      const u = new URL(href, location.href);
      if (u.origin !== location.origin) return;
      if (!/(?:\/(?:index|atelier|investitori|concept-(?:heritage|corsa|arc))\.html|\/dagrada-sito\/)$/.test(u.pathname) && href !== './' && !href.startsWith('./#')) return;
      u.searchParams.set('lang', lang); a.href = u.href;
    });
  }
  function bind(withControl = true) {
    links();
    if (!withControl) return;
    const nav = document.querySelector('header nav');
    if (!nav) return;
    const switcher = document.createElement('span'); switcher.className = 'dg-lang-local';
    switcher.setAttribute('role','group'); switcher.setAttribute('aria-label',active === 'it' ? 'Lingua' : 'Language');
    if (active !== requested) switcher.append('Available in English · ');
    ['it','en'].forEach((lang,i)=>{
      if (i) switcher.append(' / ');
      const a = document.createElement('a'), url = new URL(location.href);
      url.searchParams.set('lang',lang); a.href = url.href; a.textContent = lang.toUpperCase(); a.lang = lang;
      a.setAttribute('data-dg-lang-switch',''); if(lang===active) a.setAttribute('aria-current','page');
      a.addEventListener('click',()=>{ try { localStorage.setItem('dagrada_lang',lang); } catch {} });
      switcher.append(a);
    });
    nav.append(switcher);
  }
  function translate(table) {
    if(active!=='en') return;
    const replace = value => {
      const trimmed = value.trim(), result = Object.hasOwn(table,trimmed) ? table[trimmed] : null;
      return result == null ? value : value.replace(trimmed, result);
    };
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement?.closest('style,script,noscript,svg,template') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    while(texts.nextNode()) texts.currentNode.nodeValue = replace(texts.currentNode.nodeValue);
    document.querySelectorAll('[alt],[aria-label],[title]').forEach(n=>['alt','aria-label','title'].forEach(a=>{if(n.hasAttribute(a))n.setAttribute(a,replace(n.getAttribute(a)));}));
    document.title = replace(document.title);
  }
  window.DagradaLocale = {active, requested, links, bind, translate};
})();
