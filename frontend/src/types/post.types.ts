export type Author = {
    id: number;
    name: string;
}

export type Post = {
    id: number;
    title: string;
    slug?: string;
    excerpt?: string;
    coverImage: string;
    tags: string[];
    status: 'draft' | 'published';
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    author: Author;
}

export type PostResponse = {
    items: Post[];
    total: number;
    page: number;
    totalPages: number;
}