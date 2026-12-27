"use client";
import { useTranslation } from "react-i18next";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutGrid, CircuitBoard } from "lucide-react";

interface ViewToggleProps {
  view: "list" | "moodboard";
  onViewChange: (view: "list" | "moodboard") => void;
}

export function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  const { t } = useTranslation();
  return (
    <Tabs
      value={view}
      onValueChange={(value) => onViewChange(value as "list" | "moodboard")}
      className="w-fit max-w-full"
    >
      <TabsList className="max-w-full bg-white border border-gray-200 h-auto p-1 rounded-lg gap-1">
        {/* --- Кнопка "Список" --- */}
        <TabsTrigger
          value="list"
          className="
            flex items-center gap-2 whitespace-normal px-2 sm:px-4 py-2 rounded-md transition-all
            data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white data-[state=active]:shadow-none
            text-gray-500 hover:text-gray-900
          "
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{t("List")}</span>
        </TabsTrigger>

        {/* --- Кнопка "Мудборд" --- */}
        <TabsTrigger
          value="moodboard"
          className="
            flex items-center gap-2 whitespace-normal px-2 sm:px-4 py-2 rounded-md transition-all
            data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white data-[state=active]:shadow-none
            text-gray-500 hover:text-gray-900
          "
        >
          <CircuitBoard className="w-4 h-4" />
          <span>{t("Moodboard")}</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
