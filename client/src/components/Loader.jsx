const Loader = ({ text = 'Loading...' }) => {
  return (
    <div className="flex min-h-56 items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-700" />
      <span className="text-sm font-medium text-slate-600">{text}</span>
    </div>
  );
};

export default Loader;
