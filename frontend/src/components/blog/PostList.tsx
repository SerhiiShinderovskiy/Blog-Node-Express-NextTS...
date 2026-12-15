import { getPosts } from "@/lib/posts";
import type { Post } from "@/types/post.types";
import PostCard from "./PostCard";

export default async function PostList() {
    const {items} = await getPosts();

    return (
        <div className="[&>article:first-child>div:first-child]:hidden">
            {items.map((post: Post) => (
                <PostCard
                    key={post.id}
                    {...post}
                />
            ))}
        </div>
    );
}