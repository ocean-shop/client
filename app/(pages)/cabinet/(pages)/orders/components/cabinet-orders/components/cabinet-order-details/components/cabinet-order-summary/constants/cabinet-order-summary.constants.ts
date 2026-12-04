export const CABINET_ORDER_SUMMARY_GOODS_LABEL = (quantity: number) => `Товари (${quantity})`;
export const CABINET_ORDER_SUMMARY_DISCOUNT_LABEL = "Знижка";
export const CABINET_ORDER_SUMMARY_DISCOUNT_PREFIX = "−";
export const CABINET_ORDER_SUMMARY_COUPON_LABEL = (code: string) => `Промокод ${code}`;
export const CABINET_ORDER_SUMMARY_DELIVERY_LABEL = "Доставка";
/** Orders priced by the backend carry no delivery amount, so the carrier's tariff is named instead. */
export const CABINET_ORDER_SUMMARY_DELIVERY_CARRIER_RATES_LABEL = "За тарифами перевізника";
export const CABINET_ORDER_SUMMARY_TOTAL_LABEL = "Разом";
export const CABINET_ORDER_SUMMARY_REPEAT_LABEL = "Повторити замовлення";
