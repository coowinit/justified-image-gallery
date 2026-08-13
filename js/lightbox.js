(() => {
  'use strict';

  const ITEM_SELECTOR = '[data-lightbox]';
  const DIALOG_SELECTOR = '[data-lightbox-dialog]';
  const IMAGE_SELECTOR = '[data-lightbox-image]';
  const TITLE_SELECTOR = '[data-lightbox-title]';
  const CLOSE_SELECTOR = '[data-lightbox-close]';

  class Lightbox {
    constructor(dialog) {
      this.dialog = dialog;
      this.image = dialog.querySelector(IMAGE_SELECTOR);
      this.title = dialog.querySelector(TITLE_SELECTOR);
      this.closeButton = dialog.querySelector(CLOSE_SELECTOR);
      this.activeItem = null;
      this.lastFocusedElement = null;

      if (!this.image || !this.closeButton) return;
      this.bindEvents();
    }

    bindEvents() {
      document.addEventListener('click', (event) => {
        const item = event.target.closest(ITEM_SELECTOR);
        if (!item) return;

        event.preventDefault();
        this.open(item);
      });

      this.closeButton.addEventListener('click', () => this.close());

      this.dialog.addEventListener('click', (event) => {
        if (event.target === this.dialog) this.close();
      });

      document.addEventListener('keydown', (event) => {
        if (!this.isOpen()) return;

        if (event.key === 'Escape') {
          event.preventDefault();
          this.close();
        }

        if (event.key === 'Tab') {
          this.keepFocusInside(event);
        }
      });
    }

    open(item) {
      const source = item.getAttribute('href');
      if (!source || source === '#') return;

      const itemImage = item.querySelector('img');
      const title = item.dataset.title || itemImage?.alt || '';

      this.activeItem = item;
      this.lastFocusedElement = document.activeElement;

      this.image.src = source;
      this.image.alt = title;

      if (this.title) {
        this.title.textContent = title;
        this.title.hidden = !title;
      }

      this.dialog.classList.add('is-open');
      this.dialog.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-lightbox-open');

      requestAnimationFrame(() => this.closeButton.focus());
    }

    close() {
      if (!this.isOpen()) return;

      this.dialog.classList.remove('is-open');
      this.dialog.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-lightbox-open');

      this.image.removeAttribute('src');
      this.image.alt = '';

      if (this.title) {
        this.title.textContent = '';
        this.title.hidden = false;
      }

      if (this.lastFocusedElement instanceof HTMLElement) {
        this.lastFocusedElement.focus();
      }

      this.activeItem = null;
      this.lastFocusedElement = null;
    }

    isOpen() {
      return this.dialog.classList.contains('is-open');
    }

    keepFocusInside(event) {
      const focusable = Array.from(
        this.dialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      ).filter((element) => !element.hasAttribute('hidden'));

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  const init = () => {
    const dialog = document.querySelector(DIALOG_SELECTOR);
    if (!dialog) return;
    new Lightbox(dialog);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
