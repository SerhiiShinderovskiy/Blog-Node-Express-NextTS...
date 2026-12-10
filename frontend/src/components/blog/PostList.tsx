import { getPosts } from "@/lib/posts";
import type { Post } from "@/types/post.types";
import PostCard from "./PostCard";

export default async function PostList() {
    const posts = await getPosts();

    return (
        <div>
            <h1>Posts</h1>

            {posts.map((post: Post) => (
                <PostCard
                    key={post.id}
                />
            ))}
        </div>
    );
}