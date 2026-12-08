function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-10 text-center shadow-2xl">
        <span className="inline-flex rounded-full bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-400">
          Frontend Foundation
        </span>

        <h1 className="mt-6 text-6xl font-bold tracking-tight text-white">
          Biz<span className="text-emerald-400">OS</span>
        </h1>

        <p className="mt-4 text-lg text-slate-400">
          Nền tảng quản lý doanh nghiệp thông minh
        </p>

        <div className="mt-8 space-y-3 text-left">
          {["React", "TypeScript", "Vite", "Tailwind CSS v4"].map(
            (technology) => (
              <div
                key={technology}
                className="flex items-center justify-between rounded-xl bg-slate-800 px-5 py-3"
              >
                <span className="font-medium text-slate-200">{technology}</span>

                <span className="text-sm font-medium text-emerald-400">
                  Ready
                </span>
              </div>
            ),
          )}
        </div>

        <button
          type="button"
          className="mt-8 w-full rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-600"
        >
          BizOS Platform
        </button>
      </div>
    </main>
  );
}

export default App;
