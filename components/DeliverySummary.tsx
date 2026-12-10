import type { CheckoutComponentProps } from '@swell/apps-sdk/components';

export const config = {
  description: 'The gift delivery the shopper chose, on the order page',
  targets: [{ id: 'checkout.confirmation.*' }],
  ui: true,
  settings: [
    { id: 'title', type: 'text', label: 'Title', placeholder: 'Your gift delivery' },
    { id: 'show_message', type: 'boolean', label: 'Show the gift message' },
    { id: 'note', type: 'text', label: 'Note', description: 'Shown under the summary' },
  ],
};

// The order's copy of the cart fields in models/carts.json
type Fields = { delivery_date?: string; delivery_slot?: string; gift_message?: string };
type Settings = { title?: string; show_message?: boolean; note?: string };

// The editor's demo order carries no app fields
const sample = (): Fields => ({
  delivery_date: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
  delivery_slot: 'evening',
  gift_message: 'Happy birthday!',
});

export default function DeliverySummary({ context, value, locale, config }: CheckoutComponentProps<Fields, Settings>) {
  const { title, show_message, note } = config.settings;
  const fields = context.preview ? sample() : value;
  const [year, month, day] = (fields.delivery_date ?? '').split('-').map(Number);
  // The calendar day the shopper picked, in their own time zone
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;

  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <swell-text type="strong">{title || 'Your gift delivery'}</swell-text>
      <swell-text>
        Arriving {date.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })}
        {fields.delivery_slot && `, in the ${fields.delivery_slot}`}
      </swell-text>
      {show_message && fields.gift_message && <swell-text>Card: {fields.gift_message}</swell-text>}
      {note && (
        <swell-text type="caption" variant="secondary">
          {note}
        </swell-text>
      )}
    </div>
  );
}
