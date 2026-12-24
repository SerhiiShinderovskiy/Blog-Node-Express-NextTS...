import PostContent from "@/components/blog/PostContent";
import { Suspense } from "react";

export default function Page({params}: PageProps<'/blog/[slug]'>) {
  
  return (
    <Suspense fallback={
      <div className="p-5 m-5 text-center">
        Loading Content...
      </div>
    }>
      <PostContent params={params}/>
    </Suspense>
  );
}