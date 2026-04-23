export const Loader = ({ size = 'md', text = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizes[size]} relative`}>
        <div className="absolute inset-0 rounded-full border-2 border-blue-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
      </div>
      {text && <p className="text-sm text-slate-400 font-medium">{text}</p>}
    </div>
  );
};

export const PageLoader = () => (
  <div className="min-h-screen bg-[#040810] flex items-center justify-center">
    <div className="text-center space-y-4">
      <div className="w-12 h-12 mx-auto relative">
        <div className="absolute inset-0 rounded-full border-2 border-blue-500/10" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
        <div
          className="absolute inset-2 rounded-full border border-transparent border-t-cyan-400 animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '0.6s' }}
        />
      </div>
      <p className="text-slate-500 text-sm font-medium tracking-wider uppercase font-mono">
        Loading TaskFlow
      </p>
    </div>
  </div>
);

export const SkeletonCard = () => (
  <div className="card p-5 space-y-3 animate-pulse">
    <div className="flex justify-between">
      <div className="skeleton h-4 w-16 rounded" />
      <div className="skeleton h-4 w-10 rounded" />
    </div>
    <div className="skeleton h-5 w-3/4 rounded" />
    <div className="skeleton h-4 w-full rounded" />
    <div className="skeleton h-4 w-2/3 rounded" />
    <div className="flex gap-2 pt-1">
      <div className="skeleton h-6 w-16 rounded-lg" />
      <div className="skeleton h-6 w-16 rounded-lg" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 4 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default Loader;
