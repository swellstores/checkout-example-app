import type { CheckoutComponentProps } from '@swell/apps-sdk/components';

export const config = {
  description: 'How much more the cart needs for free delivery',
  targets: [{ id: 'checkout.summary.*' }],
  ui: true,
  settings: [
    { id: 'title', type: 'text', label: 'Title', placeholder: 'Free delivery' },
    {
      id: 'message',
      type: 'text',
      label: 'Message',
      description: '{amount} stands for the amount left',
      placeholder: 'Add {amount} more for free delivery',
    },
    { id: 'unlocked_message', type: 'text', label: 'Message once reached', placeholder: "You've got free delivery" },
    { id: 'show_progress', type: 'boolean', label: 'Show a progress bar' },
    { id: 'hide_when_unlocked', type: 'boolean', label: 'Hide once reached' },
  ],
};

type Settings = {
  title?: string;
  message?: string;
  unlocked_message?: string;
  show_progress?: boolean;
  hide_when_unlocked?: boolean;
};

export default function FreeDeliveryBar({ context, settings, locale, config }: CheckoutComponentProps<unknown, Settings>) {
  const { title, message, unlocked_message, show_progress, hide_when_unlocked } = config.settings;
  // settings/gift-delivery.json; functions/delivery-rates.ts compares the same sub_total with it
  const threshold = (settings['gift-delivery'] as { free_delivery_threshold?: number } | undefined)
    ?.free_delivery_threshold;
  if (!threshold) return null;

  const subtotal = context.cart.sub_total ?? 0;
  const unlocked = subtotal >= threshold;
  if (unlocked && hide_when_unlocked) return null;

  const left = new Intl.NumberFormat(locale, { style: 'currency', currency: context.cart.currency }).format(
    threshold - subtotal,
  );
  const percent = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <swell-text type="strong">{title || 'Free delivery'}</swell-text>
      <swell-text>
        {unlocked
          ? unlocked_message || "You've got free delivery"
          : (message || 'Add {amount} more for free delivery').replaceAll('{amount}', left)}
      </swell-text>
      {/* The kit has no progress element: a bar drawn with its tokens */}
      {show_progress && (
        <div
          role="progressbar"
          aria-label={title || 'Free delivery'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          style={{
            height: 6,
            marginTop: 4,
            borderRadius: 3,
            overflow: 'hidden',
            background: 'var(--swell-color-secondary-background)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${percent}%`,
              background: unlocked ? 'var(--swell-color-success)' : 'var(--swell-color-accent)',
              transition: 'width var(--swell-motion-duration-base)',
            }}
          />
        </div>
      )}
    </div>
  );
}
