function ChatSkeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export function ChatPageLoading() {
  return (
    <div
      aria-label="Loading Chat"
      className="flex h-[calc(100dvh-4rem)] min-h-[32rem] flex-col lg:h-dvh"
      role="status"
    >
      <span className="sr-only">Loading Chat</span>
      <div className="flex h-16 shrink-0 items-center border-b px-4 sm:px-6">
        <ChatSkeleton className="h-6 w-24" />
      </div>
      <div className="flex flex-1 items-center justify-center px-6">
        <div className="w-full max-w-md space-y-4 text-center">
          <ChatSkeleton className="mx-auto size-12 rounded-xl" />
          <ChatSkeleton className="mx-auto h-6 w-44" />
          <ChatSkeleton className="mx-auto h-4 w-full" />
          <ChatSkeleton className="mx-auto h-4 w-3/4" />
        </div>
      </div>
      <div className="border-t p-4 sm:p-6">
        <ChatSkeleton className="mx-auto h-14 w-full max-w-3xl rounded-xl" />
      </div>
    </div>
  );
}
