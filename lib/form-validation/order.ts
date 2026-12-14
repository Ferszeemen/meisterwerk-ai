export type OrderFormData = {
  name: string;
  phone: string;
  email: string;
  plz: string;
  location: string;
  description: string;
};

export type OrderFieldErrors = Partial<Record<keyof OrderFormData, string>>;

export const ORDER_VALIDATION = {
  name: {
    min: 2,
    max: 120,
  },

  phone: {
    min: 6,
    max: 40,
  },

  email: {
    max: 254,
  },

  plz: {
    length: 5,
  },

  location: {
    min: 3,
    max: 120,
  },

  description: {
    min: 10,
    max: 5000,
  },
} as const;

export function validateOrderForm(data: OrderFormData): OrderFieldErrors {
  const errors: OrderFieldErrors = {};

  const name = data.name.trim();
  const phone = data.phone.trim();
  const email = data.email.trim();
  const plz = data.plz.trim();
  const location = data.location.trim();
  const description = data.description.trim();

  if (name.length < ORDER_VALIDATION.name.min) {
    errors.name = `Der Name muss mindestens ${ORDER_VALIDATION.name.min} Zeichen lang sein.`;
  } else if (name.length > ORDER_VALIDATION.name.max) {
    errors.name = `Der Name darf maximal ${ORDER_VALIDATION.name.max} Zeichen lang sein.`;
  }

  if (phone.length < ORDER_VALIDATION.phone.min) {
    errors.phone = `Die Telefonnummer muss mindestens ${ORDER_VALIDATION.phone.min} Zeichen lang sein.`;
  } else if (phone.length > ORDER_VALIDATION.phone.max) {
    errors.phone = `Die Telefonnummer darf maximal ${ORDER_VALIDATION.phone.max} Zeichen lang sein.`;
  }

  if (!email) {
    errors.email = "Bitte geben Sie eine E-Mail-Adresse ein.";
  } else if (email.length > ORDER_VALIDATION.email.max) {
    errors.email = `Die E-Mail-Adresse darf maximal ${ORDER_VALIDATION.email.max} Zeichen lang sein.`;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
  }

  if (!new RegExp(`^\\d{${ORDER_VALIDATION.plz.length}}$`).test(plz)) {
    errors.plz = `Die PLZ muss aus genau ${ORDER_VALIDATION.plz.length} Ziffern bestehen.`;
  }

  if (location.length > 0 && location.length < ORDER_VALIDATION.location.min) {
    errors.location = `Der Ort muss mindestens ${ORDER_VALIDATION.location.min} Zeichen lang sein.`;
  } else if (location.length > ORDER_VALIDATION.location.max) {
    errors.location = `Der Ort darf maximal ${ORDER_VALIDATION.location.max} Zeichen lang sein.`;
  }

  if (description.length < ORDER_VALIDATION.description.min) {
    errors.description = `Die Beschreibung muss mindestens ${ORDER_VALIDATION.description.min} Zeichen lang sein.`;
  } else if (description.length > ORDER_VALIDATION.description.max) {
    errors.description = `Die Beschreibung darf maximal ${ORDER_VALIDATION.description.max} Zeichen lang sein.`;
  }

  return errors;
}
