import { useId } from 'react';
import * as kit from 'ui-kit';
import { CartNote, CartTotals, Container, CouponForm, Icon, Notice, pricesHiddenFor, SellList } from 'ui-kit';
import type { CartData, ProductList, SiteInfo, Translate } from 'ui-kit';

// The cart's summary for business buyers (also the cart drawer's): the totals, a PO number for the order (the cart's
// own field, once the core offers it), delivery notes (the cart's note, which the order keeps), a coupon, Checkout,
// the merchant's words on payment terms and minimum orders, and "Request a quote instead": the cart's lines go to the
// store's wholesale app as a quote request (its storefront action "request_quote", through ui-kit's AppAction; the
// app reads the buyer's cart itself and never changes it). Under them, "Add to this order": the lines' cross-sells,
// whose prices and Add give way to "Sign in for prices" while prices are hidden (the theme's access setting,
// site.prices_hidden). With no lines there's nothing to sum up, so only the cross-sells show. The terms and minimum
// order lines are the theme's settings (site.theme_settings: terms_note, minimum_note).
export const schema = {
  label: 'Order summary',
  icon: 'cart',
  fields: [
    { id: 'cart', type: 'cart', label: 'Cart', default: 'current' },
    { id: 'cross_sells', type: 'product_list', label: 'Add to this order', help: 'The cart\'s cross-sells.', max: 4, default: { from: 'cart_cross_sells', limit: 4 } },
    { id: 'po', type: 'select', label: 'PO number', options: ['show', 'hide'], default: 'show' },
    { id: 'note', type: 'select', label: 'Delivery notes', options: ['show', 'hide'], default: 'show' },
    { id: 'coupon', type: 'select', label: 'Coupon', options: ['show', 'hide'], default: 'show' },
    { id: 'quote', type: 'select', label: 'Request a quote', options: ['show', 'hide'], default: 'show' },
    { id: 'terms_text', type: 'textarea', label: 'Payment terms line (now a theme setting)', retired: true },
    { id: 'minimum_text', type: 'text', label: 'Minimum order line (now a theme setting)', retired: true },
  ],
} as const;

export const styles = `
& .os { padding: 0 0 var(--uk-section-sm); }
& .os-wrap { display: flex; flex-wrap: wrap-reverse; align-items: flex-start; justify-content: flex-end; gap: 32px; }
& .os-sells { flex: 1 1 320px; min-width: 0; display: grid; gap: 12px; align-content: start; }
& .os-box { flex: 0 1 440px; min-width: 0; display: grid; gap: 16px; padding: 22px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); }
& .os-h { margin: 0; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-heading); }
& .os-sub { margin: 0; font-size: 13px; font-weight: 600; color: var(--uk-color-heading); }
& .os-line { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 8px; margin: 0; font-size: 13px; line-height: 1.5; color: var(--uk-color-text-muted); }
& .os-line .uk-icon { margin-top: 1px; color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .os-quote { border-top: 1px solid var(--uk-color-line); }
& .os-quote > summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 0 0; cursor: pointer; list-style: none; font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-ink); }
& .os-quote > summary::-webkit-details-marker { display: none; }
& .os-quote[open] > summary .uk-icon { transform: rotate(180deg); }
& .os-quote .uk-app-action { display: grid; gap: 12px; margin-top: 12px; }
& .os-quote p { margin: 0; font-size: 13px; color: var(--uk-color-text-muted); }
& .os-box textarea.uk-input { min-height: 84px; }
& .os-err { margin: 0; font-size: 12.5px; color: var(--uk-color-sale); }
@media (prefers-reduced-motion: no-preference) {
  & .os-quote > summary .uk-icon { transition: transform .15s ease; }
}
@media (max-width: 900px) {
  & .os-box { flex-basis: 100%; }
}
`;

type Flash = { app?: string; action?: string; errors?: Record<string, string>; values?: Record<string, string> };
type Props = {
  t: Translate; site?: SiteInfo; cart?: CartData | null; cross_sells?: ProductList | null;
  po?: string; note?: string; coupon?: string; quote?: string;
};

