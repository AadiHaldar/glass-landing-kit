'use client';

/* Every section and domain component with made-up sample content. Replace all of it with real content. */

import { useState } from 'react';
import { GlassTabs } from '@/components/glass-kit/glass';
import { CTABanner, ContactForm, FAQ, FeatureGrid, Footer, Hero, Pricing, Stats, Steps, Testimonials } from '@/components/glass-kit/sections';
import { Changelog, IntegrationGrid, UsagePricing } from '@/components/glass-kit/domains/saas';
import { CheckoutBar, ProductGrid, PromoCountdown } from '@/components/glass-kit/domains/commerce';
import { MenuTabs, OpeningHours, Reservation } from '@/components/glass-kit/domains/restaurant';
import { ClinicianCards, InsuranceCheck, SlotPicker } from '@/components/glass-kit/domains/health';
import { Cohorts, Curriculum, SkillCheck } from '@/components/glass-kit/domains/education';
import { ProcessTimeline, ScopeEstimator, WorkGrid } from '@/components/glass-kit/domains/agency';
import { GrowthCalculator, RateTable, TrustList } from '@/components/glass-kit/domains/finance';
import { ListingGrid, MortgageCalculator, ViewingRequest } from '@/components/glass-kit/domains/realestate';

const ok = () => new Promise<void>((r) => setTimeout(r, 900));
const cta = { label: 'Talk to us', href: '#contact' };

