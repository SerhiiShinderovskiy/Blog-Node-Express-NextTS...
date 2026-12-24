import { getPosts } from "@/lib/posts";
import type { Post } from "@/types/post.types";
import PostCard from "./PostCard";

export default async function PostList() {
    const {items} = await getPosts();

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