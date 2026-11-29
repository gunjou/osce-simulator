import { cn } from './cn'

// Maskot Syndrome (port dari v2-landing-ukaisyndrome/src/components/ui/Mascot.jsx): bentuk logo
// (kepala + buku terbuka + tangan kapsul) yang sedang membaca. Animasi `mascot-*` di index.css. Dekoratif.
const PAGE_LEFT = 'M150.5 447.1C143 448.1 131.3 451.3 126.7 453.7C122.2 456 116 462 113.7 466.4C111.8 470 111.5 472.5 111.2 485.4C110.9 498.2 111 500.2 112.3 499.7C116.1 498.3 130.3 497.9 139 499C173 503.4 201 523.6 215.5 554.2C217.9 559.4 221 567.6 222.2 572.6L224.5 581.5V769.5L222.2 778.4C215.1 806.3 196.2 829.8 170.5 842.7C153.6 851.3 130.1 854.8 112.8 851.4L110 850.8V865.8C110 887.2 112.6 893.2 124.3 898.9C131.6 902.5 138.4 903.4 171.5 905C306.4 911.5 423.7 950.4 498.7 1013.4C504 1017.9 509.1 1022.1 510.1 1022.9C512 1024.2 512 1018.2 512 785.6V547L504.3 542.5C480.9 528.6 435.2 509.5 383.5 492C284.2 458.4 196.1 441.4 150.5 447.1Z'
const PAGE_RIGHT = 'M868.5 447C817.9 452.1 751.1 468.1 680.5 492C628.8 509.5 583.1 528.6 559.8 542.5L552 547V785.6C552 1018.2 552 1024.2 553.9 1022.9C554.9 1022.1 560 1017.9 565.3 1013.4C640.3 950.4 757.6 911.5 892.5 905C925.6 903.4 932.4 902.5 939.7 898.9C951.4 893.2 954 887.2 954 865.8V850.8L951.3 851.4C933.9 854.8 910.4 851.3 893.5 842.7C867.8 829.8 848.9 806.3 841.8 778.4L839.5 769.5V581.5L841.8 572.6C851.9 532.9 884.3 504.2 925 499C933.7 497.9 947.9 498.3 951.7 499.7C953 500.2 953.1 498.2 952.8 485.4C952.5 472.4 952.2 470 950.3 466.4C945.6 457.6 936.1 451.8 921 448.3C913 446.6 881.2 445.8 868.5 447Z'
const COLLAR = 'M506 377V387C456 390 411 402 378 417L370 420L396 429C452 447 500 467 523 481L532 487L541 481C564 467 612 447 668 429L694 420L686 417C653 402 608 390 567 387H558V377Z'

const SMILE = <path d="M508 300q24 20 48 0" className="fill-none stroke-ink" strokeWidth={10} strokeLinecap="round" />

function MascotHead({ className }: { className?: string }) {
  return (
    <g className={className}>
      <circle cx="532" cy="208" r="170" fill="currentColor" />
      <g className="mascot-eyes">
        <ellipse cx="470" cy="225" rx="42" ry="48" className="fill-bg" />
        <ellipse cx="594" cy="225" rx="42" ry="48" className="fill-bg" />
        <g className="mascot-pupils fill-ink">
          <circle cx="470" cy="243" r="20" />
          <circle cx="594" cy="243" r="20" />
        </g>
      </g>
      <circle cx="420" cy="290" r="18" className="fill-brand opacity-30" />
      <circle cx="644" cy="290" r="18" className="fill-brand opacity-30" />
      {SMILE}
    </g>
  )
}

// Tangan kapsul dua warna: separuh atas putih, separuh bawah kuning.
function Hand({ x }: { x: number }) {
  return (
    <g className="mascot-hand">
      <rect x={x} y="562" width="112" height="225" rx="56" className="fill-accent" />
      <path d={`M${x} 674V618a56 56 0 0 1 112 0V674Z`} className="fill-bg" />
    </g>
  )
}

export function Mascot({ className }: { className?: string }) {
  return (
    <svg viewBox="-60 -60 1184 1150" aria-hidden className={cn('w-full overflow-visible', className)}>
      <g className="fill-fg opacity-20">
        <g className="mascot-float"><rect x="-40" y="120" width="120" height="48" rx="24" transform="rotate(-30 20 144)" /></g>
        <circle className="mascot-float [animation-delay:-2s]" cx="960" cy="140" r="34" />
        <g className="mascot-float [animation-delay:-4s]"><rect x="980" y="330" width="96" height="40" rx="20" transform="rotate(25 1028 350)" /></g>
      </g>
      <g className="mascot-body text-accent">
        <MascotHead className="mascot-head" />
        <path d={COLLAR} className="fill-accent" />
        <path d={PAGE_LEFT} className="fill-accent" />
        <path d={PAGE_RIGHT} className="fill-accent" />
        <path d={PAGE_RIGHT} className="mascot-page fill-accent-hover" />
        <Hand x={55} />
        <Hand x={897} />
      </g>
    </svg>
  )
}
