import {
  getServerApiErrorMessage,
  httpClientServer,
} from "./httpClient.server";
import { Product } from "@/types/product.type";

export const productsApiServer = {
  getAll: async (): Promise<Product[]> => {
    try {
      const response = await httpClientServer.get("/products");

      return response.data;
    } catch (error) {
      console.error(
        "Error fetching products on server:",
        getServerApiErrorMessage(error)
      );
      return [];
    }
  },

  getLatest: async (limit = 10): Promise<Product[]> => {
    try {
      const response = await httpClientServer.get("/products/latest", {
        params: { limit },
      });

      return response.data;
    } catch (error) {
      console.error(
        "Error fetching latest products on server:",
        getServerApiErrorMessage(error)
      );
      return [];
    }
  },

  getById: async (id: string): Promise<Product> => {
    const response = await httpClientServer.get(`/products/id/${id}`);
    return response.data;
  },

  getByCategory: async (category: string): Promise<Product[]> => {
    const response = await httpClientServer.get(
      `/products/category/${encodeURIComponent(category)}`
    );
    return response.data;
  },

  addToFavorite: async (productId: string): Promise<Product> => {
    const response = await httpClientServer.post("/favorites", {
      productId,
    });
    return response.data;
  },

  removeFromFavorites: async (productId: string): Promise<Product> => {
    const response = await httpClientServer.delete("/favorites", {
      data: { productId },
    });
    return response.data;
  },

  checkIfFavorite: async (productId: string): Promise<boolean> => {
    try {
      const response = await httpClientServer.get(`/favorites/${productId}`);
      return response.data.isFavorite;
    } catch (error) {
      return false;
    }
  },

  deleteProduct: async (productId: string): Promise<void> => {
    try {
      await httpClientServer.delete(`products/${productId}`);
    } catch (error) {
      console.error(error);
    }
  },
};
