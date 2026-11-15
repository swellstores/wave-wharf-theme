import { AuthForms, authHeading, Container, Heading, Icon, Notice, safeUrl, telHref } from 'ui-kit';
import type { AuthView, SiteInfo, Translate } from 'ui-kit';

// The sign-in page of a store for approved business buyers: signing in on one side and, beside it, applying for an
// account. The forms are ui-kit's (AuthForms: sign in, create an account, reset a password), so a fix to them reaches
// every theme; what happened comes from the page as a code, shown in the store's words. The application panel says
// what an account gives (the merchant's list), links to the application page (the theme's setting apply_page), and
// offers the store's own phone and email from Swell, only when they're set. On the reset and new-password steps the
// panel steps aside.
export const schema = {
  label: 'Sign in or apply',
  icon: 'user',
  fields: [
    { id: 'auth', type: 'auth', label: 'Sign-in form', default: 'current' },
    { id: 'apply_heading', type: 'text', label: 'Application heading (blank: the store text\'s)' },
    { id: 'apply_text', type: 'textarea', label: 'Application text', default: 'Open a wholesale account to see your prices, order by SKU and reorder in a few clicks. We review every application, usually within one business day.' },
    {
      id: 'benefits', type: 'list', label: 'What an account gives', max: 6,
      item: [{ id: 'text', type: 'text', label: 'Line' }],
      default: [
        { text: 'Prices for your account on the whole catalog' },
        { text: 'Quick order by SKU, or paste a list' },
        { text: 'Reorder from your order history' },
        { text: 'Quotes for large and recurring orders' },
      ],
    },
    { id: 'apply_href', type: 'url', label: 'Application page (now a theme setting)', retired: true },
    { id: 'contact', type: 'select', label: 'Store phone and email under the panel', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

export const styles = `
& .ag { padding: var(--uk-space-7) 0 var(--uk-section-sm); }
& .ag-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0; max-width: 1040px; margin: 0 auto; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .ag-grid--one { grid-template-columns: minmax(0, 1fr); max-width: 520px; }
& .ag-in, & .ag-apply { padding: clamp(24px, 4vw, 44px); min-width: 0; }
& .ag-apply { border-left: 1px solid var(--uk-color-line); background: var(--uk-color-muted-bg); border-radius: 0 var(--uk-radius-lg) var(--uk-radius-lg) 0; }
& .ag-kicker { margin: 0 0 6px; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .ag-text { margin: 12px 0 0; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
& .ag-list { display: grid; gap: 10px; margin: 20px 0 24px; padding: 0; list-style: none; }
& .ag-list li { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 10px; align-items: start; font-size: var(--uk-text-sm); line-height: 1.45; color: var(--uk-color-ink); }
& .ag-list .uk-icon { margin-top: 1px; color: var(--uk-color-success); }
& .ag-contact { margin: 18px 0 0; font-size: 13px; color: var(--uk-color-text-muted); }
& .ag-contact a { color: inherit; font-weight: 600; }
@media (max-width: 900px) {
  & .ag { padding-top: var(--uk-space-5); }
  & .ag-grid { grid-template-columns: minmax(0, 1fr); }
  & .ag-apply { border-left: 0; border-top: 1px solid var(--uk-color-line); border-radius: 0 0 var(--uk-radius-lg) var(--uk-radius-lg); }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; auth?: AuthView | null;
  apply_heading?: string; apply_text?: string; benefits?: { text?: string }[]; contact?: string;
};

export default function AccessGate({ t, site, auth, apply_heading, apply_text, benefits, contact }: Props) {
  const a = auth && typeof auth === 'object' ? auth : null;
  if (!a) return null;
  const messages = {
    login_failed: t('login.failed'), email_taken: t('login.email_taken'), reset_failed: t('login.reset_failed'), sent: t('login.reset_sent'),
    reset_done: t('login.reset_done'), invalid: t('login.check_form'), unavailable: t('errors.try_again'), rate_limited: t('errors.rate_limited'),
    session_reset: t('errors.session_reset'),
  };
  const labels = {
    sign_in: t('login.sign_in'), create_title: t('login.create_title'), reset_title: t('login.reset_title'), new_password_title: t('login.new_password_title'),
    email: t('common.email'), password: t('login.password'), password_hint: t('login.password_hint'), first_name: t('address.first_name'), last_name: t('address.last_name'),
    optin: t('login.optin'), create: t('login.create'), reset_intro: t('login.reset_intro'), send_reset: t('login.send_reset'), new_password: t('login.new_password'),
    save_password: t('login.save_password'), forgot: t('login.forgot'), back: t('login.back'), disabled: t('login.disabled'),
  };
  const heading = authHeading(a, labels);
  // the panel beside signing in and signing up; a reset steps it aside
  const panel = a.view === 'login' || a.view === 'signup';
  const lines = (Array.isArray(benefits) ? benefits : []).map((b) => (b && typeof b.text === 'string' ? b.text.trim() : '')).filter(Boolean);
  const phone = site?.store.support_phone ?? null;
  const email = site?.store.support_email ?? null;
  const applyPage = site?.theme_settings?.apply_page;
  const to = { apply: safeUrl(typeof applyPage === 'string' ? applyPage : undefined) ?? '/pages/apply', tel: telHref(phone), mail: email ? `mailto:${email}` : undefined };
  return (
    <section className="ag">
      <Container>
        <div className={panel ? 'ag-grid' : 'ag-grid ag-grid--one'}>
          <div className="ag-in">
            {t('gate.kicker') ? <p className="ag-kicker">{t('gate.kicker')}</p> : null}
            {heading ? <Heading level={1} size="md">{heading}</Heading> : null}
            {a.accounts === 'disabled' ? null : <Notice notice={a.notice} messages={messages} />}
            <AuthForms auth={a} labels={labels} />
          </div>
          {panel ? (
            <div className="ag-apply">
              <Heading level={2} size="sm">{apply_heading || t('gate.apply_title')}</Heading>
              {apply_text ? <p className="ag-text">{apply_text}</p> : null}
              {lines.length ? (
                <ul className="ag-list">
                  {lines.map((line, i) => <li key={i}><Icon name="check" size={18} /><span>{line}</span></li>)}
                </ul>
              ) : <div style={{ height: 20 }} />}
              {t('gate.apply_button') ? <a className="uk-button uk-button--primary" href={to.apply}>{t('gate.apply_button')}</a> : null}
              {contact !== 'hide' && (phone || email) ? (
                <p className="ag-contact">
                  {t('gate.questions')}{' '}
                  {phone && to.tel ? <a href={to.tel}>{phone}</a> : null}
                  {phone && to.tel && email ? ' · ' : null}
                  {email && to.mail ? <a href={to.mail}>{email}</a> : null}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
