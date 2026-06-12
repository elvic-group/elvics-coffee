export type CountryCode = "CD" | "NO";

export interface CountryConfig {
  code: CountryCode;
  name: string;
  currency: string;
  currencySymbol: string;
  locale: string;
  paymentMethods: PaymentMethod[];
  taxRate: number;
  coordinates: { lat: number; lng: number };
}

export type PaymentMethod = "pawapay" | "stripe" | "vipps";

export const COUNTRY_CONFIGS: Record<CountryCode, CountryConfig> = {
  CD: {
    code: "CD",
    name: "DR Congo",
    currency: "CDF",
    currencySymbol: "FC",
    locale: "fr-CD",
    paymentMethods: ["pawapay"],
    taxRate: 0.16,
    coordinates: { lat: -4.325, lng: 15.322 },
  },
  NO: {
    code: "NO",
    name: "Norway",
    currency: "NOK",
    currencySymbol: "kr",
    locale: "nb-NO",
    paymentMethods: ["stripe", "vipps"],
    taxRate: 0.25,
    coordinates: { lat: 59.9139, lng: 10.7522 },
  },
};

export function getCountryConfig(country: CountryCode): CountryConfig {
  return COUNTRY_CONFIGS[country];
}

export function formatPrice(amount: number, country: CountryCode): string {
  const config = getCountryConfig(country);
  const formatted = new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return formatted;
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "pawapay":
      return "Airtel Money / Orange Money (PawaPay)";
    case "stripe":
      return "Bankkort (Stripe)";
    case "vipps":
      return "Vipps";
  }
}