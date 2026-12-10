export const config: SwellConfig = {
  description: 'The products with some tags, so the gift toggle leaves add-ons such as the greeting card out',
  // The app's own components call it with their token, without a key
  route: { methods: ['get'] },
};

// Product tags as merchants type them, a few at a time
const TAG = /^[\w-]{1,64}$/;
const MAX_TAGS = 10;

export async function get(req: SwellRequest) {
  if (req.swellContext?.surface !== 'checkout') {
    throw new SwellError('Checkout component calls only', { status: 403 });
  }
  // The placement's exclude_tags, comma-separated
  const tags = String(req.query.tags ?? '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (!tags.length || tags.length > MAX_TAGS || !tags.every((tag) => TAG.test(tag))) {
    throw new SwellError(`tags must be 1 to ${MAX_TAGS} product tags, comma-separated`, { status: 400 });
  }

  // Inactive ones too: a cart can still hold a line of a product the merchant has since turned off
  const products = await req.swell.get('/products', { tags: { $in: tags }, fields: 'id', limit: 100 });
  return { ids: (products.results as { id: string }[]).map(({ id }) => id) };
}
