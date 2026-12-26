import Link from 'next/link'
import { places } from '@/lib/places'
import { getSortedPosts } from '@/lib/posts'
import { SiteHeader, Ramp } from '@/components/SiteHeader'
import { PixelReveal } from '@/components/PixelReveal'
import { Landscape } from '@/components/Landscape'

const date = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export default function Home() {
  const posts = getSortedPosts()
  const names = posts.filter((p) => places[p.slug]).map((p) => ({ href: `/posts/${p.slug}`, title: p.title, x: places[p.slug].at[0], y: places[p.slug].at[1] }))
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="relative h-[760px] md:h-[max(680px,min(54.17vw,100svh))]">
        <Landscape places={names} className="absolute inset-0" />
        <div className="over-art pointer-events-none relative [&_a]:pointer-events-auto">
          <SiteHeader />
          <div className="mx-auto max-w-[1120px] px-5 pt-10 md:px-10 md:pt-14">
            <h1 className="max-w-[900px] text-[34px] leading-[1.15] tracking-[-0.01em] text-[var(--foreground)] md:text-[52px] md:leading-[1.08]">
              software engineer. LLM obsessive. i spend a lot of time figuring out how to make LLMs do{' '}
              <em className="text-[var(--accent)]"><PixelReveal text="interesting things" /></em>.
            </h1>
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-[1120px] px-5 md:px-10">
        <p className="max-w-[640px] pb-14 pt-8 text-[19px] leading-[1.6] text-[var(--muted)] md:pb-20">
          i work at{' '}
          <a href="https://talktoash.com" className="text-[var(--foreground)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[var(--accent)]">
            talktoash.com
          </a>
          , building AIs that help people with their mental wellbeing. for fun, i make LLMs generate narrative content,
          mostly for paradox games.
        </p>
        <h2 className="text-[28px] leading-tight text-[var(--foreground)]">Writing</h2>
        <p className="mb-8 mt-2 text-[17px] italic text-[var(--muted)]">
          Thoughts, things I&apos;m working on, ideas, experiments. Sometimes written by me, sometimes an LLM. Sometimes a mix.
        </p>
        <ol className="space-y-10 md:space-y-14">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/posts/${post.slug}`} className="group grid items-center gap-5 md:grid-cols-[400px_1fr] md:gap-12">
                <Landscape hour="night" crop={places[post.slug]?.crop} className="relative aspect-[8/5] w-full" />
                <div>
                  <h3 className="text-[30px] leading-[1.12] text-[var(--foreground)] transition-colors group-hover:text-[var(--accent)] [text-wrap:balance] md:text-[40px]">{post.title}</h3>
                  <p className="mt-3 text-[19px] leading-[1.5] text-[var(--muted)]">{post.excerpt}</p>
                  <div className="mono mt-4 text-[var(--muted)]">{date(post.date)}</div>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        <footer className="mono mb-10 mt-24 flex flex-col gap-4 text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <div className="flex gap-6">
            <a className="hover:text-[var(--foreground)]" href="mailto:jasonliggi@gmail.com">email</a>
            <a className="hover:text-[var(--foreground)]" href="https://x.com/liggi">x / @liggi</a>
            <a className="hover:text-[var(--foreground)]" href="https://github.com/liggi">github</a>
          </div>
          <div className="flex items-center gap-3"><Ramp /> liggi.dev</div>
        </footer>
      </main>
    </div>
  )
}
