(() => {
  'use strict';

  const CONTAINER_SELECTOR = '[data-justified]';
  const ITEM_SELECTOR = '[data-justified-item]';

  class JustifiedGallery {
    constructor(container) {
      this.container = container;
      this.rafId = 0;
      this.resizeObserver = null;
      this.mutationObserver = null;

      this.init();
    }

    init() {
      this.bindObservers();
      this.scheduleLayout();
    }

    getItems() {
      return Array.from(this.container.querySelectorAll(ITEM_SELECTOR));
    }

    getSettings() {
      const styles = getComputedStyle(this.container);
      const gap = parseFloat(styles.getPropertyValue('--gallery-gap')) || 0;
      const targetRowHeight = parseFloat(styles.getPropertyValue('--gallery-row-height')) || 220;

      return { gap, targetRowHeight };
    }

    getAspectRatio(item) {
      const image = item.querySelector('img');
      if (!image) return 1;

      const widthAttr = Number(image.getAttribute('width'));
      const heightAttr = Number(image.getAttribute('height'));

      if (widthAttr > 0 && heightAttr > 0) {
        return widthAttr / heightAttr;
      }

      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        return image.naturalWidth / image.naturalHeight;
      }

      return 1;
    }

    layout() {
      const items = this.getItems();
      const containerWidth = this.container.clientWidth;

      if (!items.length || containerWidth <= 0) {
        this.container.style.height = '0px';
        return;
      }

      const { gap, targetRowHeight } = this.getSettings();
      const rows = [];
      let currentRow = [];
      let ratioSum = 0;

      items.forEach((item, index) => {
        const ratio = this.getAspectRatio(item);
        currentRow.push({ item, ratio });
        ratioSum += ratio;

        const gapsWidth = gap * Math.max(0, currentRow.length - 1);
        const justifiedHeight = (containerWidth - gapsWidth) / ratioSum;
        const isLastItem = index === items.length - 1;

        if (justifiedHeight <= targetRowHeight || isLastItem) {
          rows.push({
            items: currentRow,
            ratioSum,
            isLast: isLastItem
          });
          currentRow = [];
          ratioSum = 0;
        }
      });

      let y = 0;

      rows.forEach((row, rowIndex) => {
        const gapsWidth = gap * Math.max(0, row.items.length - 1);
        const fullWidthHeight = (containerWidth - gapsWidth) / row.ratioSum;
        const isLastRow = rowIndex === rows.length - 1;
        const rowHeight = isLastRow
          ? Math.min(targetRowHeight, fullWidthHeight)
          : fullWidthHeight;

        let x = 0;

        row.items.forEach(({ item, ratio }, itemIndex) => {
          let itemWidth = rowHeight * ratio;

          if (!isLastRow && itemIndex === row.items.length - 1) {
            itemWidth = containerWidth - x;
          }

          item.style.width = `${itemWidth}px`;
          item.style.height = `${rowHeight}px`;
          item.style.transform = `translate3d(${x}px, ${y}px, 0)`;

          x += itemWidth + gap;
        });

        y += rowHeight;
        if (rowIndex < rows.length - 1) y += gap;
      });

      this.container.style.height = `${Math.ceil(y)}px`;
      this.container.classList.add('is-ready');
    }

    scheduleLayout() {
      cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(() => this.layout());
    }

    bindObservers() {
      if ('ResizeObserver' in window) {
        this.resizeObserver = new ResizeObserver(() => this.scheduleLayout());
        this.resizeObserver.observe(this.container);
      } else {
        window.addEventListener('resize', () => this.scheduleLayout(), { passive: true });
      }

      if ('MutationObserver' in window) {
        this.mutationObserver = new MutationObserver((mutations) => {
          const shouldRelayout = mutations.some((mutation) =>
            mutation.type === 'childList' &&
            (mutation.addedNodes.length || mutation.removedNodes.length)
          );

          if (shouldRelayout) this.scheduleLayout();
        });

        this.mutationObserver.observe(this.container, {
          childList: true,
          subtree: true
        });
      }

      this.container.addEventListener('load', () => this.scheduleLayout(), true);
    }
  }

  const init = () => {
    document.querySelectorAll(CONTAINER_SELECTOR).forEach((container) => {
      if (container.dataset.justifiedReady === 'true') return;
      container.dataset.justifiedReady = 'true';
      new JustifiedGallery(container);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
