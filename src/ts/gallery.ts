/**
 * gallery.ts — dynamic content for the My Designs page (pages/my_designs.html).
 *
 *  - Builds the category filter buttons from categories.json
 *  - Adds single designs uploaded from the admin panel (designs/<file>)
 *  - Adds multi-image carousel posts (designs/carousel-posts/<postId>/...)
 *
 * The static <figure> cards already in the HTML stay as a fallback. When new
 * cards are added, a "gallery:updated" event lets designs.ts re-apply the
 * active filter.
 */
import { supabase, BUCKET } from './supabase-client';
import {
  type Category,
  loadCategories,
  categoryFromName,
  titleFromName,
  labelForCategory,
  DEFAULT_CATEGORY,
} from './categories';

const CP_ROOT = 'carousel-posts';
const CP_META_PATH = `${CP_ROOT}/meta.json`;
const IMAGE_FILE = /\.(jpe?g|png|webp|gif|avif|svg)$/i;
const CREDIT = 'Credit: shailendra mourya';

interface CarouselPostMeta {
  title?: string;
  category?: string;
  description?: string;
  createdAt?: string;
  images?: string[];
}

// ── Filter buttons ───────────────────────────────────────────────
function renderFilterButtons(categories: Category[]): void {
  const wrap = document.querySelector<HTMLElement>('.category-filters');
  if (!wrap) return;
  const active = wrap.querySelector<HTMLElement>('.filter-btn.is-active')?.dataset['category'] ?? 'all';

  wrap.textContent = '';
  [{ slug: 'all', label: 'All' }, ...categories].forEach(({ slug, label }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-btn' + (slug === active ? ' is-active' : '');
    btn.dataset['category'] = slug;
    btn.textContent = label;
    wrap.appendChild(btn);
  });
}

// ── Cards ────────────────────────────────────────────────────────
function buildCaption(title: string, description = '', extra = ''): HTMLElement {
  const caption = document.createElement('figcaption');

  const titleEl = document.createElement('span');
  titleEl.className = 'design-card__title';
  titleEl.textContent = title;
  caption.appendChild(titleEl);

  if (description) {
    const desc = document.createElement('span');
    desc.className = 'design-card__desc';
    desc.textContent = description;
    caption.appendChild(desc);
  }

  const tags = document.createElement('span');
  tags.className = 'design-card__tags';
  const small = document.createElement('small');
  small.textContent = CREDIT + extra;
  tags.appendChild(small);
  caption.appendChild(tags);

  return caption;
}

function buildDesignCard(url: string, title: string, category: string): HTMLElement {
  const fig = document.createElement('figure');
  fig.className = 'design-card';
  fig.dataset['category'] = category;

  const img = document.createElement('img');
  img.className = 'design-card__img';
  img.loading = 'lazy';
  img.src = url;
  img.alt = title;

  fig.appendChild(img);
  fig.appendChild(buildCaption(title));
  return fig;
}

