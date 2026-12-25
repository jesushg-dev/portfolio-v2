"use client";

import { Suspense, type FC } from "react";
import { useSearchParams } from "next/navigation";

import {
  BlogPostsGrid,
  type BlogPostsGridProps,
} from "@/features/blog/components/blog-posts-grid";

/** Applies the filters in the address, which the static page cannot know. */
export const BlogPostsExplorer: FC<BlogPostsGridProps> = (props) => (
  <Suspense fallback={<BlogPostsGrid {...props} />}>
    <FilteredBlogPosts {...props} />
  </Suspense>
);

const FilteredBlogPosts: FC<BlogPostsGridProps> = (props) => {
  const searchParams = useSearchParams();
  return (
    <BlogPostsGrid
      {...props}
      urlFilters={new URLSearchParams(searchParams.toString())}
    />
  );
};
