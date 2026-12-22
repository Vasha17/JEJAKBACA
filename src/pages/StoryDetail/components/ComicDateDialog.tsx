import { useEffect, useState } from "react";
import {
  addDays, addMonths, endOfMonth, endOfWeek, format, isAfter,
  isSameDay, isSameMonth, startOfMonth, startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/component/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/component/ui/dialog";

export function ComicDateDialog({ open, onOpenChange, onSave }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (date: string) => void;
}) {
  const [date, setDate] = useState(new Date());
  const [month, setMonth] = useState(new Date());

  useEffect(() => {
    if (open) { setDate(new Date()); setMonth(new Date()); }
  }, [open]);

  const days: Date[] = [];
  const last = endOfWeek(endOfMonth(month));
  for (let d = startOfWeek(startOfMonth(month)); d <= last; d = addDays(d, 1)) days.push(d);

  const nav = "h-8 w-8 rounded-lg flex items-center justify-center bg-secondary hover:bg-muted";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[92vw] max-w-sm rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="text-lg">Last Comic Update</DialogTitle>
          <p className="text-sm text-muted-foreground">{format(date, "EEEE, d MMM yyyy")}</p>
        </DialogHeader>

        <div className="flex items-center justify-between">
          <button type="button" className={nav} onClick={() => setMonth(addMonths(month, -1))}>
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-bold">{format(month, "MMMM yyyy")}</span>
          <button type="button" className={nav} onClick={() => setMonth(addMonths(month, 1))}>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
            <span key={d} className="py-1 text-muted-foreground">{d}</span>
          ))}
          {days.map(d => (
            <button
              key={d.toISOString()}
              type="button"
              disabled={isAfter(d, new Date())}
              onClick={() => { setDate(d); setMonth(d); }}
              className={`h-9 rounded-lg transition-colors disabled:opacity-20 ${
                isSameDay(d, date)
                  ? "bg-primary text-primary-foreground font-bold"
                  : isSameMonth(d, month)
                  ? "hover:bg-secondary"
                  : "text-muted-foreground/40 hover:bg-secondary"
              }`}
            >
              {d.getDate()}
            </button>
          ))}
        </div>

        <Button
          className="w-full h-11"
          onClick={() => {
            onSave(format(date, "yyyy-MM-dd"));
            onOpenChange(false);
          }}
        >
          Done
        </Button>
      </DialogContent>
    </Dialog>
  );
}