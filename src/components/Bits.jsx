import SplitText from './SplitText.jsx';

/** Eyebrow + masked headline + optional lede: the heading pattern used by every section. */
export function SectionHead({ eyebrow, title, lede, center = false, as = 'h2', size = '' }) {
  return (
    <div className={`head${center ? ' head--center' : ''}`}>
      <p className={`eyebrow${center ? ' eyebrow--center' : ''}`}>{eyebrow}</p>
      <SplitText as={as} text={title} className={`display${size ? ` display--${size}` : ''}`} />
      {lede && (
        <p className="lede" data-reveal>
          {lede}
        </p>
      )}
    </div>
  );
}

/** Framed photograph whose image drifts inside the frame on scroll. */
export function Photo({ src, alt, ratio = '4 / 5', className = '', parallax = 8, eager = false }) {
  return (
    <figure className={`photo ${className}`} style={{ aspectRatio: ratio }}>
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" data-parallax={parallax || undefined} />
    </figure>
  );
}
