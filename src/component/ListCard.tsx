import { BookOpen, Trash2, Clock } from "lucide-react";
import { ReadingList } from "@/lib/types";

interface ListCardProps {
  list: ReadingList;
  onDelete?: () => void;
}

export function ListCard({ list, onDelete }: ListCardProps) {
  const stories = list.stories || [];
  const count = list.count ?? stories.length;
  const covers: string[] = stories.map((s: any) => s.coverUrl).filter(Boolean).slice(0, 5);
  const listColor = list.color || "#3b82f6";

  const getRelativeTime = (input: any) => {
    if (!input) return "Just now";
    const date = new Date(input);
    if (isNaN(date.getTime())) return "Unknown";
    const sec = Math.floor((Date.now() - date.getTime()) / 1000);
    const units: [number, string][] = [[31536000, "y"], [2592000, "mo"], [86400, "d"], [3600, "h"], [60, "m"]];
    for (const [size, label] of units) {
      if (sec > size) return `${Math.floor(sec / size)}${label} ago`;
    }
    return "Just now";
  };
  const timeAgo = getRelativeTime(list.updatedAt);

  return (
    <div className="group w-full rounded-2xl bg-card border border-border p-2 transition-colors hover:border-primary/40 cursor-pointer">
      <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-secondary">
        {covers.length > 0 ? (
          <div className="absolute inset-y-0 -left-6 -right-6 flex gap-1.5">
            {covers.map((src, i) => (
              <div key={i} className="flex-1 min-w-0 h-full overflow-hidden -skew-x-[10deg]">
                <img
                  src={src}
                  alt=""
                  className="h-full w-[calc(100%+48px)] -ml-6 max-w-none object-cover skew-x-[10deg]"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: `${listColor}26` }} />
        )}

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `linear-gradient(to bottom, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.4) 60%, ${listColor}dd 85%, ${listColor} 100%)` }}
        />

        <div className="absolute inset-x-0 bottom-0 p-3 space-y-2">
          <h3 className="text-base sm:text-lg font-extrabold leading-tight line-clamp-1 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {list.name}
          </h3>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-white/10 backdrop-blur-sm">
                <BookOpen size={12} className="text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">
                  {count} {count === 1 ? "Story" : "Stories"}
                </span>
                <div className="flex items-center gap-1 mt-0.5">
                  <Clock size={10} className="text-white/70" />
                  <span className="text-[10px] text-white/70">{timeAgo}</span>
                </div>
              </div>
            </div>
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete();
                }}
                className="p-2 rounded-lg bg-red-500/80 hover:bg-red-500 text-white transition-all hover:scale-110 active:scale-95"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}