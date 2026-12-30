import { cn } from "@/lib/utils/cn";

interface MosaicLogoProps {
  className?: string;
  showText?: boolean;
  size?: number;
}

export function MosaicLogo({ className, showText = true, size = 32 }: MosaicLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mosaic AI Shield Logo"
      >
        {/* Geometric mosaic pieces forming a protective shield */}
        <path
          d="M20 3L6 8.5V19.5C6 28.2 12 34.8 20 37.5C28 34.8 34 28.2 34 19.5V8.5L20 3Z"
          stroke="#232D39"
          strokeWidth="1.5"
          fill="#111820"
        />
        {/* Top-left mosaic facet */}
        <path d="M20 5.2L8.5 9.8V18.5L20 14.5V5.2Z" fill="#10B981" fillOpacity="0.9" />
        {/* Top-right mosaic facet */}
        <path d="M20 5.2L31.5 9.8V18.5L20 14.5V5.2Z" fill="#14B8A6" fillOpacity="0.75" />
        {/* Mid-left mosaic facet */}
        <path d="M8.5 20.2V19.8L20 16V26.2L11.2 28.5C9.5 26.2 8.5 23.3 8.5 20.2Z" fill="#14B8A6" fillOpacity="0.55" />
        {/* Mid-right mosaic facet */}
        <path d="M31.5 20.2V19.8L20 16V26.2L28.8 28.5C30.5 26.2 31.5 23.3 31.5 20.2Z" fill="#10B981" fillOpacity="0.65" />
        {/* Bottom keystone facet */}
        <path d="M20 27.6L12.4 29.6C14.4 32.3 17 34.3 20 35.4C23 34.3 25.6 32.3 27.6 29.6L20 27.6Z" fill="#10B981" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-semibold tracking-tight text-foreground">
            Mosaic AI
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted">
            Exposure Firewall
          </span>
        </div>
      )}
    </div>
  );
}
