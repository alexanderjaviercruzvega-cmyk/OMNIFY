/**
 * Fondo ambiental futurista: halos de color de marca + retícula sutil.
 * Puramente decorativo y no interactivo.
 */
export function AuroraBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-48 -left-32 size-[32rem] rounded-full bg-brand-violet/25 blur-[120px]" />
      <div className="absolute top-1/4 -right-40 size-[34rem] rounded-full bg-brand-blue/20 blur-[130px]" />
      <div className="absolute -bottom-48 left-1/4 size-[30rem] rounded-full bg-brand-cyan/15 blur-[120px]" />

      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,transparent_0%,var(--background)_78%)]" />
    </div>
  )
}
