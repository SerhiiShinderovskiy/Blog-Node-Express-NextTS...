import type { PostResponse } from "@/types/post.types";
import { apiFetch } from "./api";

export async function getPosts() {
    const response = await apiFetch("/api/posts");

    if (!response.ok) {
        throw new Error("Failed to fetch posts");
    }

    return response.json() as Promise<PostResponse>;
}