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
    <div className="flex flex-col gap-1 p-3 rounded-2xl bg-neutral-800">
      <Icon size={24} strokeWidth={2} />
      <h2 className="mt-6 text-2xl font-semibold">
        {title}
      </h2>
      <p className="text-neutral-400">
        {description}
      </p>
    </div>
  );
}