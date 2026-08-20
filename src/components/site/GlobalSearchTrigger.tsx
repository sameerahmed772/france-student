import { useState, useEffect } from "react";
import { Search, Command } from "lucide-react";
import { SearchDialog } from "./SearchDialog";
import { useListingShortcuts } from "@/hooks/useListingShortcuts";

export function GlobalSearchTrigger() {
  const [open, setOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0);
  }, []);

  useListingShortcuts(() => setOpen(true));

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full border border-border/50 bg-secondary/30 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:bg-secondary/60 hover:border-brand/30 hover:text-foreground"
      >
        <Search className="size-3.5" />
        <span>Search...</span>
        <kbd className="hidden items-center gap-1 rounded border border-border bg-background px-1.5 font-sans text-[10px] font-medium text-muted-foreground sm:flex">
          {isMac ? <Command className="size-2.5" /> : 'Ctrl'} K
        </kbd>
      </button>
      <SearchDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
