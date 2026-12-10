import type { CheckoutComponentProps } from '@swell/apps-sdk/components';
import { inSummary, money, Row, Tile, TruckIcon } from './lib/ui';

export const config = {
  description: 'How much more the cart needs for free scheduled delivery',
  targets: [{ id: 'checkout.summary.*' }],
  ui: true,
  settings: [
    { id: 'title', type: 'text', label: 'Title', placeholder: 'Free delivery' },
    {
      id: 'message',
      type: 'text',
      label: 'Message',
      description: '{amount} stands for the amount left, {service} for the scheduled delivery option',
      placeholder: 'Add {amount} more to get {service} free',
    },
    {
      id: 'unlocked_message',
      type: 'text',
      label: 'Message once reached',
      description: 'While the shopper has scheduled delivery chosen',
      placeholder: 'Your {service} is free',
    },
    {
      id: 'available_message',
      type: 'text',
      label: 'Message once reached, with another option chosen',
      placeholder: '{service} is free for this order',
    },
    { id: 'show_progress', type: 'boolean', label: 'Show a progress bar' },
    { id: 'hide_when_unlocked', type: 'boolean', label: 'Hide once reached' },
  ],
};

type Settings = {
  title?: string;
  message?: string;
  unlocked_message?: string;
  available_message?: string;
  show_progress?: boolean;
  hide_when_unlocked?: boolean;
};

// The delivery option functions/delivery-rates.ts makes free from the threshold; the cart's other options keep their price
const SCHEDULED = 'gift_scheduled';

export default function FreeDeliveryBar({ context, settings, locale, config }: CheckoutComponentProps<unknown, Settings>) {
  const { title, message, unlocked_message, available_message, show_progress, hide_when_unlocked } = config.settings;
  // settings/gift-delivery.json; functions/delivery-rates.ts compares the same sub_total with it
  const threshold = (settings['gift-delivery'] as { free_delivery_threshold?: number } | undefined)
    ?.free_delivery_threshold;
  if (!threshold) return null;

  const { cart } = context;
  const subtotal = cart.sub_total ?? 0;
  const unlocked = subtotal >= threshold;
  if (unlocked && hide_when_unlocked) return null;

  // The option's name as the checkout lists it, before the address is rated too
  const service = cart.shipment_rating?.services?.find(({ id }) => id === SCHEDULED)?.name || 'Scheduled delivery';
  const chosen = cart.shipping?.service === SCHEDULED;
  const text = (
    !unlocked
      ? message || 'Add {amount} more to get {service} free'
      : chosen
        ? unlocked_message || 'Your {service} is free'
        : available_message || '{service} is free for this order'
  )
    .replaceAll('{amount}', money(threshold - subtotal, cart.currency, locale))
    .replaceAll('{service}', service);
  const percent = Math.min(100, Math.round((subtotal / threshold) * 100));
  const name = title || 'Free delivery';

  return (
    <Row
      tile={
        <Tile size={inSummary(context.target) ? 'large' : 'small'}>
          <TruckIcon />
        </Tile>
      }
      title={name}
      description={
        unlocked && chosen ? (
          <swell-status type="success" appearance="plain" size="small">
            {text}
          </swell-status>
        ) : (
          text
        )
      }
    >
      {/* The kit has no progress element: a bar drawn with its tokens */}
      {show_progress && (
        <div
          role="progressbar"
          aria-label={name}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={text}
          style={{
            height: 6,
            marginTop: 6,
            borderRadius: 3,
            overflow: 'hidden',
            background: 'var(--swell-color-border)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${percent}%`,
              borderRadius: 3,
              // Green only while the free delivery is the shopper's: once reached with another option it is still an offer
              background: unlocked && chosen ? 'var(--swell-color-success)' : 'var(--swell-color-accent)',
              transition: 'width var(--swell-motion-duration-base) var(--swell-motion-easing)',
            }}
          />
        </div>
      )}
    </Row>
  );
}
