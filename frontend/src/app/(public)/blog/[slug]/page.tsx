import PostContent from "@/components/blog/PostContent";
import { Suspense } from "react";

interface Props {
  params: Promise<{
    slug: string;
  }>
}

export default function Page({params}: Props) {
  // const {slug} = await params;
  
  return (
    <Suspense fallback={"Loading Content..."}>
      <PostContent/>
    </Suspense>
  );
}