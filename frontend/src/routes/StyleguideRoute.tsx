import { Link } from 'react-router-dom';
import { ComicPanel } from '../components/ComicPanel';
import { HalftoneBg } from '../components/HalftoneBg';
import { PrimaryButton } from '../components/PrimaryButton';
import { SpeechBubble } from '../components/SpeechBubble';
import { ActionWord } from '../components/ActionWord';
import { ScoreDial } from '../components/ScoreDial';
import { GradeStamp } from '../components/GradeStamp';
import { AggregateRibbon } from '../components/AggregateRibbon';

const PALETTE = [
  { name: 'paper', hex: '#FFF8E7', text: '#0A0A0A' },
  { name: 'ink', hex: '#0A0A0A', text: '#FFF8E7' },
  { name: 'pow-yellow', hex: '#FFD93D', text: '#0A0A0A' },
  { name: 'pow-red', hex: '#E63946', text: '#FFF8E7' },
  { name: 'pow-blue', hex: '#1D4ED8', text: '#FFF8E7' },
  { name: 'pow-pink', hex: '#FF6BB1', text: '#0A0A0A' },
];

const BREAKPOINTS = [
  { name: 'desktop', width: 1280 },
  { name: 'tablet', width: 768 },
  { name: 'mobile', width: 375 },
];

export default function StyleguideRoute() {
  return (
    <main className="mx-auto max-w-[1240px] px-4 sm:px-6 py-8 flex flex-col gap-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-5xl sm:text-7xl">STYLEGUIDE</h1>
          <p className="font-body text-base text-ink/70">
            Visual review surface — every primitive at the three target breakpoints.
          </p>
        </div>
        <Link to="/" className="font-display text-2xl underline underline-offset-4">
          ← HOME
        </Link>
      </header>

      <Section title="PALETTE">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {PALETTE.map((c) => (
            <div key={c.name} className="panel overflow-hidden">
              <div
                className="h-24 flex items-end p-2 font-display text-sm"
                style={{ backgroundColor: c.hex, color: c.text }}
              >
                {c.name}
              </div>
              <div className="p-2 font-body text-xs">{c.hex}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="TYPOGRAPHY">
        <div className="flex flex-col gap-2">
          <p className="font-display text-7xl tracking-wider">BANGERS DISPLAY</p>
          <p className="font-display text-4xl">Action words and numbers.</p>
          <p className="font-body text-base">Inter is the body font for legibility.</p>
          <p className="font-body text-sm text-ink/70">12–14px paragraph reads stay sans-serif.</p>
        </div>
      </Section>

      <Section title="HALFTONE BACKGROUNDS">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <HalftoneBg color="ink" dotSize={2} spacing={10} bg="#FFF8E7" className="h-32 panel" />
          <HalftoneBg
            color="pow-yellow"
            dotSize={3}
            spacing={14}
            bg="#0A0A0A"
            className="h-32 panel"
          />
          <HalftoneBg color="pow-pink" dotSize={2} spacing={8} className="h-32 panel" />
        </div>
      </Section>

      <Section title="BUTTONS">
        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton tone="yellow" size="lg">GRADE IT!</PrimaryButton>
          <PrimaryButton tone="blue" size="md">SECONDARY</PrimaryButton>
          <PrimaryButton tone="pink" size="md">PINK</PrimaryButton>
          <PrimaryButton tone="paper" size="sm">SMALL</PrimaryButton>
          <PrimaryButton tone="yellow" size="md" disabled>DISABLED</PrimaryButton>
        </div>
      </Section>

      <Section title="SPEECH BUBBLES">
        <div className="flex flex-wrap gap-6">
          <SpeechBubble tone="paper" title="HEADS UP" tail="bottom-left">
            Default ink-on-paper bubble.
          </SpeechBubble>
          <SpeechBubble tone="yellow" tail="bottom-right">
            Highlight bubble.
          </SpeechBubble>
          <SpeechBubble tone="red" title="ERROR" tail="bottom-left">
            File too large.
          </SpeechBubble>
        </div>
      </Section>

      <Section title="ACTION WORDS">
        <div className="flex flex-wrap items-center gap-6">
          <ActionWord text="POW!" tone="yellow" size="lg" rotate={-6} />
          <ActionWord text="BAM!" tone="red" size="md" />
          <ActionWord text="ZAP!" tone="blue" size="md" rotate={8} />
          <ActionWord text="WHAM!" tone="pink" size="lg" rotate={-12} />
        </div>
      </Section>

      <Section title="SCORE DIAL + GRADE STAMP">
        <div className="flex flex-wrap items-end gap-8">
          <ScoreDial score={5.0} label="FN 5.0" size={220} />
          <ScoreDial score={9.4} label="NM 9.4" size={220} />
          <GradeStamp verdict="FINE!" tone="red" size="lg" />
          <GradeStamp verdict="MINT!" tone="yellow" size="md" />
        </div>
      </Section>

      <Section title="AGGREGATE RIBBON">
        <div className="flex flex-col gap-3">
          <AggregateRibbon total={10} graded={3} failed={0} avgScore={5.0} />
          <AggregateRibbon total={10} graded={9} failed={1} avgScore={5.4} finalized />
        </div>
      </Section>

      <Section title="BREAKPOINT FRAMES">
        <div className="flex flex-col gap-6">
          {BREAKPOINTS.map((bp) => (
            <div key={bp.name} className="flex flex-col gap-2">
              <h3 className="font-display text-2xl tracking-wider">
                {bp.name.toUpperCase()} · {bp.width}px
              </h3>
              <div
                className="panel-flat overflow-hidden mx-auto"
                style={{ width: Math.min(bp.width, 1180), maxWidth: '100%' }}
              >
                <div
                  className="origin-top-left bg-paper"
                  style={{
                    width: bp.width,
                    transform: `scale(${Math.min(1, 1180 / bp.width)})`,
                    transformOrigin: 'top left',
                    height: 320,
                    overflow: 'hidden',
                  }}
                >
                  <div className="p-4 flex flex-col gap-3">
                    <ComicPanel variant="accent" className="p-3">
                      <div className="font-display text-3xl">GRADE YOUR COMICS</div>
                    </ComicPanel>
                    <div className="flex gap-3 items-center">
                      <ScoreDial score={5.0} label="FN 5.0" size={140} />
                      <GradeStamp verdict="FINE!" tone="red" size="md" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-3xl tracking-wider border-b-3 border-ink pb-1">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
