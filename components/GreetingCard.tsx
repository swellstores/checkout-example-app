import { useEffect, useState } from 'preact/hooks';
import type { CheckoutComponentProps } from '@swell/apps-sdk/components';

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
      description: "{name} and {price} stand for the product's",
      placeholder: 'Add {name} for {price}',
    },
    { id: 'description', type: 'text', label: 'Description' },
    { id: 'show_image', type: 'boolean', label: 'Show the product image' },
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
  const [product, setProduct] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // The demo cart doesn't change, so the preview keeps its "added" state here
  const [previewAdded, setPreviewAdded] = useState(false);
  const { currency } = context.cart;

  useEffect(() => {
    if (context.preview) {
      setProduct(SAMPLE);
      return;
    }
    const query = new URLSearchParams({ currency, ...(product_tag && { tag: product_tag }) });
    // A 404 (no product with the tag) or a failure leaves the place empty
    fetch(`/functions/checkout_app_example/greeting-card?${query}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setProduct, () => setProduct(null));
  }, [fetch, context.preview, product_tag, currency]);

  // The order page has no cart methods
  if (!product || !cart) return null;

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

  const price = new Intl.NumberFormat(locale, { style: 'currency', currency }).format(product.price);
  const text = (title || 'Add {name} for {price}').replaceAll('{name}', product.name).replaceAll('{price}', price);

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {show_image && product.image && (
          <swell-thumbnail size="large" variant="secondary">
            <img src={product.image} alt="" />
          </swell-thumbnail>
        )}
        <div style={{ display: 'grid', gap: 4, flex: 1 }}>
          <swell-text type="strong">{text}</swell-text>
          {description && (
            <swell-text type="caption" variant="secondary">
              {description}
            </swell-text>
          )}
        </div>
        <swell-button
          type="button"
          size="small"
          variant="secondary"
          loading={busy}
          disabled={readonly || busy}
          // shortcut: @swell/swell-ui 0.1.3 types no click handler on <swell-button> in Preact; spread it until the types carry one
          {...{ onclick: toggle }}
        >
          {added ? 'Remove' : 'Add'}
        </swell-button>
      </div>
      {error && <swell-status type="danger">{error}</swell-status>}
    </div>
  );
}
