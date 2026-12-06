import Link from "next/link";
import Reveal from "@/components/Reveal";
import Icon from "@/components/Icon";
export default function AboutPage() {
  return (
    <main id="main-content">
      <section className="container-app section-space">
        <Reveal className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <p className="eyebrow">Our approach</p>
            <h1 className="mt-6 max-w-2xl text-5xl font-medium leading-[1.08] tracking-[-.055em] sm:text-7xl">
              Good with money
              <br />
              starts with
              <br />
              <span className="font-serif italic text-primary">
                understanding it.
              </span>
            </h1>
          </div>
          <div className="flex flex-col justify-end">
            <p className="text-lg leading-8 text-muted-foreground">
              Not another spreadsheet to keep up with. A quieter place to notice
              where your money goes, understand your habits, and move forward
              with a little more confidence.
            </p>
            <Link href="/sign-up" className="btn-primary mt-8 self-start">
              Find your rhythm <Icon name="arrow" size={16} />
            </Link>
          </div>
        </Reveal>
      </section>
      <section className="bg-[#e9eee1]">
        <Reveal className="container-app section-space">
          <div className="grid gap-8 lg:grid-cols-2">
            <p className="eyebrow">Built around the everyday</p>
            <div>
              <h2 className="text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                The small things add up.
                <br />
                So does paying attention.
              </h2>
              <p className="mt-6 subtle">
                FinancePulse AI brings your expense records, spending patterns,
                and AI insights into one workspace. From your morning coffee to
                your monthly bills, each record helps you see a little more
                clearly.
              </p>
              <p className="mt-4 subtle">
                You stay in control: add your own expenses, choose your
                categories, and decide what to do with what you learn. No bank
                connection required.
              </p>
            </div>
          </div>
        </Reveal>
      </section>
      <section className="container-app section-space">
        <Reveal>
          <p className="eyebrow">What guides the product</p>
          <div className="mt-9 divide-y border-t">
            {[
              [
                "01",
                "Clarity over clutter",
                "Readable numbers. Useful context. A workspace that helps you focus on what matters.",
              ],
              [
                "02",
                "Assistance with intention",
                "AI suggests categories and offers perspective. You choose the categories and make the decisions.",
              ],
              [
                "03",
                "Progress at your pace",
                "No complicated setup or bank credentials. Start with one expense and build from there.",
              ],
            ].map(([n, title, text]) => (
              <div
                key={n}
                className="grid gap-4 py-8 sm:grid-cols-[60px_1fr_1fr]"
              >
                <span className="text-sm text-primary">{n}</span>
                <h3 className="text-xl font-medium">{title}</h3>
                <p className="subtle">{text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
      <section className="border-t">
        <div className="container-app flex flex-col justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <h2 className="text-2xl font-medium tracking-tight">
            Have a thought to share?
          </h2>
          <Link href="/contact" className="btn-secondary">
            We’d love to hear it <Icon name="arrow" size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
