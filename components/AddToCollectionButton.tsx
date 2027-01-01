"use client";
import { useTranslation } from "react-i18next";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Collection } from "@/types/collection.type";
import { collectionApi } from "@/lib/api/collections.api";
import { CreateCollectionDialog } from "@/components/CreateCollectionDialog";
import { FolderPlus, Check } from "lucide-react";
import { toast } from "sonner";

interface AddToCollectionButtonProps {
  productId: string;
}

export function AddToCollectionButton({
  productId,
}: AddToCollectionButtonProps) {
  const { t } = useTranslation();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);

  // Завантаження колекцій при відкритті діалогу
  useEffect(() => {
    if (isDialogOpen) {
      fetchCollections();
    }
  }, [isDialogOpen]);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const userCollections = await collectionApi.getCollections();
      setCollections(userCollections);
    } catch (error) {
      console.error("Error fetching collections:", error);
      toast.error(t("Failed to load collections"));
    } finally {
      setLoading(false);
    }
  };

  const handleCollectionClick = async (collectionId: string) => {
    // TODO: Додати API метод для додавання продукту в колекцію
    try {
      await collectionApi.addToCollection(collectionId, productId);
      setSelectedCollections((prev) => [...prev, collectionId]);
      toast.success(t("Added product to collection"));
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to add product to collection";
      toast.error(errorMessage);
    }
  };

  const handleCreateCollection = () => {
    setIsDialogOpen(false);
    setIsCreateDialogOpen(true);
  };

  const handleCollectionCreated = (newCollection: Collection) => {
    setCollections([...collections, newCollection]);
    setIsCreateDialogOpen(false);
    setIsDialogOpen(true);
    toast.success(t("Collection created successfully"));
  };

  const handleOpenDialog = () => {
    setIsDialogOpen(true);
  };

  return (
    <>
      <Button
        onClick={handleOpenDialog}
        variant="outline"
        size="lg"
        className="px-4 hover:bg-gray-50"
      >
        <FolderPlus className="w-5 h-5 mr-2" />{t("Add to Collection")}</Button>

      {/* Dialog з колекціями */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("Add to Collection")}</DialogTitle>
            <DialogDescription>{t("Choose a collection to add this product to")}</DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {loading ? (
              <div className="text-center py-8 text-gray-500">{t("Loading collections...")}</div>
            ) : collections.length === 0 ? (
              // Якщо колекцій немає
              <div className="text-center py-8">
                <FolderPlus className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{t("No Collections Yet")}</h3>
                <p className="text-gray-500 mb-6">{t("Create your first collection to organize your favorite products")}</p>
                <Button
                  onClick={handleCreateCollection}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <FolderPlus className="w-4 h-4 mr-2" />{t("Create First Collection")}</Button>
              </div>
            ) : (
              // Список колекцій
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {collections.map((collection) => (
                  <button
                    key={collection.id}
                    onClick={() => handleCollectionClick(collection.id)}
                    className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all hover:border-gray-300 ${
                      selectedCollections.includes(collection.id)
                        ? "border-primary bg-gray-50"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          selectedCollections.includes(collection.id)
                            ? "bg-gray-900"
                            : "bg-gray-100"
                        }`}
                      >
                        <FolderPlus
                          className={`w-5 h-5 ${
                            selectedCollections.includes(collection.id)
                              ? "text-white"
                              : "text-gray-600"
                          }`}
                        />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">
                          {collection.name}
                        </p>
                        {collection.isPrivate && (
                          <p className="text-xs text-gray-500">{t("Private")}</p>
                        )}
                      </div>
                    </div>
                    {selectedCollections.includes(collection.id) && (
                      <Check className="w-5 h-5 text-gray-900" />
                    )}
                  </button>
                ))}

                {/* Кнопка створення нової колекції */}
                <button
                  onClick={handleCreateCollection}
                  className="w-full flex items-center gap-3 p-4 rounded-lg border-2 border-dashed border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50 transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                    <FolderPlus className="w-5 h-5 text-gray-600" />
                  </div>
                  <p className="font-medium text-gray-700">{t("Create New Collection")}</p>
                </button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog створення колекції */}
      <CreateCollectionDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onCollectionCreated={handleCollectionCreated}
      />
    </>
  );
}
