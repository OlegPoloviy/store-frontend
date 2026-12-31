import type { Product } from "@/types/product.type";
import { productDescriptionText } from "@/lib/util/productDescription";
import { searchFields } from "./productSearch";

export function productFields(product: Product) {
  return searchFields(
    product.title,
    [product.sku, product.uniqueIdentifier, product.mpn, product.gtin].filter(Boolean).join(" "),
    [product.category?.name, product.primaryMaterial, product.material, product.color, product.brand].filter(Boolean).join(" "),
    productDescriptionText(product.description),
  );
}
