import PostList from "@/components/blog/PostList";
import { Suspense } from "react";

export default function Page() {
  return (
    <div className="flex flex-col gap-5 py-4 px-3 items-center">
      <h1>Posts</h1>
      <Suspense fallback={"Loading Posts..."}>
        <PostList/>
      </Suspense>
    </div>
  );
}