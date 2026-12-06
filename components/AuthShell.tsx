import Icon from "./Icon";
export default function AuthShell({
  children,
  signup = false,
}: {
  children: React.ReactNode;
  signup?: boolean;
}) {
  return (
    <main
      id="main-content"
      className="container-app grid min-h-[75vh] items-center gap-12 py-12 lg:grid-cols-2 lg:py-20"
    >
      <div className="hero-enter hidden lg:block">
        <p className="eyebrow">Your own little space for clarity</p>
        <h1 className="mt-6 text-6xl font-medium leading-[1.08] tracking-[-.055em]">
          {signup ? "A fresh start." : "Welcome back."}
          <br />
          <span className="font-serif italic text-primary">
            A clearer picture.
          </span>
        </h1>
        <p className="mt-6 max-w-sm text-base leading-7 text-muted-foreground">
          Your everyday spending, useful perspective, and a little more room to
          breathe.
        </p>
        <p className="mt-8 flex items-center gap-2 text-xs text-primary">
          <Icon name="check" size={16} /> No bank connection required
        </p>
      </div>
      <div className="flex min-w-0 justify-center [&_.cl-rootBox]:max-w-full [&_.cl-cardBox]:max-w-full">
        {children}
      </div>
    </main>
  );
}
