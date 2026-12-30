import { CheckCircle2, Code2, Layers, Server, Trophy, X } from 'lucide-react';
import type { RoadmapPathId, UserState } from '../types/app';
import { PROFESSION_CATALOG, PROFESSION_ORDER } from '../data/professionCourses';
import { computePathRating, getPathRankLabel } from '../data/pathRoadmaps';

interface ProfessionSwitcherModalProps {
  open: boolean;
  activeProfession: RoadmapPathId;
  state: UserState;
  onSelect: (pathId: RoadmapPathId) => void;
  onClose: () => void;
}

const ICONS: Record<RoadmapPathId, typeof Layers> = {
  fullstack: Layers,
  backend: Server,
  frontend: Code2,
  cpp: Trophy,
};

export function ProfessionSwitcherModal({
  open,
  activeProfession,
  state,
  onSelect,
  onClose,
}: ProfessionSwitcherModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Change Profession"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-3xl rounded-2xl border border-[#2f2822] bg-[#12100e] p-6 shadow-2xl anim-view-in">
        <div className="flex items-start justify-between gap-4 border-b border-[#241f1b] pb-4">
          <div>
            <p className="text-xs font-medium text-orange-400">Standalone Career Roadmaps</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#f4efe8]">
              Change Profession
            </h2>
            <p className="mt-1 text-xs text-[#a69c91]">
              Switch to a completely dedicated roadmap, online course curriculum, daily coding
              challenge, and 5 daily projects for your chosen profession. Your progress in every
              profession is saved separately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-[#8c8277] transition-colors hover:bg-[#1f1b17] hover:text-[#f4efe8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {PROFESSION_ORDER.map((pathId) => {
            const meta = PROFESSION_CATALOG[pathId];
            const Icon = ICONS[pathId];
            const active = pathId === activeProfession;
            const prog = state.pathProgress[pathId];
            const rating = computePathRating(pathId, prog);
            const rank = getPathRankLabel(rating);

            return (
              <button
                key={pathId}
                type="button"
                onClick={() => {
                  onSelect(pathId);
                  onClose();
                }}
                className={`group flex flex-col justify-between gap-4 rounded-2xl border p-5 text-left transition-all ${
                  active
                    ? `${meta.accentBorder} ${meta.accentBg}`
                    : 'border-[#26201b] bg-[#171412] hover:border-[#3d332a] hover:bg-[#1d1915]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${meta.accentBg} ${meta.accentText}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    {active && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-display text-base font-bold text-[#f4efe8]">
                      {meta.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#a69c91]">
                      {meta.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#26201b] pt-3 text-[11px]">
                  <span className="text-[#8c8277]">{meta.dailyFiveProjects.length} daily projects</span>
                  <span className="font-semibold text-[#f4efe8] tabular-nums">
                    {rating} · {rank}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
