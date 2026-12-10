export const config: SwellConfig = {
  description: 'The returning customer reward: whether the shopper gets it, and applying it',
  // The app's own components call it with their token, without a key
  route: { methods: ['get', 'post'] },
};

type Cart = {
  id: string;
  account_id?: string;
  account_logged_in?: boolean;
  $app?: { checkout_app_example?: { reward_applied?: boolean } };
};

// The cart of a signed-in shopper's checkout. The token names the account for its 10 minutes; the cart says whether
// the shopper is still signed in.
async function shopperCart(req: SwellRequest): Promise<Cart & { account_id: string }> {
  const { surface, cartId, accountId } = req.swellContext ?? {};
  if (surface !== 'checkout' || !cartId) throw new SwellError('Checkout component calls only', { status: 403 });
  const cart: Cart | '' = accountId ? await req.swell.get(`/carts/${cartId}`) : '';
  if (!cart || !cart.account_logged_in || cart.account_id !== accountId) {
    throw new SwellError('Sign in to get your reward', { status: 401 });
  }
  return cart as Cart & { account_id: string };
}

// At least one order the account placed before
async function returning(req: SwellRequest, accountId: string) {
  const orders = await req.swell.get('/orders', { account_id: accountId, canceled: { $ne: true }, fields: 'id', limit: 1 });
  return orders.count > 0;
}

export async function get(req: SwellRequest) {
  const cart = await shopperCart(req);
  return {
    eligible: await returning(req, cart.account_id),
    applied: Boolean(cart.$app?.checkout_app_example?.reward_applied),
  };
}

export async function post(req: SwellRequest) {
  const cart = await shopperCart(req);
  // Applied once: a second call writes nothing
  if (cart.$app?.checkout_app_example?.reward_applied) return { eligible: true, applied: true };
  if (!(await returning(req, cart.account_id))) {
    throw new SwellError('The reward is for customers with an earlier order', { status: 403 });
  }
  // settings/gifts.json, private: shoppers never see the code
  const code = (await req.swell.settings()).gifts?.reward_coupon;
  if (!code) throw new SwellError("The reward isn't available right now", { status: 409 });

  try {
    // The coupon and the app's mark in one write; the checkout reads the cart again once this call settles
    await req.swell.put(`/carts/${cart.id}`, {
      coupon_code: code,
      $promotions: true,
      ...req.appValues({ reward_applied: true }),
    });
  } catch (error) {
    // A refused code is a field error, such as "Coupon expired"
    const refused = error.body?.coupon_code?.message;
    if (refused) throw new SwellError(`The reward can't be applied: ${refused}`, { status: 422 });
    throw error;
  }
  return { eligible: true, applied: true };
}
