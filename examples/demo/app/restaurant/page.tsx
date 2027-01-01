'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { GlassButton } from '@/components/glass-kit/glass/glass-button';
import { GlassNavBar, Reveal, ScrollProgress, ShaderHero, Stagger } from '@/components/glass-kit/motion';
import { MenuTabs } from '@/components/glass-kit/domains/restaurant';
import { GlassForm } from '@/components/glass-kit/sections/forms';

const COURSES = [
  { name: 'From the fire', dishes: [
    { name: 'Burrata flatbread', text: 'Blistered tomatoes, basil, cracked pepper', price: 16, tags: ['house'] },
    { name: 'Lamb chops', text: 'Charred lemon, mint, smoked salt', price: 29 },
    { name: 'Whole sea bream', text: 'Fennel ash, brown butter', price: 27 },
  ] },
  { name: 'Small plates', dishes: [
    { name: 'Coal-roast beetroot', text: 'Whipped goat curd, walnut', price: 11, tags: ['veg'] },
    { name: 'Ember leeks', text: 'Romesco, toasted almond', price: 10, tags: ['vegan'] },
    { name: 'Grilled sourdough', text: 'Cultured butter, honey', price: 6 },
  ] },
  { name: 'After', dishes: [
    { name: 'Burnt cheesecake', text: 'Roast figs, thyme honey', price: 9, tags: ['house'] },
    { name: 'Smoked chocolate pot', text: 'Sea salt, cream', price: 8 },
  ] },
];

const LAYERS = [
  { key: 'flatbread', title: 'The bread', text: 'Two days of slow rising, ninety seconds over oak.', size: 1, from: 0, to: 0.3, label: 0.72 },
  { key: 'tomatoes', title: 'The tomatoes', text: 'Roasted on the vine until the skins split.', size: 0.74, from: 0, to: 0, label: 0.45 },
  { key: 'burrata', title: 'The burrata', text: 'Torn at the pass, so it is still cool when it lands.', size: 0.44, from: 0, to: -0.3, label: 0.19 },
];

function Layer({ layer, progress, still }: { layer: (typeof LAYERS)[number]; progress: MotionValue<number>; still: boolean }) {
  const spread = useTransform(progress, [0.1, 0.65], still ? [0, 0] : [0, 1]);
  const y = useTransform(spread, (s) => `${s * layer.to * 100}vh`);
  const flat = useTransform(spread, (s) => 1 - s * 0.38);
  // a function, not ranges: ranges can be handed to the browser's scroll timeline, which left the text half faded
  const text = useTransform(progress, (p) => (still ? 1 : Math.min(1, Math.max(0, (p - 0.35) / 0.25))));
  return (
    <>
      <motion.div className="r-layer" style={{ y }}>
        <motion.img src={`/restaurant/${layer.key}.webp`} alt="" style={{ width: `calc(var(--plate) * ${layer.size})`, scaleY: flat }} />
      </motion.div>
      <motion.div className="r-note" style={{ opacity: text, top: `${layer.label * 100}%` }}>
        <h3>{layer.title}</h3>
        <p>{layer.text}</p>
      </motion.div>
    </>
  );
}

