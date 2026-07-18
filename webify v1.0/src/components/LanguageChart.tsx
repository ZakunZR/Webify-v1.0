import { LanguageInfo } from "../types";

const LANGUAGE_COLORS: Record<string, string> = {
  html: "bg-amber-500 shadow-amber-500/20",
  css: "bg-blue-500 shadow-blue-500/20",
  javascript: "bg-yellow-500 shadow-yellow-500/20",
  typescript: "bg-sky-500 shadow-sky-500/20",
  php: "bg-indigo-500 shadow-indigo-500/20",
  python: "bg-emerald-500 shadow-emerald-500/20",
  ruby: "bg-rose-500 shadow-rose-500/20",
  go: "bg-cyan-500 shadow-cyan-500/20",
  java: "bg-red-500 shadow-red-500/20",
};

export default function LanguageChart({ languages }: { languages: LanguageInfo[] }) {
  if (!languages || languages.length === 0) {
    return (
      <div id="no-lang-data" className="text-gray-400 text-sm py-4 italic">
        No language metrics available.
      </div>
    );
  }

  // Sort languages descending by percentage
  const sortedLanguages = [...languages].sort((a, b) => b.percentageEstimate - a.percentageEstimate);

  // Helper to get color class
  const getColorClass = (langName: string): string => {
    const key = langName.toLowerCase();
    return LANGUAGE_COLORS[key] || "bg-purple-500 shadow-purple-500/20";
  };

  // Check if percentages add up to something reasonable, if not, scale them or leave as is
  const totalPercentage = sortedLanguages.reduce((sum, item) => sum + item.percentageEstimate, 0);

  return (
    <div id="language-chart-container" className="space-y-6">
      {/* Visual Stacked Bar */}
      <div id="stacked-bar-container" className="relative">
        <h4 className="text-xs font-mono uppercase tracking-wider text-purple-300 mb-2.5">
          Language Distribution
        </h4>
        <div id="stacked-bar" className="h-4 w-full rounded-full bg-neutral-900 overflow-hidden flex shadow-inner border border-white/5">
          {sortedLanguages.map((lang, index) => {
            // Render proportional slice
            const widthPct = totalPercentage > 0 
              ? (lang.percentageEstimate / totalPercentage) * 100 
              : 100 / sortedLanguages.length;
            
            return (
              <div
                key={lang.name}
                id={`bar-slice-${lang.name.toLowerCase()}`}
                className={`h-full transition-all duration-500 ${getColorClass(lang.name)}`}
                style={{ width: `${widthPct}%` }}
                title={`${lang.name}: ${lang.percentageEstimate}%`}
              />
            );
          })}
        </div>
      </div>

      {/* Language breakdown with detailed roles */}
      <div id="language-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sortedLanguages.map((lang) => {
          const colorClass = getColorClass(lang.name);
          return (
            <div
              key={lang.name}
              id={`lang-card-${lang.name.toLowerCase()}`}
              className="flex items-start gap-3 p-3 rounded-lg bg-neutral-950/40 border border-white/5 hover:border-purple-500/25 transition-all group"
            >
              {/* Color Dot indicator */}
              <div className={`mt-1.5 w-3 h-3 rounded-full ${colorClass} shrink-0 shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans font-semibold text-sm text-gray-200 group-hover:text-purple-300 transition-colors">
                    {lang.name}
                  </span>
                  <span className="font-mono text-xs font-bold text-purple-400">
                    {lang.percentageEstimate}%
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-1 leading-normal truncate">
                  {lang.role}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
