"use client";
import { useTranslation } from "react-i18next";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ImageFormat } from "@/lib/util/exportToImage";
import { FileImage, Download } from "lucide-react";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (format: ImageFormat, filename: string, quality: number) => void;
  loading?: boolean;
}

export function ExportDialog({
  open,
  onOpenChange,
  onExport,
  loading = false,
}: ExportDialogProps) {
  const { t } = useTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ImageFormat>("png");
  const [filename, setFilename] = useState("my-moodboard");
  const [quality, setQuality] = useState(90);

  const handleExport = () => {
    onExport(selectedFormat, filename, quality / 100);
  };

  const formats: { value: ImageFormat; label: string; description: string }[] =
    [
      {
        value: "png",
        label: "PNG",
        description: "High quality with your selected scene",
      },
      {
        value: "jpg",
        label: "JPG",
        description: "Good quality",
      },
      {
        value: "webp",
        label: "WebP",
        description: "Modern format",
      },
    ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[111] sm:max-w-[500px]" overlayClassName="z-[110]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileImage className="w-5 h-5" />{t("Export Moodboard")}</DialogTitle>
          <DialogDescription>{t("Choose format and settings for your moodboard export")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Filename Input */}
          <div className="space-y-2">
            <Label htmlFor="filename">{t("File Name")}</Label>
            <Input
              id="filename"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="my-moodboard"
              disabled={loading}
            />
          </div>

          {/* Format Selection */}
          <div className="space-y-3">
            <Label>{t("Image Format")}</Label>
            <div className="space-y-2">
              {formats.map((format) => (
                <button
                  key={format.value}
                  onClick={() => setSelectedFormat(format.value)}
                  disabled={loading}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                    selectedFormat === format.value
                      ? "border-primary bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {format.label}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {t(format.description)}
                      </p>
                    </div>
                    {selectedFormat === format.value && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quality Slider (for JPG and WebP) */}
          {(selectedFormat === "jpg" || selectedFormat === "webp") && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="quality">{t("Quality")}</Label>
                <span className="text-sm text-gray-500">{quality}%</span>
              </div>
              <input
                id="quality"
                type="range"
                min="10"
                max="100"
                step="10"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                disabled={loading}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>{t("Smaller file")}</span>
                <span>{t("Better quality")}</span>
              </div>
            </div>
          )}

          {/* Preview Info */}
          <div className="bg-muted border border-border rounded-lg p-3">
            <p className="text-xs text-foreground">{t("💡 The image will be exported at 2x resolution for better quality")}</p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >{t("Cancel")}</Button>
          <Button
            onClick={handleExport}
            disabled={loading || !filename.trim()}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />{t("Exporting...")}</>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />{t("Export Image")}</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
