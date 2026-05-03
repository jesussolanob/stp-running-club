import Link from "next/link";
import { buildAuthorizeUrl } from "@/lib/strava";
import { LogoMotto } from "@/components/brand/Logo";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const authUrl = buildAuthorizeUrl(crypto.randomUUID());
  return (
    <div className="max-w-2xl mx-auto py-8 md:py-12">
      <div className="surface-paper p-6 md:p-10">
        <span className="kicker">00 · Únete</span>
        <h1 className="display-section mt-3 mb-6">
          Únete al
          <br />
          STP Running Club
        </h1>
        <p className="text-graphite text-base md:text-lg leading-relaxed max-w-md mb-2">
          Conecta tu cuenta de Strava para que tus entrenamientos aparezcan en el ranking del grupo.
        </p>
        <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-stone mb-8">
          Solo lectura · Nunca publicamos en tu perfil
        </p>

        <a
          className="btn-ink"
          href={authUrl}
          style={{ background: "#FC4C02", borderColor: "#FC4C02" }}
        >
          <span>Conectar con Strava</span>
          <span aria-hidden>→</span>
        </a>
        <p className="mt-3 font-mono text-[10px] tracking-[0.1em] uppercase text-stone">
          Powered by Strava — solo lectura
        </p>

        <hr className="hairline my-8" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-[10px] tracking-[0.1em] uppercase text-stone">
          <div>
            <div className="text-club">01</div>
            <div className="mt-2 text-ink normal-case font-display font-semibold tracking-normal">
              Autoriza Strava
            </div>
            <div className="mt-1 leading-relaxed">Login en strava.com, click "Authorize"</div>
          </div>
          <div>
            <div className="text-club">02</div>
            <div className="mt-2 text-ink normal-case font-display font-semibold tracking-normal">
              Sync inicial
            </div>
            <div className="mt-1 leading-relaxed">Importamos tus últimos 6 meses</div>
          </div>
          <div>
            <div className="text-club">03</div>
            <div className="mt-2 text-ink normal-case font-display font-semibold tracking-normal">
              Listo
            </div>
            <div className="mt-1 leading-relaxed">Apareces en el leaderboard del club</div>
          </div>
        </div>

        <Link
          href="/"
          className="mt-10 inline-block font-mono text-[11px] tracking-[0.12em] uppercase text-stone hover:text-ink"
        >
          ← Volver al dashboard
        </Link>
      </div>

      <div className="mt-8 hidden md:block text-ink/40">
        <LogoMotto accent="#B8362A" />
      </div>
    </div>
  );
}
