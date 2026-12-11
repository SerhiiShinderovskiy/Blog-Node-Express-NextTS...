import type {LucideIcon} from "lucide-react";

type CategoryCardProps = {
    icon: LucideIcon;
    title: string;
    description: string;
}

export default function CategoryCard({
    icon: Icon,
    title,
    description,
}: CategoryCardProps) {
  return (
    <section className="flex flex-col gap-1 p-3 rounded-2xl bg-neutral-800">
      <Icon size={24} strokeWidth={2} />
      <h3 className="mt-6 text-2xl font-semibold">
        {title}
      </h3>
      <p className="text-neutral-400">
        {description}
      </p>
    </section>
  );
}