export function NodeMark() {
  return (
    <div className="flex items-center space-x-2">
      <div className="flex h-4 w-4 items-center justify-center rounded-full border border-neutral-900">
        <div className="h-1 w-1 rounded-full bg-neutral-900" />
      </div>
      <span className="text-sm font-medium tracking-tighter">node.</span>
    </div>
  );
}
