import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Globe,
  Code2,
  Cpu,
  Layers,
  Activity,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  History,
  TrendingUp,
  Server,
  Database,
  Terminal,
  ArrowUpRight,
  Info,
  Palette
} from "lucide-react";
import MeshGradientBackground from "./components/MeshGradientBackground";
import LanguageChart from "./components/LanguageChart";
import RecentScansList from "./components/RecentScansList";
import { ScanResult, ScanHistoryItem } from "./types";

const SCAN_STEPS = [
  "Resolving DNS records and pinging host...",
  "Retrieving secure SSL/TLS certificate details...",
  "Analyzing HTTP response headers & cookies...",
  "Scanning source HTML structure & meta markers...",
  "Synthesizing tech signals with Gemini Search Grounding...",
];

const PRESETS = [
  { name: "Shopify Store", url: "shopify.com" },
  { name: "Stripe", url: "stripe.com" },
  { name: "Wikipedia", url: "wikipedia.org" },
  { name: "WordPress Org", url: "wordpress.org" },
  { name: "Tailwind CSS", url: "tailwindcss.com" }
];

export default function App() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);

  // Load Scan History from local storage on load
  useEffect(() => {
    const saved = localStorage.getItem("webify_scans_history") || localStorage.getItem("webfiy_scans_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Scan function
  const handleScan = async (targetUrlString: string) => {
    if (!targetUrlString.trim()) return;

    setIsLoading(true);
    setError(null);
    setScanStep(0);
    setResult(null);

    // Simulate stepping through progress
    const stepsInterval = setInterval(() => {
      setScanStep((prev) => {
        if (prev < SCAN_STEPS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1100);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrlString }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to scan website. Please verify the URL.");
      }

      const data: ScanResult = await response.json();
      clearInterval(stepsInterval);
      setScanStep(SCAN_STEPS.length); // Finished

      if (!data.detected) {
        setError("The website technical fingerprint could not be analyzed. The server may be offline, restricted, or blocked by firewalls.");
        setIsLoading(false);
        return;
      }

      setResult(data);

      // Save to local scan history
      const newItem: ScanHistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        url: data.url,
        timestamp: new Date().toISOString(),
        siteName: data.siteName,
        platform: data.platform.name,
        result: data,
      };

      setHistory((prev) => {
        const filtered = prev.filter((item) => item.url.toLowerCase() !== data.url.toLowerCase());
        const updated = [newItem, ...filtered].slice(0, 10);
        localStorage.setItem("webify_scans_history", JSON.stringify(updated));
        return updated;
      });

    } catch (e: any) {
      clearInterval(stepsInterval);
      setError(e.message || "An unexpected error occurred while communicating with the scanner service.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScan(url);
  };

  const handleSelectRecent = (item: ScanHistoryItem) => {
    setError(null);
    setResult(item.result);
    // Sync search bar url
    setUrl(item.url);
    // Smooth scroll down to result card
    setTimeout(() => {
      document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleDeleteRecent = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem("webify_scans_history", JSON.stringify(updated));
      return updated;
    });
  };

  const handleCopyReport = () => {
    if (!result) return;
    
    const markdownReport = `### Webify Technology Analysis: ${result.siteName}
- **Website URL:** ${result.url}
- **Primary Platform:** ${result.platform.name} (${result.platform.confidence}% Confidence)
- **Primary Hosting/CDN:** ${result.hostingAndCdn || "Not detected"}

#### Core Languages Detected:
${result.languages.map(l => `- **${l.name}**: ${l.percentageEstimate}% (${l.role})`).join("\n")}

#### Frameworks & UI Libraries:
${result.frameworksAndLibraries.map(f => `- **${f.name}** (${f.type})`).join("\n")}

#### Analytics & Trackers:
${result.analyticsAndTrackers.map(a => `- **${a}**`).join("\n")}

#### Technical Summary:
${result.summary}
    `;

    navigator.clipboard.writeText(markdownReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJson = () => {
    if (!result) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(result, null, 2))}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `webify_${result.siteName.toLowerCase().replace(/\s+/g, "_")}_stack.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    setIsExportingJson(true);
    setTimeout(() => setIsExportingJson(false), 2000);
  };

  return (
    <div id="webify-app" className="relative min-h-screen text-slate-100 flex flex-col font-sans selection:bg-purple-500/30 selection:text-purple-200 overflow-x-hidden">
      <MeshGradientBackground />

      {/* Navbar */}
      <nav id="webify-navbar" className="relative z-10 flex items-center justify-between px-6 md:px-10 h-20 border-b border-purple-500/10 backdrop-blur-sm bg-black/20 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.4)]">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
          <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-400 font-display">Webify</span>
        </div>
        <div className="flex gap-4 md:gap-8 text-sm font-medium text-slate-400 items-center">
          <span className="hidden md:inline hover:text-purple-400 cursor-pointer transition-colors">7.2M Websites Indexed</span>
          <span className="hidden sm:inline hover:text-purple-400 cursor-pointer transition-colors">Accuracy: 99.4%</span>
          <button className="px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 text-xs font-semibold transition-all">
            AI Active
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-12 md:py-20 flex flex-col items-center z-10">
        
        {/* Header Hero Section */}
        <div id="hero-header" className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            {/* Holographic Logo Icon */}
            <div className="relative mb-6 group">
              <div className="absolute inset-0 bg-purple-600 rounded-2xl blur-xl opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-900 flex items-center justify-center border border-purple-400/30 shadow-2xl">
                <Terminal className="w-8 h-8 text-white group-hover:rotate-6 transition-transform duration-300" />
              </div>
            </div>

            <h1 className="text-5xl md:text-6xl font-display font-extrabold tracking-tight text-white mb-4">
              Identify any <span className="text-purple-500 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-fuchsia-400">Web Stack.</span>
            </h1>
            <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
              Instant detection of CMS, web frameworks, languages, CDN hostings, and analytics trackers used by any website on the internet.
            </p>
          </motion.div>
        </div>

        {/* Search & Inputs Section */}
        <section id="scanner-controls" className="w-full max-w-3xl mb-12">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="p-1.5 rounded-2xl bg-slate-900 border border-purple-500/30 shadow-2xl relative group"
          >
            {/* Border glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 pointer-events-none" />

            <form onSubmit={onSubmit} className="relative flex flex-col md:flex-row items-stretch gap-2">
              <div className="relative flex-1 flex items-center">
                <Globe className="absolute left-4 w-5 h-5 text-purple-400/60" />
                <input
                  id="scanner-url-input"
                  type="text"
                  placeholder="Enter website URL (e.g. https://example.com)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isLoading}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-transparent font-sans text-sm md:text-lg text-white placeholder-slate-500 focus:outline-none focus:ring-0 focus:border-transparent"
                />
              </div>
              <button
                id="scan-trigger-btn"
                type="submit"
                disabled={isLoading || !url.trim()}
                className="relative px-8 py-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm md:text-base shadow-lg shadow-purple-600/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>Analyze</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Quick Presets */}
          <div id="presets-links" className="flex items-center gap-2 mt-4 flex-wrap text-xs text-gray-500 justify-center">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-purple-500" />
              Presets:
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset.url}
                id={`preset-${preset.url.replace(/\./g, "-")}`}
                onClick={() => {
                  setUrl(preset.url);
                  handleScan(preset.url);
                }}
                disabled={isLoading}
                className="px-2.5 py-1 rounded-md bg-purple-950/15 border border-purple-900/20 text-purple-300 hover:bg-purple-900/35 hover:text-purple-100 transition-colors"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </section>

        {/* Loading / Error States */}
        <section id="scanner-status" className="w-full max-w-3xl">
          <AnimatePresence mode="wait">
            
            {/* Loading sequence */}
            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-8 rounded-2xl bg-neutral-950/30 border border-white/5 backdrop-blur-md relative overflow-hidden"
              >
                {/* Horizontal progress scan line */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-pulse" />
                
                <div className="flex flex-col items-center text-center">
                  <div className="relative w-16 h-16 mb-6">
                    {/* Ring animation */}
                    <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
                    <div className="absolute inset-0 rounded-full border-2 border-t-purple-500 animate-spin" />
                  </div>

                  <h3 className="font-semibold text-lg text-gray-200 mb-2">Analyzing Tech Footprint</h3>
                  
                  {/* Step list indicator */}
                  <div className="space-y-2.5 w-full max-w-md mt-4 text-left">
                    {SCAN_STEPS.map((step, idx) => {
                      const isPast = idx < scanStep;
                      const isCurrent = idx === scanStep;
                      return (
                        <div
                          key={step}
                          className={`flex items-center gap-3 text-xs md:text-sm transition-opacity duration-300 ${
                            isPast ? "text-purple-400" : isCurrent ? "text-white font-medium" : "text-gray-600"
                          }`}
                        >
                          <div className={`w-2 h-2 rounded-full ${
                            isPast ? "bg-purple-500" : isCurrent ? "bg-purple-400 animate-ping" : "bg-neutral-800"
                          }`} />
                          <span className="truncate">{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Error box */}
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-5 rounded-xl bg-red-950/20 border border-red-500/30 text-red-200 text-sm flex gap-3 items-start backdrop-blur-md"
              >
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-300">Scan Incomplete</p>
                  <p className="text-xs text-red-400 mt-1 leading-relaxed">{error}</p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </section>

        {/* Results Visualizer Section */}
        <AnimatePresence>
          {result && !isLoading && (
            <motion.section
              key="results"
              id="results-section"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full max-w-3xl mt-6 space-y-6 scroll-mt-8"
            >
              
              {/* Top Meta info bar */}
              <div id="results-meta" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-neutral-950/30 border border-white/5 backdrop-blur-md">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-purple-400 px-2 py-0.5 rounded bg-purple-950/30 border border-purple-500/20">
                      Success
                    </span>
                    <span className="text-xs text-gray-500">
                      Fully Analyzed Stack
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-white mt-1 flex items-center gap-2">
                    {result.siteName}
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-purple-400 transition-colors"
                      title="Open website"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </h2>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <button
                    id="copy-report-btn"
                    onClick={handleCopyReport}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-neutral-900 border border-white/10 text-gray-300 text-xs font-semibold hover:border-purple-500/30 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Report</span>
                      </>
                    )}
                  </button>
                  <button
                    id="export-json-btn"
                    onClick={handleExportJson}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-neutral-900 border border-white/10 text-gray-300 text-xs font-semibold hover:border-purple-500/30 hover:text-white transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{isExportingJson ? "Exported!" : "Export JSON"}</span>
                  </button>
                </div>
              </div>

              {/* Bento Grid Results cards */}
              <div id="results-bento" className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Platform Card */}
                <div id="platform-card" className="md:col-span-2 p-6 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md hover:border-purple-500/25 transition-all duration-300 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Cpu className="w-5 h-5 text-purple-400" />
                      <h3 className="font-sans font-bold text-base text-slate-200">Primary Core Platform</h3>
                    </div>
                    
                    <div className="flex items-baseline gap-3 mb-2">
                      <span className="text-3xl font-extrabold text-white tracking-tight">
                        {result.platform.name}
                      </span>
                      <span className="text-xs font-mono font-medium text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-500/25">
                        {result.platform.confidence}% Match
                      </span>
                    </div>
                    
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      {result.platform.evidence}
                    </p>

                    {/* SHOW THEME HERE */}
                    {result.theme && (
                      <div className="mt-4 p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                            <Palette className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block text-xs text-slate-400 font-medium">Active Theme Detected</span>
                            <span className="text-sm font-bold text-white">{result.theme.name}</span>
                          </div>
                        </div>
                        {result.theme.id && (
                          <div className="text-left">
                            <span className="block text-[10px] text-slate-500 font-mono">THEME ID</span>
                            <span className="text-xs font-mono font-medium text-purple-300 px-1.5 py-0.5 bg-purple-500/10 rounded border border-purple-500/25">{result.theme.id}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Identified via generator headers, HTML tags, and DNS mapping.</span>
                  </div>
                </div>

                {/* Hosting & CDN info */}
                <div id="hosting-card" className="p-6 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md hover:border-purple-500/25 transition-all duration-300 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Server className="w-5 h-5 text-purple-400" />
                      <h3 className="font-sans font-bold text-base text-slate-200">Host Network</h3>
                    </div>
                    
                    <div className="bg-purple-500/5 border border-purple-500/10 rounded-xl p-4 mb-4">
                      <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1">CDN & Infrastructure</span>
                      <span className="text-base font-bold text-white block truncate">
                        {result.hostingAndCdn || "Unknown"}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {result.resolvedIp && (
                        <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
                          <span className="text-slate-400">IP Address</span>
                          <span className="font-mono text-purple-300 bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/10 font-medium">
                            {result.resolvedIp}
                          </span>
                        </div>
                      )}

                      {result.ipAsn && (
                        <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
                          <span className="text-slate-400">Autonomous System</span>
                          <span className="text-slate-300 font-mono text-right max-w-[150px] truncate" title={result.ipAsn}>
                            {result.ipAsn.split(" ")[0] || result.ipAsn}
                          </span>
                        </div>
                      )}

                      {result.ipCountry && (
                        <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
                          <span className="text-slate-400">Server Location</span>
                          <span className="text-slate-300 font-medium flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-slate-500" />
                            {result.ipCity ? `${result.ipCity}, ` : ""}{result.ipCountry}
                          </span>
                        </div>
                      )}

                      {result.dnsRecords && (result.dnsRecords.mx?.length || result.dnsRecords.ns?.length) ? (
                        <div className="pt-1">
                          <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1.5">Active DNS Records</span>
                          <div className="flex flex-wrap gap-1.5">
                            {result.dnsRecords.a && result.dnsRecords.a.length > 0 && (
                              <span className="text-[10px] font-mono text-slate-300 bg-slate-950/60 border border-white/5 px-1.5 py-0.5 rounded">
                                A ({result.dnsRecords.a.length})
                              </span>
                            )}
                            {result.dnsRecords.ns && result.dnsRecords.ns.length > 0 && (
                              <span className="text-[10px] font-mono text-slate-300 bg-slate-950/60 border border-white/5 px-1.5 py-0.5 rounded" title={result.dnsRecords.ns.join(", ")}>
                                NS ({result.dnsRecords.ns.length})
                              </span>
                            )}
                            {result.dnsRecords.mx && result.dnsRecords.mx.length > 0 && (
                              <span className="text-[10px] font-mono text-slate-300 bg-slate-950/60 border border-white/5 px-1.5 py-0.5 rounded" title={result.dnsRecords.mx.join(", ")}>
                                MX ({result.dnsRecords.mx.length})
                              </span>
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 mt-4 pt-2 border-t border-white/5 leading-normal flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-500/60" />
                    <span>Real-time WHOIS registries and active DNS resolver.</span>
                  </div>
                </div>

                {/* Language chart section */}
                <div id="languages-card" className="md:col-span-3 p-6 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md hover:border-purple-500/25 transition-all duration-300 shadow-xl">
                  <div className="flex items-center gap-2 mb-6">
                    <Code2 className="w-5 h-5 text-purple-400" />
                    <h3 className="font-sans font-bold text-base text-slate-200">Languages Profile</h3>
                  </div>
                  
                  <LanguageChart languages={result.languages} />
                </div>

                {/* AI Summary report */}
                <div id="summary-card" className="md:col-span-3 p-6 rounded-2xl bg-slate-900/40 border border-white/5 backdrop-blur-md hover:border-purple-500/25 transition-all duration-300 shadow-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Database className="w-5 h-5 text-purple-400" />
                    <h3 className="font-sans font-bold text-base text-slate-200">Architectural Summary</h3>
                  </div>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                      {result.summary}
                    </p>
                  </div>
                </div>

              </div>

            </motion.section>
          )}
        </AnimatePresence>

        {/* Scan History Container */}
        <section id="scan-history" className="w-full max-w-3xl mt-12 pt-12 border-t border-white/5">
          <div className="flex items-center gap-2 mb-6">
            <History className="w-5 h-5 text-purple-400" />
            <h3 className="font-sans font-bold text-lg text-gray-200">Recent Technical Scans</h3>
          </div>
          <RecentScansList
            scans={history}
            onSelect={handleSelectRecent}
            onDelete={handleDeleteRecent}
          />
        </section>

      </main>

      {/* Footer Info */}
      <footer id="webfiy-footer" className="w-full py-8 mt-12 border-t border-white/5 bg-black/40 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-gray-300">Webfiy</span>
            <span>&copy; 2026. All rights reserved.</span>
            <span className="text-gray-600">|</span>
            <span className="text-purple-400 font-medium">Powered by Grafixo</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500">
            <Info className="w-3.5 h-3.5" />
            <span>AI responses are grounded by real-time DNS & meta-tag crawls.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
