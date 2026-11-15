import * as kit from 'ui-kit';
import { Container, DateText, Icon, safeUrl } from 'ui-kit';
import type { AccountView, SiteInfo, Translate } from 'ui-kit';

// PENDING: moves into theme/sections once the core's `app_data` field (bridge C1) and ui-kit AppAction (C2) land.
// The buyer's quotes on the account page, from the store's wholesale app (its account-scope data source "quotes",
// read straight from the app's records for this account only). Each quote shows its number, date, lines, total
// (the quoted one once priced), status and expiry, and what the buyer can do now: accept or decline a priced quote
// (the app's actions "accept_quote" and "decline_quote", through ui-kit's AppAction; the app checks the quote is
// theirs), check out an accepted one at the quoted prices (the cart the app prepared, by its checkout link), or open
// the order it became. Requests are made from the cart. Only on the account's overview page.
export const schema = {
  label: 'Quotes',
  icon: 'chat',
  fields: [
    { id: 'account', type: 'account', label: 'Account', default: 'current' },
    { id: 'quotes', type: 'app_data', app: 'wholesale', source: 'quotes', label: 'Quotes (Wholesale Desk app)' },
    { id: 'heading', type: 'text', label: 'Heading (blank: the store text\'s)' },
  ],
} as const;

export const styles = `
& .ql { padding: 0 0 var(--uk-section-sm); }
& .ql-h { margin: 0 0 12px; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-heading); }
& .ql-list { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
& .ql-item { border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .ql-row { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 240px); gap: 12px 24px; align-items: center; padding: 14px 18px; }
& .ql-no { font-weight: 600; color: var(--uk-color-heading); }
& .ql-sub { display: block; margin-top: 2px; font-size: 12.5px; color: var(--uk-color-text-muted); }
& .ql-total { font-weight: 600; font-variant-numeric: tabular-nums; color: var(--uk-color-heading); }
& .ql-badge { display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 3px; font-size: 11.5px; font-weight: 600; letter-spacing: .02em; background: var(--uk-color-tile); color: var(--uk-color-ink); }
& .ql-badge--quoted { background: var(--uk-color-accent-soft); color: var(--uk-color-accent-strong); }
& .ql-badge--accepted { background: var(--uk-color-accent); color: var(--uk-color-on-accent); }
& .ql-acts { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
& .ql-acts .uk-app-action { display: inline-flex; gap: 8px; }
& .ql-acts .uk-button { min-height: 38px; padding: 0 14px; }
& .ql-more > summary { display: flex; align-items: center; gap: 6px; padding: 0 18px 12px; cursor: pointer; list-style: none; font-size: 13px; font-weight: 600; color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .ql-more > summary::-webkit-details-marker { display: none; }
& .ql-more[open] > summary .uk-icon { transform: rotate(180deg); }
& .ql-lines { width: calc(100% - 36px); margin: 0 18px 14px; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
& .ql-lines th, & .ql-lines td { padding: 6px 8px; border-top: 1px solid var(--uk-color-line); text-align: left; }
& .ql-lines .ql-num { text-align: right; }
& .ql-sku { font-family: 'IBM Plex Mono', 'IBM Plex Mono Fallback', 'Courier New', monospace; color: var(--uk-color-text-subtle); }
& .ql-reply { margin: 0 18px 14px; padding: 10px 12px; border-left: 3px solid var(--uk-color-accent); background: var(--uk-color-muted-bg); font-size: 13px; color: var(--uk-color-ink); }
& .ql-decline > summary { list-style: none; cursor: pointer; }
& .ql-decline > summary::-webkit-details-marker { display: none; }
& .ql-decline .uk-app-action { display: grid; gap: 8px; margin-top: 8px; min-width: 240px; }
& .ql-empty { margin: 0; padding: 16px 18px; border: 1px dashed var(--uk-color-line-strong); border-radius: var(--uk-radius-lg); font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (max-width: 760px) {
  & .ql-row { grid-template-columns: minmax(0, 1fr) auto; }
  & .ql-acts { grid-column: 1 / -1; justify-content: flex-start; }
}
`;

type Line = { product_name?: string; variant_name?: string; sku?: string; quantity?: number; price?: number | null; price_quoted?: number | null };
type Quote = {
  id?: string; number?: string; status?: string; items?: Line[]; item_count?: number; total_requested?: number | null; total?: number | null; currency?: string;
  notes?: string; po_number?: string; reply?: string; date_created?: string | null; date_quoted?: string | null; date_expires?: string | null;
  checkout_url?: string | null; order_number?: string | null;
};
type Flash = { app?: string; action?: string; errors?: Record<string, string>; values?: Record<string, string> };
type Props = { t: Translate; site?: SiteInfo; account?: AccountView | null; quotes?: { status?: string; value?: unknown } | null; heading?: string };

