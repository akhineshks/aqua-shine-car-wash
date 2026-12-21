import { useState } from 'react';
import { Car } from 'lucide-react';

/** Shows the service photo when it exists; otherwise a styled placeholder. */
export default function ServiceImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="grid h-44 place-items-center rounded-xl bg-gradient-to-br from-navy via-electric/30 to-cyan/30">
        <Car className="h-12 w-12 text-cyan/80" aria-hidden="true" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-44 w-full rounded-xl object-cover transition duration-500 hover:scale-105"
    />
  );
}
