export type Author = {
    id: string;
    name: string;
}

export type Post = {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string | null;
    tags: string[];
    status: 'draft' | 'published';
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    author: Author | null;
}

export type PostProps = Post & {
    isPriority?: boolean;
    slug: string,
}

export type PostResponse = {
    items: Post[];
    total: number;
    page: number;
    totalPages: number;
}