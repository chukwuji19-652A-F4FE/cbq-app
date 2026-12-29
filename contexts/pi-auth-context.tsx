"use client";

import React, {
createContext,
useContext,
useState,
useEffect,
type ReactNode,
} from "react";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";
import { pi, type PiUser } from "@/lib/pi";
import type {
Product,
SDKLiteInstance,
UserPurchaseBalance,
} from "@/lib/sdklite-types";

const COMMUNICATION_REQUEST_TYPE = "@pi:app:sdk:communication_information_request";

function isInIframe(): boolean {
try {
return window.self !== window.top;
} catch (error) {
if (
  error instanceof DOMException &&
  (error.name === "SecurityError" ||
    error.code === DOMException.SECURITY_ERR ||
    error.code === 18)
) {
  return true;
}
if (error instanceof Error && /Permission denied/i.test(error.message)) {
  return true;
}
throw error;
}
}

function parseJsonSafely(value: any): any {
if (typeof value === "string") {
try {
  return JSON.parse(value);
} catch {
  return null;
}
}
return typeof value === "object" && value !== null ? value : null;
}

function requestParentCredentials(): Promise<{ accessToken: string; appId: string | null } | null> {
if (!isInIframe()) {
return Promise.resolve(null);
}

const requestId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const timeoutMs = 1500;

return new Promise((resolve) => {
let timeoutId: ReturnType<typeof setTimeout> | null = null;

const cleanup = (listener: (event: MessageEvent) => void) => {
  window.removeEventListener("message", listener);
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
  }
};

const messageListener = (event: MessageEvent) => {
  if (event.source !== window.parent) return;
  const data = parseJsonSafely(event.data);
  if (!data || data.type !== COMMUNICATION_REQUEST_TYPE || data.id !== requestId) {
    return;
  }
  cleanup(messageListener);
  const payload =
    typeof data.payload === "object" && data.payload !== null ? data.payload : {};
  const accessToken =
    typeof payload.accessToken === "string" ? payload.accessToken : null;
  const appId = typeof payload.appId === "string" ? payload.appId : null;
  resolve(accessToken ? { accessToken, appId } : null);
};

timeoutId = setTimeout(() => {
  cleanup(messageListener);
  resolve(null);
}, timeoutMs);

window.addEventListener("message", messageListener);
window.parent.postMessage(
  JSON.stringify({ type: COMMUNICATION_REQUEST_TYPE, id: requestId }),
  "*"
);
});
}

interface PiAuthContextType {
isAuthenticated: boolean;
isGuest: boolean;
authMessage: string;
hasError: boolean;
user: PiUser | null;
sdk: SDKLiteInstance | null;
products: Product[] | null;
restoredPurchases: UserPurchaseBalance[] | null;
reinitialize: () => Promise<void>;
continueAsGuest: () => void;
}

const PiAuthContext = createContext<PiAuthContextType | undefined>(undefined);

const loadPiSDK = (): Promise<void> =>
new Promise((resolve, reject) => {
if (typeof window.Pi !== "undefined") {
  resolve();
  return;
}
if (!PI_NETWORK_CONFIG.SDK_URL) {
  reject(new Error("SDK URL is not set"));
  return;
}
const script = document.createElement("script");
script.src = PI_NETWORK_CONFIG.SDK_URL;
script.async = true;
script.onload = () => resolve();
script.onerror = () => reject(new Error("Failed to load Pi SDK script"));
document.head.appendChild(script);
});

const loadSDKLite = (): Promise<void> =>
new Promise((resolve, reject) => {
if (typeof window.SDKLite !== "undefined") {
  resolve();
  return;
}
if (!PI_NETWORK_CONFIG.SDK_LITE_URL) {
  reject(new Error("SDKLite URL is not set"));
  return;
}
const script = document.createElement("script");
script.src = PI_NETWORK_CONFIG.SDK_LITE_URL;
script.async = true;
script.onload = () => resolve();
script.onerror = () => reject(new Error("Failed to load SDKLite script"));
document.head.appendChild(script);
});

export function PiAuthProvider({ children }: { children: ReactNode }) {
const [isAuthenticated, setIsAuthenticated] = useState(false);
const [isGuest, setIsGuest] = useState(false);
const [authMessage, setAuthMessage] = useState("Initializing Pi Network...");
const [hasError, setHasError] = useState(false);
const [sdk, setSdk] = useState<SDKLiteInstance | null>(null);
const [products, setProducts] = useState<Product[] | null>(null);
const [restoredPurchases, setRestoredPurchases] = useState<
UserPurchaseBalance[] | null
>(null);
const [user, setUser] = useState<PiUser | null>(null);

const continueAsGuest = () => {
setIsGuest(true); setIsAuthenticated(true);
setHasError(false);
setAuthMessage("Continuing in preview mode");
};

const initialize = async () => {
pi.auth.reset();
setUser(null);
setIsGuest(false);
setHasError(false);
setRestoredPurchases(null);

try {
  const parentCredentials = await requestParentCredentials();
  if (parentCredentials) {
    setIsAuthenticated(true);
    return;
  }

  setAuthMessage("Loading Pi SDK...");
  await loadPiSDK();

  setAuthMessage("Initializing Pi Network...");
  await window.Pi.init({
    version: "2.0",
    sandbox: PI_NETWORK_CONFIG.SANDBOX,
  });

  setAuthMessage("Logging in...");
  const piUser = await pi.auth.login();
  setUser(piUser);
  setIsAuthenticated(true);

  try {
    setAuthMessage("Loading SDKLite...");
    await loadSDKLite();
    const sdkLite = await window.SDKLite.init();
    const success = await sdkLite.login();
    if (success) {
      setSdk(sdkLite);
      try {
        const { products: loadedProducts } = await sdkLite.state.products();
        setProducts(loadedProducts);
      } catch {
        setProducts([]);
      }
      try {
        const { purchases } = await sdkLite.state.restore();
        setRestoredPurchases(purchases);
      } catch {
        setRestoredPurchases([]);
      }
    }
  } catch (sdkErr) {
    console.warn("[PiAuth] SDKLite unavailable on standalone host:", sdkErr);
    setProducts([]);
    setRestoredPurchases([]);
  }
} catch (err) {
  console.error("Pi authentication failed:", err);
  setHasError(true);
  setAuthMessage(
    err instanceof Error
      ? err.message
      : "Authentication failed. Please try again."
  );
}
};

useEffect(() => {
initialize();
}, []);

return (
<PiAuthContext.Provider
  value={{
    isAuthenticated,
    isGuest,
    authMessage,
    hasError,
    user,
    sdk,
    products,
    restoredPurchases,
    reinitialize: initialize,
    continueAsGuest,
  }}
>
  {children}
</PiAuthContext.Provider>
);
}

export function usePiAuth() {
const context = useContext(PiAuthContext);
if (context === undefined) {
throw new Error("usePiAuth must be used within a PiAuthProvider");
}
return context;
}
