import type { PostDetailResponse, PostResponse } from "@/types/post.types";
import { apiFetch } from "./api";
import { notFound } from "next/navigation";

export async function getPosts(): Promise<PostResponse> {
    const response = await apiFetch("/api/posts");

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