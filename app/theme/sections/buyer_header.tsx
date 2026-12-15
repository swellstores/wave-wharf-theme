import { CartLink, Container, Icon, NavMenu, Notice, safeUrl, sectionColours, telHref } from 'ui-kit';
import type { MenuData, SiteInfo, Translate } from 'ui-kit';

// The header for wholesale buyers. First row: the logo, a wide search box (products and SKUs, with the store's
// suggestions as the buyer types), a Quick order button, the account link and the cart. Second row: the store's menu
// (Swell's menu editor, up to 3 levels; it folds behind a menu button on phones). An optional line above it carries
// the merchant's words on the left and the store's own phone and email on the right (from Swell, only when set), with
// an "Apply for an account" link for businesses that aren't buyers yet. On phones the search box keeps a row of its
// own, since buyers search by name or SKU more than they browse. The header stays at the top while the page scrolls.
// The application page, the Quick order button and staying at the top are the theme's settings (site.theme_settings:
// apply_page, quick_order, sticky_header). A header that stays at the top carries ui-kit's uk-header-sticky, which sets
// --uk-header-sticky for the pieces that stick under it and for anchor jumps.
// #main-content, after the header and before a failed action's notice, is where the platform's skip link lands.
export const schema = {
  label: 'Buyer header',
  icon: 'header',
  fields: [
    { id: 'menu', type: 'menu', label: 'Menu', default: 'main_menu' },
    { id: 'utility', type: 'select', label: 'Line above the header', options: ['show', 'hide'], default: 'show' },
    { id: 'utility_text', type: 'text', label: 'Words on that line', help: 'Leave empty for no words.', default: 'Wholesale ordering for approved business accounts' },
    { id: 'apply_link', type: 'select', label: '"Apply for an account" link on that line', options: ['show', 'hide'], default: 'show' },
    { id: 'apply_href', type: 'url', label: 'Application page (now a theme setting)', retired: true },
    { id: 'quick_order', type: 'select', label: 'Quick order button (now a theme setting)', options: ['show', 'hide'], retired: true },
    { id: 'quick_order_href', type: 'url', label: 'Quick order page', default: '/wholesale/quick-order' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

export const styles = `
&:has(.uk-header-sticky) { position: sticky; top: 0; z-index: 50; }
& .bh { background: var(--uk-color-bg); border-bottom: 1px solid var(--uk-color-line); }
& .bh-util { border-bottom: 1px solid var(--uk-color-line); background: var(--uk-color-muted-bg); font-size: 13px; color: var(--uk-color-text-muted); }
& .bh-util-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 34px; }
& .bh-util-links { display: flex; align-items: center; gap: 18px; margin: 0; padding: 0; list-style: none; }
& .bh-util a { color: inherit; text-decoration: none; }
& .bh-util a:hover { color: var(--uk-color-ink); text-decoration: underline; text-underline-offset: 3px; }
& .bh-util-apply { font-weight: 600; color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .bh-row { display: flex; align-items: center; gap: 20px; min-height: 68px; }
& .bh-logo { flex: 0 1 auto; min-width: min(96px, 30vw); max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--uk-font-heading); font-size: clamp(19px, 4.4vw, 22px); font-weight: 700; letter-spacing: -.01em; color: var(--uk-color-heading); text-decoration: none; }
& .bh-logo img { display: block; height: auto; max-height: min(44px, 11vw); object-fit: contain; object-position: left center; }
& .bh-search { flex: 1 1 auto; display: flex; max-width: 680px; margin-left: auto; }
& .bh-search .uk-input { min-height: 42px; padding: 0 14px; border-right: 0; border-radius: var(--uk-radius-sm) 0 0 var(--uk-radius-sm); }
& .bh-search-go { flex: none; display: inline-grid; place-items: center; width: 46px; min-height: 42px; padding: 0; border: 0; border-radius: 0 var(--uk-radius-sm) var(--uk-radius-sm) 0; background: var(--uk-color-heading); color: var(--uk-color-bg); cursor: pointer; }
& .bh-search-go:hover { background: var(--uk-color-accent-strong); }
& .bh-tools { flex: none; display: flex; align-items: center; gap: 6px; }
& .bh-quick { min-height: 42px; padding: 0 16px; gap: 8px; }
& .bh-account { display: inline-flex; align-items: center; gap: 6px; min-height: 42px; padding: 0 10px; border-radius: var(--uk-radius-sm); font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-ink); text-decoration: none; }
& .bh-account:hover, & .bh .uk-cart-link:hover { background: var(--uk-color-muted-bg); }
& .bh-nav { position: relative; border-top: 1px solid var(--uk-color-line); }
& .bh-nav .uk-menu-list { column-gap: 26px; min-height: 44px; }
& .bh-nav .uk-nav-link { font-size: var(--uk-text-sm); font-weight: 600; }
& .bh-nav .uk-nav-link:hover { color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .bh-phone-search { display: none; padding: 0 0 12px; }
@media (prefers-reduced-motion: no-preference) {
  & .bh-search-go, & .bh-account, & .bh .uk-cart-link { transition: background-color .15s ease; }
}
@media (max-width: 900px) {
  & .bh-util-text { display: none; }
  & .bh-util-row { justify-content: flex-end; }
  & .bh-row { gap: 10px; min-height: 60px; }
  & .bh-search { display: none; }
  & .bh-phone-search { display: flex; }
  & .bh-phone-search .bh-search { display: flex; max-width: none; margin: 0; }
  & .bh-quick-word, & .bh-account-word { display: none; }
  & .bh-quick { width: 42px; padding: 0; }
  & .bh-tools { margin-left: auto; }
  & .bh-nav .uk-menu-list { min-height: 0; }
}
@media (max-width: 480px) {
  & .bh-util-mail { display: none; }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; menu?: MenuData | null;
  utility?: string; utility_text?: string; apply_link?: string; quick_order_href?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

function SearchForm({ t, label }: { t: Translate; label: string }) {
  return (
    <form action="/search" role="search" aria-label={label} className="bh-search">
      <input className="uk-input" type="search" name="q" aria-label={t('buyer.search_field') || label} placeholder={t('buyer.search_field') || undefined} data-site-suggest="" />
      <button type="submit" className="bh-search-go" aria-label={label}><Icon name="search" size={20} /></button>
    </form>
  );
}

export default function BuyerHeader({ t, site, menu, utility, utility_text, apply_link, quick_order_href, ...colours }: Props) {
  const name = site?.store.name ?? '';
  const logo = site?.brand.logo ?? null;
  const width = site?.brand.logo_width ?? null;
  const account = site?.store.accounts !== 'disabled';
  const phone = site?.store.support_phone ?? null;
  const email = site?.store.support_email ?? null;
  const searchLabel = t('search.search') || 'Search';
  const notice = site?.notice;
  const failed = !!t('errors.try_again') && (notice?.code === 'invalid' || notice?.code === 'unavailable');
  // the theme's settings (site.theme_settings holds every one with its default; without them, the same defaults)
  const ts = site?.theme_settings ?? {};
  const to = { apply: safeUrl(typeof ts.apply_page === 'string' ? ts.apply_page : undefined) ?? '/wholesale/apply', quick: safeUrl(quick_order_href) ?? '/wholesale/quick-order', tel: telHref(phone) };
  // the store's CDN resizes: twice the shown width, for sharp screens; the upload's own size, when known, for its shape
  const mark = logo ? {
    src: logo.url.startsWith('https://cdn.swell.store/') && !logo.url.includes('?') ? `${logo.url}?width=${(width ?? 150) * 2}` : logo.url,
    w: logo.width && logo.height ? (width ?? Math.round((40 * logo.width) / logo.height)) : undefined,
    h: logo.width && logo.height ? (width ? Math.round((width * logo.height) / logo.width) : 40) : undefined,
  } : null;
  const showUtility = utility !== 'hide' && (utility_text || phone || email || apply_link !== 'hide');
  return (
    <>
      <header className={ts.sticky_header === false ? 'bh' : 'bh uk-header-sticky'} style={{ ...sectionColours(colours) }}>
        {showUtility ? (
          <div className="bh-util">
            <Container>
              <div className="bh-util-row">
                {utility_text ? <p className="bh-util-text" style={{ margin: 0 }}>{utility_text}</p> : <span />}
                <ul className="bh-util-links">
                  {phone && to.tel ? <li><a href={to.tel}>{phone}</a></li> : null}
                  {email ? <li className="bh-util-mail"><a href={`mailto:${email}`}>{email}</a></li> : null}
                  {apply_link !== 'hide' && t('buyer.apply') ? <li><a className="bh-util-apply" href={to.apply}>{t('buyer.apply')}</a></li> : null}
                </ul>
              </div>
            </Container>
          </div>
        ) : null}
        <Container>
          <div className="bh-row">
            {mark || name ? (
              <a href="/" className="bh-logo">
                {mark ? (
                  <img src={mark.src} alt={logo?.alt || name || t('navigation.home') || 'Home'} width={mark.w} height={mark.h} style={{ width: width ? `min(${width}px, 100%)` : 'auto' }} />
                ) : name}
              </a>
            ) : null}
            <SearchForm t={t} label={searchLabel} />
            <div className="bh-tools">
              {ts.quick_order !== false && t('buyer.quick_order') ? (
                <a className="uk-button uk-button--secondary bh-quick" href={to.quick} aria-label={t('buyer.quick_order')}>
                  <Icon name="box" size={18} /><span className="bh-quick-word" aria-hidden="true">{t('buyer.quick_order')}</span>
                </a>
              ) : null}
              {account ? (
                <a className="bh-account" href="/account" aria-label={t('account.title') || 'Account'}>
                  <Icon name="user" size={20} /><span className="bh-account-word" aria-hidden="true">{t('account.title')}</span>
                </a>
              ) : null}
              <CartLink label={t('cart.title')} />
            </div>
          </div>
          <div className="bh-phone-search"><SearchForm t={t} label={searchLabel} /></div>
        </Container>
        {menu && menu.items?.length ? (
          <div className="bh-nav">
            <Container>
              <NavMenu menu={menu} label={t('navigation.menu')} />
            </Container>
          </div>
        ) : null}
      </header>
      <span id="main-content" tabIndex={-1} />
      {failed ? (
        <Container>
          <div style={{ paddingTop: 'var(--uk-space-4)' }}>
            <Notice notice={notice} messages={{ invalid: t('errors.try_again'), unavailable: t('errors.try_again') }} />
          </div>
        </Container>
      ) : null}
    </>
  );
}
