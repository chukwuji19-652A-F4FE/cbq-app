"use client";

import { useState } from "react";
import { Heart, Check } from "lucide-react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { PRODUCT_CONFIG } from "@/lib/product-config";

type Status = "idle" | "buying" | "success" | "error";

export function PurchaseButton() {
  const auth = usePiAuth();
  const sdk = auth?.sdk ?? null;
  const products = auth?.products ?? [];
  const product = products.find(
    (p) => p.id === PRODUCT_CONFIG.PRODUCT_6b0f6c4e07b5f63cbc42787c,
  );
  const quantity =
    auth?.restoredPurchases?.find((p) => p.productId === product?.slug)
      ?.quantity ?? 0;

  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const owned = status === "success" || quantity > 0;
  const disabled = !sdk || !product || status === "buying";

  async function handleBuy() {
    if (!sdk || !product) return;
    setStatus("buying");
    setMessage("");
    try {
      const result = await sdk.makePurchase(product.slug);
      if (result.ok) {
        setStatus("success");
        setMessage("Thank you for supporting CBQ!");
      } else {
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      }
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setStatus("error");
      setMessage(
        code === "purchase_cancelled"
          ? "No worries, the purchase was cancelled."
          : code === "product_not_found"
            ? "This item is not available right now."
            : "Something went wrong. Please try again.",
      );
    }
  }

  return (
    <section
      aria-label="Support CBQ"
      className="flex flex-col items-center gap-2 pb-6"
    >
      <button
        type="button"
        onClick={handleBuy}
        disabled={disabled || owned}
        className="chunky face-sunshine flex w-full items-center justify-center gap-3 rounded-[2rem] px-6 py-4 disabled:opacity-70"
      >
        {owned ? (
          <Check size={28} strokeWidth={3} aria-hidden="true" />
        ) : (
          <Heart size={28} strokeWidth={2.5} aria-hidden="true" />
        )}
        <span className="font-display text-xl font-bold leading-tight">
          {owned
            ? "Thanks for your support!"
            : status === "buying"
              ? "Opening payment..."
              : product
                ? `${product.name} - ${product.price_in_pi} Pi`
                : "Support CBQ"}
        </span>
      </button>
      {!product && (
        <p className="text-sm text-muted-foreground" role="status">
          Support is not available right now.
        </p>
      )}
      {message && (
        <p
          role="status"
          className="text-pretty text-center text-base font-semibold"
        >
          {message}
        </p>
      )}
    </section>
  );
}
