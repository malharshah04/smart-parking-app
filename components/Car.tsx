export const PAINT = ["#f4f1e6", "#ff5470", "#ffc83d", "#2d5bd1", "#8a949e", "#16324f", "#f08a3c"];
// A car from above, nose up, centred on 0,0.
export default function Car({ paint = 1 }: { paint?: number }) {
  return (<g><rect x="-33" y="-64" width="72" height="136" rx="20" fill="#0d2b2433" /><rect x="-38" y="-38" width="76" height="20" rx="5" fill="#0d2b24" /><rect x="-38" y="28" width="76" height="20" rx="5" fill="#0d2b24" />
    <rect x="-33" y="-68" width="66" height="136" rx="19" fill={PAINT[paint % PAINT.length]} /><path d="M-25 -26Q0 -38 25 -26L21 -6H-21Z" fill="#0d2b24" /><path d="M-21 34H21L24 48Q0 56 -24 48Z" fill="#0d2b24" /><path d="M-28 -20L-24 -4V28L-28 40ZM28 -20L24 -4V28L28 40Z" fill="#0d2b24" />
    <rect x="-27" y="-65" width="14" height="7" rx="3" fill="#fff6c9" /><rect x="13" y="-65" width="14" height="7" rx="3" fill="#fff6c9" /><rect x="-27" y="60" width="13" height="6" rx="3" fill="#a80f2c" /><rect x="14" y="60" width="13" height="6" rx="3" fill="#a80f2c" /></g>);
}
