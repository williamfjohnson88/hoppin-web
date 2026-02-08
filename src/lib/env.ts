/**
 * Environment variable validation for Hoppin.
 *
 * Validates required env vars at startup and logs feature availability
 * based on which optional vars are configured.
 *
 * Call validateEnv() in the root layout or server-side init.
 */

type EnvCheckResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
  features: Record<string, boolean>;
};

const REQUIRED_ALWAYS = ["DATABASE_URL"] as const;

const REQUIRED_IN_PRODUCTION = [
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
] as const;

// Check if we're in a build environment (Vercel, CI, etc.)
const isBuildTime = !!(process.env.CI || process.env.VERCEL || process.env.BUILDING);

const OPTIONAL_FEATURES: Record<string, { vars: string[]; label: string }> = {
  googleAuth: {
    vars: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    label: "Google OAuth",
  },
  discordAuth: {
    vars: ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET"],
    label: "Discord OAuth",
  },
  email: {
    vars: ["RESEND_API_KEY"],
    label: "Transactional Email (Resend)",
  },
  streaming: {
    vars: ["MUX_TOKEN_ID", "MUX_TOKEN_SECRET"],
    label: "Live Streaming (Mux)",
  },
  storage: {
    vars: ["S3_BUCKET", "S3_REGION", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"],
    label: "File Storage (S3)",
  },
  ads: {
    vars: ["NEXT_PUBLIC_ADSENSE_PUB_ID"],
    label: "Google AdSense",
  },
};

function checkEnvVar(name: string): boolean {
  const val = process.env[name];
  return val !== undefined && val !== "" && val !== '""' && val !== "''";
}

export function validateEnv(): EnvCheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const features: Record<string, boolean> = {};
  const isProd = process.env.NODE_ENV === "production";

  // --- Required always ---
  for (const key of REQUIRED_ALWAYS) {
    if (!checkEnvVar(key)) {
      errors.push(`Missing required environment variable: ${key}`);
    }
  }

  // --- Required in production ---
  if (isProd) {
    for (const key of REQUIRED_IN_PRODUCTION) {
      if (!checkEnvVar(key)) {
        errors.push(`Missing production-required environment variable: ${key}`);
      }
    }

    // Warn about insecure secrets
    if (
      process.env.NEXTAUTH_SECRET &&
      process.env.NEXTAUTH_SECRET.includes("dev-secret")
    ) {
      warnings.push(
        "NEXTAUTH_SECRET contains 'dev-secret' — use a strong random secret in production"
      );
    }
  }

  // --- Optional feature checks ---
  for (const [featureKey, { vars, label }] of Object.entries(OPTIONAL_FEATURES)) {
    const allPresent = vars.every(checkEnvVar);
    const somePresent = vars.some(checkEnvVar);

    features[featureKey] = allPresent;

    if (somePresent && !allPresent) {
      const missing = vars.filter((v) => !checkEnvVar(v));
      warnings.push(
        `${label}: partially configured. Missing: ${missing.join(", ")}`
      );
    }
  }

  // --- Log results ---
  const prefix = "[Hoppin Env]";

  if (errors.length > 0) {
    console.error(`${prefix} Environment validation failed:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    // Only throw at runtime in production, not during build
    if (isProd && !isBuildTime) {
      throw new Error(
        `Environment validation failed with ${errors.length} error(s). See logs above.`
      );
    }
  }

  if (warnings.length > 0) {
    for (const warn of warnings) {
      console.warn(`${prefix} ${warn}`);
    }
  }

  // Log feature availability
  const enabledFeatures = Object.entries(features)
    .filter(([, enabled]) => enabled)
    .map(([key]) => OPTIONAL_FEATURES[key]?.label ?? key);

  const disabledFeatures = Object.entries(features)
    .filter(([, enabled]) => !enabled)
    .map(([key]) => OPTIONAL_FEATURES[key]?.label ?? key);

  if (enabledFeatures.length > 0) {
    console.info(`${prefix} Enabled features: ${enabledFeatures.join(", ")}`);
  }

  if (disabledFeatures.length > 0) {
    console.info(
      `${prefix} Disabled features (missing env vars): ${disabledFeatures.join(", ")}`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    features,
  };
}

/**
 * Quick check if a specific feature is available.
 * Does not log or throw, just returns a boolean.
 */
export function isFeatureEnabled(feature: keyof typeof OPTIONAL_FEATURES): boolean {
  const config = OPTIONAL_FEATURES[feature];
  if (!config) return false;
  return config.vars.every(checkEnvVar);
}
