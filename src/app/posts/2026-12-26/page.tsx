import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { PostBanner } from '@/components/PostBanner'
import { Ramp } from '@/components/SiteHeader'
import { Section, P } from '@/components/post'

const title = 'Giving my coding agents a place to work'
const description = 'Trying out a version of Lattice where each agent is a little pixel art character.'

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: 'Jason Liggi', url: 'https://www.liggi.dev' }],
  alternates: { canonical: '/posts/2026-12-26' },
  openGraph: {
    title,
    description,
    type: 'article',
    publishedTime: '2026-12-26',
    authors: ['Jason Liggi'],
    locale: 'en_GB',
    siteName: 'liggi.dev',
    url: '/posts/2026-12-26',
  },
  twitter: { card: 'summary_large_image', creator: '@liggi', title, description },
}

const TOC = [
  ['00', 'What’s everyone doing?'],
  ['01', 'How the pixel art started'],
  ['02', 'Dropping in'],
  ['03', 'How the agents interact'],
  ['04', 'Haru'],
]

type PictureProps = {
  file: string
  alt: string
  width: number
  height: number
  maxWidth: number
  zoom?: boolean // links to the full-size file
  animated?: boolean // served as is, so the animation survives
  children: React.ReactNode
}

function Picture({ file, alt, width, height, maxWidth, zoom, animated, children }: PictureProps) {
  const src = `/posts/2026-12-26/${file}`
  const image = <Image src={src} alt={alt} width={width} height={height} unoptimized={animated} className="h-auto w-full" sizes={`(min-width: ${maxWidth + 40}px) ${maxWidth}px, 100vw`} />
  return (
    <figure className="mx-auto my-8" style={{ maxWidth }}>
      {zoom ? (
        <a href={src} target="_blank" rel="noopener" aria-label={`Open full-size image. ${alt}`} className="block cursor-zoom-in">{image}</a>
      ) : image}
      <figcaption className="mono mt-3 text-[var(--muted)]">{children}</figcaption>
    </figure>
  )
}

