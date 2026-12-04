export default function Loading() {
  return (
    <div className="space-y-8 py-2">
      <div className="h-52 sm:h-60 rounded-[28px] w-full apple-shimmer" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 rounded-[22px] apple-shimmer" />
        ))}
      </div>

      <div className="space-y-4">
        <div className="h-7 w-52 rounded-full apple-shimmer" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-[22px] apple-shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}
