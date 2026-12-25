export interface Author {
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

export interface PostProps extends Post {
    isPriority?: boolean;
}

export type PostWithContent = Post & {
    content: string;
}

export interface PostResponse {
    items: Post[];
    total: number;
    page: number;
    totalPages: number;
}

export interface PostDetailResponse {
    post: PostWithContent;
}

export interface PageOfPostProps {
  params: Promise<{
    slug: string;
  }>
}

export type ParamsProps = {
    searchParams: Promise<{
        page?: string;
        tag?: string;
    }>;
};