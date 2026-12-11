import Link from "next/link"
import { products, formatPrice } from "@/lib/products"

export default function EditorialHouse() {
  const featured = products.find(p => p.featured) ?? products[0]
  return (
    <main id="main-content" className="min-h-screen bg-[#fbf9f5] text-[#221f1b]">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-12 lg:py-20">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-black/20 pb-5">
          <p className="text-xl font-medium">GenCreator / Editorial House</p>
          <Link className="underline underline-offset-4" href="/products">Browse catalogue</Link>
        </header>
        <p className="mt-12 text-sm text-[#c8322a]">Edition 01 · Template preview</p>
        <section className="grid items-center gap-12 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:py-20">
          <div>
            <h1 className="font-serif text-5xl leading-[1.05] sm:text-7xl">Make expertise worth publishing.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8">An editorial storefront for independent creators. Present the work, explain its value and give readers a clear next step.</p>
            <Link href="/products" className="mt-8 inline-flex min-h-12 items-center bg-[#221f1b] px-6 text-white focus-visible:outline focus-visible:outline-offset-4">Explore the sample editions</Link>
          </div>
          <article className="border border-black/20 bg-white p-8 sm:p-12">
            <p className="text-sm">Featured sample · {featured.edition}</p>
            <h2 className="mt-12 font-serif text-4xl sm:text-5xl">{featured.title}</h2>
            <p className="mt-5 leading-7">{featured.description}</p>
            <p className="mt-12 border-t border-black/20 pt-5">{featured.format} · {formatPrice(featured.price)} sample price</p>
            <Link href={`/products/${featured.slug}`} className="mt-5 inline-block underline underline-offset-4">Inspect edition</Link>
          </article>
        </section>
        <section className="border-t border-black/20 py-12">
          <h2 className="font-serif text-4xl">The catalogue</h2>
          <p className="mt-3">Illustrative products from Creator Launch OS. Availability and delivery are not asserted by this preview.</p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {products.map(p => <article key={p.slug} className="border-t border-black/20 pt-6">
              <p className="text-sm">{p.edition} / {p.category}</p>
              <h3 className="mt-4 font-serif text-3xl">{p.title}</h3>
              <p className="mt-4 leading-7">{p.description}</p>
              <Link className="mt-6 inline-block underline underline-offset-4" href={`/products/${p.slug}`}>Read details</Link>
            </article>)}
          </div>
        </section>
        <footer className="border-t border-black/20 py-8">
          <p className="font-serif text-3xl">Build your own edition.</p>
          <a className="mt-4 inline-block underline underline-offset-4" href="https://github.com/frankxai/creator-launch-os">Get the free Creator Launch OS source</a>
        </footer>
      </div>
    </main>
  )
}
