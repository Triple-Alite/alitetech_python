interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Renders the supplied ALITETECH logo directly from /assets/aistudio/image_945d5222.png
 * using pixel-verified container proportions (1407:214 crop of the 1599x1599 source)
 * so the original wordmark is crisp, prominent, and never distorted.
 */
export function BrandLogo({ variant = 'light', className = '' }: BrandLogoProps) {
  if (variant === 'dark') {
    return (
      <span className={`inline-flex items-center rounded-[4px] bg-[#ebe9ea] px-3 py-1.5 ${className}`}>
        <span className="relative block w-[138px] aspect-[1407/214] overflow-hidden shrink-0">
          <img
            src="/assets/aistudio/image_945d5222.png"
            alt="ALITETECH logo"
            className="absolute w-[113.65%] h-[747.20%] max-w-none -left-[6.54%] -top-[310.75%] select-none"
            draggable={false}
          />
        </span>
      </span>
    );
  }

  return (
    <span className={`relative block w-[144px] sm:w-[156px] aspect-[1407/214] overflow-hidden shrink-0 ${className}`}>
      <img
        src="/assets/aistudio/image_945d5222.png"
        alt="ALITETECH logo"
        className="absolute w-[113.65%] h-[747.20%] max-w-none -left-[6.54%] -top-[310.75%] brightness-[1.06] contrast-[1.10] mix-blend-multiply select-none"
        draggable={false}
      />
    </span>
  );
}
