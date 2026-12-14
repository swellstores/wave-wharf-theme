import { Container, Heading, Price } from 'ui-kit';
import type { ProductData, SiteInfo, Translate, VariantData } from 'ui-kit';

// Ordering many variants at once (sizes, colors, flavors): every active variant of the product in one table with its
// options, SKU, stock and price, and a quantity box that starts at the product's minimum and steps by its multiple.
// Each row adds itself (a plain form posting product_id, variant_id and quantity to /cart/add; the platform script
// adds without a page load), unless the theme's setting table_add asks for one Add for the whole table: then one Add
// posts every row with a quantity (the core's multi-item add, items[n][product_id|variant_id|quantity]), as a size by
// color grid when the product has two options.
// Nothing for a product with fewer than 2 variants, one that needs a choice the table can't make (a required option
// that isn't a variant's, such as a text field), one sold only by subscription, or while prices are hidden.
export const schema = {
  label: 'Variant order grid',
  icon: 'list',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the words from Store text.' },
    { id: 'text', type: 'text', label: 'Line under the heading', default: 'Enter a quantity for each variant you need.' },
    { id: 'add_mode', type: 'select', label: 'Adding (now a theme setting)', options: ['each row', 'all at once'], retired: true },
  ],
} as const;

export const styles = `
& .vm { padding: var(--uk-space-5) 0 var(--uk-space-6); }
& .vm-sub { margin: 6px 0 14px; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .vm-wrap { overflow-x: auto; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); }
& .vm-table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .vm-table th, & .vm-table td { padding: 9px 12px; border-bottom: 1px solid var(--uk-color-line); text-align: left; vertical-align: middle; white-space: nowrap; }
& .vm-table thead th { background: var(--uk-color-muted-bg); font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .vm-table tbody tr:last-child > * { border-bottom: 0; }
& .vm-table tbody th { font-weight: 600; color: var(--uk-color-ink); }
& .vm-num { text-align: right !important; }
& .vm-sku { font-family: 'IBM Plex Mono', 'IBM Plex Mono Fallback', 'Courier New', monospace; font-size: 12px; color: var(--uk-color-text-subtle); }
& .vm-stock { display: inline-flex; align-items: center; gap: 6px; }
& .vm-stock::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--uk-color-text-subtle); }
& .vm-stock--in::before { background: var(--uk-color-success); }
& .vm-stock--out::before { background: var(--uk-color-sale); }
& .vm-stock--wait::before { background: var(--uk-color-highlight); }
& .vm-order { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
& .vm-qty { width: 76px; min-height: 36px; padding: 6px 8px; text-align: right; }
& .vm-add { min-height: 36px; padding: 0 14px; }
& .vm-grid td { text-align: center; }
& .vm-grid .vm-qty { width: 64px; }
& .vm-none { color: var(--uk-color-text-subtle); }
& .vm-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 12px; margin-top: 12px; }
& .vm-hint { margin: 0; font-size: 13px; color: var(--uk-color-text-muted); }
@media (max-width: 600px) {
  & .vm-col-sku, & .vm-col-price { display: none; }
  & .vm-table th, & .vm-table td { padding: 8px; }
  & .vm-order { flex-direction: column; align-items: stretch; gap: 6px; }
  & .vm-qty { width: 100%; min-width: 64px; }
}
`;

type Props = { t: Translate; site?: SiteInfo; product?: ProductData | null; heading?: string; text?: string };

const skuOf = (x: unknown): string => {
  const v = x && typeof x === 'object' ? (x as { sku?: unknown }).sku : undefined;
  return typeof v === 'string' ? v.trim().slice(0, 100) : '';
};
const MAX_GRID = 12;

