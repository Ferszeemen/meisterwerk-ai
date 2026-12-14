export function parseOptionalAmount(value: unknown):
  | {
      ok: true;
      value: number | null;
    }
  | {
      ok: false;
    } {
  if (value === null || value === undefined || value === "") {
    return {
      ok: true,
      value: null,
    };
  }

  const number =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : NaN;

  if (!Number.isSafeInteger(number) || number < 0 || number > 10_000_000) {
    return {
      ok: false,
    };
  }

  return {
    ok: true,
    value: number,
  };
}

export function parseRequiredText(
  value: unknown,
  maxLength: number,
):
  | {
      ok: true;
      value: string;
    }
  | {
      ok: false;
    } {
  if (typeof value !== "string") {
    return {
      ok: false,
    };
  }

  const normalized = value.trim();

  if (normalized.length === 0 || normalized.length > maxLength) {
    return {
      ok: false,
    };
  }

  return {
    ok: true,
    value: normalized,
  };
}

export function parseText(
  value: unknown,
  maxLength: number,
):
  | {
      ok: true;
      value: string;
    }
  | {
      ok: false;
    } {
  if (typeof value !== "string") {
    return {
      ok: false,
    };
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    return {
      ok: false,
    };
  }

  return {
    ok: true,
    value: normalized,
  };
}

export function parseOptionalText(
  value: unknown,
  maxLength: number,
):
  | {
      ok: true;
      value: string | null;
    }
  | {
      ok: false;
    } {
  if (value === null || value === undefined || value === "") {
    return {
      ok: true,
      value: null,
    };
  }

  if (typeof value !== "string") {
    return {
      ok: false,
    };
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    return {
      ok: false,
    };
  }

  return {
    ok: true,
    value: normalized.length > 0 ? normalized : null,
  };
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
