// Marchio node. — cerchio + punto al centro = "un nodo" (design system §6).
// SVG inline per nitidezza su qualsiasi densità.

interface NodeLogoProps {
  className?: string;
  /** Dimensioni del segno (non del wordmark) */
  markClassName?: string;
  showWordmark?: boolean;
}

export function NodeLogo({
  className = "",
  markClassName = "h-4 w-4",
  showWordmark = true,
}: NodeLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2 text-neutral-900 ${className}`}>
      <svg
        className={`shrink-0 text-neutral-900 ${markClassName}`}
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={showWordmark}
        role={showWordmark ? undefined : "img"}
      >
        {!showWordmark && <title>node.</title>}
        <circle cx="8" cy="8" r="6.25" stroke="#171717" strokeWidth="1.25" />
        <circle cx="8" cy="8" r="1.25" fill="#171717" />
      </svg>
      {showWordmark && (
        <span className="text-sm font-medium tracking-tighter leading-none">node.</span>
      )}
    </div>
  );
}

/** Alias storico — stesso componente SVG */
export function NodeMark(props: Omit<NodeLogoProps, "showWordmark">) {
  return <NodeLogo {...props} showWordmark />;
}
