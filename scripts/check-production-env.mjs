const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "N8N_WEBHOOK_URL",
  "N8N_WEBHOOK_SECRET",
  "INTERNAL_API_SECRET",
  "OWNER_AUTH_USER_ID",
  "DEMO_IP_HASH_SECRET",
  "DEMO_TRUSTED_IP_HEADER",
  "APP_ORIGIN",
];

const missing = required.filter((key) => !process.env[key]?.trim());
if (missing.length) {
  console.error("Required production environment variables are missing:", missing.join(", "));
  process.exitCode = 1;
} else {
  for (const key of ["APP_ORIGIN", "N8N_WEBHOOK_URL", "NEXT_PUBLIC_SUPABASE_URL"]) {
    try {
      const url = new URL(process.env[key]);
      if (url.protocol !== "https:") throw new Error("HTTPS required");
    } catch {
      console.error(`Invalid production HTTPS URL: ${key}`);
      process.exitCode = 1;
    }
  }
  for (const key of ["DEMO_IP_HASH_SECRET", "INTERNAL_API_SECRET", "N8N_WEBHOOK_SECRET"]) {
    if (process.env[key].length < 32) {
      console.error(`Production secret must be at least 32 characters: ${key}`);
      process.exitCode = 1;
    }
  }

  if (!/^[a-z0-9-]+$/i.test(process.env.DEMO_TRUSTED_IP_HEADER)) {
    console.error("Invalid DEMO_TRUSTED_IP_HEADER name.");
    process.exitCode = 1;
  }

  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(process.env.OWNER_AUTH_USER_ID)) {
    console.error("Invalid OWNER_AUTH_USER_ID UUID.");
    process.exitCode = 1;
  }

  if (!process.exitCode) console.log("Production environment check passed.");
}

