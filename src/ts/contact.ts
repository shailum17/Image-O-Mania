/**
 * contact.ts — TypeScript module for pages/contact.html
 *
 * The contact page uses the shared header/footer partials. They are imported
 * as raw strings so Vite inlines them at build time (the partials are not
 * copied to dist/, so fetching them at runtime returned 404 in production).
 */
import headerHtml from '../../pages/header.html?raw';
import footerHtml from '../../pages/footer.html?raw';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  if (header) {
    header.innerHTML = headerHtml; // static, build-time markup — no user data
    const logo = header.querySelector<HTMLAnchorElement>('.logo');
    if (logo) logo.href = '/';

    const toggle = header.querySelector<HTMLButtonElement>('#nav-toggle');
    const nav = header.querySelector<HTMLElement>('#nav-links');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
    }
  }

  const footer = document.getElementById('footer');
  if (footer) footer.innerHTML = footerHtml; // static, build-time markup
});
