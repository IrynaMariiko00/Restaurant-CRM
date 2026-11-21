import { useEffect, useState } from "react";
import type { BaseResponse } from "@/types/auth";

type UseResourceOptions<T> = {
  fetcher: () => Promise<BaseResponse<T>>;
  errorMessage: string;
  refreshMs?: number;
  enabled?: boolean;
};

export function useResource<T>({
  fetcher,
  errorMessage,
  refreshMs,
  enabled = true,
}: UseResourceOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const load = async (silent: boolean) => {
      if (!silent) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const response = await fetcher();
        if (cancelled) return;

        if (response.success && response.data) {
          setData(response.data);
          setError(null);
        } else if (!silent) {
          setData(null);
          setError(response.errors?.[0] ?? errorMessage);
        }
      } finally {
        if (!cancelled && !silent) setIsLoading(false);
      }
    };

    void load(false);
    const timer = refreshMs
      ? window.setInterval(() => void load(true), refreshMs)
      : undefined;

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [fetcher, errorMessage, refreshMs, enabled]);

  return {
    data,
    setData,
    isLoading: enabled && isLoading,
    error,
  };
}
