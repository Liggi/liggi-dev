import { Landscape } from '@/components/Landscape'
import { places } from '@/lib/places'

/** The post's own corner of the fjord, after dark. */
export function PostBanner({ slug }: { slug: string }) {
  return <Landscape hour="night" fade crop={places[slug].banner} className="relative mt-6 h-[220px] md:h-[max(300px,24.44vw)]" />
}
