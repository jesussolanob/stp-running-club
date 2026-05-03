import Link from "next/link";
import { buildAuthorizeUrl } from "@/lib/strava";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const authUrl = buildAuthorizeUrl(crypto.randomUUID());
  return (
    <div className="max-w-xl mx-auto card p-8 mt-10">
      <h1 className="text-2xl font-bold mb-2">Únete al STP Running Club</h1>
      <p className="text-slate-400 mb-6">
        Conecta tu cuenta de Strava para que tus entrenamientos aparezcan en el ranking del grupo.
        Solo se leen actividades — no se publica nada en tu perfil.
      </p>
      <a className="btn-strava" href={authUrl}>
        Conectar con Strava
      </a>
      <div className="mt-8 text-xs text-slate-500">
        <Link href="/" className="hover:text-white">← Volver al dashboard</Link>
      </div>
    </div>
  );
}
