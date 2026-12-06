import Image from "next/image";
import { site } from "@/lib/site";
import { RunningMan } from "@/components/ui/sign-art";
import { PreloaderController } from "./preloader-controller";

const SKIP_SCRIPT = `try{if(sessionStorage.getItem("sm-preloaded"))document.documentElement.classList.add("preloaded")}catch(e){}`;

/**
 * Server-rendered splash shown on the first visit of a session, so visitors on slow
 * connections see the brand immediately instead of a blank page.
 * - Repeat visits skip it via sessionStorage (inline script runs before paint).
 * - A CSS failsafe in globals.css hides it after 5s even if JavaScript never loads.
 */
export function Preloader() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
      <div
        id="sm-preloader"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-white"
        role="status"
        aria-label={`Loading ${site.name}`}
      >
        <div className="anim-pop">
          <Image src="/brand/logo.png" alt={site.name} width={260} height={136} priority className="h-auto w-52 mix-blend-multiply sm:w-64" />
        </div>
        <div className="relative w-56">
          <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
            <div className="tricolor-line h-full rounded-full" style={{ animation: "fill-bar 2.2s cubic-bezier(.3,.7,.3,1) forwards" }} />
          </div>
          <div className="absolute -top-7 left-0 text-success-600" style={{ animation: "fill-bar 2.2s cubic-bezier(.3,.7,.3,1) forwards" }}>
            <RunningMan className="anim-run ml-auto size-6 translate-x-3" />
          </div>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-500">{site.tagline}</p>
      </div>
      <PreloaderController />
    </>
  );
}
