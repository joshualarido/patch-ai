import { Layers3 } from "lucide-react";

export function AppBrand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
        <Layers3 aria-hidden="true" className="size-4" />
      </span>
      <div>
        <p className="text-sm font-semibold tracking-tight">PATCH.AI</p>
        <p className="text-xs text-muted-foreground">Personal operating layer</p>
      </div>
    </div>
  );
}
