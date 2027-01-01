import { PAGES } from "@/config/pages.config";
import PaginationControl from "../ui/PaginationControl";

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
        const url = query ? `${PAGES.BLOG}?${query}` : `${PAGES.BLOG}`;

        return url;
    }

    return (
        <nav>
            <ul className="flex gap-3">
                {/* Prev */}
                {/* <li>
                    <a href="" aria-label="Previous page">
                        &laquo;
                    </a>
                </li> */}

                {/* Pages */}
                <li>
                    <a href="" aria-current="page" className="inline-flex items-center justify-center w-9.5 h-9.5 bg-btn-bg rounded-lg">1</a>
                </li>

                <li>
                    <a href="">2</a>
                </li>

                <li>
                    <a href="">3</a>
                </li>

                <li>
                    <a href="">...</a>
                </li>

                <li>
                    <a href="">10</a>
                </li>

                {/* Next */}
                {/* <li>
                    <PaginationControl href="" aria-label="Next page">
                        &raquo;
                    </PaginationControl>
                </li> */}
            </ul>
        </nav>
    );
}