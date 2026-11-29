import { Fragment } from 'react';

/**
 * Splits a string into masked words for line-reveal animations.
 * Wrap one or more words in *asterisks* to render them in the italic caramel accent.
 * `reveal={false}` leaves the animation to the caller (used by the heroes).
 */
export default function SplitText({ text, as: Tag = 'span', className = '', reveal = true }) {
  const plain = text.replace(/\*/g, '');
  let em = false;
  const words = text.split(' ').map((raw) => {
    let w = raw;
    const opens = w.startsWith('*');
    if (opens) w = w.slice(1);
    const closes = w.endsWith('*');
    if (closes) w = w.slice(0, -1);
    if (opens) em = true;
    const word = { w, em };
    if (closes) em = false;
    return word;
  });
  return (
    <Tag className={`${reveal ? 'split' : 'hsplit'} ${className}`} aria-label={plain}>
      {words.map(({ w, em: isEm }, i) => (
        <Fragment key={i}>
          <span className="split__w" aria-hidden="true">
            <span className={`split__i${isEm ? ' is-em' : ''}`}>{w}</span>
          </span>
          {/* the space lives outside the masked inline-block, otherwise browsers collapse it */}
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  );
}
