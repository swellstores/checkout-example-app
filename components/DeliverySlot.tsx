import { useEffect } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';
import { money } from './lib/ui';

export const config = {
  description: 'Delivery date and time of scheduled delivery',
  // inside the delivery options the gift-delivery extension rates, while the shopper has one chosen
  extension: { id: 'gift-delivery' },
  targets: [{ id: 'checkout.delivery.methods' }],
  ui: true,
  settings: [
    {
      id: 'days_ahead',
      type: 'number',
      label: 'Days to choose from',
      description: 'How many days ahead the shopper can pick, from 1 to 30',
      placeholder: '7',
    },
    { id: 'skip_sundays', type: 'boolean', label: 'Skip Sundays', description: 'Leaves Sundays out of the dates' },
    { id: 'hint', type: 'text', label: 'Hint', description: 'Shown under the pickers' },
  ],
};

// Input fields of models/carts.json; functions/delivery-rates.ts prices the slot
type Fields = { delivery_date?: string; delivery_slot?: string };
type Settings = { days_ahead?: number; skip_sundays?: boolean; hint?: string };

const SLOTS = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
];

// The shopper's own calendar day, as YYYY-MM-DD
const dateKey = (day: Date) =>
  [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

function nextDays(count: number, skipSundays?: boolean) {
  const days: Date[] = [];
  for (let i = 1; i <= count; i++) {
    const day = new Date();
    day.setDate(day.getDate() + i);
    if (!(skipSundays && day.getDay() === 0)) days.push(day);
  }
  return days;
}

export default function DeliverySlot(props: CheckoutComponentProps<Fields, Settings>) {
  const { context, value, setValue, setValidity, readonly, locale, settings } = props;
  const { days_ahead, skip_sundays, hint } = props.config.settings;
  // The editor's preview names its demo option by the carrier, so it shows the pickers there too
  const scheduled = context.method?.id === 'gift_scheduled' || Boolean(context.preview);

  const days = nextDays(Math.min(30, Math.max(1, Math.floor(Number(days_ahead)) || 7)), skip_sundays);
  // A date saved on an earlier visit counts only while it is still offered
  const ready = days.some((day) => dateKey(day) === value.delivery_date) && Boolean(value.delivery_slot);
  useEffect(
    () => setValidity(scheduled && !ready ? 'Choose a delivery date and time' : null),
    [scheduled, ready, setValidity],
  );
  if (!scheduled) return null;

  // settings/gift-delivery.json: public settings reach the component by group, without the ones set to 0
  const prices = (settings['gift-delivery'] ?? {}) as { evening_surcharge?: number; free_delivery_threshold?: number };
  const free = (context.cart.sub_total ?? 0) >= (prices.free_delivery_threshold ?? Infinity);
  // Under the times, as a label as long as "Evening +$5.00" doesn't fit three segments on a phone
  const surcharge = !free && prices.evening_surcharge && `Evening adds ${money(prices.evening_surcharge, context.cart.currency, locale)}.`;

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {/* Small, as fields inside a delivery option, and so "Afternoon" fits its segment on a phone */}
      <swell-select
        size="small"
        label="Delivery date"
        placeholder="Choose a date"
        value={value.delivery_date ?? ''}
        disabled={readonly}
        // The whole value: the frame shows what it passed until the save answers, and the write carries only changes
        onchange={(event) => setValue({ ...value, delivery_date: event.target.value })}
      >
        {days.map((day) => (
          <swell-select-option key={dateKey(day)} value={dateKey(day)}>
            {day.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })}
          </swell-select-option>
        ))}
      </swell-select>
      <swell-radio
        size="small"
        appearance="segmented"
        aria-label="Delivery time"
        hint={[surcharge, hint].filter(Boolean).join(' ') || undefined}
        value={value.delivery_slot ?? ''}
        disabled={readonly}
        onchange={(event) => setValue({ ...value, delivery_slot: event.target.value })}
      >
        {SLOTS.map(({ id, label }) => (
          <swell-radio-option key={id} value={id}>
            {label}
          </swell-radio-option>
        ))}
      </swell-radio>
    </div>
  );
}