function buildCarouselCard(id: string, post: Required<Pick<CarouselPostMeta, 'title' | 'category' | 'description'>>, urls: string[]): HTMLElement {
  const total = urls.length;
  const fig = document.createElement('figure');
  fig.className = 'design-card design-card--carousel';
  fig.dataset['category'] = post.category;
  fig.dataset['carouselPost'] = id;

  const scroller = document.createElement('div');
  scroller.className = 'dc-carousel';
  scroller.setAttribute('aria-label', `${post.title} — ${total} images`);

  const track = document.createElement('div');
  track.className = 'dc-carousel__track';
  urls.forEach((url, i) => {
    const slide = document.createElement('div');
    slide.className = 'dc-carousel__slide' + (i === 0 ? ' is-active' : '');
    slide.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
    const img = document.createElement('img');
    img.className = 'design-card__img';
    img.loading = 'lazy';
    img.src = url;
    img.alt = `${post.title} — image ${i + 1} of ${total}`;
    slide.appendChild(img);
    track.appendChild(slide);
  });
  scroller.appendChild(track);

  if (total > 1) {
    const makeBtn = (cls: string, label: string, glyph: string): HTMLButtonElement => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `dc-carousel__btn ${cls}`;
      b.setAttribute('aria-label', label);
      b.textContent = glyph;
      return b;
    };
    const prevBtn = makeBtn('dc-carousel__btn--prev', 'Previous image', '‹');
    const nextBtn = makeBtn('dc-carousel__btn--next', 'Next image', '›');

    const counter = document.createElement('div');
    counter.className = 'dc-carousel__counter';
    counter.textContent = `1 / ${total}`;

    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'dc-carousel__dots';
    const dots = urls.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dc-carousel__dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Image ${i + 1}`);
      dotsWrap.appendChild(dot);
      return dot;
    });

    scroller.append(prevBtn, nextBtn, counter, dotsWrap);

    const slides = Array.from(track.children) as HTMLElement[];
    let current = 0;
    const goTo = (index: number): void => {
      slides[current].classList.remove('is-active');
      slides[current].setAttribute('aria-hidden', 'true');
      dots[current].classList.remove('is-active');
      current = (index + total) % total;
      slides[current].classList.add('is-active');
      slides[current].setAttribute('aria-hidden', 'false');
      dots[current].classList.add('is-active');
      counter.textContent = `${current + 1} / ${total}`;
    };

    prevBtn.addEventListener('click', e => { e.stopPropagation(); goTo(current - 1); });
    nextBtn.addEventListener('click', e => { e.stopPropagation(); goTo(current + 1); });
    dots.forEach((dot, i) => dot.addEventListener('click', e => { e.stopPropagation(); goTo(i); }));

    let touchX = 0;
    scroller.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    scroller.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 35) goTo(dx < 0 ? current + 1 : current - 1);
    }, { passive: true });
  }

  fig.appendChild(scroller);
  fig.appendChild(buildCaption(post.title, post.description, ` · ${total} image${total !== 1 ? 's' : ''}`));
  return fig;
}

// ── Data ─────────────────────────────────────────────────────────
async function fetchSingleDesigns(categories: Category[]): Promise<HTMLElement[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list('', { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } });
  if (error || !data) {
    if (error) console.error('[Gallery] Could not list designs:', error.message);
    return [];
  }
  return data
    .filter(f => f.id && IMAGE_FILE.test(f.name)) // skip folders and categories.json
    .map(f => {
      const url = supabase!.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl;
      return buildDesignCard(url, titleFromName(f.name, categories), categoryFromName(f.name, categories));
    });
}

async function fetchCarouselPosts(): Promise<HTMLElement[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.storage.from(BUCKET).download(CP_META_PATH);
  if (error || !data) return [];

  let meta: Record<string, CarouselPostMeta>;
  try {
    meta = JSON.parse(await data.text());
  } catch (err) {
    console.error('[Gallery] carousel-posts/meta.json is not valid JSON:', err);
    return [];
  }

  return Object.entries(meta)
    .filter(([id, post]) => /^[\w-]+$/.test(id) && Array.isArray(post.images) && post.images.length > 0)
    .sort(([, a], [, b]) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .map(([id, post]) => {
      const urls = post.images!.map(f => supabase!.storage.from(BUCKET).getPublicUrl(`${CP_ROOT}/${id}/${f}`).data.publicUrl);
      return buildCarouselCard(id, {
        title: post.title || 'Untitled',
        category: post.category || DEFAULT_CATEGORY,
        description: post.description || '',
      }, urls);
    });
}

// ── Entry point ──────────────────────────────────────────────────
export async function loadDynamicGallery(): Promise<void> {
  const gallery = document.getElementById('design-gallery');
  if (!gallery || !supabase) return;

  const categories = await loadCategories(supabase);

  const [carousels, singles] = await Promise.all([fetchCarouselPosts(), fetchSingleDesigns(categories)]);
  const cards = [...carousels, ...singles];
  if (cards.length) gallery.prepend(...cards);

  // One button per category that has at least one card (static or dynamic).
  // Unknown categories (e.g. one deleted after a post used it) still get a button.
  const used = new Set(
    Array.from(gallery.querySelectorAll<HTMLElement>('.design-card')).map(c => c.dataset['category'] ?? DEFAULT_CATEGORY),
  );
  const known = categories.filter(c => used.has(c.slug));
  const orphans = [...used]
    .filter(slug => !categories.some(c => c.slug === slug))
    .map(slug => ({ slug, label: labelForCategory(slug, categories) }));
  renderFilterButtons([...known, ...orphans]);

  document.dispatchEvent(new CustomEvent('gallery:updated'));
}
