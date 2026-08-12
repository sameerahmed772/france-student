import { Link } from "@tanstack/react-router";

import logoMark from "@/assets/logo-mark.png";
import { SITE } from "@/lib/content";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src={logoMark}
      alt=""
      width={40}
      height={40}
      className={cn("size-9 shrink-0 object-contain", className)}
      aria-hidden="true"
    />
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", className)} aria-label={`${SITE.name} home`}>
      <LogoMark />
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">France Student</span>
        <span className="block text-sm font-semibold tracking-tight text-brand">Hub</span>
      </span>
    </Link>
  );
}
