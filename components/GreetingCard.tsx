import { useEffect, useState } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';
import { Action, Frame, GiftIcon, inSummary, money, PlusIcon, Row, RowSkeleton, Tile } from './lib/ui';

export const config = {
  description: 'Offers a product with a tag, such as a greeting card or gift wrap',
  targets: [{ id: 'checkout.summary.*' }, { id: 'checkout.payment.*' }],
  ui: true,
  settings: [
    {
      id: 'product_tag',
      type: 'text',
      label: 'Product tag',
      description: "Offers the first active product with this tag; empty takes the one in the app's settings",
      placeholder: 'greeting-card',
    },
    {
      id: 'title',
      type: 'text',
      label: 'Title',
      description: "{name} and {price} stand for the product's; the price shows under a title without it",
      placeholder: '{name}',
    },
    { id: 'description', type: 'text', label: 'Description' },
    { id: 'show_image', type: 'boolean', label: 'Show the product image', description: 'Else a gift icon' },
  ],
};

type Settings = { product_tag?: string; title?: string; description?: string; show_image?: boolean };
// What functions/greeting-card.ts answers
type Product = { id: string; name: string; price: number; image: string | null };

// The editor's preview has no component token, so it offers a sample
const SAMPLE: Product = { id: 'sample', name: 'Greeting card', price: 3, image: null };

export default function GreetingCard(props: CheckoutComponentProps<unknown, Settings>) {
  const { context, cart, fetch, readonly, locale } = props;
  const { product_tag, title, description, show_image } = props.config.settings;
  // undefined while the function answers, null when there is nothing to offer
  const [product, setProduct] = useState<Product | null | undefined>(context.preview ? SAMPLE : undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // The demo cart doesn't change, so the preview keeps its "added" state here
  const [previewAdded, setPreviewAdded] = useState(false);
  const { currency } = context.cart;

  useEffect(() => {
    if (context.preview) return;
    const query = new URLSearchParams({ currency, ...(product_tag && { tag: product_tag }) });
    // A 404 (no product with the tag) or a failure leaves the place empty
    fetch(`/functions/checkout_app_example/greeting-card?${query}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setProduct, () => setProduct(null));
  }, [fetch, context.preview, product_tag, currency]);

  const summary = inSummary(context.target);
  const size = summary ? 'large' : 'small';
  // The order page has no cart methods
  if (!cart || product === null) return null;
  if (product === undefined) {
    return (
      <Frame summary={summary}>
        <RowSkeleton size={size} />
      </Frame>
    );
  }

  const line = context.cart.items.find((item) => item.product_id === product.id);
  const added = context.preview ? previewAdded : Boolean(line);
  const toggle = () => {
    if (context.preview) return setPreviewAdded(!added);
    setBusy(true);
    setError('');
    (line ? cart.removeItem(line.id) : cart.addItem({ product_id: product.id, quantity: 1 }))
      // A refusal, such as out of stock, comes with the server's message
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false));
  };

  const price = money(product.price, currency, locale);
  const heading = (title || '{name}').replaceAll('{name}', product.name).replaceAll('{price}', price);
  // The price once: in the title when it names it, else under it
  const details = [title?.includes('{price}') ? '' : price, description].filter(Boolean);

  return (
    <Frame summary={summary}>
      <Row
        tile={
          <Tile size={size} image={show_image ? product.image : null}>
            <GiftIcon />
          </Tile>
        }
        title={heading}
        description={
          added ? (
            <swell-status type="success" appearance="plain" size="small">
              Added to your order
            </swell-status>
          ) : (
            details.map((text) => (
              <swell-text key={text} type="caption" variant="secondary">
                {text}
              </swell-text>
            ))
          )
        }
        action={
          <Action
            label={added ? 'Remove' : 'Add'}
            icon={added ? undefined : <PlusIcon slot="start" />}
            secondary={added}
            busy={busy}
            disabled={readonly}
            aria-label={`${added ? 'Remove' : 'Add'} ${product.name}`}
            onClick={toggle}
          />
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
