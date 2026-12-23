// Lettering on a 7 × 9 grid, with a bridge drawn on the smaller grid below.
const glyphs: Record<string, string> = {
  J: "M1 0H7V8H6V9H1V8H0V6H1V7H2V8H5V7H6V1H1Z",
  A: "M0 9V2H1V1H2V0H5V1H6V2H7V9H6V5H1V9ZM1 4H6V2H5V1H2V2H1Z",
  E: "M0 0H7V1H1V4H6V5H1V8H7V9H0Z",
  H: "M0 0H1V4H6V0H7V9H6V5H1V9H0Z",
  O: "M1 0H6V1H7V8H6V9H1V8H0V1H1ZM1 1V8H6V1Z",
  L: "M0 0H1V8H7V9H0Z",
};

function Line({ word, y }: { word: string; y: number }) {
  return Array.from(word, (letter, i) => (
    <path key={i} transform={`translate(${i * 8} ${y})`} d={glyphs[letter]} fillRule="evenodd" />
  ));
}

export function Signature() {
  return (
    <svg aria-hidden="true" viewBox="0 0 39 19" width="780" height="380" fill="currentColor" style={{ width: "100%", height: "auto" }}>
      <Line word="JAEHO" y={0} />
      <Line word="LEE" y={10} />
      <g transform="translate(24 10) scale(.125)" shapeRendering="crispEdges">
        <path fill="#ffb636" d="M83 4h8v1h3v2h2v2h1v3h1v7h-1v3h-2v2h-2v1H81v-1h-2v-2h-2v-3h-1v-7h1V9h1V7h2V5h3z" />
        <path opacity=".23" d="M0 47V34h4v-4h3v3h3v5h4v-9h2v-5h2v5h2v8h6v4h8v-3h8v-5h5v-3h4v-3h6v3h7v4h8v4h8v-7h9v5h7V20h5v-4h3v3h2v18h3V25h6v-4h2v4h3v22z" />
        <path d="M2 11h4v1h2v2h2v-2h2v-1h4v2h-3v1h-2v2H7v-2H5v-1H2zM41 4h3v1h3v2h2V5h3V4h3v2h-3v1h-2v2h-4V7h-2V6h-3zM55 16h3v1h2v1h2v-1h2v-1h3v2h-3v1h-2v1h-2v-1h-2v-1h-3z" />
        <path d="M0 44h120v3H0zm23-33h4v43h-4zm61 0h4v43h-4zM0 39h4v-2h4v-2h3v-3h3v-3h2v-3h2v-4h2v-5h3v6h-2v4h-2v4h-2v3h-3v3h-3v2H7v2H0z" />
        <path d="M27 15h2v5h2v4h2v3h3v3h3v2h4v2h6v1h13v-1h6v-2h4v-2h3v-3h3v-3h2v-4h2v-5h2v8h-2v4h-2v3h-3v2h-3v2h-4v2h-5v1H46v-1h-5v-2h-4v-2h-3v-2h-3v-3h-2v-4h-2zM88 14h2v6h2v5h2v3h3v3h3v3h4v2h5v2h6v1h5v2h-7v-1h-6v-2h-5v-2h-4v-2h-3v-3h-3v-3h-2v-5h-2z" />
        {[37,33,25,23,30,34,36,37,37,36,34,30,23,23,33,37,39].map((top, i) =>
          <rect key={i} x={6 + 6.6 * i} y={top} width="1" height={45 - top} />
        )}
        <path d="M19 53h12v3H19zm61 0h12v3H80zM0 55h11v2H0zm34 0h9v2h-9zm24 0h18v2H58zm42 0h20v2h-20zm-91 5h29v2H9zm41 1h9v2h-9zm17-1h24v2H67zm31 1h5v2h-5zm12-1h10v2h-10zM0 65h18v2H0zm25 1h9v2h-9zm17-1h33v2H42zm36 1h28v2H78zM12 70h15v2H12zm25 0h7v2h-7zm22 0h9v2h-9zm26 0h9v2h-9zm23 0h12v2h-12z" />
        <path d="M43 52h4v-3h7v3h8v2h-2v2h-2v2H46v-2h-2v-2h-1z" />
      </g>
    </svg>
  );
}

// Five-by-seven capitals keep section names readable at small sizes.
const letters: Record<string, number[]> = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,15], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30],
  T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14], W:[17,17,17,21,21,21,10],
};

export function PixelWord({ text }: { text: string }) {
  const paths = Array.from(text, (letter, index) =>
    letters[letter].map((row, y) =>
      Array.from({ length: 5 }, (_, x) =>
        row & (16 >> x) ? `M${index * 6 + x} ${y}h1v1h-1z` : ""
      ).join("")
    ).join("")
  ).join("");
  return <svg aria-hidden="true" viewBox={`0 0 ${text.length * 6 - 1} 7`} height="1em" fill="currentColor">
    <path d={paths} />
  </svg>;
}
