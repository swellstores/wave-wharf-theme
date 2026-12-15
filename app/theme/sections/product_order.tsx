import type { ReactElement } from 'react';
import { Breadcrumbs, Container, Heading, Icon, Image, ProductForm, safeUrl } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// The product page for buyers: photos on one side; on the other the trail, the name, the SKU, stock and pack, then
// ui-kit's ProductForm (the selected variant's price, every option, standing orders as Swell subscriptions, a quantity
// box that starts at the product's minimum and steps by its multiple, add to cart), then the price breaks (Swell's
// quantity prices, with what each saves: the cart applies them itself) and the quantity rules in words. The
// description and specifications are spec_sheet', so the variant grid can sit between them. Prices hidden (the
// theme's access setting, site.prices_hidden): no price and no form; sign in or apply instead. The pack attribute, the
// price breaks and the application page are the theme's settings (site.theme_settings: pack_attribute, price_breaks,
// apply_page); the photos stick under the header when it stays in view (ui-kit's --uk-header-sticky).
export const schema = {
  label: 'Product order panel',
  icon: 'box',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'pack_attribute', type: 'text', label: 'Pack line (now a theme setting)', retired: true },
    { id: 'breaks', type: 'select', label: 'Price breaks (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'apply_href', type: 'url', label: 'Application page (now a theme setting)', retired: true },
  ],
  blocks: { types: ['text', 'app_block'], max: 8 },
} as const;

export const styles = `
& .po { padding: var(--uk-space-5) 0 var(--uk-space-7); }
& .po-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(28px, 5vw, 64px); align-items: start; }
& .po-gallery { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); }
& .po-main { aspect-ratio: 1 / 1; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-image, var(--uk-radius-lg)); background: var(--uk-color-surface); display: grid; place-items: center; color: var(--uk-color-text-subtle); overflow: hidden; }
& .po-main img { width: 100%; height: 100%; object-fit: contain; }
& .po-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 8px; margin: 10px 0 0; padding: 0; list-style: none; }
& .po-thumbs a { display: block; aspect-ratio: 1 / 1; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-sm); overflow: hidden; background: var(--uk-color-surface); }
& .po-thumbs a[aria-current="true"] { border-color: var(--uk-color-heading); box-shadow: inset 0 0 0 1px var(--uk-color-heading); }
& .po-thumbs a:hover { border-color: var(--uk-color-outline); }
& .po-thumbs img { width: 100%; height: 100%; object-fit: contain; }
& .po-panel { display: grid; gap: 18px; min-width: 0; }
& .po-meta { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 8px 0 0; font-size: 13px; color: var(--uk-color-text-muted); }
& .po-sku { font-family: 'IBM Plex Mono', 'IBM Plex Mono Fallback', 'Courier New', monospace; color: var(--uk-color-text-subtle); }
& .po-stock { display: inline-flex; align-items: center; gap: 6px; }
& .po-stock::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--uk-color-text-subtle); }
& .po-stock--in::before { background: var(--uk-color-success); }
& .po-stock--out::before { background: var(--uk-color-sale); }
& .po-stock--wait::before { background: var(--uk-color-highlight); }
& .po-buy { padding: 20px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .po-buy .uk-product-price { font-size: 26px; color: var(--uk-color-heading); }
& .po-buy > * + * { margin-top: 14px; }
& .po-rules { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 12px 0 0; font-size: 13px; color: var(--uk-color-text-muted); }
& .po-rules span { display: inline-flex; align-items: center; gap: 6px; }
& .po-breaks { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .po-breaks caption { padding: 0 0 8px; text-align: left; font-size: 13px; font-weight: 600; color: var(--uk-color-heading); }
& .po-breaks th, & .po-breaks td { padding: 8px 10px; border-bottom: 1px solid var(--uk-color-line); text-align: right; }
& .po-breaks th:first-child, & .po-breaks td:first-child { text-align: left; }
& .po-breaks thead th { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); border-bottom-width: 2px; border-bottom-color: var(--uk-color-line-strong); }
& .po-save { color: var(--uk-color-success); font-weight: 600; }
& .po-note { margin: 8px 0 0; font-size: 12.5px; color: var(--uk-color-text-muted); }
& .po-locked { display: grid; gap: 12px; padding: 20px; border-radius: var(--uk-radius-lg); background: var(--uk-color-muted-bg); }
& .po-locked p { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (max-width: 900px) {
  & .po-grid { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  & .po-gallery { position: static; }
  & .po-main { aspect-ratio: 4 / 3; }
}
`;

type Props = { t: Translate; site?: SiteInfo; product?: ProductData | null; blocks?: ReactElement[] };

type Tier = ProductData['tiers'][number];
const skuOf = (x: unknown): string => {
  const v = x && typeof x === 'object' ? (x as { sku?: unknown }).sku : undefined;
  return typeof v === 'string' ? v.trim().slice(0, 100) : '';
};

