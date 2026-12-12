import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-2xl font-semibold">That page does not exist</h1>
      <p className="mt-3">
        <Link href="/dashboard" className="text-deep underline">Go to today&apos;s study</Link>
      </p>
    </main>
  );
}
