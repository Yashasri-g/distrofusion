# DistroFusion – Review change tracker

Before/after screenshots: `docs/review/before/` and `docs/review/after/` (home + pricing, desktop 1440 and mobile 390).
Nothing is deployed. All changes are local and uncommitted.

Status key: **Done** (built, in this branch) · **Blocked** (needs an asset, fact or approval from the owners) · **Verify** (needs a check against the real product).

## Done

| # | Page / section | Existing issue | Change made | Status |
|---|---|---|---|---|
| 1,2 | Hero | Generic headline; Shopify missing | New headline, supporting text and "Built for Small & Growing Distributors." label, exactly as given. "Book a Free Demo" stays primary. Meta description updated to match. | Done |
| 3 | Business challenges | Missed Shopify/wholesale, delivery, payments | Now six short cards: Disconnected Inventory (Shopify + wholesale), Slow Order Processing, Batch and Expiry Risk, Inefficient Delivery Planning, Unpaid Invoices, Limited Business Visibility. Grid made 3-wide so the section is not taller. | Done |
| 4 | Workflow | Not interactive | Every stage is a button; selecting it shows a one-line explanation. A screenshot slot (`details[n].shot`) appears only when a path is set. On phones the explanation opens under the stage. | Done (screenshots/video **Blocked**) |
| 6 | Shopify section | Missing | New section "Wholesale and Shopify. One Connected Inventory." with the six listed points and a wholesale customers → DistroFusion ← Shopify stores diagram. Screenshot slot `HOME.shopify.shots` is hidden until filled. | Done (screenshots **Blocked**) |
| 7 | Warehouse and driver | Barely mentioned | New section with the two lists exactly as given. Phone-mockup slot `HOME.mobileOps.shots` is hidden until filled. No native-app claim anywhere. | Done (screenshots **Blocked**) |
| 8 | Industries | Unsupported items; wrong priority | Reordered: food and grocery, ethnic food, importers/wholesalers, Shopify first. Removed "import tracking", "deposit tracking" and "standing orders". | Done |
| 9 | Why DistroFusion | Weak differentiation | Heading "Built by Distributors. For Distributors." and the six differentiators. The old "scan on mobile" claim is gone. | Done |
| 10 | Integrations | Looks unfinished | Available ones shown first; planned ones set apart under "Upcoming integrations". Removed "launching soon". | Done |
| 11 | Pricing | Claims, label, unclear limits | Removed "Most Popular" badge and "Unlimited" wording (now "Custom"). Plan cards list product/user/B2B/warehouse/Shopify limits from the plan data. Buttons now "Request Pricing" → Contact. | Done (prices **Blocked**) |
| 15 | Navigation / footer | Soon links, fake social, no login | Blog, Help Center, Product Updates removed. Placeholder Twitter/LinkedIn/YouTube links removed. Login link added (header, mobile menu, footer). Product menu now has "Wholesale and Shopify". FAQ is a direct link. | Done (login URL **Verify**) |
| 18 | Home order | – | Challenges → workflow → features → Shopify → warehouse/driver → industries → why → getting started → integrations → pricing → FAQ → final CTA. | Done (demo + case-study slots **Blocked**) |

## Blocked: needs owners

| # | Item | What is needed |
|---|---|---|
| 2 | Real app screenshots in hero | Screenshots with sample data. Hero still shows the illustrative dashboard (its numbers are placeholders). |
| 2,16 | "Watch Product Tour" replacing "Start Free Trial" | Product video, and a decision on whether self-service sign-up works. The trial button and the FAQ "Is there a free trial? Yes" are unchanged until then. |
| 5,13 | Feature screenshots, benefit-led feature copy, feature pages | Screenshots (dashboard, inventory, POs, receiving, Shopify orders, wholesale, pick, warehouse, delivery runs, driver, invoices/payments, reports) and approval of the new copy. |
| 12 | Case studies (Prakruthi Foods, BlissTree) | Approved logos, screenshots and verified facts. Not written: no invented testimonials or numbers. |
| 11 | Real prices; "Enterprise" → "Professional" rename | Approved pricing and plan naming. |
| 16 | Dedicated contact number | Decision; the site still shows +1 (667) 217-5035. |

## Verify against the real product (nothing was changed on guesswork)

| Claim still on site | Where | Status |
|---|---|---|
| FEFO picking | Batch card, Product page, Warehouse | Verify |
| Customer portals | Wholesale Sales card | Verify |
| Automated reorder suggestions / reorder triggers | Purchasing card, Product page | Verify |
| Landed cost tracking | Purchasing card, Importers industry, Product page | Verify |
| Bin and aisle management | Warehouse card, Product page | Verify |
| Automatic route optimization | Delivery card | Verify |
| Batch recall and lot tracing | Batch card | Verify |
| Valuation methods (FIFO / weighted average) | Product page | Verify |
| Customer credit limits | Product page | Verify |
| Barcode scanning on phone camera vs hardware scanners | Warehouse list says "Barcode scanning"; integrations lists hardware scanners as upcoming | Verify |
| API access and webhooks | Pricing lists them on Enterprise; integrations lists them as upcoming. These conflict. | Verify |
| Free trial and tenant creation | CTAs, FAQ, trial page | Verify |
| Book-a-demo form end to end, email delivery | `/book-demo` | Verify (QA uses a mock API; the real endpoint was not exercised) |
| Privacy, Terms, Security text | Legal pages | Verify |
| Login URL | `NAV.login.href` in `src/content.ts` is `https://app.distrofusion.com` (assumed) | Verify |

Classify each as Available / Partially available / Under development / Not available, then remove or reword the ones that are not Available.

## Already in place (item 17)
Titles, descriptions, canonical, sitemap, robots, social preview image, alt text, WebP images: unchanged from the earlier SEO pass.
