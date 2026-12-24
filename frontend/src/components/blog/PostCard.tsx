import { formatDate } from "@/lib/datePost";
import type { PostProps } from "@/types/post.types";
import Image from "next/image";
import {ImageIcon} from "lucide-react";
import Link from "next/link";
import { PAGES } from "@/config/pages.config";

export default function PostCard({
  coverImage,
  title,
  excerpt,
  author,
  publishedAt,
  isPriority = false,
  slug,
}: PostProps) {
  return (
    <article className="max-w-200 w-full">
      {!isPriority && (
        <div className="h-px bg-white mb-3.5 mt-3.5" />
      )}

      <Link 
        className="flex gap-4 flex-col sm:flex-row"
        href={PAGES.BLOG_POST(slug)}
      >
        <div className="sm:w-1/4 shrink-0 items-center flex justify-center">
          {coverImage === null
          ? <ImageIcon 
              className="bg-gray-100 w-full max-h-28 h-full text-gray-400 rounded-lg"
            />
          : <Image
              src={coverImage}
              alt={title}
              width={400}
              height={225}
              sizes="sm:25vw 100vw"
              className="object-cover aspect-video w-full rounded-2xl"
              fetchPriority={isPriority ? "high" : "auto"}
              loading={isPriority ? "eager" : "lazy"}
            />
          }
        </div>

        <div className="flex flex-col flex-1 min-w-0 gap-1.5 mt-3">
          <h3>{title}</h3>
          <p className="line-clamp-2">{excerpt}</p>

          <div className="flex items-center gap-1.5 mt-auto">
            <span className="flex gap-1.5">{author?.name ?? "Unknown author"}</span>
            <span aria-hidden={true}>·</span>
            <time dateTime={publishedAt ?? undefined}>
              {formatDate(publishedAt)}
            </time>
          </div>
          
        </div>
      </Link>
    </article>
  );
}