import type { CheckoutComponentProps } from '@swell/apps-sdk/components';

export const config = {
  description: 'Marks a cart item as a gift',
  targets: [{ id: 'checkout.summary.items' }],
  ui: true,
  settings: [
    { id: 'label', type: 'text', label: 'Label', placeholder: 'This is a gift' },
    { id: 'description', type: 'text', label: 'Description', placeholder: "We'll leave the prices out of the parcel" },
    { id: 'compact', type: 'boolean', label: 'Compact', description: 'A small toggle button with the label only' },
  ],
};

// The item field `items.gift` of models/carts.json
type Fields = { gift?: boolean };
type Settings = { label?: string; description?: string; compact?: boolean };

export default function GiftToggle({ value, setValue, readonly, config }: CheckoutComponentProps<Fields, Settings>) {
  const { label = 'This is a gift', description = "We'll leave the prices out of the parcel", compact } =
    config.settings;
  // Inside an item, value and setValue are that item's own fields
  const gift = Boolean(value.gift);
  const toggle = (on: boolean) => setValue({ ...value, gift: on });

  if (compact) {
    return (
      <swell-button
        type="button"
        size="xsmall"
        shape="pill"
        variant="secondary"
        appearance={gift ? 'filled' : 'outline'}
        aria-pressed={gift}
        disabled={readonly}
        // shortcut: @swell/swell-ui 0.1.3 types no click handler on <swell-button> in Preact; spread it until the types carry one
        {...{ onclick: () => toggle(!gift) }}
      >
        {label}
      </swell-button>
    );
  }
  return (
    <swell-switch
      size="small"
      label={label}
      hint={description}
      checked={gift}
      disabled={readonly}
      onchange={(event) => toggle(event.target.checked)}
    />
  );
}
