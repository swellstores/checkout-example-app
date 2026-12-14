# Checkout Example App

Gift delivery: an example of Checkout V2 components and extensions

An example Swell app that adds gift delivery to Swell's Checkout V2: a scheduled delivery option with a date and time, a gift message, a greeting card offer, gift receipts on items and a reward for returning customers. Use it as a reference for checkout components, a shipping extension, and the app functions and cart fields they work with.

## Install

Requires the [Swell CLI](https://developers.swell.is/apps/cli) and a Swell store on Checkout V2.

```bash
npm install -g @swell/cli
swell login

git clone https://github.com/swellstores/checkout-example-app.git
cd checkout-example-app
npm install

swell app push
```

`swell app push` installs the app in the store's test environment.

## Usage

1. In the dashboard, open **Online Store > Checkout** and choose **Customize**.
2. In the editor's **Apps** tab, place the app's components with **Add component**, set each one's settings, and choose **Publish**.
3. In **Manage apps**, open **Checkout App Example** and its **Settings** tab, and set the delivery prices, the greeting card's product tag and the reward coupon code.

The greeting card offer needs an active product tagged `greeting-card`, and the reward needs a coupon in the store. After a change to the code, check and push it again:

```bash
npm run typecheck
swell app push
```

## What's inside

| Component | Targets | What it shows |
|---|---|---|
| `DeliverySlot` | `checkout.delivery.methods`, inside the app's Scheduled delivery option | A date and a time of day. The delivery step waits until both are chosen |
| `FreeDeliveryBar` | `checkout.summary.*` | How much more the cart needs for free scheduled delivery |
| `GiftMessage` | `checkout.contact.*`, `checkout.delivery.*` | A message for the greeting card |
| `GreetingCard` | `checkout.summary.*`, `checkout.payment.*` | The first active product with a tag, to add to the cart or remove |
| `GiftToggle` | `checkout.summary.items`, `checkout.confirmation.items` | A gift receipt mark on each item, except the add-ons such as the greeting card |
| `ReturningReward` | `checkout.contact.*`, `checkout.summary.*` | A coupon for a signed-in shopper with an earlier order |
| `DeliverySummary` | `checkout.confirmation.*` | The chosen delivery day, time and message on the order page |

| Function | Called by | What it does |
|---|---|---|
| `delivery-rates.ts` | the `gift-delivery` shipping extension, on `after:order.shipping` | Adds Scheduled delivery, priced by the time of day and free from a subtotal, and Express courier |
| `greeting-card.ts` | `GreetingCard` | Answers the first active product with a tag, priced in the cart's currency |
| `gift-addons.ts` | `GiftToggle` | Answers the ids of the products with some tags |
| `reward.ts` | `ReturningReward` | Answers whether the shopper gets the reward, and applies its coupon to the cart |

`models/carts.json` adds the app's cart fields, which `models/orders.json` keeps on the order. `settings/gift-delivery.json` holds the delivery prices, and its public ones reach the components; `settings/gifts.json` holds the greeting card's tag and the private reward coupon code.

## How it works

- A component's `config` names its `targets`, the places of the checkout it can take, and its `settings`, which the merchant sets for each placement in the editor. `DeliverySlot` also names the `gift-delivery` extension, so it shows inside the delivery option that extension rates.
- A component writes the app's cart fields with `setValue`, and `setValidity` holds the checkout's step until the value is complete.
- A component calls the app's functions at `/functions/checkout_example/<name>` with the `fetch` it receives, which carries the component's token. A function reads the shopper's checkout from `req.swellContext`.
- Every `.tsx` file directly in `components/` is a component. Code they share lives in `components/lib/`.

## Documentation

- [Swell Apps overview](https://developers.swell.is/apps/overview)
- [UI components](https://developers.swell.is/apps/components)
- [Extensions](https://developers.swell.is/apps/extensions)
- [Functions](https://developers.swell.is/apps/functions)
- [Settings](https://developers.swell.is/apps/settings)

## Contributing

Questions and bug reports go to the [issues](https://github.com/swellstores/checkout-example-app/issues). Pull requests are welcome: describe the change and how you tested it on a test store, with `npm run typecheck` passing.

## License

MIT © Swell Commerce Corp. See [LICENSE](LICENSE).
