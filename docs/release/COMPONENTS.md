# Component contracts

The working storefront is the component catalogue under GenCreator Territory B (`#fbf9f5` paper, `#221f1b` ink, `#c8322a` spot crimson). Use `/`, `/proof`, `/kit`, `/products`, and `/studio/templates` to review composition.

| Module | Inputs and behavior | Release contract |
| --- | --- | --- |
| `components/site-header.tsx` | Sticky light-paper navigation bar (`Releases`, `Proof`, `Studio`, `Commercial Kit`) with active route indicator. | Single-row desktop nav, wrapping clean mobile nav, >=44px focusable links, zero dead `href="#"` links. |
| `components/site-footer.tsx` | Three-column colophon linking `/products`, `/proof`, `/kit`, `/studio`, `/delivery-proof/delivery-proof.pdf`, `/agent-manifest.json`, and GitHub source. | Grounded footer links only; zero unsupported claims or secret env references. |
| `components/launch-console.tsx` | Editorial dark-ink specimen showing the tested 4-step HMAC loop (`order.paid` -> ZIP SHA-256 -> `order.refunded` -> `Pending` owner gates). | Labeled `"Demo data"`, mirrors `pnpm commerce:rehearse`, single spot-crimson indicator on pending item. |
| `components/product-card.tsx` | `product: Product`, optional `priority`; uses Territory B surfaces (`paper-laid`, `paper-deep`, `ink`) and single spot-crimson edition marker. | Keep the product slug, price formatter, named link, >=58% ink contrast, and 44px focusable controls. |
| `components/product-explorer.tsx` | `products: Product[]`; category buttons and deferred text search intersect title, description, format, and category. | `aria-pressed` reflects the selected category; count is a polite live region; Reset the collection clears both filters. |
| `components/kit-waitlist-form.tsx` | `initialState: WaitlistPublicState`; captures `email`, `priceBand`, `role`, `reason` + explicit consent via `POST /api/waitlist`. | Fails closed cleanly when `configured === false` (`503 storage_unconfigured`); never fabricates counts or logs raw emails. |
| `components/home-motion.tsx` | `children`; scoped `data-hero-*`, `data-depth`, and three story steps/panels drive the existing GSAP sequence. | At reduced motion, clear visibility/transform props immediately. GSAP stays strictly in the MIT core and never enters `commercial/kit/`. |
| `components/template-atelier.tsx` & `components/template-preview.tsx` | Interactive 6-direction composition previewer + local copy editor, JSON config import/export, and v0 brief generator on `/studio/templates`. | Static routes stay `noindex, nofollow`; GSAP stays isolated inside `TemplatePreview` with `useGSAP()` and `media.revert()`. |
