import { formatDate } from "@/lib/datePost";
import type { Post } from "@/types/post.types";
import Image from "next/image";

export default async function PostCard({
  coverImage,
  title,
  excerpt,
  author,
  publishedAt,
}: Post) {
  return (
    <article className="flex w-full gap-4">
      <div className="w-1/4 shrink-0">
        <Image
          src={`http://localhost:4000${coverImage}`}
          alt={`${coverImage}`}
          width={100}
          height={50}
          className="object-cover aspect-video w-full rounded-2xl"
        />
      </div>

      <div className="flex flex-col flex-1 min-w-0 gap-1.5 mt-3">
        <h3>{title}</h3>
        <p className="line-clamp-2">{excerpt}</p>

        <div className="flex items-center gap-1.5 mt-auto">
          <span className="flex gap-1.5">{author?.name}</span>
          <span aria-hidden={true}>·</span>
          <time dateTime={publishedAt ?? undefined}>
            {formatDate(publishedAt)}
          </time>
        </div>
        
      </div>
    </article>
  );
}