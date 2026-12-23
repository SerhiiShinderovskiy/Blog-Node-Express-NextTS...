import { PAGES } from "@/config/pages.config";
import { formatDate } from "@/lib/datePost";
import { getPost } from "@/lib/posts";
import type { PageOfPostProps } from "@/types/post.types";
import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "../../../public/icons";

export default async function PostContent({params}: PageOfPostProps) {
    const {slug} = await params;

    const {post} = await getPost(slug);
    
    return (
        <article className="flex flex-col items-center gap-5 py-4 px-3">
            <Link 
                className="text-[#93c5fd] ml-2 flex items-center"
                href={PAGES.BLOG}
            >
                <ArrowLeft/> Back to Posts
            </Link>
            <div className="relative w-full aspect-video overflow-hidden max-h-175 max-w-310">
                {post.coverImage === null
                ? <ImageIcon 
                    className="bg-gray-100 w-full h-full text-gray-400 rounded-lg"
                    />
                : <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="100vw"
                    className="object-cover"
                    preload
                    />
                }
            </div>

            <div className="flex flex-col gap-4 max-w-190 w-full">
                <h1 className="text-3xl">{post.title}</h1>

                <div className="flex items-center gap-1.5 mt-auto italic">
                    <span className="flex gap-1.5">{post.author?.name ?? "author name"}</span>
                    <span aria-hidden={true}>·</span>
                    <time dateTime={post.publishedAt ?? undefined}>
                        {formatDate(post.publishedAt)}
                    </time>
                </div>
                <section className="whitespace-pre-line">
                    {post.content}
                </section>
            </div>
        </article>
    );
}