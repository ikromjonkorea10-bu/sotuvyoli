import Link from "next/link";
import { PackageSearch } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-shell flex-col items-center justify-center px-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-tintbg text-nevo-blue">
        <PackageSearch size={26} aria-hidden />
      </div>
      <h1 className="mt-5 text-xl font-semibold">Sahifa topilmadi</h1>
      <p className="mt-2 max-w-sm text-[15px] text-muted">
        Havola noto'g'ri bo'lishi mumkin.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[46px] items-center rounded-xl bg-nevo-blue px-5 font-medium text-white"
      >
        Bosh sahifaga qaytish
      </Link>
    </main>
  );
}
