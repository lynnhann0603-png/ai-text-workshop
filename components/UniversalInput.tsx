"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  ImagePlus,
  X,
  Sparkles,
  Upload,
  ClipboardPaste,
  Loader2,
  Inbox,
} from "lucide-react";
import {
  extractImagesFromPaste,
  extractImagesFromDrop,
  processImages,
  formatFileSize,
  getTotalBase64Size,
  type ProcessedImage,
} from "@/lib/image-utils";

interface UniversalInputProps {
  onSubmitText: (text: string) => void;
  onSubmitImages: (images: ProcessedImage[]) => void;
  onFetchInbox?: () => void;
  isLoading?: boolean;
  showInbox?: boolean;
}

const MAX_IMAGES = 30;
const MAX_TOTAL_SIZE = 18 * 1024 * 1024; // 18MB total (under Gemini 20MB inline limit)

export default function UniversalInput({
  onSubmitText,
  onSubmitImages,
  onFetchInbox,
  isLoading,
  showInbox,
}: UniversalInputProps) {
  const [text, setText] = useState("");
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const charCount = text.trim().length;
  const hasImages = images.length > 0;
  const hasText = charCount > 0;
  const totalSize = getTotalBase64Size(images);

  const addImages = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;

      const remaining = MAX_IMAGES - images.length;
      if (remaining <= 0) {
        toast({
          title: "图片数量已达上限",
          description: `最多支持 ${MAX_IMAGES} 张图片`,
          variant: "destructive",
        });
        return;
      }

      const filesToProcess = files.slice(0, remaining);
      if (files.length > remaining) {
        toast({
          title: "部分图片被忽略",
          description: `已选取前 ${remaining} 张，最多支持 ${MAX_IMAGES} 张`,
          variant: "destructive",
        });
      }

      setIsProcessing(true);
      try {
        const processed = await processImages(filesToProcess);
        setImages((prev) => {
          const newImages = [...prev, ...processed];
          const newTotal = getTotalBase64Size(newImages);
          if (newTotal > MAX_TOTAL_SIZE) {
            toast({
              title: "图片总大小超限",
              description: "已自动压缩，但总大小仍超过 18MB，请移除部分图片",
              variant: "destructive",
            });
          }
          return newImages;
        });
      } catch {
        toast({
          title: "图片处理失败",
          description: "请检查图片格式是否正确",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [images.length, toast]
  );

  const removeImage = useCallback(
    (id: string) => {
      setImages((prev) => {
        const toRemove = prev.find((img) => img.id === id);
        if (toRemove) {
          URL.revokeObjectURL(toRemove.previewUrl);
        }
        return prev.filter((img) => img.id !== id);
      });
    },
    []
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const imageFiles = extractImagesFromPaste(e);
      if (imageFiles.length > 0) {
        e.preventDefault();
        addImages(imageFiles);
      }
      // if no images, let default paste behavior handle text
    },
    [addImages]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      const imageFiles = extractImagesFromDrop(e);
      if (imageFiles.length > 0) {
        addImages(imageFiles);
      }
    },
    [addImages]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      addImages(files);
      e.target.value = "";
    },
    [addImages]
  );

  function handleSubmit() {
    if (hasImages) {
      onSubmitImages(images);
    } else if (hasText) {
      if (charCount < 100) {
        toast({
          title: "内容太少",
          description: "请至少输入 100 字以上的小说内容",
          variant: "destructive",
        });
        return;
      }
      onSubmitText(text.trim());
    }
  }

  const canSubmit = !isLoading && !isProcessing && (hasImages || charCount >= 10);

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Top action bar */}
      {showInbox && onFetchInbox && (
        <div className="mb-3 flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onFetchInbox}
            disabled={isLoading}
            className="gap-1.5 text-slate-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
          >
            <Inbox className="w-3.5 h-3.5" />
            从腾讯文档收件箱获取
          </Button>
        </div>
      )}

      {/* Main input area */}
      <div
        className={`relative rounded-lg transition-all duration-200 ${
          isDragOver
            ? "border-2 border-dashed border-blue-400 bg-blue-50/50"
            : "border border-transparent hover:border-gray-300 focus-within:border-blue-400"
        } ${!isDragOver ? "bg-gray-50/50" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drag overlay */}
        {isDragOver && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-blue-50/80 backdrop-blur-sm">
            <div className="text-center">
              <Upload className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-blue-600">
                释放以添加图片
              </p>
            </div>
          </div>
        )}

        {/* Image preview grid */}
        {hasImages && (
          <div className="p-4 pb-0">
            <div className="flex items-center gap-2 mb-3">
              <ImagePlus className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-medium text-slate-600">
                {images.length} 张截图 · {formatFileSize(totalSize)}
              </span>
              {totalSize > MAX_TOTAL_SIZE && (
                <span className="text-xs text-red-500 font-medium">
                  (超过 18MB 限制)
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative group aspect-[3/4] rounded-md overflow-hidden bg-gray-100 border border-gray-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewUrl}
                    alt="截图预览"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => removeImage(img.id)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black/40 px-1 py-0.5">
                    <span className="text-[10px] text-white">
                      {formatFileSize(img.compressedSize)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Add more button */}
              {images.length < MAX_IMAGES && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-[3/4] rounded-md border-2 border-dashed border-gray-300 hover:border-gray-400 flex flex-col items-center justify-center gap-1 transition-colors"
                >
                  <ImagePlus className="w-5 h-5 text-gray-400" />
                  <span className="text-[10px] text-gray-400">添加</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Textarea */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            placeholder={
              hasImages
                ? "（可选）添加备注说明..."
                : "将小说全文粘贴到这里，或直接 Cmd+V 粘贴截图...\n\n支持：文本粘贴 · 截图粘贴 (Cmd+V) · 拖拽图片 · 点击上传"
            }
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={handlePaste}
            className={`w-full resize-none bg-transparent text-slate-800 text-[15px] leading-relaxed placeholder:text-slate-400 focus:outline-none p-5 ${
              hasImages ? "min-h-[80px]" : "min-h-[280px]"
            }`}
            disabled={isLoading}
          />
          {!hasImages && charCount > 0 && (
            <div className="absolute bottom-3 right-3 text-xs text-slate-400">
              {charCount.toLocaleString()} 字
            </div>
          )}
        </div>
      </div>

      {/* Processing indicator */}
      {isProcessing && (
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          正在处理图片...
        </div>
      )}

      {/* Bottom actions */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ImagePlus className="w-4 h-4" />
            <span>上传截图</span>
          </button>
          <div className="w-px h-4 bg-gray-200" />
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>Cmd+V 粘贴截图</span>
          </div>
          {hasImages && (
            <>
              <div className="w-px h-4 bg-gray-200" />
              <button
                onClick={() => {
                  images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
                  setImages([]);
                }}
                className="text-xs text-red-400 hover:text-red-500 transition-colors"
              >
                清除全部图片
              </button>
            </>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              处理中...
            </>
          ) : hasImages ? (
            <>
              <Sparkles className="w-4 h-4" />
              开始识别 ({images.length} 张)
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              开始拆解
            </>
          )}
        </Button>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
