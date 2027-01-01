"use client"

import type { ReactNode } from "react";
import Link from "next/link";

interface PaginationControlProps {
    children: ReactNode,
    href: string;
    "aria-label"?: string;
    isActive?: boolean;
    disabled?: boolean;
}

export default function PaginationControl({
    children,
    href,
    "aria-label": ariaLabel,
    isActive,
    disabled,
}: PaginationControlProps) {

  return (
    <Link
        className="flex gap-2 items-center self-start cursor-pointer text-blue-600"
        href={""}
    >
        {children}
    </Link>
  );
}