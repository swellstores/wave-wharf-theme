import { Container, Heading, Icon, safeUrl, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// The buyer's desk at the top of the home page: a heading and the merchant's line, shortcuts to what buyers do most
// (quick order, order history with "Buy again", quotes, account and terms), the merchant's dated notices (cut-off
// days, price changes, new lines) and the store's own phone and email from Swell, only when they're set. Nothing here
// is the shopper's data, so the page stays cacheable; a buyer's own figures live on the account page. The quick order
// shortcut follows the theme's setting quick_order (site.theme_settings).
export const schema = {
  label: 'Buyer dashboard',
  icon: 'home',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the words from Store text.' },
    { id: 'text', type: 'textarea', label: 'Line under the heading', default: 'Order by SKU, reorder from your history or browse the catalog. Your account\'s prices apply everywhere.' },
    { id: 'quick_href', type: 'url', label: 'Quick order page', default: '/wholesale/quick-order' },
    { id: 'quotes', type: 'select', label: 'Quotes shortcut', options: ['show', 'hide'], default: 'show' },
    {
      id: 'notices', type: 'list', label: 'Notices', max: 4,
      item: [
        { id: 'date', type: 'text', label: 'Date or label', help: 'For example, Dec 18.' },
        { id: 'text', type: 'text', label: 'Notice' },
        { id: 'link_label', type: 'text', label: 'Link label' },
        { id: 'link_href', type: 'url', label: 'Link' },
      ],
      default: [],
    },
    { id: 'contact', type: 'select', label: 'Store phone and email', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

export const styles = `
& .bd { padding: var(--uk-space-6) 0 var(--uk-space-5); background: var(--uk-color-muted-bg); border-bottom: 1px solid var(--uk-color-line); }
& .bd-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 32px; align-items: start; }
& .bd-text { margin: 8px 0 20px; max-width: 60ch; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
& .bd-tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
& .bd-tile { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 4px 12px; align-items: center; height: 100%; padding: 16px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); color: inherit; text-decoration: none; }
& .bd-tile:hover { border-color: var(--uk-color-outline); }
& .bd-tile:hover strong { color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .bd-icon { grid-row: span 2; display: grid; place-items: center; width: 40px; height: 40px; border-radius: var(--uk-radius-md); background: var(--uk-color-accent-soft); color: var(--uk-color-accent-strong); }
& .bd-tile strong { font-size: var(--uk-text-sm); color: var(--uk-color-heading); }
& .bd-tile span { font-size: 13px; line-height: 1.4; color: var(--uk-color-text-muted); }
& .bd-side { display: grid; gap: 12px; }
& .bd-card { padding: 18px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .bd-card h2 { margin: 0 0 10px; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .bd-notices { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
& .bd-notices li { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 10px; font-size: var(--uk-text-sm); line-height: 1.45; }
& .bd-date { font-weight: 600; color: var(--uk-color-highlight); font-variant-numeric: tabular-nums; }
& .bd-contact { display: grid; gap: 6px; margin: 0; font-size: var(--uk-text-sm); }
& .bd-contact a { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; color: var(--uk-color-ink); text-decoration: none; }
& .bd-contact a:hover { color: var(--uk-color-accent-text, var(--uk-color-accent)); }
@media (prefers-reduced-motion: no-preference) {
  & .bd-tile { transition: border-color .15s ease; }
}
@media (max-width: 900px) {
  & .bd-grid { grid-template-columns: minmax(0, 1fr); gap: 20px; }
}
@media (max-width: 480px) {
  & .bd-tiles { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  & .bd-tile { padding: 12px 14px; }
}
`;

type Notice = { date?: string; text?: string; link_label?: string; link_href?: string };
type Props = { t: Translate; site?: SiteInfo; heading?: string; text?: string; quick_href?: string; quotes?: string; notices?: Notice[]; contact?: string };

export default function BuyerDashboard({ t, site, heading, text, quick_href, quotes, notices, contact }: Props) {
  const tiles = [
    ...(site?.theme_settings?.quick_order !== false ? [{ icon: 'box' as const, href: safeUrl(quick_href) ?? '/wholesale/quick-order', title: t('buyer.tile_quick'), line: t('buyer.tile_quick_text') }] : []),
    { icon: 'return' as const, href: '/account/orders', title: t('buyer.tile_orders'), line: t('buyer.tile_orders_text') },
    ...(quotes !== 'hide' ? [{ icon: 'chat' as const, href: '/account', title: t('buyer.tile_quotes'), line: t('buyer.tile_quotes_text') }] : []),
    { icon: 'user' as const, href: '/account', title: t('buyer.tile_account'), line: t('buyer.tile_account_text') },
  ].filter((x) => x.title);
  const list = (Array.isArray(notices) ? notices : []).filter((n) => n && n.text);
  const phone = site?.store.support_phone ?? null;
  const email = site?.store.support_email ?? null;
  const to = { tel: telHref(phone), mail: email ? `mailto:${email}` : undefined };
  const showContact = contact !== 'hide' && (phone || email);
  return (
    <section className="bd">
      <Container>
        <div className="bd-grid">
          <div>
            <Heading level={site?.page.kind === 'home' ? 1 : 2} size="lg">{heading || t('buyer.welcome')}</Heading>
            {text ? <p className="bd-text">{text}</p> : <div style={{ height: 16 }} />}
            <nav aria-label={t('buyer.tiles_label')}>
              <ul className="bd-tiles">
                {tiles.map((x, i) => (
                  <li key={i}>
                    <a className="bd-tile" href={x.href}>
                      <span className="bd-icon" aria-hidden="true"><Icon name={x.icon} size={20} /></span>
                      <strong>{x.title}</strong>
                      {x.line ? <span>{x.line}</span> : null}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          {list.length || showContact ? (
            <div className="bd-side">
              {list.length ? (
                <div className="bd-card">
                  <h2>{t('buyer.notices')}</h2>
                  <ul className="bd-notices">
                    {list.map((n, i) => {
                      const link = { href: safeUrl(n.link_href) };
                      return (
                        <li key={i}>
                          <span className="bd-date">{n.date}</span>
                          <span>{n.text}{n.link_label && link.href ? <>{' '}<a className="uk-link" href={link.href}>{n.link_label}</a></> : null}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
              {showContact ? (
                <div className="bd-card">
                  <h2>{t('buyer.contact')}</h2>
                  {t('buyer.contact_text') ? <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--uk-color-text-muted)' }}>{t('buyer.contact_text')}</p> : null}
                  <p className="bd-contact">
                    {phone && to.tel ? <a href={to.tel}><Icon name="phone" size={16} />{phone}</a> : null}
                    {email && to.mail ? <a href={to.mail}><Icon name="mail" size={16} />{email}</a> : null}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
