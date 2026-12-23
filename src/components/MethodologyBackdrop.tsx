interface MethodologyBackdropProps {
  heightClass?: string;
  imageBase?: 'methodology-bg' | 'about-bg';
  objectPositionClass?: string;
}

export function MethodologyBackdrop({
  heightClass = 'h-[230px] sm:h-[330px] lg:h-[410px]',
  imageBase = 'methodology-bg',
  objectPositionClass = 'object-[50%_20%]',
}: MethodologyBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 overflow-hidden select-none ${heightClass}`}
    >
      {/* Artwork showcased brightly in the upper band above the text */}
      <picture>
        <source
          type="image/webp"
          srcSet={`/assets/${imageBase}-800.webp 800w, /assets/${imageBase}.webp 1600w`}
          sizes="100vw"
        />
        <img
          src={`/assets/${imageBase}.png`}
          alt=""
          width={1600}
          height={900}
          decoding="async"
          className={`w-full h-full object-cover ${objectPositionClass} opacity-85`}
        />
      </picture>

      {/* Smooth edge feather dissolving completely to --ink-soft (#080808) before text begins */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0) 14%, rgba(8, 8, 8, 0) 56%, rgba(8, 8, 8, 0.85) 84%, #080808 100%)',
        }}
      />
    </div>
  );
}
