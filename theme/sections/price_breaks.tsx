import { Container } from 'ui-kit';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';

// A product's price breaks for buyers, under the product details: Swell's quantity prices as a table, each band with
// its price each and what it saves on the single price (the cart applies them itself), and the store's line under it.
// Nothing when the product has fewer than two bands, while prices are hidden (Store access, site.prices_hidden: the
// storefront takes the prices out) or with the theme's setting price_breaks off (site.theme_settings).
export const schema = {
  label: 'Price breaks',
  icon: 'tag',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
  ],
} as const;

export const styles = `
& .pb { padding: var(--uk-space-5) 0 0; }
& .pb-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 40px; padding-top: var(--uk-space-5); border-top: 1px solid var(--uk-color-line); }
& .pb-h { margin: 0 0 10px; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .pb-note { margin: 0; max-width: 52ch; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
& .pb-table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .pb-table th, & .pb-table td { padding: 8px 10px; border-bottom: 1px solid var(--uk-color-line); text-align: end; }
& .pb-table th:first-child, & .pb-table td:first-child { padding-inline-start: 0; text-align: start; }
& .pb-table th:last-child, & .pb-table td:last-child { padding-inline-end: 0; }
& .pb-table thead th { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); border-bottom-width: 2px; border-bottom-color: var(--uk-color-line-strong); }
& .pb-save { color: var(--uk-color-success); font-weight: 600; }
@media (max-width: 900px) {
  & .pb-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
}
`;

type Props = { t: Translate; site?: SiteInfo; product?: ProductData | null };

type Tier = ProductData['tiers'][number];

export default function PriceBreaks({ t, site, product }: Props) {
  const item = product && typeof product === 'object' ? product : null;
  if (!item || site?.prices_hidden === true || site?.theme_settings?.price_breaks === false) return null;
  const base = item.selected?.price ?? item.price;
  const tiers = (Array.isArray(item.tiers) ? item.tiers : []).filter((x): x is Tier => !!x && Number.isInteger(x.min) && !!x.price).sort((a, b) => a.min - b.min);
  const rows = base && tiers.length ? [...(tiers[0].min > 1 ? [{ min: 1, max: tiers[0].min - 1, price: base }] : []), ...tiers] : [];
  if (rows.length < 2) return null;
  const band = (r: { min: number; max: number | null }) => (r.max !== null && r.max > r.min ? t('breaks.range', { min: r.min, max: r.max }) : r.max === r.min ? String(r.min) : t('breaks.plus', { min: r.min }));
  return (
    <section className="pb">
      <Container>
        <div className="pb-grid">
          <div>
            <h2 className="pb-h">{t('breaks.title')}</h2>
            {t('breaks.note') ? <p className="pb-note">{t('breaks.note')}</p> : null}
          </div>
          <table className="pb-table">
            <caption className="uk-visually-hidden">{t('breaks.title')}</caption>
            <thead><tr><th scope="col">{t('breaks.quantity')}</th><th scope="col">{t('breaks.each')}</th><th scope="col">{t('breaks.saving')}</th></tr></thead>
            <tbody>
              {rows.map((r, i) => {
                const save = base && base.amount > 0 && r.price.amount < base.amount ? Math.round((1 - r.price.amount / base.amount) * 100) : 0;
                return (
                  <tr key={i}>
                    <th scope="row" style={{ fontWeight: 500 }}>{band(r)}</th>
                    <td style={{ fontWeight: 600 }}>{r.price.formatted}</td>
                    <td className={save ? 'pb-save' : undefined}>{save ? `${save}%` : <span aria-hidden="true">–</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}
