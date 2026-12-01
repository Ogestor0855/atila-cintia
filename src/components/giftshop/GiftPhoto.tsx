import type { Gift } from '../../types';

const photoModules = import.meta.glob('../../assets/photos/*.jpg', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function resolvePhoto(filename?: string) {
  if (!filename) return undefined;
  const entry = Object.entries(photoModules).find(([path]) => path.endsWith(filename));
  return entry?.[1];
}

export function GiftPhoto({ gift, className = '' }: { gift: Gift; className?: string }) {
  const src = resolvePhoto(gift.photo);
  return <img src={src} alt={gift.name} className={`object-cover ${className}`} />;
}
