import * as kit from 'ui-kit';
import { Container, Heading, Icon, safeUrl } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// Quick order by SKU: rows of SKU and quantity, and a box to paste a list straight from a spreadsheet or an order
// email (one SKU and quantity a line). It posts to the store's wholesale app (its storefront action "quick_order",
// through ui-kit's AppAction: the host checks the form and the signed-in buyer, the app finds every SKU and answers
// the lines, and the host adds them through Swell's own cart, so Swell prices them for the buyer's account). A SKU the
// catalog doesn't have, or a quantity that isn't one, comes back on the form with the buyer's own values and the
// app's words; a success is a one-time message on the next page. Without the app (or before the host offers app
// actions), or with the theme's setting quick_order off, the section shows nothing. While prices are hidden (the
// theme's access setting, site.prices_hidden) it offers signing in or applying instead of the form.
export const schema = {
  label: 'Quick order',
  icon: 'list',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the words from Store text.' },
    { id: 'text', type: 'textarea', label: 'Text under the heading', default: 'Know your SKUs? Enter them with quantities, or paste a list from a spreadsheet. Quantities round up to case sizes.' },
    { id: 'rows', type: 'select', label: 'Rows shown before "More rows"', options: ['3', '5', '10'], default: '5' },
    { id: 'paste', type: 'select', label: '"Paste a list" box', options: ['open', 'closed', 'hide'], default: 'closed' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['panel', 'page'], default: 'panel' },
  ],
} as const;

export const styles = `
& .qo { padding: var(--uk-space-6) 0; }
& .qo-card { display: grid; grid-template-columns: minmax(0, 300px) minmax(0, 1fr); gap: 24px 40px; padding: clamp(20px, 3vw, 32px); border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .qo--page .qo-card { grid-template-columns: minmax(0, 1fr); max-width: 760px; }
& .qo-text { margin: 10px 0 0; font-size: var(--uk-text-sm); line-height: 1.55; color: var(--uk-color-text-muted); }
& .qo-rows { display: grid; gap: 8px; margin: 0; padding: 0; border: 0; min-width: 0; }
& .qo-head, & .qo-row { display: grid; grid-template-columns: 28px minmax(0, 1fr) 96px; gap: 8px; align-items: center; }
& .qo-head { font-size: 12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .qo-n { font-size: 12px; color: var(--uk-color-text-subtle); text-align: right; font-variant-numeric: tabular-nums; }
& .qo-row .uk-input { min-height: 40px; padding: 8px 10px; }
& .qo-sku { font-family: 'IBM Plex Mono', 'IBM Plex Mono Fallback', 'Courier New', monospace; text-transform: uppercase; }
& .qo-sku::placeholder { text-transform: none; font-family: var(--uk-font-body); }
& .qo-qty { text-align: right; }
& .qo-err { grid-column: 2 / -1; margin: 0; font-size: 12.5px; color: var(--uk-color-sale); }
& .qo-more > summary, & .qo-paste > summary { display: inline-flex; align-items: center; gap: 6px; padding: 6px 0; cursor: pointer; list-style: none; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .qo-more > summary::-webkit-details-marker, & .qo-paste > summary::-webkit-details-marker { display: none; }
& .qo-more[open] > summary .uk-icon, & .qo-paste[open] > summary .uk-icon { transform: rotate(180deg); }
& .qo-more > .qo-rows { margin-top: 8px; }
& .qo-paste textarea { min-height: 140px; font-family: 'IBM Plex Mono', 'IBM Plex Mono Fallback', 'Courier New', monospace; font-size: 13px; }
& .qo-hint { margin: 6px 0 0; font-size: 12.5px; color: var(--uk-color-text-muted); }
& .qo-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px; }
& .uk-app-action { display: grid; gap: 12px; min-width: 0; }
& .qo-locked { display: grid; gap: 12px; align-content: start; padding: 20px; border-radius: var(--uk-radius-lg); background: var(--uk-color-muted-bg); }
& .qo-locked p { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (prefers-reduced-motion: no-preference) {
  & .qo-more > summary .uk-icon, & .qo-paste > summary .uk-icon { transition: transform .15s ease; }
}
@media (max-width: 900px) {
  & .qo-card { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 480px) {
  & .qo-head, & .qo-row { grid-template-columns: 20px minmax(0, 1fr) 76px; gap: 6px; }
}
`;

type Flash = { app?: string; action?: string; errors?: Record<string, string>; values?: Record<string, string> };
type Props = { t: Translate; site?: SiteInfo; heading?: string; text?: string; rows?: string; paste?: string; layout?: string };

