interface Props {
  name: string
  widths: readonly number[]
  sizes: string
  alt: string
  width: number
  height: number
  className?: string
  priority?: boolean
}

/** AVIF with a WebP fallback, from public/media. */
export function Picture({ name, widths, sizes, alt, width, height, className, priority }: Props) {
  const set = (type: string) => widths.map((w) => `${import.meta.env.BASE_URL}media/${name}-${w}.${type} ${w}w`).join(', ')
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img
        src={`${import.meta.env.BASE_URL}media/${name}-${widths[1] ?? widths[0]}.webp`} srcSet={set('webp')} sizes={sizes}
        alt={alt} width={width} height={height} className={className} draggable={false}
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"
      />
    </picture>
  )
}
