import Link from "next/link";
import { Menu } from "./Menu";
import { Suspense } from "react";

export function Header() {
  return (
    <header className="p-4 w-full flex bg-primary justify-between rounded-b-2xl">
        <Link href="/" className="uppercase">my blog</Link>
        <Suspense fallback>
          <Menu/>
        </Suspense>
    </header>
  );
}