import * as kit from 'ui-kit';
import { Container, Heading, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// The account application: a business asks for a wholesale account. The form posts to the store's wholesale app (its
// storefront action "apply", through ui-kit's AppAction; anyone may send it, signed in or not, and the app checks
// every field again). A refused field comes back with the applicant's own values and the app's words; once sent, the
// page thanks them and says what happens next (the merchant's steps). An extra field people never see catches bots.
// Without the app (or before the host offers app actions) the section shows its text, the steps and the store's own
// phone and email (from Swell, when set) to apply by, never a form that can't be sent.
export const schema = {
  label: 'Account application',
  icon: 'user',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the words from Store text.' },
    { id: 'text', type: 'textarea', label: 'Text under the heading', default: 'Tell us about your business. We review every application and reply by email.' },
    {
      id: 'steps', type: 'list', label: 'What happens next', max: 5,
      item: [{ id: 'title', type: 'text', label: 'Step' }, { id: 'text', type: 'text', label: 'Line' }],
      default: [
        { title: 'We review your application', text: 'We check the details you send us.' },
        { title: 'You get an email', text: 'With your account details and how to sign in.' },
        { title: 'Order at your prices', text: 'Quick order, reorders, quotes and more.' },
      ],
    },
    { id: 'optional', type: 'select', label: 'Optional fields', help: 'Phone, tax id, website, type, city, and country.', options: ['show', 'hide'], default: 'show' },
    { id: 'message', type: 'select', label: 'Message box', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

export const styles = `
& .ap { padding: var(--uk-space-7) 0 var(--uk-section-sm); }
& .ap-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 340px); gap: 40px; align-items: start; max-width: 1080px; }
& .ap-form { padding: clamp(20px, 3vw, 36px); border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .ap-text { margin: 10px 0 24px; max-width: 64ch; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
& .uk-app-action { display: grid; gap: 16px; }
& .ap-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; }
& .ap-legend { margin: 8px 0 0; padding: 0; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: var(--uk-color-text-muted); }
& .ap-set { display: grid; gap: 16px; margin: 0; padding: 0; border: 0; min-width: 0; }
& .ap-req { color: var(--uk-color-sale); }
& .ap-err { margin: 0; font-size: 12.5px; font-weight: 400; color: var(--uk-color-sale); }
& .ap-trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
& .ap-steps { display: grid; gap: 18px; margin: 0; padding: 24px; border-radius: var(--uk-radius-lg); background: var(--uk-color-muted-bg); list-style: none; counter-reset: ap; }
& .ap-steps li { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; counter-increment: ap; }
& .ap-steps li::before { content: counter(ap); display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--uk-color-heading); color: var(--uk-color-bg); font-size: 13px; font-weight: 600; }
& .ap-steps strong { display: block; font-size: var(--uk-text-sm); color: var(--uk-color-heading); }
& .ap-steps span { font-size: 13px; line-height: 1.5; color: var(--uk-color-text-muted); }
& .ap-done { padding: 24px; border-radius: var(--uk-radius-lg); background: var(--uk-color-accent-soft); color: var(--uk-color-accent-strong); }
& .ap-signin { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (max-width: 900px) {
  & .ap { padding-top: var(--uk-space-5); }
  & .ap-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 560px) {
  & .ap-two { grid-template-columns: minmax(0, 1fr); }
}
`;

type Flash = { app?: string; action?: string; message?: { text?: string; tone?: string }; errors?: Record<string, string>; values?: Record<string, string> };
type Props = { t: Translate; site?: SiteInfo; heading?: string; text?: string; steps?: { title?: string; text?: string }[]; optional?: string; message?: string };

export default function AccountApplication({ t, site, heading, text, steps, optional, message }: Props) {
  const actions = typeof (kit as Record<string, unknown>).AppAction === 'function';
  const raw = (site as (SiteInfo & { app_flash?: Flash }) | undefined)?.app_flash;
  const flash = raw && raw.app === 'wholesale_desk' && raw.action === 'apply' ? raw : null;
  const sent = flash?.message?.tone === 'success';
  const values = new Map(Object.entries(flash?.values ?? {}).filter(([, v]) => typeof v === 'string'));
  const errors = new Map(Object.entries(flash?.errors ?? {}).filter(([, v]) => typeof v === 'string'));
  const list = (Array.isArray(steps) ? steps : []).filter((s) => s && (s.title || s.text));
  const back = site?.page.path ?? '/';
  const phone = site?.store.support_phone ?? null;
  const email = site?.store.support_email ?? null;
  const to = { tel: telHref(phone), mail: email ? `mailto:${email}` : undefined };
  const field = (id: string, label: string, opts: { type?: string; required?: boolean; max: number; auto?: string; rows?: number } ) => {
    const err = errors.get(id) ?? '';
    const control = opts.rows ? (
      <textarea className="uk-input" name={id} rows={opts.rows} maxLength={opts.max} defaultValue={values.get(id) ?? ''} aria-invalid={err ? true : undefined} />
    ) : (
      <input
        className="uk-input" type={opts.type ?? 'text'} name={id} maxLength={opts.max} required={opts.required || undefined} autoComplete={opts.auto}
        defaultValue={values.get(id) ?? ''} aria-invalid={err ? true : undefined}
      />
    );
    return (
      <label className="uk-field" key={id}>
        <span className="uk-label">{label}{opts.required ? <span className="ap-req" aria-hidden="true"> *</span> : null}</span>
        {control}
        {err ? <span className="ap-err" role="alert">{err}</span> : null}
      </label>
    );
  };
  return (
    <section className="ap">
      <Container>
        <div className="ap-grid">
          <div className="ap-form">
            <Heading level={site?.page.kind === 'page' ? 1 : 2} size="md">{heading || t('application.title')}</Heading>
            {text ? <p className="ap-text">{text}</p> : null}
            {sent ? (
              <div className="ap-done" role="status">
                <p style={{ margin: 0, fontWeight: 600 }}>{flash?.message?.text || t('application.sent')}</p>
              </div>
            ) : actions ? (
              <kit.AppAction app="wholesale_desk" action="apply" returnTo={back} flash={flash}>
                <fieldset className="ap-set">
                  <legend className="ap-legend">{t('application.business')}</legend>
                  {field('company', t('application.company'), { required: true, max: 120, auto: 'organization' })}
                  {optional !== 'hide' ? (
                    <div className="ap-two">
                      {field('business_type', t('application.business_type'), { max: 80 })}
                      {field('tax_id', t('application.tax_id'), { max: 40 })}
                    </div>
                  ) : null}
                  {optional !== 'hide' ? field('website', t('application.website'), { max: 200, auto: 'url' }) : null}
                  {optional !== 'hide' ? (
                    <div className="ap-two">
                      {field('city', t('application.city'), { max: 80, auto: 'address-level2' })}
                      {field('country', t('application.country'), { max: 80, auto: 'country-name' })}
                    </div>
                  ) : null}
                </fieldset>
                <fieldset className="ap-set">
                  <legend className="ap-legend">{t('application.contact')}</legend>
                  <div className="ap-two">
                    {field('first_name', t('address.first_name'), { required: true, max: 60, auto: 'given-name' })}
                    {field('last_name', t('address.last_name'), { required: true, max: 60, auto: 'family-name' })}
                  </div>
                  <div className="ap-two">
                    {field('email', t('common.email'), { type: 'email', required: true, max: 254, auto: 'email' })}
                    {optional !== 'hide' ? field('phone', t('common.phone'), { type: 'tel', max: 40, auto: 'tel' }) : null}
                  </div>
                  {message !== 'hide' ? field('message', t('application.message'), { max: 2000, rows: 4 }) : null}
                </fieldset>
                <label className="ap-trap" aria-hidden="true">
                  {t('application.trap')}
                  <input type="text" name="nickname" tabIndex={-1} autoComplete="off" />
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
                  <button type="submit" className="uk-button uk-button--primary">{t('application.submit')}</button>
                  {t('application.signin') ? <p className="ap-signin">{t('application.signin')} <a className="uk-link" href="/account/login">{t('login.sign_in')}</a></p> : null}
                </div>
              </kit.AppAction>
            ) : phone || email ? (
              <p className="ap-signin">
                {t('application.contact_us')}{' '}
                {phone && to.tel ? <a className="uk-link" href={to.tel}>{phone}</a> : null}
                {phone && to.tel && email ? ' · ' : null}
                {email && to.mail ? <a className="uk-link" href={to.mail}>{email}</a> : null}
              </p>
            ) : null}
          </div>
          {list.length ? (
            <aside aria-label={t('application.next')}>
              <h2 className="ap-legend" style={{ margin: '0 0 12px' }}>{t('application.next')}</h2>
              <ol className="ap-steps">
                {list.map((s, i) => <li key={i}><div>{s.title ? <strong>{s.title}</strong> : null}{s.text ? <span>{s.text}</span> : null}</div></li>)}
              </ol>
            </aside>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
