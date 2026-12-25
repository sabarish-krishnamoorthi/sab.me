// Menu: a native <details> disclosure, so it opens and reports its state without this file.
// This adds what the element lacks: Escape closes it and puts focus back on the control,
// and choosing a link on the same page closes it.
const menu = document.querySelector<HTMLDetailsElement>('[data-menu]');
const control = menu?.querySelector('summary');

if (menu && control) {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    control.focus();
  });
  menu.querySelectorAll('a').forEach((link) =>
    link.addEventListener('click', () => {
      menu.open = false;
    }),
  );
}

// Language switch: carry the part of the address after "#" (a section, or the figures typed
// into a tool) to the same page in the other language. That part never reaches a server.
const langSwitch = document.querySelector<HTMLAnchorElement>('[data-lang-switch]');

function syncLangSwitch() {
  if (!langSwitch) return;
  const url = new URL(langSwitch.href);
  url.hash = window.location.hash;
  langSwitch.href = url.pathname + url.hash;
}

syncLangSwitch();
window.addEventListener('hashchange', syncLangSwitch);
document.addEventListener('figures:change', syncLangSwitch);
