import { Storefront } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
import { DEMO_BUSINESS_ID } from "../../lib/business";
import { Button, PageHeader, Surface } from "../../lib/ui";
import ProfileView from "./ProfileView";
import type { Profile } from "./model";

const readId = () => {
  try { return decodeURIComponent(window.location.hash.split("/")[1] || DEMO_BUSINESS_ID); }
  catch { return DEMO_BUSINESS_ID; }
};
export default function Perfil() {
  const [id, setId] = useState(readId);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const sync = () => setId(readId());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    let current = true;
    setProfile(null); setFailed(false); setMissing(false);
    api<Profile>(`/profile/${encodeURIComponent(id)}`).then(
      (p) => { if (current) setProfile(p); }, (e) => { if (!current) return; if (e instanceof ApiError && e.status === 404) setMissing(true); else setFailed(true); },
    );
    return () => { current = false; };
  }, [id, retry]);
  if (profile) return <ProfileView key={id} profile={profile} />;
  if (missing) return <section className="flex min-h-[60vh] flex-col items-center justify-center gap-6 rounded-lg bg-tint px-6 py-12 text-center">
    <Storefront size={64} weight="duotone" className="text-accent" aria-hidden="true" />
    <h1 role="alert" className="font-display text-[length:var(--text-2xl)] md:text-[length:var(--text-hero)]">Este negocio no existe</h1>
    <a href="#explorar" className="inline-flex h-14 items-center justify-center rounded-full bg-accent px-8 font-display text-accent-ink hover:bg-accent-hover">Ir a Explorar</a>
  </section>;
  return <div className="flex flex-col gap-6"><PageHeader title="Página del negocio" />
    <Surface>{failed ? <div className="flex flex-col items-start gap-4"><p role="alert">No pudimos cargar este negocio. Revisa tu conexión.</p><Button onClick={() => setRetry((n) => n + 1)}>Reintentar</Button><a href="#explorar" className="min-h-11 text-accent underline">Volver a Explorar</a></div> : <div role="status" className="flex flex-col gap-4"><div className="h-12 rounded-lg bg-tint motion-safe:animate-pulse" /><p>Cargando el negocio…</p></div>}</Surface>
  </div>;
}
