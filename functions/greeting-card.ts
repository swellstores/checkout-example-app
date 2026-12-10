export const config: SwellConfig = {
  description: 'The product with a tag, for the greeting card component',
  // The app's own components call it with their token, without a key
  route: { methods: ['get'] },
};

// A product tag as merchants type it, and a currency code
const TAG = /^[\w-]{1,64}$/;
const CURRENCY = /^[A-Z]{3}$/;

export async function get(req: SwellRequest) {
  if (req.swellContext?.surface !== 'checkout') {
    throw new SwellError('Checkout component calls only', { status: 403 });
  }
  // The placement's product_tag, else settings/gifts.json
  const tag = req.query.tag || (await req.swell.settings()).gifts?.greeting_card_tag;
  if (!TAG.test(tag ?? '')) throw new SwellError('tag must be a product tag', { status: 400 });
  const { currency } = req.query;

  const product = await req.swell.get('/products/:first', {
    tags: tag,
    active: true,
    fields: 'id, name, price, sale, sale_price, images',
    // The price in the cart's currency, as the cart will charge it
    ...(CURRENCY.test(currency ?? '') && { $currency: currency }),
  });
  if (!product) throw new SwellError('No active product with this tag', { status: 404 });

  // The price the cart charges: the sale price while the product is on sale
  const price = product.sale && product.sale_price != null ? product.sale_price : product.price;
  return { id: product.id, name: product.name, price, image: product.images?.[0]?.file?.url ?? null };
}
