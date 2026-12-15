import type { ReactNode } from 'react';
import { Container, Heading, inGroups, safeUrl, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// Wharf's layout around every page. It only acts while the theme setting "Who can see the store" (access) is
// "Approved customers only": a shopper who isn't signed in to an account in the approved customer groups (access_groups,
// ui-kit inGroups) gets a page asking them to sign in or apply instead of the page they asked for. Open to everyone
// even then: the sign-in pages (signing in, creating an account, resetting a password), the application page
// (apply_page), the pages the theme setting open_pages lists (paths separated by commas; by default /pages/contact and
// /pages/about), the store's policies and the page-not-found page (an open address whose page is missing ends there,
// so it must stay open too; Wharf's own not-found template lists no products). A shared page (no site.shopper: the
// editor's canvas, or a store open to everyone) and an approved buyer get the page as usual.
// That page is served on its own, without the header and footer groups, so it brings the store's logo or name, its own
// phone and email (from Swell, when set) and its policies. A signed-in customer who isn't approved yet can apply or sign
// out (signing in again would only bring them back here). It changes what pages show, never who can read the catalog
// through Swell's API; the Wholesale Desk app checks orders at checkout. With "Everyone, prices for approved customers
// only" (prices), every page shows: the platform hides prices for the others (site.prices_hidden) and the sections drop
// prices and add to cart.
type Props = { site?: SiteInfo; settings?: Record<string, string | number | boolean>; children?: ReactNode; t: Translate };

// A setting's address as a page path to compare (lowercase, without its query or fragment); null for none or for an
// address on another site.
const pathOf = (address: string | undefined): string | null => {
  const url = safeUrl(address?.trim() || undefined);
  return url && url.startsWith('/') ? url.split(/[?#]/)[0].toLowerCase() : null;
};

export default function Layout({ site, settings, children, t }: Props) {
  const ts = settings ?? {};
  const shopper = site?.shopper;
  if (!site || !shopper || ts.access !== 'approved' || inGroups(shopper, ts.access_groups)) return <>{children}</>;
  const apply = safeUrl(typeof ts.apply_page === 'string' ? ts.apply_page : undefined) ?? '/wholesale/apply';
  const path = (site.page.path || '/').toLowerCase();
  const open = [apply, ...(typeof ts.open_pages === 'string' ? ts.open_pages.split(',') : [])].map(pathOf);
  const kind = site.page.kind;
  if (kind === 'login' || kind === 'policy' || kind === 'not_found' || open.includes(path)) return <>{children}</>;

  const signedIn = shopper.signed_in === true;
  const name = site.store.name;
  const logo = site.brand.logo;
  const width = site.brand.logo_width;
  const phone = site.store.support_phone;
  const email = site.store.support_email;
  const title = signedIn ? t('wall.pending_title') : t('wall.title');
  const text = signedIn ? t('wall.pending_text') : t('wall.text');
  const to = { apply, tel: telHref(phone), mail: email ? `mailto:${email}` : undefined, signIn: `/account/login?return=${encodeURIComponent(site.page.path || '/')}` };
  const policies = (site.store.policies ?? []).map((p) => ({ id: p.id, title: p.title, url: safeUrl(p.url) })).filter((p) => p.title && p.url);
  // the store's CDN resizes: twice the shown width, for sharp screens; the upload's own size, when known, for its shape
  const mark = logo ? {
    src: logo.url.startsWith('https://cdn.swell.store/') && !logo.url.includes('?') ? `${logo.url}?width=${(width ?? 150) * 2}` : logo.url,
    w: logo.width && logo.height ? (width ?? Math.round((40 * logo.width) / logo.height)) : undefined,
    h: logo.width && logo.height ? (width ? Math.round((width * logo.height) / logo.width) : 40) : undefined,
  } : null;
  const buttons = {
    primary: 'uk-button uk-button--primary',
    secondary: 'uk-button uk-button--secondary',
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--uk-color-muted-bg)' }}>
      <header style={{ padding: 'var(--uk-space-5) 0' }}>
        <Container>
          {mark || name ? (
            <a href="/" style={{ display: 'inline-block', maxWidth: 220, fontFamily: 'var(--uk-font-heading)', fontSize: 22, fontWeight: 700, letterSpacing: '-.01em', color: 'var(--uk-color-heading)', textDecoration: 'none' }}>
              {mark ? (
                <img
                  src={mark.src} alt={logo?.alt || name || t('navigation.home') || 'Home'} width={mark.w} height={mark.h}
                  style={{ display: 'block', width: width ? `min(${width}px, 100%)` : 'auto', height: 'auto', maxHeight: 44, objectFit: 'contain', objectPosition: 'left center' }}
                />
              ) : name}
            </a>
          ) : null}
        </Container>
      </header>
      <main id="main-content" tabIndex={-1} style={{ flex: '1 0 auto', paddingBottom: 'var(--uk-space-8)' }}>
        <Container>
          <div style={{ maxWidth: 560, margin: '0 auto', padding: 'clamp(24px, 5vw, 44px)', border: '1px solid var(--uk-color-line)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)' }}>
            {t('gate.kicker') ? <p style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 600, letterSpacing: '.02em', color: 'var(--uk-color-text-muted)' }}>{t('gate.kicker')}</p> : null}
            {title ? <Heading level={1} size="md">{title}</Heading> : null}
            {text ? <p style={{ margin: '12px 0 0', fontSize: 'var(--uk-text-sm)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)' }}>{text}</p> : null}
            <div className="uk-cluster" style={{ marginTop: 24 }}>
              {!signedIn && t('login.sign_in') ? <a className={buttons.primary} href={to.signIn}>{t('login.sign_in')}</a> : null}
              {t('gate.apply_button') ? <a className={signedIn ? buttons.primary : buttons.secondary} href={to.apply}>{t('gate.apply_button')}</a> : null}
              {signedIn && t('account.sign_out') ? (
                <form method="post" action="/account/logout" style={{ margin: 0 }}>
                  <button type="submit" className={buttons.secondary}>{t('account.sign_out')}</button>
                </form>
              ) : null}
            </div>
            {(phone && to.tel) || (email && to.mail) ? (
              <p style={{ margin: '20px 0 0', fontSize: 13, color: 'var(--uk-color-text-muted)' }}>
                {t('gate.questions')}{' '}
                {phone && to.tel ? <a href={to.tel} style={{ color: 'inherit', fontWeight: 600 }}>{phone}</a> : null}
                {phone && to.tel && email && to.mail ? ' · ' : null}
                {email && to.mail ? <a href={to.mail} style={{ color: 'inherit', fontWeight: 600 }}>{email}</a> : null}
              </p>
            ) : null}
          </div>
        </Container>
      </main>
      {name || policies.length ? (
        <footer style={{ padding: 'var(--uk-space-5) 0', borderTop: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-subtle)' }}>
          <Container>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 20px' }}>
              {name ? <p style={{ margin: 0 }}>{`© ${site.year} ${name}`}</p> : null}
              {policies.length ? (
                <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', margin: 0, padding: 0, listStyle: 'none' }}>
                  {policies.map((p) => <li key={p.id}><a href={p.url} style={{ color: 'inherit' }}>{p.title}</a></li>)}
                </ul>
              ) : null}
            </div>
          </Container>
        </footer>
      ) : null}
    </div>
  );
}
