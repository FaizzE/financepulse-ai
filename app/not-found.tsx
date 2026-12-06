import Link from "next/link";
export default function NotFound() {
  return (
    <main
      id="main-content"
      className="container-app flex min-h-[60vh] flex-col items-center justify-center py-16 text-center"
    >
      <p className="eyebrow">404 / A little off track</p>
      <h1 className="mt-5 text-4xl font-medium tracking-tight">
        This page isn’t here.
      </h1>
      <p className="mt-4 subtle">Let’s get you back to a clearer picture.</p>
      <Link href="/" className="btn-primary mt-7">
        Back to overview
      </Link>
    </main>
  );
}
