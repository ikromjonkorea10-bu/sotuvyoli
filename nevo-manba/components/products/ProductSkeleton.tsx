export default function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl2 border border-line bg-surface" aria-hidden>
      <div className="aspect-square shimmer" />
      <div className="space-y-2 p-3.5">
        <div className="h-4 w-20 rounded shimmer" />
        <div className="h-4 w-full rounded shimmer" />
        <div className="h-3 w-3/4 rounded shimmer" />
        <div className="h-11 w-full rounded-lg shimmer" />
      </div>
    </div>
  );
}
