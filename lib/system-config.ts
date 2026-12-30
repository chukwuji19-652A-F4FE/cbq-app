export const PI_NETWORK_CONFIG = {
  SDK_URL: "https://sdk.minepi.com/pi-sdk.js",
  SDK_LITE_URL: "https://pi-apps.github.io/pi-sdk-lite/build/production/sdklite.js",
  BACKEND_URL: process.env.NEXT_PUBLIC_PI_BACKEND_URL || "https://cbq-app.onrender.com",
  SANDBOX: false,
} as const;
