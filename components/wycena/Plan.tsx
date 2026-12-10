/** Rzut mieszkania — warstwy podświetlają się wg zaznaczonych prac (klasy s-<usługa>). */
export default function Plan({ services }: { services: string[] }) {
  return (
    <svg className={'plan ' + services.map((s) => 's-' + s).join(' ')} id="plan" viewBox="0 0 320 220" aria-hidden="true">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="wood" width="14" height="6" patternUnits="userSpaceOnUse">
          <rect width="14" height="6" fill="rgba(214,160,100,.22)" />
          <path d="M0 5.5h14M7 0v6" stroke="rgba(255,210,150,.25)" strokeWidth=".6" />
        </pattern>
        <pattern id="tile" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="rgba(200,215,255,.13)" />
          <path d="M0 .3h10M.3 0v10" stroke="rgba(220,230,255,.3)" strokeWidth=".5" />
        </pattern>
      </defs>
      <g className="lay l-pan">
        <rect x="10" y="10" width="180" height="120" />
        <rect x="190" y="10" width="120" height="120" />
      </g>
      <g className="lay l-ply">
        <rect x="10" y="130" width="100" height="80" />
        <rect x="110" y="130" width="125" height="80" />
      </g>
      <rect className="room r-laz" x="235" y="130" width="75" height="80" />
      <g className="lay l-laz">
        <rect x="235" y="130" width="75" height="80" />
        <rect x="270" y="136" width="34" height="18" rx="5" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1" />
        <circle cx="250" cy="198" r="6" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1" />
      </g>
      <g className="lay l-gk">
        <path d="M24 24h152v92H24z" />
        <path d="M204 24h92v92h-92z" />
      </g>
      <g className="wall">
        <rect x="10" y="10" width="300" height="200" />
        <path d="M190 10v120M10 130h300M110 130v80M235 130v80" />
      </g>
      <g className="lay l-gla">
        <path d="M10 10h300v200H10z" />
        <path d="M190 10v120M10 130h300M110 130v80M235 130v80" />
      </g>
      <g className="lay l-drz">
        <path d="M150 130a16 16 0 0 1 16-16" />
        <path d="M205 130a16 16 0 0 0 16-16" />
        <path d="M235 160a16 16 0 0 1 16 16" />
        <path d="M110 160a16 16 0 0 0-16 16" />
      </g>
      <g className="lay l-ele">
        <circle cx="30" cy="60" r="2.4" />
        <circle cx="100" cy="20" r="2.4" />
        <circle cx="170" cy="100" r="2.4" />
        <circle cx="210" cy="40" r="2.4" />
        <circle cx="295" cy="100" r="2.4" />
        <circle cx="40" cy="150" r="2.4" />
        <circle cx="90" cy="195" r="2.4" />
        <circle cx="150" cy="190" r="2.4" />
        <circle cx="290" cy="185" r="2.4" />
      </g>
      <g className="lay l-hyd">
        <path d="M30 205H300" />
        <path d="M60 205v-50M285 205v-30M255 205v-10" />
      </g>
      <text className="rname" x="100" y="74" textAnchor="middle">
        Salon
      </text>
      <text className="rname" x="250" y="74" textAnchor="middle">
        Sypialnia
      </text>
      <text className="rname" x="60" y="174" textAnchor="middle">
        Kuchnia
      </text>
      <text className="rname" x="172" y="174" textAnchor="middle">
        Przedpokój
      </text>
      <text className="rname n-laz" x="272" y="180" textAnchor="middle">
        Łazienka
      </text>
    </svg>
  );
}
