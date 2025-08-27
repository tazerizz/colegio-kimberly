// Basic UI interactions for the site
document.addEventListener('DOMContentLoaded', () => {
  // update footer year(s)
  const year = new Date().getFullYear();
  ['year','year-about','year-services','year-portfolio','year-contact'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.textContent = year;
  });

  // hamburger navigation
  const hamburgerButtons = document.querySelectorAll('#hamburger');
  const navs = document.querySelectorAll('#nav');
  hamburgerButtons.forEach(btn=>{
    btn.addEventListener('click', ()=> {
      // toggle the nav next to this header
      const nav = btn.closest('.header-inner').querySelector('#nav');
      if(!nav) return;
      nav.classList.toggle('open');
      btn.classList.toggle('open');
    });
  });

  // smooth scroll behavior for internal links
  document.querySelectorAll('a[href^="#"], a[href$=".html"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      // let normal navigation happen for different pages
      const href = a.getAttribute('href');
      if(href && href.startsWith('#')){
        e.preventDefault();
        const target = document.querySelector(href);
        if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
      } else {
        // close open mobile navs when navigating to another HTML page
        const openNavs = document.querySelectorAll('.nav.open');
        openNavs.forEach(n=>n.classList.remove('open'));
      }
    });
  });

  // reveal on scroll (IntersectionObserver)
  const reveals = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(ent => {
      if(ent.isIntersecting){
        ent.target.classList.add('visible');
        obs.unobserve(ent.target);
      }
    });
  }, {threshold: 0.12});
  reveals.forEach(r => obs.observe(r));

  // Portfolio: filter + search + modal
  const projSearch = document.getElementById('proj-search');
  const projFilter = document.getElementById('proj-filter');
  const projectsEl = document.getElementById('projects');
  if(projectsEl){
    const projects = Array.from(projectsEl.querySelectorAll('.proj'));
    function filterProjects(){
      const q = projSearch ? projSearch.value.trim().toLowerCase() : '';
      const type = projFilter ? projFilter.value : 'all';
      projects.forEach(p => {
        const title = p.dataset.title?.toLowerCase() || '';
        const kind = p.dataset.type || '';
        const matchesQ = q === '' || title.includes(q);
        const matchesType = type === 'all' || kind === type;
        p.style.display = (matchesQ && matchesType) ? '' : 'none';
      });
    }
    if(projSearch) projSearch.addEventListener('input', filterProjects);
    if(projFilter) projFilter.addEventListener('change', filterProjects);

    // modal
    const modal = document.getElementById('modal');
    const modalImg = document.getElementById('modal-img');
    const modalInfo = document.getElementById('modal-info');
    const modalClose = document.getElementById('modal-close');

    projects.forEach(p => {
      const btn = p.querySelector('.view-btn');
      btn?.addEventListener('click', () => {
        const bg = p.querySelector('.thumb')?.style.backgroundImage || '';
        modalImg.style.backgroundImage = bg;
        modalInfo.innerHTML = `<h3>${p.querySelector('h4')?.textContent || ''}</h3><p>${p.querySelector('p')?.textContent || ''}</p>`;
        modal.setAttribute('aria-hidden','false');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeModal(){
      modal.setAttribute('aria-hidden','true');
      document.body.style.overflow = '';
    }
    modalClose?.addEventListener('click', closeModal);
    modal?.addEventListener('click', e => { if(e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });
  }

  // Contact form: basic UX
  const form = document.getElementById('contact-form');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if(btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      // Simulate send
      setTimeout(()=>{
        alert('Message sent — thank you! (This is a demo.)');
        form.reset();
        if(btn){ btn.disabled = false; btn.textContent = 'Send Message'; }
      }, 900);
    });
  }

  // simple site-wide search (nav search)
  const globalSearch = document.getElementById('global-search');
  const searchBtn = document.getElementById('search-btn');
  if(searchBtn && globalSearch){
    searchBtn.addEventListener('click', ()=>{
      const q = globalSearch.value.trim();
      if(!q) return globalSearch.focus();
      // perform a very small local search: highlight matching projects if on portfolio page
      const portfolioProjects = document.querySelectorAll('.proj');
      if(portfolioProjects.length){
        portfolioProjects.forEach(p => {
          p.style.outline = ''; // reset
          if(p.dataset.title?.toLowerCase().includes(q.toLowerCase())){
            p.style.outline = '3px solid rgba(255,106,0,0.18)';
            p.scrollIntoView({behavior:'smooth', block:'center'});
          }
        });
      } else {
        // fallback: go to portfolio and pass query via hash
        window.location.href = `portfolio.html#q=${encodeURIComponent(q)}`;
      }
    });
  }

  // read incoming hash on portfolio page for query
  if(location.hash && location.hash.startsWith('#q=')){
    const raw = decodeURIComponent(location.hash.slice(3));
    const ps = document.getElementById('proj-search');
    if(ps){ ps.value = raw; ps.dispatchEvent(new Event('input')); }
  }

  // parallax subtle hero motion based on mouse for big screens
  const hero = document.querySelector('.hero');
  if(hero && window.matchMedia('(min-width:900px)').matches){
    hero.addEventListener('mousemove', (e)=>{
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      hero.style.transform = `translate3d(${x*6}px, ${y*6}px, 0)`;
    });
    hero.addEventListener('mouseleave', ()=> hero.style.transform = '');
  }
});
