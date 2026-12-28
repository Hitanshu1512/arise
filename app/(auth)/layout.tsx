import { AuthArt } from "@/components/auth/AuthArt";

// Split layout for sign-in and sign-up: rank art on the left (large screens),
// the form on the right.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div aria-hidden="true" className="app-bg" />
      <AuthArt />
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="page-in w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