function Apart() {
  const ref = useRef<HTMLElement | null>(null);
  const still = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section ref={ref} className="r-apart" aria-label="What goes into the burrata flatbread">
      <div className="r-apart__stage">
        <h2 className="r-h2">One flatbread,<br /><em>taken apart</em></h2>
        {LAYERS.map((l) => <Layer key={l.key} layer={l} progress={scrollYProgress} still={still} />)}
      </div>
    </section>
  );
}

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function Restaurant() {
  // the glass controls (and their pop-ups, which render on <body>) read the dark theme from <html>
  const hero = useRef<HTMLElement | null>(null);
  const still = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  // scroll-linked: the headline drifts up and fades as the hero leaves
  const lift = useTransform(scrollYProgress, (p) => (still ? 0 : -p * 140));
  const fade = useTransform(scrollYProgress, (p) => (still ? 1 : Math.max(0, 1 - p * 1.5)));
  // one primary button on screen at a time: the nav's appears once the hero's has gone
  const [past, setPast] = useState(false);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setPast(p > 0.5));

  useEffect(() => {
    document.documentElement.classList.add('dark', 'r-root');
    return () => document.documentElement.classList.remove('dark', 'r-root');
  }, []);

  return (
    <>
      <ScrollProgress />
      <nav className="gl-nav r-nav" aria-label="Main">
        <GlassNavBar />
        <a href="#top" className="r-brand">Cinder &amp; Salt</a>
        <a href="#menu" className="r-nav__link gl-underline">Menu</a>
        <a href="#visit" className="r-nav__link gl-underline">Visit</a>
        <span className={`r-nav__cta${past ? ' is-on' : ''}`}>
          <GlassButton size="sm" material="tinted" className="r-ember gl-press" onClick={() => go('book')}>Book a table</GlassButton>
        </span>
      </nav>

      <main id="top">
        <header ref={hero} className="r-hero">
          <ShaderHero className="r-hero__art" src="/restaurant/hero.jpg" alt="Burrata flatbread with roasted tomatoes in a cast-iron pan" position={[0.72, 0.5]} narrowPosition={[0.74, 0]} />
          <motion.div className="r-hero__grid gl-cols" style={{ y: lift, opacity: fade }}>
            <Stagger onLoad className="r-hero__copy">
              <p className="r-kicker">A wood-fire kitchen · Open from six</p>
              <h1>Cooked over fire,<br /><em>eaten slowly.</em></h1>
              <p>Twenty-eight seats, one oak-burning oven and a menu that changes when the market does.</p>
              <div className="r-hero__actions">
                <GlassButton size="lg" material="tinted" className="r-ember gl-press" onClick={() => go('book')}>Book a table</GlassButton>
                <GlassButton size="lg" material="clear" className="gl-press" onClick={() => go('menu')}>See the menu</GlassButton>
              </div>
            </Stagger>
          </motion.div>
        </header>

        <Apart />

        <section id="menu" className="r-menu gl-cols">
          <Reveal className="r-menu__art gl-zoom"><img className="r-menu__photo" src="/restaurant/stack.jpg" alt="Basil, burrata, tomatoes and flatbread floating apart" loading="lazy" /></Reveal>
          <div className="r-menu__list gl-rows-in">
            <MenuTabs courses={COURSES} title="Tonight's menu" lead="Ask about allergies; the kitchen is small and happy to adapt." currency="GBP" />
          </div>
        </section>

        <section id="book" className="r-book gl-cols">
          <Stagger className="r-book__copy">
            <h2 className="r-h2">Pull up <em>a chair</em></h2>
            <p>We hold half the room for walk-ins. For the other half, tell us when.</p>
          </Stagger>
          <div className="r-panel">
            <GlassForm
              submitLabel="Reserve"
              onSubmit={() => new Promise((done) => setTimeout(done, 700))}
              fields={[
                { name: 'name', label: 'Your name', required: true },
                { name: 'phone', label: 'Phone', type: 'tel', required: true },
                { name: 'time', label: 'Time', type: 'select', required: true, options: ['18:00', '18:30', '19:00', '20:00', '21:00'].map((t) => ({ value: t, label: t })) },
                { name: 'guests', label: 'Guests', type: 'select', required: true, options: ['1', '2', '3', '4', '5', '6'].map((n) => ({ value: n, label: n })) },
                { name: 'date', label: 'Date', type: 'date', required: true },
              ]}
            />
          </div>
        </section>
      </main>

      <footer id="visit" className="r-foot">
        <p className="r-foot__name">Cinder &amp; Salt</p>
        <dl>
          <div><dt>Tuesday to Thursday</dt><dd>18:00 to 22:00</dd></div>
          <div><dt>Friday and Saturday</dt><dd>18:00 to 23:00</dd></div>
          <div><dt>Sunday</dt><dd>13:00 to 19:00</dd></div>
        </dl>
        <p className="r-fine">A made-up restaurant for the Glass Landing Kit demo. The booking form sends nothing. Photos were generated with Canva AI.</p>
      </footer>
    </>
  );
}
