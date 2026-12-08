import Link from "next/link";
import HorizontalLine from "./HorizontalLine";
import { PAGES } from "@/config/pages.config";

export default function Hero() {
  return (
    <div className="flex flex-col gap-4 py-4 px-3 bg-primary">
        <HorizontalLine/>
        <span className="uppercase text-green-600 bg-green-900 max-w-fit rounded-2xl px-2.5">welcome to my space</span>
        <h1 className="text-2xl">Ideas, stories & throughts.</h1>
        <p className="text-white/50">A place where i share my throughts, experiences and things whorth exploring.</p>
        <Link href={PAGES.BLOG} className="max-w-fit bg-gray-200 text-black py-1 px-2 inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
            Explore the Blog ➡
        </Link>
    </div>
  );
}