export default function OrderSummary({ t, site, cart: c, cross_sells, po, note, coupon, quote }: Props) {
  const noticeId = `${useId()}-notice`;
  const cart = c && typeof c === 'object' ? c : null;
  const lines = !!cart && !cart.unavailable && Array.isArray(cart.items) && cart.items.length > 0;
  const kitAny = kit as Record<string, unknown>;
  const actions = typeof kitAny.AppAction === 'function';
  const poForm = typeof kitAny.PoNumber === 'function';
  const raw = (site as (SiteInfo & { app_flash?: Flash }) | undefined)?.app_flash;
  const flash = raw && raw.app === 'wholesale_desk' && raw.action === 'request_quote' ? raw : null;
  const values = new Map(Object.entries(flash?.values ?? {}).filter(([, v]) => typeof v === 'string'));
  const errors = new Map(Object.entries(flash?.errors ?? {}).filter(([, v]) => typeof v === 'string'));
  const poNumber = cart && typeof (cart as CartData & { po_number?: unknown }).po_number === 'string' ? (cart as CartData & { po_number: string }).po_number : '';
  // the theme's settings (site.theme_settings holds every one with its default; without them, the same defaults)
  const ts = site?.theme_settings ?? {};
  const terms = typeof ts.terms_note === 'string' ? ts.terms_note : 'Approved accounts can choose payment terms at checkout.';
  const minimum = typeof ts.minimum_note === 'string' ? ts.minimum_note : '';
  const sells = cross_sells?.items?.length ? (
    <div className="os-sells">
      {t('order.add_to_order') ? <h2 className="os-sub">{t('order.add_to_order')}</h2> : null}
      <SellList list={cross_sells} pricesHidden={pricesHiddenFor(site, t('table.sign_in_prices'))} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} />
    </div>
  ) : null;
  if (!lines) return sells ? <section className="os"><Container><div className="os-wrap">{sells}</div></Container></section> : null;
  const messages = {
    coupon_invalid: t('cart.coupon_invalid'), coupon_applied: t('cart.coupon_applied'), coupon_removed: t('cart.coupon_removed'), note_saved: t('cart.note_saved'),
    po_saved: t('order.po_saved'),
  };
  const totals = { subtotal: t('cart.subtotal'), discount: t('cart.discount'), shipping: t('cart.shipping'), tax: t('cart.tax'), total: t('cart.total') };
  const couponLabels = { coupon: t('cart.coupon'), coupon_line: (code: string) => t('cart.coupon_line', { code }), remove: t('common.remove'), apply: t('common.apply') };
  return (
    <section className="os">
      <Container>
      <div className="os-wrap">
        {sells}
        <div className="os-box">
          <h2 className="os-h">{t('cart.summary_title') || t('order.summary')}</h2>
          <CartTotals cart={cart!} labels={totals} />
          <Notice id={noticeId} notice={cart!.notice} messages={messages} />
          {po !== 'hide' && poForm ? <kit.PoNumber cart={cart} noticeId={noticeId} labels={{ po: t('order.po'), save: t('common.save'), hint: t('order.po_hint') }} /> : null}
          {note !== 'hide' ? <CartNote cart={cart!} noticeId={noticeId} labels={{ note: t('order.note'), save: t('common.save'), hint: t('order.note_hint') }} /> : null}
          {coupon !== 'hide' ? <CouponForm cart={cart!} noticeId={noticeId} labels={couponLabels} /> : null}
          {t('cart.checkout') ? <a className="uk-button uk-button--primary uk-button--full" href={cart!.checkout_url}>{t('cart.checkout')}</a> : null}
          {terms ? <p className="os-line"><Icon name="clock" size={16} /><span>{terms}</span></p> : null}
          {minimum ? <p className="os-line"><Icon name="box" size={16} /><span>{minimum}</span></p> : null}
          {quote !== 'hide' && actions ? (
            <details className="os-quote" open={!!flash || undefined}>
              <summary>{t('order.quote_title')}<Icon name="chevron" size={18} /></summary>
              <kit.AppAction app="wholesale_desk" action="request_quote" returnTo="/cart" flash={flash}>
                <p>{t('order.quote_text')}</p>
                <label className="uk-field">
                  <span className="uk-label">{t('order.quote_notes')}</span>
                  <textarea className="uk-input" name="notes" rows={3} maxLength={2000} defaultValue={values.get('notes') ?? ''} aria-invalid={errors.get('notes') ? true : undefined} />
                </label>
                {errors.get('notes') ? <p className="os-err" role="alert">{errors.get('notes')}</p> : null}
                <label className="uk-field">
                  <span className="uk-label">{t('order.po')}</span>
                  <input className="uk-input" type="text" name="po_number" maxLength={60} defaultValue={values.get('po_number') ?? poNumber} aria-invalid={errors.get('po_number') ? true : undefined} />
                </label>
                {errors.get('po_number') ? <p className="os-err" role="alert">{errors.get('po_number')}</p> : null}
                <button type="submit" className="uk-button uk-button--secondary uk-button--full">{t('order.quote_button')}</button>
              </kit.AppAction>
            </details>
          ) : null}
        </div>
      </div>
      </Container>
    </section>
  );
}
