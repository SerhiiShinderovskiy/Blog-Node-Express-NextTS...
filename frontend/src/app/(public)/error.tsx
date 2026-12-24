"use client";

import Button from "@/components/ui/Button";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <h2 className="text-2xl font-bold">
        Something went wrong
      </h2>

      <p className="text-center text-gray-500">
        We couldn&apos;t load this page.
        The server may be temporarily unavailable.
      </p>

      <Button
        onClick={() => reset()}
        className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
      >
        Try again
      </Button>
    </div>
  );
}