"use client";

import { Check, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setPostRead, useReadPosts } from "@/hooks/use-read-posts";

/** Sits after the date and read time; renders nothing until the article is marked as read. */
export const ReadLabel = ({ slug }: { slug: string }) => {
  if (!useReadPosts().has(slug)) return null;
  return (
    <>
      {" · "}
      <span className="whitespace-nowrap font-semibold text-foreground">
        <CircleCheck className="mr-1 inline h-3.5 w-3.5 align-[-0.125em]" aria-hidden="true" />
        Read
      </span>
    </>
  );
};

export const MarkAsReadButton = ({ slug }: { slug: string }) => {
  const isRead = useReadPosts().has(slug);
  return (
    <div className="mt-12 flex justify-center border-t border-border pt-8">
      <Button
        variant={isRead ? "default" : "outline"}
        aria-pressed={isRead}
        title={isRead ? "Mark as unread" : undefined}
        onClick={() => setPostRead(slug, !isRead)}
      >
        <Check aria-hidden="true" />
        {isRead ? "Marked as read" : "Mark as read"}
      </Button>
    </div>
  );
};
