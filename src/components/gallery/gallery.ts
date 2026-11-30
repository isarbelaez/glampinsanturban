// Wires every [data-gallery] to PhotoSwipe v5. The library is loaded on first use only.
import type PhotoSwipeLightbox from 'photoswipe/lightbox';
import './pswp-theme.css';

const instances = new WeakMap<HTMLElement, PhotoSwipeLightbox>();
let loading: Promise<typeof PhotoSwipeLightbox> | null = null;

function load() {
  loading ??= Promise.all([import('photoswipe/lightbox'), import('photoswipe/style.css')]).then(
    ([m]) => m.default
  );
  return loading;
}

async function open(gallery: HTMLElement, index: number) {
  let lightbox = instances.get(gallery);
  if (lightbox) {
    lightbox.loadAndOpen(index, { gallery });
    return;
  }
  const Lightbox = await load();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lb = new Lightbox({
    gallery,
    children: 'a[data-pswp-width]',
    pswpModule: () => import('photoswipe'),
    bgOpacity: 0.94,
    wheelToZoom: true,
    maxZoomLevel: 3,
    returnFocus: true,
    showHideAnimationType: reduce ? 'none' : 'zoom',
    zoomAnimationDuration: reduce ? false : 280,
    closeTitle: 'Cerrar (Esc)',
    zoomTitle: 'Acercar',
    arrowPrevTitle: 'Anterior',
    arrowNextTitle: 'Siguiente',
    errorMsg: 'No se pudo cargar la foto',
  });
  lb.on('uiRegister', () => {
    lb.pswp!.ui!.registerElement({
      name: 'caption',
      order: 9,
      isButton: false,
      appendTo: 'root',
      onInit: (el, pswp) => {
        el.className = 'pswp__caption';
        pswp.on('change', () => {
          el.textContent = pswp.currSlide?.data.alt ?? '';
        });
      },
    });
  });
  lb.init();
  instances.set(gallery, lb);
  lb.loadAndOpen(index, { gallery });
}

function bind(gallery: HTMLElement) {
  if (gallery.dataset.galleryReady) return;
  gallery.dataset.galleryReady = '1';
  const links = () => [...gallery.querySelectorAll<HTMLAnchorElement>('a[data-pswp-width]')];
  gallery.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-pswp-width]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    // Once the lightbox is initialised it owns the click itself.
    if (instances.has(gallery)) return;
    e.preventDefault();
    void open(gallery, links().indexOf(a));
  });
  // Warm the chunk when the user shows intent.
  gallery.addEventListener('pointerenter', () => void load(), { once: true });
}

document.querySelectorAll<HTMLElement>('[data-gallery]').forEach(bind);
