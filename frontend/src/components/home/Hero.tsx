import Button from "../ui/Button";
import { HorizontLine } from "./HorizontLine";

export function Hero() {
  return (
    <div className="flex flex-col gap-4 py-4 px-3 bg-primary">
        <HorizontLine/>
        <span className="uppercase text-green-600 bg-green-900 max-w-fit rounded-2xl px-2.5">welcome to my space</span>
        <p className="text-2xl">Ideas, stories & throughts.</p>
        <p className="text-white/50">A place where i share my throughts, experiences and things whorth exploring.</p>
        <Button className="max-w-fit">
            Explore the Blog ➡
        </Button>
    </div>
  );
}