import type { PostDetailResponse, PostResponse } from "@/types/post.types";
import { apiFetch } from "./api";
import { notFound } from "next/navigation";

export async function getPosts(
    page?: number,
    tag?: string,
    limit: number = 1
): Promise<PostResponse> {
    const searchParams = new URLSearchParams();

    searchParams.set("limit", String(limit));

    if (page !== undefined) {
        searchParams.set("page", String(page));
    }

    if (tag) {
        searchParams.set("tag", tag);
    }

    const query = searchParams.toString();
    const url = query ? `/api/posts?${query}` : "/api/posts";

    const response = await apiFetch(url);

    if (!response.ok) {
        throw new Error("Failed to fetch posts");
    }

    return response.json();
}

export async function getPost(slug: string): Promise<PostDetailResponse> {
    const response = await apiFetch(`/api/posts/${slug}`);

    if (response.status === 404) {
        notFound();
    }

    if (!response.ok) {
        throw new Error('Failed to fetch post');
    }

    return response.json();
}