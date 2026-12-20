import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#050505] px-4 py-5 text-white/65 sm:px-10">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-3 text-center font-sans text-xs">
        <span>© 2027 SpaceCon</span>
        <span aria-hidden="true">|</span>
        <Link
          href="/privacy-policy"
          className="font-sans text-xs transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#82d8e6]"
        >
          Privacy Policy
        </Link>
      </div>
    </footer>
  );
}
