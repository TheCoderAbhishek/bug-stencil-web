import { StencilBug } from './StencilBug';

/** The bug inside its registration rings. Scales with its container. */
export function StencilEmblem({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative block aspect-square ${className ?? ''}`}>
      <svg viewBox="-14 -14 428 428" className="absolute -inset-[3.5%] size-[107%] text-on-header-brand">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="200" cy="200" r="199.25" strokeDasharray="4 8" />
          <circle cx="200" cy="200" r="163.25" />
        </g>
        <path fill="currentColor" d="M199-14h2v28h-2zM199 386h2v28h-2zM-14 199h28v2h-28zM386 199h28v2h-28z" />
      </svg>
      <StencilBug className="absolute inset-1/4 material-gold" />
    </span>
  );
}
