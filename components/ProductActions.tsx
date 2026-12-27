"use client";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { productsApi } from "@/lib/api/productApi";
import { cartApi } from "@/lib/api/cart.api";
import { CopyButton } from "@/components/CopyButton";
import { AddToCollectionButton } from "@/components/AddToCollectionButton";
import { useState } from "react";

interface ProductActionsProps {
  productId: string;
  outOfStock?: boolean;
  initialIsFavorite?: boolean;
}

export function ProductActions({
  productId,
  outOfStock = false,
  initialIsFavorite = false,
}: ProductActionsProps) {
  const { t } = useTranslation();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddToCart = async () => {
    try {
      const body = { productId, quantity: 1 };
      const result = await cartApi.addToCart(body);
      console.log(result);
      window.dispatchEvent(new Event("cart:updated"));
      toast.success(t("Added to cart"));
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error(t("Failed to add to cart"));
    }
  };

  const handleFavoriteToggle = async () => {
    if (isLoading) return;

    setIsLoading(true);
    const previousState = isFavorite;

    // Оптимістичне оновлення UI
    setIsFavorite(!isFavorite);

    try {
      if (isFavorite) {
        await productsApi.removeFromFavorites(productId);
        toast.success(t("Removed from favorites"));
      } else {
        await productsApi.addToFavorite(productId);
        toast.success(t("Added to favorites"));
      }
    } catch (error) {
      // Відкат при помилці
      setIsFavorite(previousState);
      console.error("Error toggling favorite:", error);
      toast.error(
        previousState
          ? "Failed to remove from favorites"
          : "Failed to add to favorites"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Primary Actions */}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={outOfStock}
          onClick={handleAddToCart}
          size="lg"
          className="min-w-0 flex-1 px-2 sm:px-5"
        >{t("Add to Cart")}</Button>
        <Button
          onClick={handleFavoriteToggle}
          variant="outline"
          size="lg"
          className={`size-10 px-0 transition-colors ${
            isFavorite
              ? "bg-red-50 border-red-300 hover:bg-red-100"
              : "hover:bg-gray-50"
          }`}
          disabled={isLoading}
        >
          <Heart
            className={`w-5 h-5 transition-all ${
              isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
          />
        </Button>
        <CopyButton />
      </div>

      {/* Secondary Actions */}
      <div className="flex flex-wrap gap-2">
        <AddToCollectionButton productId={productId} />
      </div>
    </div>
  );
}
