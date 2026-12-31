"use client"

import type { ReactNode } from "react";
import Button from "./Button";

interface PaginationControlProps {
    children: ReactNode,
    href: string;
    "aria-label": string;
}

export default function PaginationControl({
    children,
    href,
    "aria-label": ariaLabel,
}: PaginationControlProps) {

  return (
    <Button
        className="flex gap-2 items-center self-start cursor-pointer text-blue-600"
    >
        {children}
    </Button>
  );
}