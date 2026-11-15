import { Container, DateText } from 'ui-kit';
import type { AccountView, SiteInfo, Translate } from 'ui-kit';

// PENDING: moves into theme/sections once the core's `app_data` field (bridge C1) lands.
// The buyer's company and payment terms on the account page, from the store's wholesale app (its account-scope data
// source "terms": the app computes them from the buyer's account and their open orders on terms, on its own server).
// It shows the company and group, the terms ("Net 30", or paying at checkout), the credit limit with what's used and
// available as a meter, the buyer's account credit, the group's minimum order and the open invoices on terms (due
// dates, overdue ones marked). Only on the account's overview page; nothing until the app answers (signed out, the
// app missing or failing: the section's empty state is nothing, as the page's own account view still works).
export const schema = {
  label: 'Payment terms',
  icon: 'clock',
  fields: [
    { id: 'account', type: 'account', label: 'Account', default: 'current' },
    { id: 'terms', type: 'app_data', app: 'wholesale', source: 'terms', label: 'Payment terms (Wholesale Desk app)' },
    { id: 'heading', type: 'text', label: 'Heading (blank: the store text\'s)' },
  ],
} as const;

export const styles = `
& .pt2 { padding: 0 0 var(--uk-space-6); }
& .pt2-card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 24px 40px; padding: 24px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .pt2-h { margin: 0 0 4px; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-heading); }
& .pt2-co { margin: 0; font-size: 13px; color: var(--uk-color-text-muted); }
& .pt2-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; margin: 18px 0 0; }
& .pt2-facts dt { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .pt2-facts dd { margin: 4px 0 0; font-size: 18px; font-weight: 600; color: var(--uk-color-heading); font-variant-numeric: tabular-nums; }
& .pt2-meter { height: 8px; margin-top: 18px; border-radius: 4px; background: var(--uk-color-tile); overflow: hidden; }
& .pt2-meter > span { display: block; height: 100%; border-radius: 4px; background: var(--uk-color-accent); }
& .pt2-meter--high > span { background: var(--uk-color-highlight); }
& .pt2-meter-text { margin: 6px 0 0; font-size: 12.5px; color: var(--uk-color-text-muted); }
& .pt2-table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .pt2-table caption { padding: 0 0 8px; text-align: left; font-size: 13px; font-weight: 600; color: var(--uk-color-heading); }
& .pt2-table th, & .pt2-table td { padding: 8px 10px; border-bottom: 1px solid var(--uk-color-line); text-align: left; }
& .pt2-table thead th { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .pt2-num { text-align: right !important; }
& .pt2-late { display: inline-block; margin-left: 6px; padding: 1px 6px; border-radius: 3px; background: var(--uk-color-sale); color: var(--uk-color-bg); font-size: 11px; font-weight: 600; }
& .pt2-none { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (max-width: 900px) {
  & .pt2-card { grid-template-columns: minmax(0, 1fr); }
}
`;

type Money = { amount: number; currency: string; formatted: string };
type Terms = {
  approved?: boolean; company?: string | null; group?: string | null; eligible?: boolean; net_days?: number | null;
  credit_limit?: Money | null; credit_used?: Money; credit_available?: Money | null; balance?: Money; minimum_order?: Money | null;
  open_orders?: { number: string; total: Money; date_due: string | null; overdue: boolean }[]; overdue_count?: number; overdue_total?: Money;
};
type Props = { t: Translate; site?: SiteInfo; account?: AccountView | null; terms?: { status?: string; value?: unknown } | null; heading?: string };

const isMoney = (m: unknown): m is Money => !!m && typeof m === 'object' && typeof (m as Money).formatted === 'string' && typeof (m as Money).amount === 'number';

export default function PaymentTerms({ t, site, account, terms, heading }: Props) {
  if (account && account.view !== 'overview') return null;
  if (!terms || terms.status !== 'ok' || !terms.value || typeof terms.value !== 'object') return null;
  const v = terms.value as Terms;
  if (v.approved !== true) return null;
  const limit = isMoney(v.credit_limit) ? v.credit_limit : null;
  const used = isMoney(v.credit_used) ? v.credit_used : null;
  const available = isMoney(v.credit_available) ? v.credit_available : null;
  const share = limit && used && limit.amount > 0 ? Math.min(100, Math.max(0, Math.round((used.amount / limit.amount) * 100))) : null;
  const orders = (Array.isArray(v.open_orders) ? v.open_orders : []).filter((o) => o && typeof o.number === 'string' && isMoney(o.total)).slice(0, 20);
  const netDays = typeof v.net_days === 'number' && v.net_days > 0 ? v.net_days : null;
  return (
    <section className="pt2">
      <Container>
        <div className="pt2-card">
          <div>
            <h2 className="pt2-h">{heading || t('terms.title')}</h2>
            {v.company ? <p className="pt2-co">{v.company}</p> : null}
            <dl className="pt2-facts">
              <div><dt>{t('terms.terms')}</dt><dd>{v.eligible && netDays ? t('terms.net', { days: netDays }) : t('terms.checkout')}</dd></div>
              {limit ? <div><dt>{t('terms.limit')}</dt><dd>{limit.formatted}</dd></div> : null}
              {available ? <div><dt>{t('terms.available')}</dt><dd>{available.formatted}</dd></div> : null}
              {isMoney(v.balance) && v.balance.amount > 0 ? <div><dt>{t('terms.credit')}</dt><dd>{v.balance.formatted}</dd></div> : null}
              {isMoney(v.minimum_order) ? <div><dt>{t('terms.minimum')}</dt><dd>{v.minimum_order.formatted}</dd></div> : null}
            </dl>
            {share !== null && used && limit ? (
              <>
                <div className={share >= 80 ? 'pt2-meter pt2-meter--high' : 'pt2-meter'} role="img" aria-label={t('terms.used_of', { used: used.formatted, limit: limit.formatted })}><span style={{ width: `${share}%` }} /></div>
                <p className="pt2-meter-text" aria-hidden="true">{t('terms.used_of', { used: used.formatted, limit: limit.formatted })}</p>
              </>
            ) : null}
          </div>
          <div>
            {orders.length ? (
              <table className="pt2-table">
                <caption>{t('terms.open')}</caption>
                <thead><tr><th scope="col">{t('terms.order')}</th><th scope="col">{t('terms.due')}</th><th scope="col" className="pt2-num">{t('terms.amount')}</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.number}>
                      <th scope="row" style={{ fontWeight: 600 }}><a className="uk-link" href={`/account/orders/${encodeURIComponent(o.number)}`}>{t('account.order', { number: o.number })}</a></th>
                      <td>{o.date_due ? <DateText iso={o.date_due} locale={site?.locale} /> : null}{o.overdue ? <span className="pt2-late">{t('terms.overdue')}</span> : null}</td>
                      <td className="pt2-num">{o.total.formatted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="pt2-none">{t('terms.none_open')}</p>}
          </div>
        </div>
      </Container>
    </section>
  );
}
