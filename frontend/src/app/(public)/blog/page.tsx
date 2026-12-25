import PostList from "@/components/blog/PostList";
import type { ParamsProps } from "@/types/post.types";
import { Suspense } from "react";

export default function Page({searchParams}: ParamsProps) {
  return (
    <div className="flex flex-col gap-5 py-4 px-3 items-center">
      <h1>Posts</h1>
      <Suspense fallback={"Loading Posts..."}>
        <PostList searchParams={searchParams}/>
      </Suspense>
    </div>
  );
}