export default function ProductOrder({ t, site, product, blocks }: Props) {
  const item = product && typeof product === 'object' ? product : null;
  if (!item) return <>{blocks}</>; // no product: the merchant's blocks alone
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const hidden = (site as (SiteInfo & { prices_hidden?: unknown }) | undefined)?.prices_hidden === true;
  // the theme's settings (site.theme_settings holds every one with its default; without them, the same defaults)
  const ts = site?.theme_settings ?? {};
  const main = item.selected?.image ?? item.image;
  const photos = Array.isArray(item.images) ? item.images.slice(0, 8) : [];
  const sku = skuOf(item.selected) || skuOf(item);
  const packName = (typeof ts.pack_attribute === 'string' ? ts.pack_attribute : 'Pack size').trim().toLowerCase();
  const pack = packName ? (item.attributes ?? []).find((a) => a && a.name.trim().toLowerCase() === packName) : undefined;
  const stock = item.selected?.stock ?? item.stock;
  const stockWord: [string, string] | null = stock === 'in_stock' ? ['in', t('table.in_stock')] : stock === 'out_of_stock' ? ['out', t('table.out_of_stock')]
    : stock === 'preorder' ? ['wait', t('table.preorder')] : stock === 'backorder' ? ['wait', t('table.backorder')]
      : stock === 'discontinued' ? ['out', t('table.discontinued')] : null;
  const q = item.quantity ?? { min: 1, step: 1 };
  const base = item.selected?.price ?? item.price;
  const tiers = (Array.isArray(item.tiers) ? item.tiers : []).filter((x): x is Tier => !!x && Number.isInteger(x.min) && !!x.price).sort((a, b) => a.min - b.min);
  const rows = base && tiers.length ? [...(tiers[0].min > 1 ? [{ min: 1, max: tiers[0].min - 1, price: base }] : []), ...tiers] : [];
  const to = { signIn: `/account/login?return=${encodeURIComponent(site?.page.path ?? item.url)}`, apply: safeUrl(typeof ts.apply_page === 'string' ? ts.apply_page : undefined) ?? '/wholesale/apply' };
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: t('common.quantity'), purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'), save: (percent: number) => t('product.save', { percent }),
    delivered: (every: string) => t('product.delivered', { every }), billed: (every: string) => t('product.billed', { every }),
    payments: (count: number) => t('product.payments', { count }), trial_then: (days: string, price: string) => t('product.trial_then', { days, price }),
    promise: t('product.promise'),
  };
  const band = (r: { min: number; max: number | null }) => (r.max !== null && r.max > r.min ? t('breaks.range', { min: r.min, max: r.max }) : r.max === r.min ? String(r.min) : t('breaks.plus', { min: r.min }));
  return (
    <section className="po">
      <Container>
        <div className="po-grid">
          <div className="po-gallery">
            <div className="po-main">
              {main ? <Image image={main} sizes="(max-width: 900px) calc(100vw - 50px), (max-width: 1200px) calc(53.7vw - 52px), 594px" priority variantImage /> : <Icon name="box" size={64} />}
            </div>
            {photos.length > 1 ? (
              <ul className="po-thumbs">
                {photos.map((ph, i) => (
                  <li key={i}>
                    <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined}>
                      <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`} sizes="96px" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="po-panel">
            <div>
              <Breadcrumbs items={[{ name: t('navigation.home'), url: '/' }, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
              <div style={{ marginTop: 10 }}><Heading level={own ? 1 : 2} size="lg">{item.name}</Heading></div>
              <p className="po-meta">
                {sku ? <span className="po-sku"><span className="uk-visually-hidden">{`${t('table.sku')} `}</span>{sku}</span> : null}
                {stockWord && stockWord[1] ? <span className={`po-stock po-stock--${stockWord[0]}`}>{stockWord[1]}</span> : null}
                {pack ? <span>{`${pack.name}: ${pack.values.join(', ')}`}</span> : null}
              </p>
            </div>
            {hidden ? (
              <div className="po-locked">
                <p>{t('order.prices_hidden')}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <a className="uk-button uk-button--primary" href={to.signIn}>{t('table.sign_in_prices')}</a>
                  <a className="uk-button uk-button--secondary" href={to.apply}>{t('buyer.apply')}</a>
                </div>
              </div>
            ) : null}
            {hidden ? blocks : (
              <div className="po-buy">
                <ProductForm product={item} labels={labels} primary={own} locale={site?.locale} />
                {blocks}
                {q.step > 1 || q.min > 1 ? (
                  <p className="po-rules">
                    {q.step > 1 ? <span><Icon name="box" size={16} />{t('table.multiples', { step: q.step })}</span> : null}
                    {q.min > 1 ? <span>{t('table.minimum', { min: q.min })}</span> : null}
                  </p>
                ) : null}
              </div>
            )}
            {!hidden && ts.price_breaks !== false && rows.length > 1 ? (
              <div>
                <table className="po-breaks">
                  <caption>{t('breaks.title')}</caption>
                  <thead><tr><th scope="col">{t('breaks.quantity')}</th><th scope="col">{t('breaks.each')}</th><th scope="col">{t('breaks.saving')}</th></tr></thead>
                  <tbody>
                    {rows.map((r, i) => {
                      const save = base && base.amount > 0 && r.price.amount < base.amount ? Math.round((1 - r.price.amount / base.amount) * 100) : 0;
                      return (
                        <tr key={i}>
                          <th scope="row" style={{ fontWeight: 500 }}>{band(r)}</th>
                          <td style={{ fontWeight: 600 }}>{r.price.formatted}</td>
                          <td className={save ? 'po-save' : undefined}>{save ? `${save}%` : <span aria-hidden="true">–</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {t('breaks.note') ? <p className="po-note">{t('breaks.note')}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
