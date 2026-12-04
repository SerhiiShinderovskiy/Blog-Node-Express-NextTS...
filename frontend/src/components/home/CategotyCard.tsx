import type {LucideIcon} from "lucide-react";

type CategotyCardProps = {
    icon: LucideIcon;
    title: string;
    description: string;
}

export default function CategotyCard({
    icon: Icon,
    title,
    description,
}: CategotyCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-neutral-600">
      {/* <Icon size={32} strokewidth={2} /> */}
      <h2 className="mt-8 text-2xl font-semibold">
        {title}
      </h2>
      <p className="mt-2 text-neutral-400">
        {description}
      </p>
    </div>
  );
}