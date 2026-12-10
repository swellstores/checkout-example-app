export const config: SwellConfig = {
  extension: 'gift-delivery',
  description: "Rates scheduled delivery by the shopper's slot, and express courier",
  model: { events: ['after:order.shipping'], fields: ['shipment_rating'] },
};

type Service = { id: string; name: string; price: number };

// Prefixed with the app's name, so they never meet a store's own service ids such as `express`
const OURS = ['gift_scheduled', 'gift_express'];

export default async function (req: SwellRequest) {
  // req.data holds only the changed fields; the rest of the cart is in $record
  const cart = { ...req.data.$record, ...req.data };
  // The app's own cart field, set by components/DeliverySlot.tsx; a change of it rates the cart again. Merged field by
  // field: a write of another app field, such as the gift message, brings a $app that holds only that field
  const slot = {
    ...req.data.$record?.$app?.checkout_app_example,
    ...req.data.$app?.checkout_app_example,
  }.delivery_slot;
  // settings/gift-delivery.json; the defaults stand in for values the merchant has not saved
  const prices = (await req.swell.settings())['gift-delivery'] ?? {};

  const free = (cart.sub_total ?? 0) >= (prices.free_delivery_threshold ?? 50);
  const surcharge = slot === 'evening' ? (prices.evening_surcharge ?? 5) : 0;
  const scheduled = free ? 0 : (prices.scheduled_price ?? 8) + surcharge;

  // Keep the other services; ours replace any of the same id, so the chosen id names one service
  const services = ((cart.shipment_rating?.services ?? []) as Service[]).filter((service) => !OURS.includes(service.id));

  return {
    shipment_rating: {
      services: [
        ...services,
        { id: 'gift_scheduled', name: 'Scheduled delivery', price: scheduled },
        { id: 'gift_express', name: 'Express courier', price: prices.express_price ?? 15 },
      ],
    },
  };
}
