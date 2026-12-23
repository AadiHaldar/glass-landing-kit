# Sections and domain components

Import from `@/components/glass-kit/sections` and `.../domains/<name>`. Every piece takes its content as props: pass the user's real content, never the demo's samples. All take optional `eyebrow`, `title`, `lead`, `id`.

## Shared (`sections`)
`Hero`, `FeatureGrid`, `Stats`, `Steps`, `Pricing`, `Testimonials`, `FAQ`, `ContactForm` / `GlassForm`, `CTABanner`, `Footer`, `Section` (frame for your own blocks).

## By domain (`domains/<name>`)
| Domain | Components |
|---|---|
| `saas` | `IntegrationGrid`, `UsagePricing`, `Changelog` |
| `commerce` | `ProductGrid`, `CheckoutBar`, `PromoCountdown` |
| `restaurant` | `MenuTabs`, `Reservation`, `OpeningHours` |
| `health` | `ClinicianCards`, `SlotPicker`, `InsuranceCheck` |
| `education` | `Curriculum`, `SkillCheck`, `Cohorts` |
| `agency` | `WorkGrid`, `ProcessTimeline`, `ScopeEstimator` |
| `finance` | `GrowthCalculator`, `RateTable`, `TrustList` |
| `realestate` | `ListingGrid`, `MortgageCalculator`, `ViewingRequest` |

## Rules
- Pick one domain from the analyser's guess and confirm it with the user; borrow from another only if the content calls for it.
- Forms and "book / order / pay" callbacks send nothing by themselves. Wire them to the project's backend and validate there; until then, say the form is not connected. Do not ship a form that fakes success.
- Calculators need the business's real rate and a disclaimer. Health, finance and property claims come from the user, never from you.
- No fake urgency, stock counts, quotes, certifications or customers.
