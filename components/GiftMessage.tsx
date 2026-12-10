import { useEffect } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';

export const config = {
  description: 'A message for the greeting card',
  targets: [{ id: 'checkout.delivery.*' }, { id: 'checkout.contact.*' }],
  ui: true,
  settings: [
    { id: 'label', type: 'text', label: 'Label', placeholder: 'Gift message' },
    { id: 'placeholder', type: 'text', label: 'Placeholder', placeholder: 'Write a few words for the card' },
    {
      id: 'max_length',
      type: 'number',
      label: 'Longest message',
      description: 'In characters, from 1 to 200',
      placeholder: '200',
    },
    { id: 'required', type: 'boolean', label: 'Ask for a message', description: 'Holds the step until it has one' },
  ],
};

// The cart field `gift_message` of models/carts.json, at most 200 characters
type Fields = { gift_message?: string };
type Settings = { label?: string; placeholder?: string; max_length?: number; required?: boolean };

export default function GiftMessage(props: CheckoutComponentProps<Fields, Settings>) {
  const { value, setValue, setValidity, readonly } = props;
  const { label, placeholder, max_length, required } = props.config.settings;
  const max = Math.min(200, Math.max(1, Math.floor(Number(max_length)) || 200));
  const message = value.gift_message ?? '';

  const tooLong = message.length > max ? `Keep the message under ${max} characters` : null;
  const error = tooLong ?? (required && !message.trim() ? 'Add a gift message' : null);
  useEffect(() => setValidity(error), [error, setValidity]);

  return (
    <swell-textarea
      label={label || 'Gift message'}
      placeholder={placeholder || 'Write a few words for the card'}
      // The field's own limit; a lower max_length holds the step instead of cutting the text
      maxlength={200}
      rows={3}
      value={message}
      hint={`${message.length} of ${max} characters`}
      // The checkout shows the step's message by its button; the field only turns red
      invalid={Boolean(tooLong)}
      readonly={readonly}
      // The checkout saves once typing pauses; the whole value, as the frame shows what it passed until the save answers
      oninput={(event) => setValue({ ...value, gift_message: event.target.value })}
    />
  );
}
