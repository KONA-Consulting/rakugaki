/** KONA Consulting mark — burgundy square with white kona lettering. */
export function KonaMark({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <svg
      viewBox="0 0 1280 1280"
      className={className}
      style={style}
      role="img"
      aria-label="KONA Consulting"
    >
      <title>KONA Consulting</title>
      <rect width="1280" height="1280" fill="#8b0000" />
      <g fill="#fff">
        <path d="M181 469H211V653L319 559H363L235 670L370 792H328L211 687V792H181Z" />
        <path
          fillRule="evenodd"
          d="M476 552A122 123 0 1 1 476 798A122 123 0 1 1 476 552ZM476 582A92 93 0 1 0 476 768A92 93 0 1 0 476 582Z"
        />
        <path d="M619 559H649V600C670 570 698 552 732 552C792 552 822 596 822 658V792H792V661C792 610 772 582 731 582C684 582 649 618 649 667V792H619Z" />
        <path
          fillRule="evenodd"
          d="M961 552C999 552 1032 571 1052 601V559H1082V792H1052V750C1032 780 999 798 961 798C893 798 838 743 838 675C838 607 893 552 961 552ZM961 582C910 582 868 624 868 675C868 727 910 768 961 768C1012 768 1054 727 1054 675C1054 624 1012 582 961 582Z"
        />
      </g>
    </svg>
  )
}

export function KonaWordmark({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2.5">
        <KonaMark className="h-9 w-9 rounded-lg shadow-sm" />
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
            Rakugaki
          </div>
          <div className="text-[11px] font-medium tracking-[0.04em] text-muted-foreground uppercase">
            KONA Consulting
          </div>
        </div>
      </div>
    </div>
  )
}
