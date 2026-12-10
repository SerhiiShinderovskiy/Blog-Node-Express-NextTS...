import PostList from "@/components/blog/PostList";
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={"Loading Posts"}>
      <PostList/>
    </Suspense>
  );
}