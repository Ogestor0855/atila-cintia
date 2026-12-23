import type { Gift } from '../../types';
import { resolveGiftPhoto } from '../../utils/giftPhoto';

export function GiftPhoto({ gift, className = '' }: { gift: Gift; className?: string }) {
  const src = resolveGiftPhoto(gift.photo);
  if (!src) return null;
  const isCustomGiftWebp = Boolean(gift.photo?.startsWith('gifts/'));
  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={src}
        alt={gift.name}
        loading="lazy"
        decoding="async"
        className={
          isCustomGiftWebp
            ? 'h-full w-full object-cover object-center'
            : 'h-full w-full origin-top scale-[1.18] object-cover object-top'
        }
      />
    </div>
  );
}