const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function QuickOrder({ t, site, heading, text, rows, paste, layout }: Props) {
  // the host's app actions (ui-kit AppAction); without them the form can't post anywhere, so nothing shows
  const actions = typeof (kit as Record<string, unknown>).AppAction === 'function';
  // the theme's settings (site.theme_settings holds every one with its default; without them, the same defaults)
  const ts = site?.theme_settings ?? {};
  if (!actions || ts.quick_order === false) return null;
  const hidden = (site as (SiteInfo & { prices_hidden?: unknown }) | undefined)?.prices_hidden === true;
  const raw = (site as (SiteInfo & { app_flash?: Flash }) | undefined)?.app_flash;
  const flash = raw && raw.app === 'wholesale_desk' && raw.action === 'quick_order' ? raw : null;
  // read through Maps: the field names are built from the row number
  const values = new Map(Object.entries(flash?.values ?? {}).filter(([, v]) => typeof v === 'string'));
  const errors = new Map(Object.entries(flash?.errors ?? {}).filter(([, v]) => typeof v === 'string'));
  const v = (k: string) => values.get(k) ?? '';
  const e = (k: string) => errors.get(k) ?? '';
  const shown = rows === '3' ? 3 : rows === '10' ? 10 : 5;
  const query = typeof site?.page.query === 'string' && site.page.query.startsWith('?') ? site.page.query : '';
  const back = `${site?.page.path ?? '/'}${query}`;
  const to = { signIn: `/account/login?return=${encodeURIComponent(back)}`, apply: safeUrl(typeof ts.apply_page === 'string' ? ts.apply_page : undefined) ?? '/wholesale/apply' };
  const filled = (n: number) => !!(v(`sku_${n}`) || v(`qty_${n}`) || e(`sku_${n}`) || e(`qty_${n}`));
  const openMore = ROWS.slice(shown).some(filled);
  const row = (n: number) => (
    <div className="qo-row" key={n}>
      <span className="qo-n" aria-hidden="true">{n}</span>
      <input
        className="uk-input qo-sku" type="text" name={`sku_${n}`} maxLength={64} autoComplete="off" spellCheck={false} defaultValue={v(`sku_${n}`)}
        aria-label={t('quick.sku_named', { number: n })} placeholder={n === 1 ? t('quick.sku_placeholder') || undefined : undefined}
        aria-invalid={e(`sku_${n}`) ? true : undefined}
      />
      <input
        className="uk-input qo-qty" type="number" name={`qty_${n}`} min={1} max={9999} inputMode="numeric" defaultValue={v(`qty_${n}`)}
        aria-label={t('quick.qty_named', { number: n })} aria-invalid={e(`qty_${n}`) ? true : undefined}
      />
      {e(`sku_${n}`) || e(`qty_${n}`) ? <p className="qo-err" role="alert">{e(`sku_${n}`) || e(`qty_${n}`)}</p> : null}
    </div>
  );
  return (
    <section className={layout === 'page' ? 'qo qo--page' : 'qo'}>
      <Container>
        <div className="qo-card">
          <div>
            <Heading level={layout === 'page' && site?.page.kind === 'page' ? 1 : 2} size="md">{heading || t('quick.title')}</Heading>
            {text ? <p className="qo-text">{text}</p> : null}
          </div>
          {hidden ? (
            <div className="qo-locked">
              <p>{t('order.prices_hidden')}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a className="uk-button uk-button--primary" href={to.signIn}>{t('table.sign_in_prices')}</a>
                <a className="uk-button uk-button--secondary" href={to.apply}>{t('buyer.apply')}</a>
              </div>
            </div>
          ) : (
            <kit.AppAction app="wholesale_desk" action="quick_order" returnTo={back} flash={flash}>
              <fieldset className="qo-rows">
                <legend className="uk-visually-hidden">{t('quick.rows')}</legend>
                <div className="qo-head" aria-hidden="true"><span /><span>{t('quick.sku')}</span><span style={{ textAlign: 'right' }}>{t('quick.qty')}</span></div>
                {ROWS.slice(0, shown).map(row)}
              </fieldset>
              {shown < 10 ? (
                <details className="qo-more" open={openMore || undefined}>
                  <summary>{t('quick.more_rows')}<Icon name="chevron" size={16} /></summary>
                  <div className="qo-rows">{ROWS.slice(shown).map(row)}</div>
                </details>
              ) : null}
              {paste !== 'hide' ? (
                <details className="qo-paste" open={paste === 'open' || !!v('lines') || !!e('lines') || undefined}>
                  <summary>{t('quick.paste')}<Icon name="chevron" size={16} /></summary>
                  <label className="uk-field" style={{ marginTop: 8 }}>
                    <span className="uk-visually-hidden">{t('quick.paste')}</span>
                    <textarea className="uk-input" name="lines" maxLength={20000} defaultValue={v('lines')} spellCheck={false} placeholder={t('quick.paste_placeholder') || undefined} aria-invalid={e('lines') ? true : undefined} />
                  </label>
                  {e('lines') ? <p className="qo-err" role="alert" style={{ marginTop: 6 }}>{e('lines')}</p> : null}
                  <p className="qo-hint">{t('quick.paste_hint')}</p>
                </details>
              ) : null}
              <div className="qo-actions">
                <button type="submit" className="uk-button uk-button--primary">{t('quick.add')}</button>
                {t('quick.signed_in') ? <span className="qo-hint" style={{ margin: 0 }}>{t('quick.signed_in')}</span> : null}
              </div>
            </kit.AppAction>
          )}
        </div>
      </Container>
    </section>
  );
}
