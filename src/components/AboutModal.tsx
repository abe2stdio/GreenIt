import { X } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Methodology and Dataset Policy"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xl bg-surface border border-line rounded-xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">
            Methodology &amp; Dataset Disclosure
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 text-[13px] text-ink-secondary leading-relaxed max-h-[75vh] overflow-y-auto">
          <section>
            <h3 className="text-xs font-semibold text-ink mb-1.5">
              Synthetic Dataset Policy
            </h3>
            <p>
              All population counts, daily facility demand estimates, park and recycling drop-off capacities, operating hours, and ward polygons are synthetic planning records constructed specifically for demonstration and policy simulation. No confidential, proprietary, or identifiable personal data is used.
            </p>
          </section>

          <section className="pt-4 border-t border-line">
            <h3 className="text-xs font-semibold text-ink mb-2">
              Composite Green Access Score (0–100)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-canvas rounded-lg border border-line">
                <div className="font-semibold text-ink">Capacity Adequacy · 40%</div>
                <div className="text-ink-muted mt-0.5">
                  Daily effective facility slots relative to local community demand.
                </div>
              </div>
              <div className="p-3 bg-canvas rounded-lg border border-line">
                <div className="font-semibold text-ink">Facility Mix Diversity · 22%</div>
                <div className="text-ink-muted mt-0.5">
                  Presence and density of parks, shaded plazas, drop-offs, and gardens.
                </div>
              </div>
              <div className="p-3 bg-canvas rounded-lg border border-line">
                <div className="font-semibold text-ink">Operating Hours · 22%</div>
                <div className="text-ink-muted mt-0.5">
                  Weekly average availability plus share of facilities open evenings and weekends.
                </div>
              </div>
              <div className="p-3 bg-canvas rounded-lg border border-line">
                <div className="font-semibold text-ink">Proximity &amp; Shade · 16%</div>
                <div className="text-ink-muted mt-0.5">
                  Drop-off hubs and shaded seating per 20k residents adjusted for heat exposure.
                </div>
              </div>
            </div>
          </section>

          <section className="pt-4 border-t border-line">
            <h3 className="text-xs font-semibold text-ink mb-1.5">
              Indicative Cost Model
            </h3>
            <p>
              Capital outlay estimates reflect modular municipal planning benchmarks ($0.42M per recycling micro-hub, $0.34M per shaded plaza, park lighting/trail expansion scaling with park count). Actual municipal procurement costs vary by land acquisition and local codes.
            </p>
          </section>

          <section className="pt-4 border-t border-line text-xs text-ink-muted">
            <div className="font-semibold text-ink">
              SPIRIT 2027 · Vibe Coding · ANITS CSD
            </div>
            <div className="mt-0.5">
              Problem Statement PS074 — Green Infrastructure Access
            </div>
            <div className="mt-0.5">
              Team VC015 Jolly Roger · Danda Sree Chaitanya &amp; Jandrajupalli Efraim
            </div>
          </section>
        </div>

        <div className="px-6 py-3.5 border-t border-line bg-canvas/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-lg transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
