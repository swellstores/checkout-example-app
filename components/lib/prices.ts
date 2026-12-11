// settings/gift-delivery.json as functions/delivery-rates.ts prices with it: its defaults stand in for the values the
// merchant has not saved, so the components and the rates agree
export function giftDeliveryPrices(settings: Readonly<Record<string, unknown>>) {
  const saved = (settings['gift-delivery'] ?? {}) as { free_delivery_threshold?: number; evening_surcharge?: number };
  return {
    freeFrom: saved.free_delivery_threshold ?? 50,
    eveningSurcharge: saved.evening_surcharge ?? 5,
  };
}
