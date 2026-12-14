export const ADMIN_ORDER_VALIDATION = {
  customerName: {
    max: 200,
  },
  customerEmail: {
    max: 320,
  },
  customerPhone: {
    max: 100,
  },
  customerPlz: {
    max: 20,
  },
  customerLocation: {
    max: 200,
  },
  subject: {
    max: 300,
  },
  description: {
    max: 20_000,
  },
  adminNotes: {
    max: 20_000,
  },
} as const;

export const ADMIN_ORDER_STATUSES = [
  "in_progress",
  "in_execution",
  "completed",
] as const;

export type AdminOrderStatus = (typeof ADMIN_ORDER_STATUSES)[number];

export type AdminOrderFormData = {
  status: string;

  manualEstimateMin: string;
  manualEstimateMax: string;

  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerPlz: string;
  customerLocation: string;

  subject: string;
  description: string;

  adminNotes: string;
};

export type AdminOrderFieldErrors = Partial<
  Record<keyof AdminOrderFormData, string>
>;

export function validateAdminOrderForm(
  data: AdminOrderFormData,
): AdminOrderFieldErrors {
  const errors: AdminOrderFieldErrors = {};

  const customerName = data.customerName.trim();
  const customerEmail = data.customerEmail.trim();
  const customerPhone = data.customerPhone.trim();
  const customerPlz = data.customerPlz.trim();
  const customerLocation = data.customerLocation.trim();

  const subject = data.subject.trim();
  const description = data.description.trim();
  const adminNotes = data.adminNotes.trim();

  if (!ADMIN_ORDER_STATUSES.includes(data.status as AdminOrderStatus)) {
    errors.status = "Ungültiger Auftragsstatus.";
  }

  const min = parseOptionalAmount(data.manualEstimateMin);

  const max = parseOptionalAmount(data.manualEstimateMax);

  if (min === undefined) {
    errors.manualEstimateMin = "Bitte geben Sie einen gültigen Betrag ein.";
  }

  if (max === undefined) {
    errors.manualEstimateMax = "Bitte geben Sie einen gültigen Betrag ein.";
  }

  if (
    min !== undefined &&
    max !== undefined &&
    min !== null &&
    max !== null &&
    min > max
  ) {
    errors.manualEstimateMin =
      "Der Mindestbetrag darf nicht größer als der Höchstbetrag sein.";
  }

  if (!customerName) {
    errors.customerName = "Bitte geben Sie einen Namen ein.";
  } else if (customerName.length > ADMIN_ORDER_VALIDATION.customerName.max) {
    errors.customerName = `Der Name darf maximal ${ADMIN_ORDER_VALIDATION.customerName.max} Zeichen lang sein.`;
  }

  if (customerEmail.length > ADMIN_ORDER_VALIDATION.customerEmail.max) {
    errors.customerEmail = `Die E-Mail-Adresse darf maximal ${ADMIN_ORDER_VALIDATION.customerEmail.max} Zeichen lang sein.`;
  } else if (customerEmail && !isValidEmail(customerEmail)) {
    errors.customerEmail = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
  }

  if (customerPhone.length > ADMIN_ORDER_VALIDATION.customerPhone.max) {
    errors.customerPhone = `Die Telefonnummer darf maximal ${ADMIN_ORDER_VALIDATION.customerPhone.max} Zeichen lang sein.`;
  }

  if (customerPlz.length > ADMIN_ORDER_VALIDATION.customerPlz.max) {
    errors.customerPlz = `Die PLZ darf maximal ${ADMIN_ORDER_VALIDATION.customerPlz.max} Zeichen lang sein.`;
  }

  if (customerLocation.length > ADMIN_ORDER_VALIDATION.customerLocation.max) {
    errors.customerLocation = `Der Ort darf maximal ${ADMIN_ORDER_VALIDATION.customerLocation.max} Zeichen lang sein.`;
  }

  if (subject.length > ADMIN_ORDER_VALIDATION.subject.max) {
    errors.subject = `Der Betreff darf maximal ${ADMIN_ORDER_VALIDATION.subject.max} Zeichen lang sein.`;
  }

  if (description.length > ADMIN_ORDER_VALIDATION.description.max) {
    errors.description = `Die Beschreibung darf maximal ${ADMIN_ORDER_VALIDATION.description.max} Zeichen lang sein.`;
  }

  if (adminNotes.length > ADMIN_ORDER_VALIDATION.adminNotes.max) {
    errors.adminNotes = `Die internen Notizen dürfen maximal ${ADMIN_ORDER_VALIDATION.adminNotes.max} Zeichen lang sein.`;
  }

  return errors;
}

function parseOptionalAmount(value: string): number | null | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (!/^\d+$/.test(trimmed)) {
    return undefined;
  }

  const parsed = Number(trimmed);

  if (!Number.isSafeInteger(parsed)) {
    return undefined;
  }

  return parsed;
}
function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
