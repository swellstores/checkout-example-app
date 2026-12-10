import { useEffect, useState } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';
import { Action, CheckIcon, GiftIcon } from './lib/ui';

export const config = {
  description: 'Marks a cart item for a gift receipt, without prices in the parcel',
  targets: [{ id: 'checkout.summary.items' }, { id: 'checkout.confirmation.items' }],
  ui: true,
  settings: [
    { id: 'label', type: 'text', label: 'Label', placeholder: 'Gift receipt: no prices in the parcel' },
    { id: 'description', type: 'text', label: 'Description', description: 'Shown under the label' },
    {
      id: 'compact',
      type: 'boolean',
      label: 'Compact',
      description: 'A small toggle button, "Gift receipt" unless the label says otherwise',
    },
    {
      id: 'exclude_tags',
      type: 'text',
      label: 'Leave out products tagged',
      description: 'Comma-separated, such as the greeting card and the gift wrap the checkout offers',
      placeholder: 'greeting-card, gift-wrap',
    },
  ],
};

// The item field `items.gift` of models/carts.json
type Fields = { gift?: boolean };
type Settings = { label?: string; description?: string; compact?: boolean; exclude_tags?: string };

export default function GiftToggle({ context, value, setValue, readonly, fetch, config }: CheckoutComponentProps<Fields, Settings>) {
  const { label, description, compact, exclude_tags } = config.settings;
  const tags = exclude_tags ?? 'greeting-card, gift-wrap';
  const product = context.item?.product_id;
  // Whether the item is one of the add-ons: unknown until functions/gift-addons.ts answers, so no toggle flashes on one
  const [addon, setAddon] = useState<boolean | undefined>(undefined);
  // The order page shows the mark only, and the editor's demo items are no add-ons
  const asks = !context.order && !context.preview && Boolean(tags.trim());

  useEffect(() => {
    if (!asks) return setAddon(false);
    setAddon(undefined);
    fetch(`/functions/checkout_app_example/gift-addons?${new URLSearchParams({ tags })}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(
        ({ ids }: { ids: string[] }) => setAddon(ids.includes(product ?? '')),
        // A failure shows the toggle: marking an add-on harms nothing
        () => setAddon(false),
      );
  }, [fetch, asks, tags, product]);

  // Inside an item, value and setValue are that item's own fields; the editor's demo order carries none, so its items
  // show the mark as a sample
  const gift = Boolean(value.gift) || Boolean(context.order && context.preview);
  if (context.order) {
    return gift ? (
      <swell-badge variant="secondary" size="small">
        <GiftIcon slot="start" />
        Gift receipt
      </swell-badge>
    ) : null;
  }
  if (addon !== false) return null;

  const toggle = (on: boolean) => setValue({ ...value, gift: on });
  if (compact) {
    return (
      <Action
        label={label || 'Gift receipt'}
        icon={gift ? <CheckIcon slot="start" /> : <GiftIcon slot="start" />}
        secondary={!gift}
        disabled={readonly}
        aria-pressed={gift}
        onClick={() => toggle(!gift)}
      />
    );
  }
  return (
    <swell-checkbox
      size="small"
      label={label || 'Gift receipt: no prices in the parcel'}
      hint={description}
      checked={gift}
      disabled={readonly}
      onchange={(event) => toggle(event.target.checked)}
    />
  );
}
