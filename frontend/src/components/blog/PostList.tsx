import { getPosts } from "@/lib/posts";
import type { ParamsProps, Post } from "@/types/post.types";
import PostCard from "./PostCard";

export default async function PostList({searchParams}: ParamsProps) {
    const {page, tag} = await searchParams;
    const {items} = await getPosts(
        page ? Number(page) : undefined,
        tag
    );

    return (
        <div className="flex flex-col items-center w-full">
            {items.map((post: Post, index) => (
                <PostCard
                    key={post.id}
                    isPriority={index === 0}
                    {...post}
                />
            ))}
        </div>
    );
}