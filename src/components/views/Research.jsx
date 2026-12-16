import { useReveal } from '../../lib/useReveal'
import { RESEARCH_INTERESTS } from '../../data/profile'

export default function Research() {
  const ref = useReveal()
  return (
    <section id="research" className="mt-4 scroll-mt-24" ref={ref} aria-labelledby="research-heading">
      <div className="rv panel">
        <div className="panel-head flex-wrap gap-3">
          <div>
            <h2 id="research-heading" className="panel-title">Research interests</h2>
            <p className="mt-1 text-[0.78rem] text-ink3">Questions I hope to investigate through doctoral research.</p>
          </div>
          <span className="chip chip-brand">Seeking PhD opportunities</span>
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {RESEARCH_INTERESTS.map((interest, i) => (
            <article key={interest.title} className="rounded-ctl border border-line bg-sunk/40 p-4">
              <p className="lab mb-2">0{i + 1}</p>
              <h3 className="text-[0.95rem] font-semibold text-ink">{interest.title}</h3>
              <p className="mt-2 text-[0.84rem] leading-relaxed text-ink2">{interest.question}</p>
            </article>
          ))}
          <div className="flex flex-col justify-center p-4">
            <p className="text-[0.84rem] leading-relaxed text-ink2">My engineering work in voice AI, retrieval evaluation and care applications motivates these interests. I welcome related directions at the intersection of language, accessibility and responsible AI.</p>
            <a href="mailto:amirhamzakhan2001@gmail.com?subject=Research%20and%20PhD%20opportunities" className="mt-4 font-medium text-brand underline underline-offset-4">Discuss research opportunities ↗</a>
          </div>
        </div>
      </div>
    </section>
  )
}
