export default function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden p-4">
      <div className="skeleton mb-4 aspect-square w-full" />
      <div className="skeleton mb-2 h-4 w-3/4" />
      <div className="skeleton mb-4 h-3 w-1/2" />
      <div className="flex items-center justify-between">
        <div className="skeleton h-5 w-16" />
        <div className="skeleton h-8 w-24" />
      </div>
    </div>
  );
}
