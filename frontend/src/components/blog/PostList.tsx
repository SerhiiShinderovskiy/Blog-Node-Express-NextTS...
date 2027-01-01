import { getPosts } from "@/lib/posts";
import type { ParamsProps, Post } from "@/types/post.types";
import PostCard from "./PostCard";
import { Pagination } from "./Pagination";

export default async function PostList({searchParams}: ParamsProps) {
    const {page, tag} = await searchParams;

    const pageNumber = Number(page);
    const validPage = Number.isInteger(pageNumber) && pageNumber >= 1 
        ? pageNumber 
        : 1;

    const {items, page: currentPage, totalPages} = await getPosts(validPage, tag);

    return (
        <div className="flex flex-col items-center w-full gap-5">
            {(items.length === 0) 
                ? "No posts yet" 
                : items.map((post: Post, index) => (
                    <PostCard
                        key={post.id}
                        isPriority={index === 0}
                        {...post}
                    />
            ))}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                tag={tag}
            />
        </div>
    );
}