'use client';

import { useState } from 'react';
import {
  GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger,
} from '@/components/glass-kit/glass/glass-accordion';
import { GlassActionButton, GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassCard, GlassSlideToConfirm, GlassTabs } from '@/components/glass-kit/glass';
import { Checkbox } from '@/components/glass-kit/glass/controls/Checkbox';
import { RangeSlider } from '@/components/glass-kit/glass/controls/RangeSlider';
import { Switch } from '@/components/glass-kit/glass/controls/Switch';
import { useThemeStore } from '@/components/glass-kit/theme/themeStore';
import { turnTheme } from '@/components/glass-kit/theme/turnTheme';
import {
  AuroraBackground, CountUp, ExplodeScroll, GlassNavBar, Marquee, MagneticArea, PondRipple, PourScroll, Reveal,
  ScrambleText, ScrollProgress, ScrollWords, SpotlightCard, WordWheel, DotGlobe, LiquidImage, TiltReveal,
} from '@/components/glass-kit/motion';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const STORY = [
  { as: 'h2' as const, text: 'Every effect, on one page.', className: 'demo-h2' },
  { as: 'p' as const, text: 'Scroll slowly: these words rise out of a blur as you go, and the aurora behind them darkens so they stay easy to read.', className: 'demo-lead' },
];

const STEPS = [
  { title: 'Say it', text: 'A short line that says what this step does, in plain words.', art: 'wave' as const },
  { title: 'Make sense of it', text: 'One honest sentence about what happens inside this part.', art: 'chip' as const },
  { title: 'Look it up', text: 'What it reads, and from where.', art: 'card' as const },
  { title: 'Do the job', text: 'The thing that changes in the world when it is done.', art: 'ticket' as const },
  { title: 'Say it back', text: 'How the result is shown to the person.', art: 'speaker' as const },
];

