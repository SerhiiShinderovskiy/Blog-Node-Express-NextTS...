interface Props {
    currentPage: number,
    totalPages: number,
    tag?: string,
}

export function Pagination({
    currentPage,
    totalPages,
    tag
}: Props) {
    function addressFunc(pageNumber: number) {
        const searchParams = new URLSearchParams();
        searchParams.set("page", String(pageNumber));
        if (tag) {
            searchParams.set("tag", tag);
        }

        const query = searchParams.toString();
        const url = query ? `/api/posts?${query}` : "/api/posts";

        return url;
    }

    return (
        <div>
        
        </div>
    );
}