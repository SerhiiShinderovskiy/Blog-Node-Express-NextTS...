import PostContent from "@/components/blog/PostContent";
import { Suspense } from "react";

export default function Page({params}: PageProps<'/blog/[slug]'>) {
  
  return (
    <Suspense fallback={"Loading Content..."}>
      <PostContent params={params}/>
    </Suspense>
  );
}