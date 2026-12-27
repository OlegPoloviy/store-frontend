"use client";
import { useTranslation } from "react-i18next";

import { useState } from "react";
import { Button } from "../ui/button";
import { Headphones } from "lucide-react";
import { ChatModal } from "./ChatModal";

interface OpenChatButtonProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function OpenChatButton({ open, onOpenChange }: OpenChatButtonProps) {
  const { t } = useTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setIsOpen = onOpenChange ?? setInternalOpen;

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        aria-label={t("Customer support")}
        title={t("Customer support")}
        size="icon"
        className="rounded-full bg-stone-950 text-white hover:bg-stone-800"
      >
        <Headphones />
      </Button>
      <ChatModal open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
