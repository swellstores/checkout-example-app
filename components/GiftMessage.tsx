import { useEffect, useState } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';
import { PlusIcon } from './lib/ui';

export const config = {
  description: 'A message for the greeting card',
  targets: [{ id: 'checkout.delivery.*' }, { id: 'checkout.contact.*' }],
  ui: true,
  settings: [
    { id: 'label', type: 'text', label: 'Label', placeholder: 'Gift message' },
    { id: 'link', type: 'text', label: 'Link that shows the field', placeholder: 'Add a gift message' },
    { id: 'placeholder', type: 'text', label: 'Placeholder', placeholder: 'Write a few words for the card' },
    {
      id: 'max_length',
      type: 'number',
      label: 'Longest message',
      description: 'In characters, from 1 to 200',
      placeholder: '200',
    },
    {
      id: 'required',
      type: 'boolean',
      label: 'Ask for a message',
      description: 'Shows the field at once and holds the step until it has one',
    },
  ],
};

// The cart field `gift_message` of models/carts.json, at most 200 characters
type Fields = { gift_message?: string };
type Settings = { label?: string; link?: string; placeholder?: string; max_length?: number; required?: boolean };

export default function GiftMessage(props: CheckoutComponentProps<Fields, Settings>) {
  const { value, setValue, setValidity, readonly } = props;
  const { label, link, placeholder, max_length, required } = props.config.settings;
  const max = Math.min(200, Math.max(1, Math.floor(Number(max_length)) || 200));
  const message = value.gift_message ?? '';
  // Shown from the start with a message or when one is required, and once shown it stays
  const [shown, setShown] = useState(false);

  const tooLong = message.length > max ? `Keep the message under ${max} characters` : null;
  const error = tooLong ?? (required && !message.trim() ? 'Add a gift message' : null);
  useEffect(() => setValidity(error), [error, setValidity]);

  const left = max - message.length;
  return (
    // The checkout's own "Add apartment, suite, etc.": a link that leaves for the field it opens
    <swell-disclosure
      open={shown || Boolean(message) || Boolean(required)}
      ontoggle={(event) => event.newState === 'open' && setShown(true)}
    >
      <swell-link slot="trigger" appearance="plain" size="small">
        <PlusIcon slot="start" />
        {link || 'Add a gift message'}
      </swell-link>
      <swell-textarea
        label={label || 'Gift message'}
        placeholder={placeholder || 'Write a few words for the card'}
        // The field's own limit; a lower max_length holds the step instead of cutting the text
        maxlength={200}
        rows={3}
        value={message}
        hint={left >= 0 ? `${left} characters left` : `${-left} characters over`}
        // The checkout shows the step's message by its button; the field only turns red
        invalid={Boolean(tooLong)}
        readonly={readonly}
        // The checkout saves once typing pauses; the whole value, as the frame shows what it passed until the save answers
        oninput={(event) => setValue({ ...value, gift_message: event.target.value })}
      />
    </swell-disclosure>
  );
}
