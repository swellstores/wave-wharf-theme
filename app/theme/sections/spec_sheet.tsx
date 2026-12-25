import { Container, Icon, RichText } from 'ui-kit';
import type { ProductData, Translate } from 'ui-kit';

// A product's description and specifications for buyers: the description (Swell's, as safe text blocks) beside a
// table of the product's visible attributes (pack size, material, dimensions, allergens: whatever the merchant keeps
// as attributes), then the merchant's notes on every product (delivery, returns, documents) as disclosures. Nothing
// when the product has none of these.
export const schema = {
  label: 'Product description and specifications',
  icon: 'list',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'specs', type: 'select', label: 'Specifications', help: 'Shows the product\'s attributes.', options: ['show', 'hide'], default: 'show' },
    {
      id: 'notes', type: 'list', label: 'Notes on every product', help: 'For example, delivery, returns, or documents.', max: 5,
      item: [{ id: 'title', type: 'text', label: 'Title' }, { id: 'body', type: 'textarea', label: 'Text' }],
      default: [],
    },
  ],
} as const;

export const styles = `
& .ps { padding: var(--uk-space-5) 0 var(--uk-space-6); }
& .ps-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 40px; padding-top: var(--uk-space-5); border-top: 1px solid var(--uk-color-line); }
& .ps-grid--one { grid-template-columns: minmax(0, 1fr); max-width: 760px; }
& .ps-h { margin: 0 0 10px; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .ps-desc { font-size: var(--uk-text-md); line-height: 1.65; color: var(--uk-color-ink); }
& .ps-table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); }
& .ps-table th, & .ps-table td { padding: 9px 0; border-bottom: 1px solid var(--uk-color-line); text-align: start; vertical-align: top; }
& .ps-table th { width: 42%; padding-inline-end: 16px; font-weight: 500; color: var(--uk-color-text-muted); }
& .ps-table td { font-weight: 600; color: var(--uk-color-heading); }
& .ps-notes { margin-top: 24px; border-top: 1px solid var(--uk-color-line); }
@media (max-width: 900px) {
  & .ps-grid { grid-template-columns: minmax(0, 1fr); gap: 28px; }
}
`;

type Props = { t: Translate; product?: ProductData | null; specs?: string; notes?: { title?: string; body?: string }[] };

export default function ProductSpecs({ t, product, specs, notes }: Props) {
  const item = product && typeof product === 'object' ? product : null;
  if (!item) return null;
  const attributes = specs === 'hide' ? [] : (item.attributes ?? []).filter((a) => a && a.values.length);
  const extra = (Array.isArray(notes) ? notes : []).filter((n) => n && (n.title || n.body));
  const text = item.description.length > 0 || extra.length > 0;
  if (!text && !attributes.length) return null;
  return (
    <section className="ps">
      <Container>
        <div className={text && attributes.length ? 'ps-grid' : 'ps-grid ps-grid--one'}>
          {text ? (
            <div className="ps-desc">
              {item.description.length ? <><h2 className="ps-h">{t('order.description')}</h2><RichText value={item.description} /></> : null}
              {extra.length ? (
                <div className={item.description.length ? 'ps-notes' : undefined}>
                  {extra.map((n, i) => (n.title && n.body ? (
                    <details key={i} className="uk-disclosure">
                      <summary>{n.title}<Icon name="chevron" size={18} /></summary>
                      <p>{n.body}</p>
                    </details>
                  ) : <p key={i}>{n.title || n.body}</p>))}
                </div>
              ) : null}
            </div>
          ) : null}
          {attributes.length ? (
            <div>
              <h2 className="ps-h">{t('order.specifications')}</h2>
              <table className="ps-table">
                <tbody>{attributes.map((a) => <tr key={a.id}><th scope="row">{a.name}</th><td>{a.values.join(', ')}</td></tr>)}</tbody>
              </table>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
