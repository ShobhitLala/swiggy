import { Activity, AlertCircle, CheckCircle2, Clock, RefreshCw, X } from 'lucide-react';
import type { DineoutMode, McpActivityEntry } from '../types';

interface McpActivityDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: McpActivityEntry[];
  mode: DineoutMode;
  onRefresh: () => void;
}

export function McpActivityDrawer({
  open,
  onClose,
  entries,
  mode,
  onRefresh,
}: McpActivityDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Swiggy MCP activity drawer"
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-stone-200">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-stone-900 text-sm">
                  Swiggy MCP activity
                </h2>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    mode === 'live'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {mode === 'live' ? 'Live' : 'Simulated'}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Backend-only gateway calls · {entries.length} logged
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 hover:text-stone-800 transition-colors"
              title="Refresh MCP activity"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 hover:text-stone-800 transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-orange-50/70 border-b border-orange-100 text-[11px] text-orange-900">
          Every restaurant search, detail lookup, slot check, booking, and status verification flows through the server-side <code className="font-mono font-semibold">DineoutGateway</code>. Zero tokens are exposed in the browser.
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {entries.length === 0 ? (
            <div className="text-center py-12 px-4">
              <Activity className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-700">
                No MCP calls logged yet
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Generate a shortlist, check slots, or confirm a table to watch live tool calls appear here.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {entry.status === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                    <code className="text-xs font-mono font-bold text-stone-900 truncate">
                      {entry.toolName}
                    </code>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        entry.mode === 'live'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {entry.mode === 'live' ? 'Live' : 'Simulated'}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-mono text-stone-600 bg-stone-100 px-1.5 py-0.5 rounded">
                      <Clock className="w-3 h-3" />
                      {entry.latencyMs}ms
                    </span>
                  </div>
                </div>

                <div className="bg-stone-50 rounded-lg p-2 border border-stone-100">
                  <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold mb-1">
                    Summarised args
                  </div>
                  <pre className="text-[11px] font-mono text-stone-700 whitespace-pre-wrap break-all">
                    {JSON.stringify(entry.summarisedArgs, null, 2)}
                  </pre>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-medium ${
                      entry.status === 'success'
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {entry.status === 'success'
                      ? 'Status: OK'
                      : `Error: ${entry.errorCode ?? 'FAILED'}`}
                  </span>
                  <span className="text-stone-400">
                    {new Date(entry.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>

                {entry.message && (
                  <p className="text-[11px] text-red-700 bg-red-50 rounded p-1.5 border border-red-100">
                    {entry.message}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
