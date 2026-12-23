interface SectionPhotoBackdropProps {
  src: string;
  positionClass?: string;
  variant?: 'editorial' | 'balanced';
  surface?: 'white' | 'offwhite';
}

/**
 * Full-bleed responsive photographic section background with cover/no-repeat
 * framing and a warm off-white (#FAF7F2) editorial veil so every section shares
 * the unified wedding invitation atmosphere while preserving high legibility.
 */
export function SectionPhotoBackdrop({
  src,
  positionClass = 'bg-center',
  variant = 'editorial',
}: SectionPhotoBackdropProps) {
  const verticalGradient =
    variant === 'balanced'
      ? 'linear-gradient(180deg, rgba(250, 247, 242, 0.93) 0%, rgba(250, 247, 242, 0.87) 38%, rgba(250, 247, 242, 0.91) 76%, rgba(250, 247, 242, 0.96) 100%)'
      : 'linear-gradient(180deg, rgba(250, 247, 242, 0.92) 0%, rgba(250, 247, 242, 0.86) 38%, rgba(250, 247, 242, 0.90) 74%, rgba(250, 247, 242, 0.96) 100%)';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        className={`absolute inset-0 bg-cover bg-no-repeat opacity-38 ${positionClass}`}
        style={{ backgroundImage: `url(${src})` }}
      />
      <div className="absolute inset-0" style={{ background: verticalGradient }} />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(240, 231, 220, 0.45) 0%, transparent 66%), radial-gradient(ellipse 80% 45% at 50% 100%, rgba(232, 220, 206, 0.42) 0%, transparent 68%)',
        }}
      />
    </div>
  );
}
