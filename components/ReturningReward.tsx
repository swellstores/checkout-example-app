import { useEffect, useState } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';

export const config = {
  description: '10% off for a signed-in shopper with an earlier order',
  targets: [{ id: 'checkout.contact.*' }, { id: 'checkout.summary.*' }],
  ui: true,
  settings: [
    { id: 'title', type: 'text', label: 'Title', placeholder: 'Returning customer reward' },
    { id: 'guest_message', type: 'text', label: 'Message for guests', placeholder: 'Sign in to get your reward' },
    { id: 'hide_for_guests', type: 'boolean', label: 'Hide for guests' },
  ],
};

// The cart field `reward_applied` of models/carts.json, which only functions/reward.ts writes
type Fields = { reward_applied?: boolean };
type Settings = { title?: string; guest_message?: string; hide_for_guests?: boolean };
// What functions/reward.ts answers; null for a guest
type Reward = { eligible: boolean; applied: boolean } | null;

const REWARD = '/functions/checkout_app_example/reward';

// The function's answer, or its message as the error
async function answer(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data as Reward;
}

export default function ReturningReward(props: CheckoutComponentProps<Fields, Settings>) {
  const { context, value, fetch, readonly } = props;
  const { title, guest_message, hide_for_guests } = props.config.settings;
  const [reward, setReward] = useState<Reward | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // A guest who typed an account's email has an account in the context too; only the token tells a signed-in shopper,
  // so the function answers, and is asked again when the account changes
  const account = JSON.stringify(context.cart.account ?? null);

  useEffect(() => {
    // The editor's preview has no component token: a sample shopper with an earlier order
    if (context.preview) {
      setReward({ eligible: true, applied: false });
      return;
    }
    fetch(REWARD)
      .then((res) => (res.status === 401 ? null : answer(res)))
      // A failure leaves the place empty
      .then(setReward, () => setReward(undefined));
  }, [fetch, context.preview, account]);

  const apply = () => {
    // The demo cart doesn't change, so the preview shows the applied state here
    if (context.preview) return setReward({ eligible: true, applied: true });
    setBusy(true);
    setError('');
    // Once it settles the checkout reads the cart again, with the coupon and reward_applied
    fetch(REWARD, { method: 'POST' })
      .then(answer)
      .then(setReward, (e: Error) => setError(e.message))
      .finally(() => setBusy(false));
  };

  if (reward === undefined) return null;
  if (reward === null) {
    return hide_for_guests ? null : <swell-text>{guest_message || 'Sign in to get your reward'}</swell-text>;
  }
  // The cart's own mark, so the state follows the cart
  if (value.reward_applied || reward.applied) {
    return <swell-status type="success">Returning customer reward applied</swell-status>;
  }
  if (!reward.eligible) return null;

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <swell-text type="strong" style={{ flex: 1 }}>
          {title || 'Returning customer reward'}
        </swell-text>
        <swell-button
          type="button"
          size="small"
          variant="secondary"
          loading={busy}
          disabled={readonly || busy}
          // shortcut: @swell/swell-ui 0.1.3 types no click handler on <swell-button> in Preact; spread it until the types carry one
          {...{ onclick: apply }}
        >
          Apply 10% off
        </swell-button>
      </div>
      {error && <swell-status type="danger">{error}</swell-status>}
    </div>
  );
}
