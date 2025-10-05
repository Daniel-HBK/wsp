"use client";

import React, { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload, Link as LinkIcon, List, Clipboard } from "lucide-react";
import {
  Button,
  Input,
  Textarea,
  Card,
  CardContent,
  Alert,
} from "@/components/ui";
import { useCreateScrapeTask, useUploadFile, useScrapingConfig } from "@/hooks";
import { useTranslations } from "@/hooks/useTranslations";
import { parseUrls } from "@/lib/utils";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

type ScrapeFormData = {
  url?: string;
  urls?: string;
  timeout?: number;
  rate_limit?: number;
  max_retries?: number;
};

type InputMode = "single" | "bulk" | "file";

export function ScrapeForm() {
  const { t } = useTranslations();
  const [inputMode, setInputMode] = useState<InputMode>("single");
  const [file, setFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const router = useRouter();

  const createTask = useCreateScrapeTask();
  const uploadFile = useUploadFile();
  const { data: config, isLoading: configLoading } = useScrapingConfig();

  // Create dynamic validation schema based on config
  const scrapeSchema = useMemo(() => {
    if (!config) {
      // Fallback schema while loading
      return z.object({
        url: z
          .string()
          .url(t("create.validation.urlInvalid"))
          .optional()
          .or(z.literal("")),
        urls: z.string().optional(),
        timeout: z.number().min(5).max(300).optional(),
        rate_limit: z.number().min(1).max(100).optional(),
        max_retries: z.number().min(0).max(10).optional(),
      });
    }

    return z.object({
      url: z
        .string()
        .url(t("create.validation.urlInvalid"))
        .optional()
        .or(z.literal("")),
      urls: z.string().optional(),
      timeout: z
        .number()
        .min(config.validation.timeout.min)
        .max(config.validation.timeout.max)
        .optional(),
      rate_limit: z
        .number()
        .min(config.validation.rate_limit.min)
        .max(config.validation.rate_limit.max)
        .optional(),
      max_retries: z
        .number()
        .min(config.validation.max_retries.min)
        .max(config.validation.max_retries.max)
        .optional(),
    });
  }, [config, t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<ScrapeFormData>({
    resolver: zodResolver(scrapeSchema),
    defaultValues: {
      timeout: 30,
      rate_limit: 10,
      max_retries: 3,
    },
  });

  const urlsValue = watch("urls");

  // Update form defaults when config loads
  React.useEffect(() => {
    if (config) {
      reset({
        timeout: config.defaults.timeout_seconds,
        rate_limit: config.defaults.rate_limit_per_minute,
        max_retries: config.defaults.max_retries,
      });
    }
  }, [config, reset]);

  const onSubmit = async (data: ScrapeFormData) => {
    setSubmitError(null);

    try {
      let task;
      if (inputMode === "file" && file) {
        // Validate file size
        const maxFileSizeMB = config?.limits.max_file_size_mb || 2;
        const fileSizeMB = file.size / 1024 / 1024;
        if (fileSizeMB > maxFileSizeMB) {
          setSubmitError(
            t("create.messages.fileTooBig" as any)
              .replace("{size}", fileSizeMB.toFixed(2))
              .replace("{max}", maxFileSizeMB.toString())
          );
          toast.error(
            t("create.messages.fileTooLarge" as any).replace(
              "{max}",
              maxFileSizeMB.toString()
            )
          );
          return;
        }

        // Upload file
        task = await uploadFile.mutateAsync({
          file,
          config: {
            timeout: data.timeout,
            rate_limit: data.rate_limit,
            max_retries: data.max_retries,
          },
        });
        toast.success(
          t("create.messages.taskCreatedFile" as any)
            .replace("{id}", task.id.toString())
            .replace("{file}", file.name)
        );
      } else if (inputMode === "bulk" && data.urls) {
        // Bulk URLs
        const urlList = parseUrls(data.urls);
        if (urlList.length === 0) {
          setSubmitError(t("create.messages.noValidUrls" as any));
          toast.error(t("create.messages.noValidUrls" as any));
          return;
        }

        // Validate URL count
        const maxUrls = config?.limits.max_urls_per_task || 500;
        if (urlList.length > maxUrls) {
          setSubmitError(
            t("create.messages.tooManyUrls" as any)
              .replace("{count}", urlList.length.toString())
              .replace("{max}", maxUrls.toString())
          );
          toast.error(
            t("create.messages.maxUrlsExceeded" as any).replace(
              "{max}",
              maxUrls.toString()
            )
          );
          return;
        }

        task = await createTask.mutateAsync({
          urls: urlList,
          timeout: data.timeout,
          rate_limit: data.rate_limit,
          max_retries: data.max_retries,
        });
        toast.success(
          t("create.messages.taskCreatedBulk" as any)
            .replace("{id}", task.id.toString())
            .replace("{count}", urlList.length.toString())
        );
      } else if (inputMode === "single" && data.url) {
        // Single URL
        task = await createTask.mutateAsync({
          url: data.url,
          timeout: data.timeout,
          rate_limit: data.rate_limit,
          max_retries: data.max_retries,
        });
        toast.success(
          t("create.messages.taskCreated" as any).replace("{id}", task.id.toString())
        );
      }

      // Reset form on success
      reset();
      setFile(null);

      // Redirect to task details immediately
      if (task) {
        router.push(`/tasks/${task.id}`);
      }
    } catch (error: any) {
      const errorMessage =
        error.message || t("create.messages.createFailed" as any);
      setSubmitError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        const currentUrls = urlsValue || "";
        const newUrls = currentUrls ? `${currentUrls}\n${text}` : text;
        setValue("urls", newUrls);
        const urlCount = parseUrls(text).length;
        toast.success(
          t("create.messages.pastedUrls" as any)
            .replace("{count}", urlCount.toString())
            .replace("{plural}", urlCount !== 1 ? "s" : "")
        );
      } else {
        toast.error(t("create.messages.clipboardEmpty" as any));
      }
    } catch (error) {
      toast.error(t("create.messages.pasteFailed" as any));
      console.error("Paste error:", error);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Input Mode Selection */}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={inputMode === "single" ? "primary" : "outline"}
              size="sm"
              leftIcon={<LinkIcon className="h-4 w-4" />}
              onClick={() => setInputMode("single")}
            >
              {t("create.singleUrl")}
            </Button>
            <Button
              type="button"
              variant={inputMode === "bulk" ? "primary" : "outline"}
              size="sm"
              leftIcon={<List className="h-4 w-4" />}
              onClick={() => setInputMode("bulk")}
            >
              {t("create.bulkUrls")}
            </Button>
            <Button
              type="button"
              variant={inputMode === "file" ? "primary" : "outline"}
              size="sm"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => setInputMode("file")}
            >
              {t("create.fileUpload")}
            </Button>
          </div>

          {/* Input Fields */}
          {inputMode === "single" && (
            <Input
              label={t("create.url")}
              placeholder={t("create.urlPlaceholder")}
              {...register("url")}
              error={errors.url?.message}
              leftIcon={<LinkIcon className="h-4 w-4" />}
            />
          )}

          {inputMode === "bulk" && (
            <div>
              <div className="flex items-end justify-between mb-1.5">
                <label className="block text-sm font-medium text-foreground">
                  {t("create.urls")}
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<Clipboard className="h-3.5 w-3.5" />}
                  onClick={handlePasteFromClipboard}
                  className="h-7 text-xs"
                >
                  {t("create.pasteFromClipboard")}
                </Button>
              </div>
              <Textarea
                placeholder={t("create.urlsPlaceholder")}
                rows={10}
                {...register("urls")}
                error={errors.urls?.message}
                helperText={t("create.urlsHelperText" as any).replace(
                  "{max}",
                  (config?.limits.max_urls_per_task || 1000).toString()
                )}
              />
              {urlsValue && (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {t("create.urlsDetected")}{" "}
                  <span className="font-medium">
                    {parseUrls(urlsValue).length}
                  </span>
                  {config?.limits.max_urls_per_task &&
                    parseUrls(urlsValue).length >
                      config.limits.max_urls_per_task && (
                      <span className="text-destructive ms-1">
                        {t("create.exceedsLimit" as any).replace(
                          "{max}",
                          config.limits.max_urls_per_task.toString()
                        )}
                      </span>
                    )}
                </p>
              )}
            </div>
          )}

          {inputMode === "file" && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                {t("create.uploadFile")}
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="file-upload"
                  type="file"
                  accept={
                    config?.limits.allowed_file_extensions
                      .map((ext) => `.${ext}`)
                      .join(",") || ".txt,.csv,.json,.xlsx"
                  }
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md border-0 bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer transition-colors"
                >
                  {t("create.chooseFile")}
                </label>
                <span className="text-sm text-muted-foreground">
                  {file ? file.name : t("create.noFileChosen")}
                </span>
              </div>
              {file && (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {t("create.selectedFile")} {file.name} (
                  {(file.size / 1024).toFixed(2)} KB)
                  {config?.limits.max_file_size_mb &&
                    file.size / 1024 / 1024 >
                      config.limits.max_file_size_mb && (
                      <span className="text-destructive ms-1">
                        {t("create.exceedsSizeLimit" as any).replace(
                          "{max}",
                          config.limits.max_file_size_mb.toString()
                        )}
                      </span>
                    )}
                </p>
              )}
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t("create.acceptedFormats" as any)
                  .replace(
                    "{formats}",
                    config?.limits.allowed_file_extensions.join(", ") ||
                      "txt, csv, json, xlsx"
                  )
                  .replace("{max}", (config?.limits.max_file_size_mb || 5).toString())}
              </p>
            </div>
          )}

          {/* Advanced Options */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">
              {t("create.advancedOptions")}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <Input
                label={t("create.timeout")}
                type="number"
                {...register("timeout", { valueAsNumber: true })}
                error={errors.timeout?.message}
                helperText={
                  config
                    ? t("create.timeoutRange" as any)
                        .replace("{min}", config.validation.timeout.min.toString())
                        .replace("{max}", config.validation.timeout.max.toString())
                    : t("create.timeoutRange" as any)
                        .replace("{min}", "5")
                        .replace("{max}", "300")
                }
              />
              <Input
                label={t("create.rateLimit")}
                type="number"
                {...register("rate_limit", { valueAsNumber: true })}
                error={errors.rate_limit?.message}
                helperText={
                  config
                    ? t("create.rateLimitRange" as any)
                        .replace("{min}", config.validation.rate_limit.min.toString())
                        .replace("{max}", config.validation.rate_limit.max.toString())
                    : t("create.rateLimitRange" as any)
                        .replace("{min}", "1")
                        .replace("{max}", "100")
                }
              />
              <Input
                label={t("create.maxRetries")}
                type="number"
                {...register("max_retries", { valueAsNumber: true })}
                error={errors.max_retries?.message}
                helperText={
                  config
                    ? t("create.retriesRange" as any)
                        .replace("{min}", config.validation.max_retries.min.toString())
                        .replace("{max}", config.validation.max_retries.max.toString())
                    : t("create.retriesRange" as any)
                        .replace("{min}", "0")
                        .replace("{max}", "10")
                }
              />
            </div>
          </div>

          {/* Error Alert */}
          {submitError && (
            <Alert
              variant="error"
              title={t("common.error")}
              description={submitError}
              onClose={() => setSubmitError(null)}
            />
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            isLoading={isSubmitting || configLoading}
            disabled={configLoading}
            className="w-full sm:w-auto sm:min-w-[200px]"
          >
            {configLoading
              ? t("create.loadingConfig")
              : isSubmitting
              ? t("create.creatingTask")
              : t("create.submit")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