const DOMAINS: Record<string, { label: string; view: () => React.ReactNode }> = {
  shared: { label: 'Shared', view: () => (<>
    <FeatureGrid id="features" title="What you get" items={[{ title: 'One thing', text: 'A plain sentence about it.' }, { title: 'Another', text: 'A plain sentence about it.' }, { title: 'A third', text: 'A plain sentence about it.' }]} />
    <Stats title="Sample numbers" items={[{ value: 12, label: 'Sample count' }, { value: 98, suffix: '%', label: 'Sample share' }, { value: 3, label: 'Sample steps' }]} />
    <Steps title="How it goes" items={[{ title: 'Ask', text: 'You tell us.' }, { title: 'Build', text: 'We make it.' }, { title: 'Ship', text: 'It goes live.' }]} />
    <Pricing title="Plans" plans={[{ name: 'Starter', monthly: 9, yearly: 90, blurb: 'For trying it.', features: ['One project', 'Email help'], href: '#', cta: 'Choose Starter' }, { name: 'Team', monthly: 29, yearly: 290, blurb: 'For a small team.', features: ['Ten projects', 'Priority help'], href: '#', cta: 'Choose Team', featured: true }]} />
    <Testimonials title="Sample quotes" items={[{ quote: 'Sample quote, replace with a real one.', name: 'Sample A', role: 'Role' }, { quote: 'Another sample quote.', name: 'Sample B', role: 'Role' }]} />
    <FAQ title="Questions" items={[{ q: 'Is this real content?', a: 'No, all of it is sample text.' }, { q: 'What do I change?', a: 'Everything you see.' }]} />
    <ContactForm id="contact" title="Say hello" fields={[{ name: 'name', label: 'Your name', required: true }, { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'topic', label: 'Topic', type: 'select', options: [{ value: 'a', label: 'Sales' }, { value: 'b', label: 'Help' }] }]} onSubmit={ok} />
    <CTABanner title="One clear next step." lead="Say what happens when they press it." action={cta} />
  </>) },
  saas: { label: 'SaaS', view: () => (<>
    <IntegrationGrid title="Connects to" items={[{ name: 'Calendar', text: 'Reads free times.', connected: true }, { name: 'Mail', text: 'Sends summaries.' }, { name: 'Chat', text: 'Posts updates.' }]} />
    <UsagePricing title="Pay for what you use" unit="Seats" min={5} max={100} step={1} pricePerUnit={8} cta={cta} />
    <Changelog title="What changed" entries={[{ date: '2 May', title: 'Exports', text: 'Download as CSV.', isNew: true }, { date: '10 Apr', title: 'Roles', text: 'Admins and members.' }]} />
  </>) },
  commerce: { label: 'Shop', view: () => (<>
    <PromoCountdown label="Sample offer ends in" until="2030-01-01T00:00:00Z" />
    <ProductGrid title="Shop" onAdd={ok} products={[{ id: '1', name: 'Mug', price: 14, category: 'Home' }, { id: '2', name: 'Tote', price: 22, category: 'Bags' }, { id: '3', name: 'Lamp', price: 48, category: 'Home' }]} />
    <CheckoutBar items={2} total={36} onPay={ok} />
  </>) },
  restaurant: { label: 'Restaurant', view: () => (<>
    <MenuTabs title="Menu" courses={[{ name: 'Starters', dishes: [{ name: 'Tomato salad', text: 'Basil, olive oil.', price: 8, tags: ['vegan'] }] }, { name: 'Mains', dishes: [{ name: 'Mushroom rice', text: 'Slow cooked.', price: 17 }] }]} />
    <Reservation title="Book a table" times={['18:00', '19:30', '21:00']} onReserve={ok} />
    <OpeningHours title="Find us" address="1 Sample Street" days={[{ day: 'Tue to Sat', hours: '17:00 to 23:00' }, { day: 'Sunday', hours: '12:00 to 16:00' }]} />
  </>) },
  health: { label: 'Health', view: () => (<>
    <ClinicianCards title="Our team" bookHref="#slots" people={[{ name: 'Dr. Sample', role: 'General practice', bio: 'Sample profile.' }, { name: 'Sample Nurse', role: 'Nursing', bio: 'Sample profile.' }]} />
    <SlotPicker id="slots" title="Pick a time" slots={['09:00', '11:30', '15:00']} onBook={ok} />
    <InsuranceCheck title="Insurance" contactHref="#" insurers={[{ name: 'Sample Mutual', accepted: true }, { name: 'Sample Care', accepted: false }]} />
  </>) },
  education: { label: 'Education', view: () => (<>
    <Curriculum title="What you learn" modules={[{ title: 'Basics', lessons: ['Setting up', 'First page'] }, { title: 'Going further', lessons: ['Layout', 'Motion'] }]} />
    <SkillCheck title="Are you ready?" skills={['HTML', 'CSS', 'JavaScript', 'Git']} lowText="Start with the basics module." highText="You can start at module two." />
    <Cohorts title="Next groups" cohorts={[{ name: 'Evenings', starts: 'March', length: '8 weeks', price: 400, href: '#' }, { name: 'Weekends', starts: 'April', length: '6 weeks', price: 350, href: '#', full: true }]} />
  </>) },
  agency: { label: 'Agency', view: () => (<>
    <WorkGrid title="Work" projects={[{ title: 'Sample one', kind: 'Web', text: 'A sample project.', href: '#' }, { title: 'Sample two', kind: 'Brand', text: 'A sample project.', href: '#' }]} />
    <ProcessTimeline title="How we work" phases={[{ when: 'Week 1', title: 'Listen', text: 'Goals and limits.' }, { when: 'Weeks 2-4', title: 'Make', text: 'Design and build.' }]} />
    <ScopeEstimator title="Rough scope" options={[{ name: 'Landing page', from: 1500 }, { name: 'Brand refresh', from: 2500 }]} cta={cta} />
  </>) },
  finance: { label: 'Finance', view: () => (<>
    <GrowthCalculator title="See it grow" rate={4} disclaimer="Sample rate. An illustration, not advice or a promise of returns." />
    <RateTable title="Rates" columns={['Account', 'Rate', 'Minimum']} rows={[['Sample saver', '4.0%', '$100'], ['Sample fixed', '4.5%', '$1,000']]} note="Sample figures." />
    <TrustList title="Protections" items={[{ title: 'Sample protection', text: 'List only what you really hold.' }]} />
  </>) },
  realestate: { label: 'Property', view: () => (<>
    <ListingGrid title="Homes" listings={[{ id: '1', title: 'Sample flat', price: 240000, beds: 2, baths: 1, area: 'Riverside', deal: 'Buy', href: '#' }, { id: '2', title: 'Sample house', price: 1800, beds: 3, baths: 2, area: 'Old Town', deal: 'Rent', href: '#' }]} />
    <MortgageCalculator title="Monthly cost" rate={5} disclaimer="Sample rate. An estimate only, not an offer of credit." />
    <ViewingRequest title="See it in person" onRequest={ok} />
  </>) },
};

export default function Domains() {
  const [domain, setDomain] = useState('shared');
  return (
    <main>
      <Hero title="Components by domain." lead="Shared sections plus a folder for each kind of business. All content here is sample text." primary={{ label: 'Back to effects', href: '/' }} />
      <div className="gl-container" style={{ overflowX: 'auto' }}>
        <GlassTabs aria-label="Domain" value={domain} onValueChange={setDomain} options={Object.entries(DOMAINS).map(([value, d]) => ({ value, label: d.label }))} />
      </div>
      <div key={domain}>{DOMAINS[domain].view()}</div>
      <Footer brand="Glass Landing Kit" columns={[{ title: 'Demo', links: [{ label: 'Effects', href: '/' }] }]} note="Sample content only." />
    </main>
  );
}