export default function Demo() {
  const dark = useThemeStore((s) => s.theme === 'dark');
  const [tab, setTab] = useState('buttons');
  const [vol, setVol] = useState(40);
  const [on, setOn] = useState(true);
  const [tick, setTick] = useState(true);

  return (
    <>
      <ScrollProgress />

      <nav className="gl-nav" style={{ marginTop: 12 }} aria-label="Main">
        <GlassNavBar />
        <strong style={{ whiteSpace: "nowrap", letterSpacing: '-0.02em' }}>Glass Landing Kit</strong>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Switch label="Dark" size="sm" checked={dark} onChange={() => turnTheme(document.querySelector('.gl-nav')!)} />
          <GlassButton size="sm">Get started</GlassButton>
        </span>
      </nav>

      {/* 1. stage: aurora + hero + scroll words */}
      <section data-gl-stage className="gl-stage gl-stage--fade" style={{ marginTop: -84 }}>
        <div className="gl-stage__bg"><AuroraBackground /></div>
        <div className="gl-stage__sec" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center', padding: '120px var(--gl-gutter) 80px' }}>
          <div style={{ maxWidth: 900 }}>
            <h1 style={{ fontSize: 'clamp(2.6rem, 8vw, 6.5rem)', lineHeight: 0.98, letterSpacing: '-0.04em', fontWeight: 800 }}>
              Landing pages that <ScrambleText text="move." as="span" />
            </h1>
            <div style={{ margin: '28px 0' }}><WordWheel lead="Built for" words={['founders', 'agencies', 'product teams', 'students']} /></div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <MagneticArea><GlassButton size="lg">Try the effects</GlassButton></MagneticArea>
              <MagneticArea><GlassButton size="lg" material="tinted" className="bg-white/10 text-white">Read the skill</GlassButton></MagneticArea>
            </div>
          </div>
        </div>

        <div data-gl-pin className="gl-pin" style={{ height: '240svh' }}>
          <div className="gl-pin__sticky" style={{ padding: '96px var(--gl-gutter) 200px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 40, alignItems: 'center' }}>
              <p style={{ fontSize: 'clamp(5rem, 16vw, 13rem)', fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 0.9 }}><CountUp to={796} /></p>
              <div style={{ maxWidth: 560, fontSize: 'clamp(1.3rem, 2.4vw, 2rem)', lineHeight: 1.25, fontWeight: 600 }}><ScrollWords lines={STORY} /></div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. pinned exploded view */}
      <ExplodeScroll eyebrow="Taken apart" heading="One thing, five parts." pieces={STEPS} />

      {/* 3. every glass component */}
      <section className="gl-container" style={{ padding: '120px 0' }}>
        <Reveal><p className="gl-eyebrow">The glass kit</p></Reveal>
        <Reveal delay={80}><h2 className="demo-h2" style={{ margin: '8px 0 32px' }}>Press, travel, slide, hold.</h2></Reveal>
        <Reveal delay={120}>
          <GlassTabs aria-label="Component group" value={tab} onValueChange={setTab} options={[{ value: 'buttons', label: 'Buttons' }, { value: 'controls', label: 'Controls' }, { value: 'cards', label: 'Cards' }]} />
        </Reveal>

        <div style={{ marginTop: 32, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {tab === 'buttons' && (
            <>
              <SpotlightCard className="demo-card">
                <h3>Press</h3><p>One glass button; tinted with any colour.</p>
                <div className="demo-row"><GlassButton>Get started</GlassButton><GlassButton material="tinted" className="bg-indigo-600 text-white">Save</GlassButton></div>
              </SpotlightCard>
              <SpotlightCard className="demo-card">
                <h3>Merge</h3><p>One async action; its result shows on the button.</p>
                <div className="demo-row"><GlassActionButton material="tinted" className="bg-neutral-900 text-white" pendingLabel="Deploying" successLabel="Deployed" onAction={() => wait(1200)}>Deploy</GlassActionButton></div>
              </SpotlightCard>
              <SpotlightCard className="demo-card">
                <h3>Share</h3><p>Related actions in one body of glass.</p>
                <div className="demo-row">
                  <GlassButtonGroup aria-label="Edit"><GlassButtonGroupItem>Undo</GlassButtonGroupItem><GlassButtonGroupItem>Redo</GlassButtonGroupItem><GlassButtonGroupItem>Split</GlassButtonGroupItem></GlassButtonGroup>
                </div>
              </SpotlightCard>
              <SpotlightCard className="demo-card">
                <h3>Drag</h3><p>A deliberate action a stray tap must not trigger.</p>
                <div className="demo-row"><GlassSlideToConfirm pendingLabel="Sending" successLabel="Sent" onConfirm={() => wait(1200)}>Slide to send</GlassSlideToConfirm></div>
              </SpotlightCard>
            </>
          )}
          {tab === 'controls' && (
            <>
              <SpotlightCard className="demo-card"><h3>Switch</h3><p>An on/off setting that applies at once.</p><div className="demo-row"><Switch label="Notifications" checked={on} onChange={setOn} /></div></SpotlightCard>
              <SpotlightCard className="demo-card"><h3>Checkbox</h3><p>Choosing items in a list or form.</p><div className="demo-row"><Checkbox label="Send me the summary" checked={tick} onChange={setTick} /></div></SpotlightCard>
              <SpotlightCard className="demo-card"><h3>Slider</h3><p>Picking a value on a range.</p><div className="demo-row"><RangeSlider label="Volume" value={vol} onChange={setVol} /></div></SpotlightCard>
            </>
          )}
          {tab === 'cards' && (
            <>
              <div style={{ position: 'relative' }}>
                <GlassBadge className="absolute -top-2 -right-2">New</GlassBadge>
                <div className="demo-tile">
                  <GlassCard className="demo-glass"><h3>Hold</h3><p>A small card over colour or motion; its rim bends what slides behind.</p></GlassCard>
                </div>
              </div>
              <SpotlightCard className="demo-card">
                <h3>Unfold</h3>
                <GlassAccordion variant="tiles" defaultValue={['a']}>
                  <GlassAccordionItem value="a"><GlassAccordionTrigger>What is this?</GlassAccordionTrigger><GlassAccordionContent>A set of glass controls and scroll effects you can drop into a landing page.</GlassAccordionContent></GlassAccordionItem>
                  <GlassAccordionItem value="b"><GlassAccordionTrigger>Does it respect reduced motion?</GlassAccordionTrigger><GlassAccordionContent>Yes: every effect holds still or shows everything at once.</GlassAccordionContent></GlassAccordionItem>
                </GlassAccordion>
              </SpotlightCard>
            </>
          )}
        </div>
      </section>

      {/* depth: 3D and shader effects */}
      <section className="gl-container" style={{ padding: '40px 0 120px' }}>
        <h2 className="demo-h2" style={{ marginBottom: 32 }}>Depth.</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 32, alignItems: 'center' }}>
          <DotGlobe />
          <LiquidImage src="/sample.png" alt="Abstract violet waves over a white grid" />
        </div>
        <TiltReveal><img src="/sample.png" alt="The same pattern as a wide panel that stands up as you scroll" style={{ width: '100%', height: 420, objectFit: 'cover', borderRadius: 24, marginTop: 40 }} /></TiltReveal>
        <p style={{ marginTop: 40, textAlign: 'center' }}><GlassButton asChild><a href="/domains">See the components by domain</a></GlassButton></p>
      </section>

      {/* 4. marquee + pond hero + pour */}
      <section className="gl-container" style={{ padding: '40px 0 80px' }}>
        <Marquee label="Built with" speed={36}>
          {['Next.js', 'React 19', 'Tailwind', 'WebGL', 'Motion', 'Liquid Glass UI'].map((n) => <span key={n} style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--gl-muted)', whiteSpace: 'nowrap' }}>{n}</span>)}
        </Marquee>
      </section>

      <section className="gl-hero" style={{ minHeight: 420, display: 'grid', placeItems: 'center', padding: '80px var(--gl-gutter)' }}>
        <div data-gl-ground className="gl-hero__ground" />
        <PondRipple />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <h2 className="demo-h2">Move the pointer through this.</h2>
          <p style={{ color: 'var(--gl-muted)', marginTop: 12 }}>It drops rings into a faint grid, like a shallow pool.</p>
        </div>
      </section>

      <section className="gl-pour-section" style={{ padding: '140px var(--gl-gutter)', textAlign: 'center' }}>
        <h2 className="demo-h2">Scroll into the colour.</h2>
        <p style={{ color: 'var(--gl-muted)', marginTop: 12 }}>The section fills with liquid as it comes up the screen.</p>
        <PourScroll>
          <div style={{ textAlign: 'center', width: '100%' }}>
            <h2 className="demo-h2">Scroll into the colour.</h2>
            <p style={{ marginTop: 12 }}>The section fills with liquid as it comes up the screen.</p>
          </div>
        </PourScroll>
      </section>

      <footer className="gl-container" style={{ padding: '48px 0', color: 'var(--gl-muted)', fontSize: '0.9rem' }}>
        Glass components: Liquid Glass UI (MIT). Effects and skill: this repo (MIT).
      </footer>
    </>
  );
}
