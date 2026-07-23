import React from "react";
import { cn } from "@/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg";
  isOnline?: boolean;
}

export function Avatar({ className, src, name, size = "md", isOnline = false, ...props }: AvatarProps) {
  const getInitials = (n: string) => {
    const parts = n.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  const sizeClasses = {
    xs: "w-7 h-7 text-[10px]",
    sm: "w-9 h-9 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-14 h-14 text-base",
  }[size];

  return (
    <div className={cn("relative shrink-0 select-none", className)} {...props}>
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-bold tracking-wider overflow-hidden bg-slate-800 border border-slate-700/80 text-slate-300",
          sizeClasses
        )}
      >
        {src ? (
          <img src={src} alt={name || "User Avatar"} className="w-full h-full object-cover" />
        ) : (
          <span>{name ? getInitials(name) : "U"}</span>
        )}
      </div>

      {isOnline && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full border border-slate-950 bg-emerald-500",
            size === "xs" && "w-2 h-2",
            size === "sm" && "w-2.5 h-2.5",
            size === "md" && "w-3.5 h-3.5",
            size === "lg" && "w-4 h-4"
          )}
        />
      )}
    </div>
  );
}
export default Avatar;
