import { useEffect, useState } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';
import { Action, Frame, inSummary, PercentIcon, Row, RowSkeleton, Tile } from './lib/ui';

export const config = {
  description: '10% off for a signed-in shopper with an earlier order',
  targets: [{ id: 'checkout.contact.*' }, { id: 'checkout.summary.*' }],
  ui: true,
  settings: [
    { id: 'title', type: 'text', label: 'Title', placeholder: 'Returning customer reward' },
    {
      id: 'description',
      type: 'text',
      label: 'Description',
      description: 'What the reward coupon gives',
      placeholder: '10% off this order',
    },
    { id: 'guest_message', type: 'text', label: 'Message for guests', placeholder: 'Sign in to get your reward' },
    { id: 'hide_for_guests', type: 'boolean', label: 'Hide for guests' },
  ],
};

// The cart field `reward_applied` of models/carts.json, which only functions/reward.ts writes
type Fields = { reward_applied?: boolean };
type Settings = { title?: string; description?: string; guest_message?: string; hide_for_guests?: boolean };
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
  const { title, description, guest_message, hide_for_guests } = props.config.settings;
  // context.cart.account is the signed-in shopper's and a guest has none, so a guest needs no call
  const account = context.cart.account ? JSON.stringify(context.cart.account) : '';
  // undefined while the function answers; the editor's preview has no component token, so a sample shopper with an
  // earlier order
  const [reward, setReward] = useState<Reward | undefined>(() =>
    context.preview ? { eligible: true, applied: false } : account ? undefined : null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (context.preview) return;
    if (!account) return setReward(null);
    setReward(undefined);
    fetch(REWARD)
      // 401: the token names no signed-in shopper
      .then((res) => (res.status === 401 ? null : answer(res)))
      // A failure leaves the place empty
      .then(setReward, () => setReward({ eligible: false, applied: false }));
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

  const summary = inSummary(context.target);
  const size = summary ? 'large' : 'small';
  if (reward === undefined) {
    return (
      <Frame summary={summary}>
        <RowSkeleton size={size} />
      </Frame>
    );
  }
  if (reward === null && hide_for_guests) return null;
  // The cart's own mark, so the state follows the cart
  const applied = Boolean(value.reward_applied || reward?.applied);
  if (reward && !reward.eligible && !applied) return null;

  const name = title || 'Returning customer reward';
  return (
    <Frame summary={summary}>
      <Row
        tile={
          <Tile size={size}>
            <PercentIcon />
          </Tile>
        }
        title={name}
        description={
          applied ? (
            <swell-status type="success" appearance="plain" size="small">
              Applied to this order
            </swell-status>
          ) : reward ? (
            description || '10% off this order'
          ) : (
            guest_message || 'Sign in to get your reward'
          )
        }
        action={
          reward &&
          !applied && <Action label="Apply" busy={busy} disabled={readonly} aria-label={`Apply ${name}`} onClick={apply} />
        }
      >
        {error && (
          <swell-status type="danger" appearance="plain" size="small">
            {error}
          </swell-status>
        )}
      </Row>
    </Frame>
  );
}