export default function QuoteList({ t, site, account, quotes, heading }: Props) {
  if (account && account.view !== 'overview') return null;
  if (!quotes || quotes.status !== 'ok') return null;
  const list = (Array.isArray(quotes.value) ? quotes.value : []).filter((q): q is Quote => !!q && typeof q === 'object' && typeof (q as Quote).id === 'string').slice(0, 10);
  const actions = typeof (kit as Record<string, unknown>).AppAction === 'function';
  const raw = (site as (SiteInfo & { app_flash?: Flash }) | undefined)?.app_flash;
  const flash = raw && raw.app === 'wholesale' && (raw.action === 'accept_quote' || raw.action === 'decline_quote') ? raw : null;
  const locale = site?.locale || 'en-US';
  const money = (n: number | null | undefined, currency?: string) => {
    if (typeof n !== 'number' || !Number.isFinite(n)) return '';
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: currency || site?.currency || 'USD' }).format(n);
    } catch {
      return n.toFixed(2);
    }
  };
  const word = (s: string | undefined) => (s === 'requested' ? t('quotes.requested') : s === 'quoted' ? t('quotes.quoted') : s === 'accepted' ? t('quotes.accepted')
    : s === 'ordered' ? t('quotes.ordered') : s === 'declined' ? t('quotes.declined') : s === 'expired' ? t('quotes.expired') : '');
  return (
    <section className="ql" id="quotes">
      <Container>
        <h2 className="ql-h">{heading || t('quotes.title')}</h2>
        {list.length ? (
          <ul className="ql-list">
            {list.map((q) => {
              const lines = (Array.isArray(q.items) ? q.items : []).filter((l) => l && l.product_name).slice(0, 50);
              const total = typeof q.total === 'number' ? q.total : q.total_requested;
              const checkout = { href: q.status === 'accepted' ? safeUrl(q.checkout_url ?? undefined) : undefined };
              const number = q.number || '';
              return (
                <li className="ql-item" key={q.id}>
                  <div className="ql-row">
                    <div>
                      <span className="ql-no">{t('quotes.quote', { number })}</span>
                      {word(q.status) ? <span className={`ql-badge ql-badge--${q.status}`}>{word(q.status)}</span> : null}
                      <span className="ql-sub">
                        {q.date_created ? <DateText iso={q.date_created} locale={site?.locale} /> : null}
                        {` · ${t('quotes.lines', { count: q.item_count ?? lines.length })}`}
                        {q.po_number ? ` · ${t('quotes.po', { po: q.po_number })}` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="ql-total">{money(total, q.currency)}</span>
                      {q.status === 'quoted' && q.date_expires ? <span className="ql-sub">{t('quotes.valid_until')} <DateText iso={q.date_expires} locale={site?.locale} /></span> : null}
                      {q.status === 'requested' ? <span className="ql-sub">{t('quotes.awaiting')}</span> : null}
                    </div>
                    <div className="ql-acts">
                      {q.status === 'quoted' && actions ? (
                        <>
                          <kit.AppAction app="wholesale" action="accept_quote" returnTo="/account" flash={flash?.action === 'accept_quote' ? flash : null}>
                            <input type="hidden" name="quote" value={q.id} />
                            <button type="submit" className="uk-button uk-button--primary" aria-label={t('quotes.accept_named', { number })}>{t('quotes.accept')}</button>
                          </kit.AppAction>
                          <details className="ql-decline">
                            <summary className="uk-button uk-button--secondary" aria-label={t('quotes.decline_named', { number })}>{t('quotes.decline')}</summary>
                            <kit.AppAction app="wholesale" action="decline_quote" returnTo="/account" flash={flash?.action === 'decline_quote' ? flash : null}>
                              <input type="hidden" name="quote" value={q.id} />
                              <label className="uk-field">
                                <span className="uk-label">{t('quotes.reason')}</span>
                                <textarea className="uk-input" name="reason" rows={2} maxLength={1000} style={{ minHeight: 64 }} />
                              </label>
                              <button type="submit" className="uk-button uk-button--secondary">{t('quotes.decline_send')}</button>
                            </kit.AppAction>
                          </details>
                        </>
                      ) : null}
                      {checkout.href ? <a className="uk-button uk-button--primary" href={checkout.href}>{t('quotes.checkout')}</a> : null}
                      {q.status === 'ordered' && q.order_number ? <a className="uk-link" href={`/account/orders/${encodeURIComponent(q.order_number)}`}>{t('account.order', { number: q.order_number })}</a> : null}
                    </div>
                  </div>
                  {q.reply ? <p className="ql-reply">{q.reply}</p> : null}
                  {lines.length ? (
                    <details className="ql-more">
                      <summary>{t('quotes.show_lines')}<Icon name="chevron" size={16} /></summary>
                      <table className="ql-lines">
                        <thead><tr><th scope="col">{t('table.product')}</th><th scope="col" className="ql-num">{t('table.quantity')}</th><th scope="col" className="ql-num">{t('quotes.your_price')}</th><th scope="col" className="ql-num">{t('quotes.quoted_price')}</th></tr></thead>
                        <tbody>
                          {lines.map((l, i) => (
                            <tr key={i}>
                              <th scope="row" style={{ fontWeight: 500 }}>{[l.product_name, l.variant_name].filter(Boolean).join(' · ')}{l.sku ? <> <span className="ql-sku">{l.sku}</span></> : null}</th>
                              <td className="ql-num">{typeof l.quantity === 'number' ? l.quantity : ''}</td>
                              <td className="ql-num">{money(l.price, q.currency)}</td>
                              <td className="ql-num">{money(l.price_quoted, q.currency)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : <p className="ql-empty">{t('quotes.none')}</p>}
      </Container>
    </section>
  );
}
