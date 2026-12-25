import { useId } from 'react';
import type { ReactNode } from 'react';
import { ActiveFilters, Breadcrumbs, Container, FilterForm, Heading, Icon, Image, Pagination, Price, quickAddable, safeUrl, SearchBox, SortSelect } from 'ui-kit';
import type { CollectionData, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// A list of the store's products as an order table, the way buyers who know what they want read a catalog: each row
// has the photo, the name with its SKU, its pack (an attribute the merchant names, else Swell's quantity rules: sold
// from a minimum, in multiples), its stock (Swell's stock status; nothing when stock isn't tracked), its price (with
// the lowest price break as "From $8.40 at 24+", from Swell's quantity prices) and a quantity box with Add.
//   Add: a plain form posting to /cart/add (the platform script adds without a page load and opens the cart), its box
//   starting at the product's least quantity and stepping by its multiple, as Swell rounds them anyway. A product with
//   a choice to make (variants, a required option) or sold only by subscription gets "Choose options", a link to its
//   page (its bulk order grid). With one Add for the whole table, one submit adds every row with a quantity (the
//   core's multi-item add, items[n][product_id|quantity]).
//   The photos, the pack attribute, the lowest price break and how rows add are the theme's settings, the same in every
//   table (site.theme_settings: table_photos, pack_attribute, price_breaks, table_add); the sidebar sticks under the
//   header when it stays in view (ui-kit's --uk-header-sticky).
//   Prices hidden (Store access, site.prices_hidden): no price, no Add; "Sign in for prices" instead.
//   The page's own list (a category's, all products' or a search's) also gets its heading (trail, name, first
//   paragraph), its subcategories and filters beside the table where the section has 892 px (else folded into one row above
//   it, with the chosen filters' removal links under that), the sort, the count and page links; the search page gets the search box. Any other list is a plain table with a heading.
export const schema = {
  label: 'Product order table',
  icon: 'list',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the category\'s name on its page.' },
    { id: 'link_label', type: 'text', label: 'Link beside the heading' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'collection', type: 'collection', label: 'Category', help: 'Shows its trail, name, and subcategories.' },
    { id: 'products', type: 'product_list', label: 'Store products', max: 48, filters: true, default: { from: 'all', sort: 'best_selling', limit: 24 } },
    { id: 'filters', type: 'select', label: 'Filters', help: 'For the page\'s own product list.', options: ['beside', 'hide'], default: 'beside' },
    { id: 'show_sort', type: 'select', label: 'Sort and count', help: 'For the page\'s own product list.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_image', type: 'select', label: 'Photos (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'show_stock', type: 'select', label: 'Stock column', options: ['show', 'hide'], default: 'show' },
    { id: 'pack_attribute', type: 'text', label: 'Pack column (now a theme setting)', retired: true },
    { id: 'show_tiers', type: 'select', label: 'Lowest price break under the price (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'add_mode', type: 'select', label: 'Adding (now a theme setting)', options: ['each row', 'all at once'], retired: true },
    { id: 'empty_text', type: 'text', label: 'No products text', help: 'Leave empty to use the words from Store text.' },
  ],
} as const;

// The table goes by its own width (.pt-wrap): beside the filters, or in a sidebar, it is narrower than the window.
export const styles = `
& .pt { padding: var(--uk-space-6) 0; }
& .pt-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 8px 24px; margin-bottom: 16px; }
& .pt-lead { max-width: 72ch; margin: 6px 0 0; font-size: var(--uk-text-sm); line-height: 1.55; color: var(--uk-color-text-muted); }
& .pt-room { container-type: inline-size; }
& .pt-side { display: none; }
& .pt-fold { margin: 0 0 16px; }
& .pt-fold nav { margin-bottom: 24px; }
& .pt-side h2, & .pt-fold h2 { margin: 0 0 8px; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .pt-cats { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; font-size: var(--uk-text-sm); }
& .pt-cats a { color: var(--uk-color-ink); text-decoration: none; }
& .pt-cats a:hover { color: var(--uk-color-accent-text, var(--uk-color-accent)); text-decoration: underline; text-underline-offset: 3px; }
& .pt-bar { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px; margin: 0 0 12px; }
& .pt-count { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .uk-input { min-height: 40px; padding-top: 8px; padding-bottom: 8px; }
& .pt-side .uk-option > legend, & .pt-side .uk-filters-form > fieldset > legend { margin-bottom: 4px; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .pt-side .uk-filters-form { gap: 20px; }
& .pt-bar .uk-button { min-height: 40px; }
& .pt-wrap { container-type: inline-size; }
& .pt-table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .pt-table th { padding: 10px 12px; border-bottom: 2px solid var(--uk-color-line-strong); text-align: start; font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); white-space: nowrap; }
& .pt-table td { padding: 10px 12px; border-bottom: 1px solid var(--uk-color-line); vertical-align: middle; }
& .pt-table tbody tr:hover { background: var(--uk-color-muted-bg); }
& .pt-table .pt-num { text-align: end; }
& .pt-img { width: 64px; }
& .pt-img .uk-media { width: 52px; height: 52px; border-radius: var(--uk-radius-sm); background: var(--uk-color-tile); display: grid; place-items: center; color: var(--uk-color-text-subtle); overflow: hidden; }
& .pt-img img { width: 100%; height: 100%; object-fit: cover; }
& .pt-name { display: block; overflow-wrap: anywhere; font-weight: 600; line-height: 1.35; color: var(--uk-color-ink); text-decoration: none; }
& .pt-name:hover { color: var(--uk-color-accent-text, var(--uk-color-accent)); text-decoration: underline; text-underline-offset: 3px; }
& .pt-meta { display: flex; flex-wrap: wrap; gap: 2px 10px; margin-top: 3px; font-size: 12.5px; color: var(--uk-color-text-muted); }
& .pt-sku { font-family: var(--uk-font-mono); font-size: 12px; letter-spacing: .01em; color: var(--uk-color-text-subtle); }
& .pt-stock { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
& .pt-stock::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--uk-color-text-subtle); }
& .pt-stock--in::before { background: var(--uk-color-success); }
& .pt-stock--out::before { background: var(--uk-color-sale); }
& .pt-stock--wait::before { background: var(--uk-color-highlight); }
& .pt-price { font-weight: 600; color: var(--uk-color-heading); white-space: nowrap; }
& .pt-price .uk-price { justify-content: flex-end; }
& .pt-price-inline .uk-price { justify-content: flex-start; }
& .pt-tier { display: block; margin-top: 2px; font-size: 12px; font-weight: 400; color: var(--uk-color-success); white-space: nowrap; }
& .pt-order { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
& .pt-qty { width: 76px; min-height: 38px; padding: 6px 8px; text-align: end; }
& .pt-add { min-height: 38px; padding: 0 14px; }
& .pt-signin { font-weight: 600; color: var(--uk-color-accent-text, var(--uk-color-accent)); white-space: nowrap; }
& .pt-empty { padding: 32px 0; color: var(--uk-color-text-muted); }
& .pt-allbar { position: sticky; bottom: 0; z-index: 5; display: flex; align-items: center; justify-content: flex-end; gap: 12px; padding: 12px 0; border-top: 1px solid var(--uk-color-line); background: var(--uk-color-bg); }
& .pt-foot { margin-top: 24px; }
@media (prefers-reduced-motion: no-preference) {
  & .pt-table tbody tr { transition: background-color .12s ease; }
}
@container (min-width: 892px) {
  & .pt-layout { display: grid; grid-template-columns: 248px minmax(0, 1fr); gap: 32px; align-items: start; }
  & .pt-side { display: grid; gap: 24px; position: sticky; top: calc(var(--uk-header-sticky, 0px) + 16px); max-height: calc(100vh - var(--uk-header-sticky, 0px) - 36px); overflow-y: auto; }
  & .pt-fold { display: none; }
}
& .pt-stock-inline, & .pt-price-inline { display: none; }
@container (max-width: 780px) {
  & .pt-col-stock, & .pt-col-pack { display: none; }
  & .pt-stock-inline { display: inline-flex; }
}
@container (max-width: 560px) {
  & .pt-table th, & .pt-table td { padding: 10px 6px; }
  & .pt-img { width: 50px; }
  & .pt-img .uk-media { width: 42px; height: 42px; }
  & .pt-order { flex-direction: column; align-items: stretch; gap: 6px; }
  & .pt-qty { width: 100%; }
  & .pt-add { padding: 0 10px; }
  & .pt-col-price { display: none; }
  & .pt-price-inline { display: block; margin-top: 4px; }
}
@container (max-width: 330px) {
  & .pt-img, & .pt-photo { display: none; }
  & .pt-add { white-space: normal; padding: 6px 10px; line-height: 1.25; text-align: center; }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; heading?: string; link_label?: string; link_href?: string; collection?: CollectionData | null; products?: ProductList | null;
  filters?: string; show_sort?: string; show_stock?: string; empty_text?: string;
};

type Tier = ProductData['tiers'][number];
const tiersOf = (p: ProductData): Tier[] => (Array.isArray(p.tiers) ? p.tiers : [])
  .filter((x): x is Tier => !!x && Number.isInteger(x.min) && !!x.price && typeof x.price.formatted === 'string')
  .sort((a, b) => a.min - b.min);
// The SKU once the core carries it (ProductData.sku), else none.
const skuOf = (p: ProductData): string => {
  const v = (p as ProductData & { sku?: unknown }).sku;
  return typeof v === 'string' ? v.trim().slice(0, 100) : '';
};
const pricesHidden = (site?: SiteInfo) => (site as (SiteInfo & { prices_hidden?: unknown }) | undefined)?.prices_hidden === true;

function StockLine({ p, t, className }: { p: ProductData; t: Translate; className?: string }) {
  const hit: [string, string] | null = p.stock === 'in_stock' ? ['in', t('table.in_stock')] : p.stock === 'out_of_stock' ? ['out', t('table.out_of_stock')]
    : p.stock === 'preorder' ? ['wait', t('table.preorder')] : p.stock === 'backorder' ? ['wait', t('table.backorder')]
      : p.stock === 'discontinued' ? ['out', t('table.discontinued')] : null;
  if (!hit || !hit[1]) return null;
  return <span className={`pt-stock pt-stock--${hit[0]}${className ? ` ${className}` : ''}`}>{hit[1]}</span>;
}

// The pack: the named attribute's value, else Swell's quantity rules in words; '' when there's nothing to say.
function packOf(p: ProductData, attribute: string, t: Translate): string {
  const name = attribute.trim().toLowerCase();
  const a = name ? (p.attributes ?? []).find((x) => x && x.name.trim().toLowerCase() === name) : undefined;
  if (a && a.values.length) return a.values.join(', ');
  const q = p.quantity ?? { min: 1, step: 1 };
  if (q.step > 1) return t('table.multiples', { step: q.step });
  if (q.min > 1) return t('table.minimum', { min: q.min });
  return '';
}

export default function ProductTable(p: Props) {
  const { t, site } = p;
  const anchor = useId().replace(/[^\w-]/g, '');
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = list && Array.isArray(list.items) ? list.items.filter((x) => x && typeof x.id === 'string') : [];
  const own = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0; // the page's main list
  const search = site?.page.kind === 'search';
  const category = p.collection && typeof p.collection === 'object' ? p.collection : null;
  const hidden = pricesHidden(site);
  // the theme's settings (site.theme_settings holds every one with its default; without them, the same defaults)
  const ts = site?.theme_settings ?? {};
  const all = ts.table_add === 'table' && !hidden;
  const showImage = ts.table_photos !== false;
  const showStock = p.show_stock !== 'hide';
  const packName = typeof ts.pack_attribute === 'string' ? ts.pack_attribute : 'Pack size';
  const showPack = items.some((x) => packOf(x, packName, t));
  const filtersOn = own && !search && p.filters !== 'hide' && ((list?.filters?.length ?? 0) > 0 || (list?.active_filters?.length ?? 0) > 0);
  const kids = category && Array.isArray(category.children) ? category.children : [];
  const side = own && !search && (filtersOn || kids.length > 0);
  const title = p.heading || (category ? category.name : search ? (list?.query && items.length ? t('search.results', { count: list.total ?? items.length, query: list.query }) : t('search.search')) : '');
  const lead = category && own ? (category.description ?? []).find((b) => b && b.kind === 'p' && b.text)?.text ?? '' : '';
  const signIn = `/account/login?return=${encodeURIComponent(site?.page.path ?? '/')}`;
  const to = { link: safeUrl(p.link_href), signIn };
  if (!list && !search) return null;
  // another list with nothing in it (no up-sells, no related products): no section at all
  if (!own && !search && !items.length) return null;

  const sortLabels = {
    label: t('sort.label'), apply: t('common.apply'), featured: t('sort.featured'), best_selling: t('sort.best_selling'), newest: t('sort.newest'),
    price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
  };
  const filterLabels = { apply: t('filter.button'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') };

  const row = (x: ProductData, i: number) => {
    const sku = skuOf(x);
    const pack = packOf(x, packName, t);
    const tiers = ts.price_breaks !== false ? tiersOf(x) : [];
    const low = tiers.length ? tiers.slice(-1)[0] : null;
    const q = x.quantity ?? { min: 1, step: 1 };
    const step = q.step > 1 ? q.step : 1;
    const min = Math.max(1, Math.ceil(Math.max(1, q.min) / step) * step);
    const addable = quickAddable(x);
    const price = hidden ? <a className="pt-signin" href={to.signIn}>{t('table.sign_in_prices')}</a> : (
      <>
        <Price price={x.price} compare={x.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
        {low && x.price ? <span className="pt-tier">{t('table.tier_from', { price: low.price.formatted, min: low.min })}</span> : null}
      </>
    );
    const qtyName = all ? `items[${i}][quantity]` : 'quantity';
    let order: ReactNode = null;
    if (!hidden && x.available) {
      if (addable && all) {
        order = (
          <div className="pt-order">
            <input type="hidden" name={`items[${i}][product_id]`} value={x.id} />
            <input className="uk-input pt-qty" type="number" inputMode="numeric" name={qtyName} min={0} max={999} step={step} placeholder="0" aria-label={t('table.quantity_named', { name: x.name })} />
          </div>
        );
      } else if (addable) {
        order = (
          <form className="pt-order" method="post" action="/cart/add" data-site-form="cart-add">
            <input type="hidden" name="product_id" value={x.id} />
            <input className="uk-input pt-qty" type="number" inputMode="numeric" name="quantity" min={min} max={999} step={step} defaultValue={min} required aria-label={t('table.quantity_named', { name: x.name })} />
            <button type="submit" className="uk-button uk-button--primary pt-add" aria-label={t('table.add_named', { name: x.name })}>{t('table.add')}</button>
          </form>
        );
      } else {
        order = <div className="pt-order"><a className="uk-button uk-button--secondary pt-add" href={x.url} aria-label={t('table.choose_named', { name: x.name })}>{t('table.choose')}</a></div>;
      }
    }
    return (
      <tr key={x.id}>
        {showImage ? (
          <td className="pt-img">
            <a href={x.url} className="uk-media" tabIndex={-1} aria-hidden="true">
              {x.image ? <Image image={x.image} alt="" width={104} height={104} sizes="52px" priority={i < 6} /> : <Icon name="box" size={22} />}
            </a>
          </td>
        ) : null}
        <td>
          <a className="pt-name" href={x.url}>{x.name}</a>
          <span className="pt-meta">
            {sku ? <span className="pt-sku"><span className="uk-visually-hidden">{`${t('table.sku')} `}</span><bdi>{sku}</bdi></span> : null}
            {pack ? <span className="pt-pack-inline">{pack}</span> : null}
            {showStock ? <StockLine p={x} t={t} className="pt-stock-inline" /> : null}
          </span>
          <span className="pt-price-inline pt-price">{price}</span>
        </td>
        {showPack ? <td className="pt-col-pack">{pack}</td> : null}
        {showStock ? <td className="pt-col-stock"><StockLine p={x} t={t} /></td> : null}
        <td className="pt-num pt-price pt-col-price">{price}</td>
        <td className="pt-num">{order ?? (!x.available && !hidden ? <span className="pt-count">{t('table.unavailable')}</span> : null)}</td>
      </tr>
    );
  };

  const table = items.length ? (
    <div className="pt-wrap"><table className="pt-table">
      <caption className="uk-visually-hidden">{title || t('table.caption')}</caption>
      <thead>
        <tr>
          {showImage ? <th scope="col" className="pt-photo"><span className="uk-visually-hidden">{t('table.photo')}</span></th> : null}
          <th scope="col">{t('table.product')}</th>
          {showPack ? <th scope="col" className="pt-col-pack">{t('table.pack')}</th> : null}
          {showStock ? <th scope="col" className="pt-col-stock">{t('table.stock')}</th> : null}
          <th scope="col" className="pt-num pt-col-price">{t('table.price')}</th>
          <th scope="col" className="pt-num">{t('table.quantity')}</th>
        </tr>
      </thead>
      <tbody>{items.map(row)}</tbody>
    </table></div>
  ) : (
    <p className="pt-empty">{(list?.active_filters?.length ?? 0) > 0 ? t('table.no_match') : p.empty_text || (search ? (list?.query ? t('search.empty') : '') : t('table.empty'))}</p>
  );

  const chosen = filtersOn ? list?.active_filters?.length ?? 0 : 0;
  const cats = kids.length ? (
    <nav aria-label={t('collection.subcategories')}>
      <h2>{t('collection.subcategories')}</h2>
      <ul className="pt-cats">{kids.map((c) => <li key={c.slug}><a href={c.url}>{c.name}</a></li>)}</ul>
    </nav>
  ) : null;

  const body = (
    <>
      {own && p.show_sort !== 'hide' && (items.length || !search) ? (
        <div className="pt-bar">
          <p className="pt-count" role="status">{t('collection.count', { count: list!.total })}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 12 }}>
            <SortSelect list={list} labels={sortLabels} anchor={anchor} />
          </div>
        </div>
      ) : null}
      {side ? (
        <div className="pt-fold">
          <details className="uk-disclosure">
            <summary>{chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}<Icon name="chevron" size={18} /></summary>
            <div>
              {cats}
              {filtersOn ? <FilterForm list={list} labels={filterLabels} anchor={anchor} active={false} /> : null}
            </div>
          </details>
          {filtersOn ? <ActiveFilters list={list} labels={{ remove: filterLabels.remove }} anchor={anchor} /> : null}
        </div>
      ) : null}
      {all && items.some((x) => quickAddable(x) && x.available) ? (
        <form method="post" action="/cart/add" data-site-form="cart-add">
          {table}
          <div className="pt-allbar">
            <span className="pt-count">{t('table.add_all_hint')}</span>
            <button type="submit" className="uk-button uk-button--primary">{t('table.add_all')}</button>
          </div>
        </form>
      ) : table}
      {own ? (
        <div className="pt-foot">
          <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
        </div>
      ) : null}
    </>
  );

  return (
    <section className="pt" id={anchor}>
      <Container>
        {category && own ? (
          <Breadcrumbs label={t('navigation.breadcrumb')} items={[{ name: t('navigation.home'), url: '/' }, category.parent, { name: category.name, url: category.url }]} />
        ) : null}
        {title || (p.link_label && to.link) ? (
          <div className="pt-head">
            <div>
              {title ? <Heading level={own ? 1 : 2} size={own ? 'lg' : 'md'}>{title}</Heading> : null}
              {lead ? <p className="pt-lead">{lead}</p> : null}
            </div>
            {p.link_label && to.link ? <a className="uk-link" href={to.link}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {search && !p.heading ? <div style={{ maxWidth: 720, marginBottom: 20 }}><SearchBox query={list?.query} labels={{ field: t('search.field'), button: t('search.search') }} /></div> : null}
        {side ? (
          <div className="pt-room">
            <div className="pt-layout">
              <aside className="pt-side" aria-label={t('filter.button')}>
                {cats}
                {filtersOn ? <FilterForm list={list} labels={filterLabels} anchor={anchor} /> : null}
              </aside>
              <div style={{ minWidth: 0 }}>{body}</div>
            </div>
          </div>
        ) : body}
      </Container>
    </section>
  );
}
