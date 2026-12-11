import {Code2, Lightbulb, BookOpen, Coffee} from "lucide-react";
import CategoryCard from "./CategoryCard";

const categories = [
  {
    icon: Code2,
    title: "Development",
    description: "Programming and technologies",
  },
  {
    icon: Lightbulb,
    title: "Ideas",
    description: "Thoughts and inspirations",
  },
  {
    icon: BookOpen,
    title: "Learning",
    description: "My learning journey",
  },
  {
    icon: Coffee,
    title: "Lifestyle",
    description: "Personal experiences",
  },
]

export default function Categories() {
  return (
    <div className="flex flex-col gap-4 py-4 px-3">
      <h2>What you&apos;ll find here</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((category) => (
          <CategoryCard
            key={category.title}
            {...category}
          />
        ))}
      </div>
    </div>
  );
}