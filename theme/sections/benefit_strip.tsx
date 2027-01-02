import { Container, Icon, safeUrl, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// A quiet strip above the footer on every page: the merchant's own promises to trade buyers (dispatch cut-off,
// delivery, payment terms, account team), each with an icon and an optional link, then the store's phone from Swell
// when it's set. The promises are the merchant's words, so the shipped ones only describe how ordering works here.
export const schema = {
  label: 'Trade promises',
  icon: 'check',
  fields: [
    {
      id: 'items', type: 'list', label: 'Promises', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'clock', 'shield', 'box', 'return', 'chat', 'check'], default: 'check' },
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'text', type: 'text', label: 'Line' },
        { id: 'link_href', type: 'url', label: 'Link', help: 'Optional.' },
      ],
      default: [
        { icon: 'box', title: 'Order by SKU', text: 'Quick order and reorders in seconds' },
        { icon: 'shield', title: 'Your account\'s prices', text: 'Price breaks applied in the cart' },
        { icon: 'chat', title: 'Quotes on request', text: 'Ask for volume pricing from your cart' },
      ],
    },
    { id: 'phone', type: 'select', label: 'Store phone', help: 'Taken from the store\'s settings.', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

export const styles = `
& .bs { padding: 4px 0; border-top: 1px solid var(--uk-color-line); background: var(--uk-color-muted-bg); }
& .bs-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 0; margin: 0; padding: 0; list-style: none; }
& .bs-item { display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 2px 12px; align-items: center; align-content: center; padding: 20px 16px; overflow-wrap: anywhere; }
& .bs-item + .bs-item { border-inline-start: 1px solid var(--uk-color-line); }
& .bs-icon { grid-row: span 2; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: var(--uk-color-surface); color: var(--uk-color-accent-strong); border: 1px solid var(--uk-color-line); }
& .bs-item strong { font-size: var(--uk-text-sm); color: var(--uk-color-heading); }
& .bs-item span, & .bs-item a { font-size: 13px; color: var(--uk-color-text-muted); }
& .bs-item strong a { font-size: inherit; color: inherit; }
& .bs-item a { text-decoration: underline; text-underline-offset: 3px; }
@media (min-width: 708px) and (max-width: 927px) {
  & .bs-list:has(> :nth-child(4):last-child) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  & .bs-list:has(> :nth-child(4):last-child) > :nth-child(3) { border-inline-start: 0; }
}
@media (max-width: 707px) {
  & .bs-list { grid-template-columns: minmax(0, 1fr); }
  & .bs-item + .bs-item { border-inline-start: 0; border-top: 1px solid var(--uk-color-line); }
  & .bs-item { padding: 14px 0; }
}
`;

type Item = { icon?: string; title?: string; text?: string; link_href?: string };
type Props = { t: Translate; site?: SiteInfo; items?: Item[]; phone?: string };
// The shipped promises, which are about ordering: on a site with nothing to sell yet (site.shop false) they aren't shown.
const STOCK = ['Quick order and reorders in seconds', 'Price breaks applied in the cart', 'Ask for volume pricing from your cart'];
const ICONS = ['truck', 'clock', 'shield', 'box', 'return', 'chat', 'check'] as const;
type IconName = (typeof ICONS)[number];

export default function BenefitStrip({ t, site, items, phone }: Props) {
  const list = (Array.isArray(items) ? items : []).filter((x) => x && (x.title || x.text) && !(site?.shop === false && STOCK.includes((x.text ?? '').trim())));
  const number = phone !== 'hide' ? site?.store.support_phone ?? null : null;
  const to = { tel: telHref(number) };
  if (!list.length && !(number && to.tel)) return null;
  return (
    <section className="bs">
      <Container>
        <ul className="bs-list">
          {list.map((x, i) => {
            const icon: IconName = ICONS.find((n) => n === x.icon) ?? 'check';
            const link = { href: safeUrl(x.link_href) };
            return (
              <li className="bs-item" key={i}>
                <span className="bs-icon" aria-hidden="true"><Icon name={icon} size={18} /></span>
                {x.title ? <strong>{link.href && !x.text ? <a href={link.href}>{x.title}</a> : x.title}</strong> : null}
                {x.text ? (link.href ? <a href={link.href}>{x.text}</a> : <span>{x.text}</span>) : null}
              </li>
            );
          })}
          {number && to.tel ? (
            <li className="bs-item">
              <span className="bs-icon" aria-hidden="true"><Icon name="phone" size={18} /></span>
              <strong>{t('strip.call')}</strong>
              <a href={to.tel}><bdi>{number}</bdi></a>
            </li>
          ) : null}
        </ul>
      </Container>
    </section>
  );
}
