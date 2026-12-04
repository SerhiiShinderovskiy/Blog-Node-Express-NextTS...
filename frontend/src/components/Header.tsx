import Link from "next/link";
import { Menu } from "./Menu";

export function Header() {
  return (
    <header className="p-4 w-full flex bg-primary justify-between">
        <Link href="/" className="uppercase">my blog</Link>
        <Menu/>
    </header>
  );
}