export default function VariantMatrix({ t, site, product, heading, text }: Props) {
  const item = product && typeof product === 'object' ? product : null;
  const hidden = (site as (SiteInfo & { prices_hidden?: unknown }) | undefined)?.prices_hidden === true;
  if (!item || hidden || !item.purchase?.standard) return null;
  const variants = (Array.isArray(item.variants) ? item.variants : []).filter((v) => v && typeof v.id === 'string');
  const options = (Array.isArray(item.options) ? item.options : []).filter((o) => o && o.id);
  if (variants.length < 2 || options.some((o) => !o.variant && o.required)) return null;
  const axes = options.filter((o) => o.variant);
  const q = item.quantity ?? { min: 1, step: 1 };
  const step = q.step > 1 ? q.step : 1;
  const min = Math.max(1, Math.ceil(Math.max(1, q.min) / step) * step);
  const all = site?.theme_settings?.table_add === 'table';
  // each variant's value name for an option (the choice whose id the variant carries)
  const valueOf = (v: VariantData, axis: (typeof axes)[number]) => (axis.choices ?? []).find((c) => v.option_ids.includes(c.id))?.name ?? '';
  const stockOf = (v: VariantData) => (v.stock === 'in_stock' ? ['in', t('table.in_stock')] : v.stock === 'out_of_stock' ? ['out', t('table.out_of_stock')]
    : v.stock === 'preorder' ? ['wait', t('table.preorder')] : v.stock === 'backorder' ? ['wait', t('table.backorder')]
      : v.stock === 'discontinued' ? ['out', t('table.discontinued')] : null);
  const label = (v: VariantData) => (axes.length ? axes.map((a) => valueOf(v, a)).filter(Boolean).join(' · ') : v.name) || v.name;
  const index = new Map(variants.map((v, i) => [v.id, i]));
  const skus = variants.some((v) => skuOf(v)); // the SKU column only once the variants carry SKUs
  const qtyBox = (v: VariantData) => (
    all ? (
      <>
        <input type="hidden" name={`items[${index.get(v.id)}][product_id]`} value={item.id} />
        <input type="hidden" name={`items[${index.get(v.id)}][variant_id]`} value={v.id} />
        <input className="uk-input vm-qty" type="number" inputMode="numeric" name={`items[${index.get(v.id)}][quantity]`} min={0} max={999} step={step} placeholder="0" aria-label={t('table.quantity_named', { name: `${item.name}, ${label(v)}` })} />
      </>
    ) : (
      <form className="vm-order" method="post" action="/cart/add" data-site-form="cart-add">
        <input type="hidden" name="product_id" value={item.id} />
        <input type="hidden" name="variant_id" value={v.id} />
        <input className="uk-input vm-qty" type="number" inputMode="numeric" name="quantity" min={min} max={999} step={step} defaultValue={min} required aria-label={t('table.quantity_named', { name: `${item.name}, ${label(v)}` })} />
        <button type="submit" className="uk-button uk-button--primary vm-add" aria-label={t('table.add_named', { name: `${item.name}, ${label(v)}` })}>{t('table.add')}</button>
      </form>
    )
  );
  // a size by color grid: two options, all at once, small enough to read
  const [rowsAxis, colsAxis] = axes;
  const grid = all && axes.length === 2 && (rowsAxis.choices?.length ?? 0) <= MAX_GRID && (colsAxis.choices?.length ?? 0) <= MAX_GRID;
  const at = (r: string, c: string) => variants.find((v) => v.option_ids.includes(r) && v.option_ids.includes(c)) ?? null;
  const table = grid ? (
    <table className="vm-table vm-grid">
      <caption className="uk-visually-hidden">{heading || t('matrix.title')}</caption>
      <thead>
        <tr>
          <th scope="col">{`${rowsAxis.name} / ${colsAxis.name}`}</th>
          {(colsAxis.choices ?? []).map((c) => <th scope="col" key={c.id} style={{ textAlign: 'center' }}>{c.name}</th>)}
        </tr>
      </thead>
      <tbody>
        {(rowsAxis.choices ?? []).map((r) => (
          <tr key={r.id}>
            <th scope="row">{r.name}</th>
            {(colsAxis.choices ?? []).map((c) => {
              const v = at(r.id, c.id);
              return <td key={c.id}>{v && v.available && v.price ? qtyBox(v) : <span className="vm-none" aria-label={t('matrix.none')}>–</span>}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <table className="vm-table">
      <caption className="uk-visually-hidden">{heading || t('matrix.title')}</caption>
      <thead>
        <tr>
          <th scope="col">{axes.length ? axes.map((a) => a.name).join(' · ') : t('matrix.variant')}</th>
          {skus ? <th scope="col" className="vm-col-sku">{t('table.sku')}</th> : null}
          <th scope="col">{t('table.stock')}</th>
          <th scope="col" className="vm-num vm-col-price">{t('table.price')}</th>
          <th scope="col" className="vm-num">{t('table.quantity')}</th>
        </tr>
      </thead>
      <tbody>
        {variants.map((v) => {
          const s = stockOf(v);
          return (
            <tr key={v.id}>
              <th scope="row">{label(v)}</th>
              {skus ? <td className="vm-col-sku"><span className="vm-sku">{skuOf(v)}</span></td> : null}
              <td>{s && s[1] ? <span className={`vm-stock vm-stock--${s[0]}`}>{s[1]}</span> : null}</td>
              <td className="vm-num vm-col-price"><Price price={v.price} compare={v.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} /></td>
              <td className="vm-num">{v.available && v.price ? qtyBox(v) : <span className="vm-none">{t('table.unavailable')}</span>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
  return (
    <section className="vm">
      <Container>
        <Heading level={2} size="sm">{heading || t('matrix.title')}</Heading>
        {text ? <p className="vm-sub">{text}</p> : null}
        {all ? (
          <form method="post" action="/cart/add" data-site-form="cart-add">
            <div className="vm-wrap">{table}</div>
            <div className="vm-bar">
              <p className="vm-hint">{t('table.add_all_hint')}</p>
              <button type="submit" className="uk-button uk-button--primary">{t('table.add_all')}</button>
            </div>
          </form>
        ) : <div className="vm-wrap">{table}</div>}
      </Container>
    </section>
  );
}
