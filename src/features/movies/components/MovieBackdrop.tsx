import { motion } from 'framer-motion'

import { getTmdbImageUrl } from '@/utils/tmdbImages'

export function MovieBackdrop({ path }: { path: string | null }) {
  const image = getTmdbImageUrl(path, 'w1280')
  if (!image) return null

  return (
    <div
      aria-hidden="true"
      className="backdrop-fade absolute inset-x-0 top-0 h-[--picture] lg:left-[16%] lg:h-full"
    >
      <motion.img
        key={image}
        src={image}
        alt=""
        fetchPriority="high"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="size-full object-cover object-top"
      />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-bg/90 to-transparent" />
    </div>
  )
}