export default function Post() {
  return (
    <>
    <PostBanner slug="2026-12-26" />
    <main className="mx-auto max-w-[1120px] overflow-x-hidden px-5 md:px-10">
      <header className="pb-12 pt-10 md:grid md:grid-cols-[200px_1fr] md:gap-16 md:pb-16 md:pt-12">
        <div className="mono mb-5 flex gap-4 text-[var(--muted)] md:mb-0 md:flex-col md:gap-1 md:pt-3">
          <Link href="/" className="text-[var(--accent)] hover:text-[var(--foreground)]">← 003</Link>
          <span>26 dec 2026</span>
          <span className="hidden md:inline">lattice · pixel art</span>
        </div>
        <div className="max-w-[760px]">
          <h1 className="text-[40px] leading-[1.05] tracking-[-0.015em] text-[var(--foreground)] md:text-[64px]">
            Giving my coding agents a place to work
          </h1>
        </div>
      </header>

      <div className="border-t border-[var(--border)] pt-12 md:grid md:grid-cols-[200px_1fr] md:gap-16 md:pt-16">
        <nav className="mono hidden md:block">
          <div className="sticky top-8">
            <div className="mb-3 text-[var(--muted)]">contents</div>
            <ol className="space-y-1.5">
              {TOC.map(([n, t]) => (
                <li key={n}>
                  <a href={`#s${n}`} className="flex gap-3 text-[var(--muted)] hover:text-[var(--foreground)]">
                    <span className="text-[#5a5248]">{n}</span>
                    <span>{t.toLowerCase()}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <details className="mono mb-12 border-y border-[var(--border)] py-3 text-[var(--muted)] md:hidden">
          <summary className="cursor-pointer list-none">contents <span className="text-[var(--accent)]">+</span> {TOC.length} sections</summary>
          <ol className="mt-3 space-y-1.5">
            {TOC.map(([n, t]) => (
              <li key={n}><a href={`#s${n}`} className="flex gap-3"><span className="text-[#5a5248]">{n}</span>{t.toLowerCase()}</a></li>
            ))}
          </ol>
        </details>

        <article className="max-w-[680px]">

          <Section number="00" title="What’s everyone doing?">
            <P>
              I think of working with a coding agent as a conversation. But I only really need to see the chat when I’m writing a message or reading a reply. While I’m waiting, I’d like to be able to glance at the screen and get a rough idea of what the agents are up to.
            </P>
            <P>
              I’ve been building a web app called <a className="underline" href="https://github.com/Liggi/lattice-app">Lattice</a> where I can work with several agents on a project. I talk to one of them, the coordinator, who can bring in other agents to help.
            </P>
            <P>
              For the last few days I’ve been trying out a version where each agent is a little pixel art character. Here’s what that looks like on a phone and on desktop.
            </P>
            <Picture file="harbour.png" width={780} height={1688} maxWidth={355} zoom alt="A coordinator on the jetty and four agents with thought bubbles in the harbour">
              The harbour on mobile, using a test project. The coordinator is on the jetty at the bottom. Each of the four other agents has a thought bubble.
            </Picture>
            <P>
              The pencil on the left means the agent is making changes. Up by the fox you can see a book for research and a flask for checking work. The magnifying glass on the right means the agent is investigating something.
            </P>
            <Picture file="harbour-desktop.png" width={1440} height={900} maxWidth={700} zoom alt="Desktop view of the harbour with projects on the left and the four agents’ tasks on the right">
              On desktop, the harbour sits between the project list and the four tasks. The coordinator has walked over to the agent drawing the walking routes.
            </Picture>
            <P>
              What I like about the thought bubbles is how easy it is to take in the whole group at once. How many of them are there? Are they all researching stuff? Is anyone building anything yet? Is someone checking it?
            </P>
            <P>
              Lattice uses a few rules to pick an icon based on the tools the agent has been using. If it reads two files, it gets a book. If it then edits a file, the book stays. A second edit in a row changes it to a pencil. That stops the icon flicking back and forth every time the agent looks something up.
            </P>
            <P>
              There’s a limit to what you can tell from that. An agent tracking down a bug might spend most of its time reading files, so it can look exactly like someone doing research. If I want to know more, I can tap on the character.
            </P>
          </Section>

          <Section number="01" title="How the pixel art started">
            <P>
              I was already trying to visualise what the agents were doing before I started playing with pixel art. One of the experiments had these beautiful animated strands weaving together. I liked the way it looked, but I had no idea what I was looking at.
            </P>
            <P>
              The pixel art came from a different part of Lattice. I was working on a way to bring the things I’d said I’d do into my to-do list for the day.
            </P>
            <P>
              The agent I was working with came back with two designs. One of them had this little pixel art sunrise above the list.
            </P>
            <Picture file="dawn.png" width={1375} height={975} maxWidth={700} alt="The Today list with a pixel sunrise over the mountains">
              The early planner prototype, with sample tasks.
            </Picture>
            <P>
              I loved the sunrise. I wanted to know if it changed over the course of the day, whether it could reflect the weather where I live, and where else in Lattice we could use pixel art.
            </P>
            <P>
              We tried making the home screen a map.
            </P>
            <Picture file="home.png" width={2160} height={1215} maxWidth={700} alt="The Lattice home screen with a village, tents, a factory and a lighthouse">
              A few iterations later. Projects are in the village, individual sessions are down by the campfire, and the factory is where you go to see running jobs.
            </Picture>
            <P>
              Once we had the village, I wanted to be able to open a project and see the agents working there. One of my questions looking at the early designs was how they’d cope with different projects. What if I had four agents and they were all doing research? What if there were twelve? What if there were none?
            </P>
            <P>
              I liked watching the characters move around the harbour, but I still couldn’t tell what was going on. That’s why I added the thought bubbles. I wanted each icon to show the kind of work the agent was doing.
            </P>
          </Section>

          <Section number="02" title="Dropping in">
            <P>
              I wanted it to feel a bit like dropping into the office and peeking at what people are up to. If I wanted a little more detail I’d like to be able to get it without having to type out a question.
            </P>
            <P>
              I still found myself switching back to chat because I couldn’t get a good sense of what had happened so far. And when every project had the same harbour and the same characters, I found it a bit disorienting.
            </P>
            <P>
              I’d also like to be able to browse the decisions the agents are making. There are plenty they can make without involving me, and some where I’d want them to stop and ask me first. There’s a group in the middle where they could carry on quite happily, but if I happened to drop in I might have something to add.
            </P>
            <P>
              The distinction reminds me of Crusader Kings 3. Sometimes a notification appears in the corner and I can go and investigate if I’m interested. Other times the game stops and I have to make a decision.
            </P>
          </Section>

          <Section number="03" title="How the agents interact">
            <P>
              I find the harbour delightful to use. Even fairly ordinary interactions feel more alive.
            </P>
            <P>
              In the harbour, new agents arrive by boat. If the coordinator is free, they can walk down to meet them. If they’re busy, they can wave them over from their desk.
            </P>
            <Picture file="moon.png" width={780} height={1688} maxWidth={355} alt="A worker bringing a report to the coordinator on the Moon">
              There’s a version on the Moon too. This is a test of the animation for handing in a report.
            </Picture>
            <P>
              We can use the actual messages between agents to trigger animations. A worker can walk over to the coordinator to deliver a report. If the coordinator has instructions for a worker, the coordinator goes to them. The coordinator can also wander around checking in on people while they wait.
            </P>
            <P>
              I wanted sending a message to feel like it was going to someone, so you can open a letter from the coordinator and reply to individual passages as you read.
            </P>
            <Picture file="letter.gif" width={414} height={736} maxWidth={365} animated alt="Opening a letter in the harbour and replying to two passages while reading">
              A replay of two comments I made while discussing what to include in the Lattice README.
            </Picture>
            <P>
              In the early animations the characters tended to face the screen whatever they were doing. This looked particularly awkward when someone was writing on a clipboard, because they were holding it up for me to read and couldn’t see the page themselves.
            </P>
            <Picture file="clipboard.webp" width={1054} height={420} maxWidth={700} animated alt="Two versions of a worker writing on a clipboard, with the revised animation on the right">
              The original on the left, the second attempt on the right.
            </Picture>
          </Section>

          <Section number="04" title="Haru">
            <P>
              I wanted each character to have a name, an appearance and a history of the work we’d done together. I also liked the idea of them picking up traits as they worked.
            </P>
            <P>
              Haru is one of the agents working on the pixel art in Lattice. They picked up the “Observant” trait from looking at screenshots of their work.
            </P>
            <Picture file="haru.png" width={1170} height={711} maxWidth={460} alt="Haru’s character sheet showing Observant, Meticulous and Persistent">
              Haru’s character sheet, recreated from their work history. Haru drew the trait icons, including the binoculars above “Observant”.
            </Picture>
            <P>
              I was a bit wary of the traits influencing how the agents behave, so they don’t go into the prompt. They’re just for me to see.
            </P>
            <P>
              I’d like an agent I’ve worked with on design to remember the sorts of things I’ve pointed out before and get better at that particular job over time. I don’t want to have to pick that agent out of a list next time. If the work suits them, I’d like them to come back on their own.
            </P>
          </Section>

        </article>
      </div>
      <footer className="mono mb-10 mt-16 flex items-center justify-between border-t border-[var(--border)] pt-6 text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--foreground)]">← all writing</Link>
        <span className="flex items-center gap-3"><Ramp /> end of file</span>
      </footer>
    </main>
    </>
  )
}
