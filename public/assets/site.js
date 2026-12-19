// Datatech: mobile menu, header border, product tabs and the contact / careers forms.

// Web3Forms (https://web3forms.com) delivers form messages to the address this key was created with.
const FORM_KEY = 'ba3fb096-b888-4c9d-9320-078ef235ae23';
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('[data-header]');
  const menu = document.querySelector('[data-menu]');
  const menuToggle = document.querySelector('[data-menu-toggle]');

  // Header gets a hairline once the page scrolls.
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 4);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu. It closes when a link is tapped, so the page can scroll to that section.
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.querySelector('.visually-hidden').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    document.body.classList.toggle('menu-open', open);
  };
  if (menu && menuToggle) {
    menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuToggle.focus(); }
    });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // Products: tabs on wide screens, one collapsible block per group on phones.
  document.querySelectorAll('[data-ptabs]').forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const groups = [...box.querySelectorAll('[data-pgroup]')];
    const wide = window.matchMedia('(min-width: 901px)');
    let current = 0;

    const showTab = (i, focus) => {
      current = i;
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        groups[k].hidden = k !== i;
      });
      if (focus) tabs[i].focus();
    };
    const setGroup = (g, open) => {
      g.querySelector('.pgroup-toggle').setAttribute('aria-expanded', String(open));
      g.querySelector('.pgroup-body').hidden = !open;
    };
    const layout = () => {
      if (wide.matches) {
        groups.forEach((g) => { g.querySelector('.pgroup-body').hidden = false; });
        showTab(current);
      } else {
        groups.forEach((g) => { g.hidden = false; setGroup(g, false); });
      }
    };

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => showTab(i));
      t.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); showTab((i + step + tabs.length) % tabs.length, true); }
      });
    });
    groups.forEach((g) => {
      const toggle = g.querySelector('.pgroup-toggle');
      toggle.addEventListener('click', () => setGroup(g, toggle.getAttribute('aria-expanded') !== 'true'));
    });
    wide.addEventListener('change', layout);
    layout();
  });

  // Forms.
  document.querySelectorAll('form[data-form]').forEach((form) => {
    const status = form.querySelector('[data-status]');
    const button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form));
      if (data.botcheck) return;
      const label = button.textContent;
      button.disabled = true;
      button.textContent = 'Enviando…';
      status.textContent = '';
      status.removeAttribute('data-state');
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: FORM_KEY, from_name: 'datatech.com.ar', ...data }),
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || out.success === false) throw new Error(out.message || res.statusText);
        const done = document.createElement('div');
        done.className = 'form-done';
        done.setAttribute('role', 'status');
        done.innerHTML = `<h2>${form.dataset.doneTitle}</h2><p>${form.dataset.doneText}</p>`;
        form.replaceWith(done);
        done.setAttribute('tabindex', '-1');
        done.focus();
      } catch {
        status.dataset.state = 'error';
        status.textContent = 'No pudimos enviar el mensaje. Intente de nuevo en unos minutos o llámenos al (54-11) 4374-1002.';
        button.disabled = false;
        button.textContent = label;
      }
    });
  });
});
