interface EduImpactLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * Official EduImpact wordmark using the tightly cropped logo asset.
 */
export function EduImpactLogo({
  variant = 'dark',
  className = 'h-8 w-auto',
}: EduImpactLogoProps) {
  return (
    <div className={`inline-flex shrink-0 items-center ${className}`}>
      <img
        src="/eduimpact-logo.png"
        alt="EduImpact"
        className={`h-full w-auto object-contain ${
          variant === 'dark'
            ? 'mix-blend-multiply'
            : 'invert mix-blend-screen'
        }`}
      />
    </div>
  );
}
