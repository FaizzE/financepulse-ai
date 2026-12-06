import Icon from "@/components/Icon";
import Reveal from "@/components/Reveal";
export default function ContactPage() {
  return (
    <main id="main-content" className="container-app section-space">
      <Reveal className="grid gap-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="eyebrow">Let’s talk</p>
          <h1 className="mt-6 text-5xl font-medium leading-[1.08] tracking-[-.055em] sm:text-7xl">
            A question.
            <br />
            An idea.
            <br />
            <span className="font-serif italic text-primary">
              We’re listening.
            </span>
          </h1>
          <p className="mt-7 max-w-sm text-base leading-7 text-muted-foreground">
            Need a hand with your workspace or have a thought about making it
            better? Get in touch.
          </p>
          <a href="mailto:theraat72@gmail.com" className="btn-primary mt-8">
            <Icon name="mail" size={17} /> Say hello
          </a>
        </div>
        <div className="divide-y border-t">
          <section className="py-8">
            <p className="eyebrow">01 / Support</p>
            <h2 className="mt-4 text-xl font-medium">
              A little help, when you need it.
            </h2>
            <p className="mt-3 subtle">
              For questions about tracking expenses, your account, or your
              workspace.
            </p>
            <a
              href="mailto:support@financepulse-ai.com"
              className="mt-5 inline-flex min-h-11 items-center gap-2 break-all text-sm font-medium text-primary"
            >
              support@financepulse-ai.com <Icon name="arrow" size={15} />
            </a>
          </section>
          <section className="py-8">
            <p className="eyebrow">02 / Direct contact</p>
            <h2 className="mt-4 text-xl font-medium">Start a conversation.</h2>
            <div className="mt-4 flex flex-col items-start gap-2">
              <a
                href="mailto:theraat72@gmail.com"
                className="inline-flex min-h-11 items-center text-sm text-primary"
              >
                theraat72@gmail.com
              </a>
              <a
                href="tel:+11234567890"
                className="inline-flex min-h-11 items-center text-sm text-primary"
              >
                +1 (123) 456-7890
              </a>
            </div>
          </section>
          <section className="py-8">
            <p className="eyebrow">03 / Before you ask</p>
            <div className="mt-4 space-y-4">
              <details className="group">
                <summary className="cursor-pointer py-2 text-sm font-medium">
                  Do I need to connect a bank account?
                </summary>
                <p className="mt-2 subtle">
                  No. Add expenses yourself and choose a category, or ask AI for
                  a suggestion.
                </p>
              </details>
              <details>
                <summary className="cursor-pointer py-2 text-sm font-medium">
                  Can I remove an expense?
                </summary>
                <p className="mt-2 subtle">
                  Yes. Use the delete button beside the record in your expense
                  history.
                </p>
              </details>
              <details>
                <summary className="cursor-pointer py-2 text-sm font-medium">
                  Where do I see my spending patterns?
                </summary>
                <p className="mt-2 subtle">
                  Sign in to see your spending chart, expense statistics, and AI
                  insights in your workspace.
                </p>
              </details>
            </div>
          </section>
        </div>
      </Reveal>
    </main>
  );
}
