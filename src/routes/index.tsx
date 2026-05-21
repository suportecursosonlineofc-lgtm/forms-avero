import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { getSectionsForTrack, type Field } from "@/lib/briefing";

type TrackChoice = "site" | "captacao" | "both";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vamos construir algo juntas" },
      {
        name: "description",
        content:
          "Um espaço calmo para você me contar a sua marca, sua história e o que sonha criar.",
      },
      { property: "og:title", content: "Vamos construir algo juntas" },
      {
        property: "og:description",
        content: "Responda com calma. Não existe resposta certa, só a sua.",
      },
    ],
  }),
  component: Index,
});

function FieldRow({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const id = `f-${field.name}`;
  return (
    <div className="space-y-3">
      <label
        htmlFor={id}
        className="serif block text-2xl leading-snug text-foreground md:text-[1.65rem]"
      >
        {field.label}
      </label>
      {field.hint && (
        <p className="text-sm italic text-muted-foreground">{field.hint}</p>
      )}

      {field.type === "text" && (
        <input
          id={id}
          type="text"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="w-full rounded-xl border border-border bg-card/70 px-5 py-4 text-base text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] outline-none transition placeholder:text-muted-foreground/70 focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/30"
        />
      )}

      {field.type === "textarea" && (
        <textarea
          id={id}
          rows={field.rows ?? 4}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="w-full resize-y rounded-xl border border-border bg-card/70 px-5 py-4 text-base leading-relaxed text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] outline-none transition placeholder:text-muted-foreground/70 focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/30"
        />
      )}

      {field.type === "radio" && (
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options.map((opt) => {
            const checked = value === opt;
            return (
              <label
                key={opt}
                className={`group flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                  checked
                    ? "border-accent bg-accent/10 text-foreground"
                    : "border-border bg-card/50 text-foreground/80 hover:border-accent/60 hover:bg-card"
                }`}
              >
                <input
                  type="radio"
                  name={field.name}
                  value={opt}
                  checked={checked}
                  onChange={() => onChange(opt)}
                  className="sr-only"
                />
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    checked ? "border-accent" : "border-muted-foreground/40"
                  }`}
                >
                  {checked && <span className="h-2 w-2 rounded-full bg-accent" />}
                </span>
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      )}

      {field.type === "checkbox" && (
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options.map((opt) => {
            const arr = (value as string[] | undefined) ?? [];
            const checked = arr.includes(opt);
            return (
              <label
                key={opt}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                  checked
                    ? "border-accent bg-accent/10 text-foreground"
                    : "border-border bg-card/50 text-foreground/80 hover:border-accent/60 hover:bg-card"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    if (checked) onChange(arr.filter((o) => o !== opt));
                    else onChange([...arr, opt]);
                  }}
                  className="sr-only"
                />
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-[5px] border ${
                    checked ? "border-accent bg-accent" : "border-muted-foreground/40"
                  }`}
                >
                  {checked && (
                    <svg viewBox="0 0 12 12" className="h-3 w-3 text-accent-foreground">
                      <path
                        d="M2.5 6.2l2.4 2.4L9.6 3.6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Index() {
  const [track, setTrack] = useState<TrackChoice | null>(null);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, unknown>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSections = useMemo(
    () => (track ? getSectionsForTrack(track) : []),
    [track],
  );
  const total = activeSections.length;
  const section = activeSections[step];
  const progress = useMemo(
    () => (total ? ((step + 1) / total) * 100 : 0),
    [step, total],
  );

  const setField = (name: string, v: unknown) =>
    setData((d) => ({ ...d, [name]: v }));

  const next = () => {
    if (step < total - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const payload = { ...data, _track: track };
      console.log("Briefing submitted:", payload);
      try {
        localStorage.setItem("briefing-" + Date.now(), JSON.stringify(payload));
      } catch {}
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (submitted) {
    const waMessage = encodeURIComponent(
      "Olá! Acabei de preencher o briefing no site da Avero.",
    );
    const waUrl = `https://wa.me/5599992039243?text=${waMessage}`;
    return (
      <main className="min-h-screen px-6 py-24 md:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <a href="/" className="serif text-2xl font-bold tracking-tight text-foreground">
            Avero<span className="text-accent">.</span>
          </a>
          <h1 className="serif mt-12 text-5xl font-bold leading-[1.02] tracking-tight text-foreground md:text-7xl">
            Briefing <span className="gradient-text">recebido</span>.
          </h1>
          <p className="mx-auto mt-8 max-w-lg text-base leading-relaxed text-muted-foreground">
            Obrigado por compartilhar tudo isso com tanto cuidado. Entraremos em
            contato em breve para conversarmos sobre os próximos passos.
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_0_30px_rgba(37,211,102,0.4)] transition hover:shadow-[0_0_45px_rgba(37,211,102,0.6)] hover:brightness-110"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
            </svg>
            <span>Avisar pelo WhatsApp</span>
          </a>
        </div>
      </main>
    );
  }

  const topBar = (
    <div className="border-b border-border/60 px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <a href="/" className="serif text-2xl font-bold tracking-tight text-foreground">
            Avero<span className="text-accent">.</span>
          </a>
          <a
            href="/admin"
            className="rounded-full border border-border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition hover:border-accent hover:text-accent"
          >
            Entrar
          </a>
        </div>
    </div>
  );

  if (!track) {
    const options: { id: TrackChoice; title: string; desc: string }[] = [
      {
        id: "site",
        title: "Site",
        desc: "Quero um site novo, repaginado ou uma landing page.",
      },
      {
        id: "captacao",
        title: "Captação",
        desc: "Quero produzir vídeos e conteúdo audiovisual para a marca.",
      },
      {
        id: "both",
        title: "Site + Captação",
        desc: "Quero os dois caminhando juntos, com identidade alinhada.",
      },
    ];
    return (
      <main className="min-h-screen">
        {topBar}
        <header className="px-6 pb-12 pt-20 md:pb-16 md:pt-28">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.3em] uppercase text-accent">
              Comece por aqui
            </p>
            <h1 className="serif mt-5 text-5xl font-bold leading-[1.02] tracking-tight text-foreground md:text-7xl">
              O que você está{" "}
              <span className="gradient-text">buscando</span>?
            </h1>
            <p className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Escolha o caminho e a gente monta um briefing rápido, só com o que
              importa pra você.
            </p>
          </div>
        </header>
        <section className="px-6 pb-24">
          <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-3">
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setTrack(o.id)}
                className="group rounded-2xl border border-border bg-card/60 p-7 text-left transition hover:-translate-y-1 hover:border-accent hover:bg-card hover:shadow-[0_20px_60px_-20px_rgba(0,102,255,0.4)]"
              >
                <h2 className="serif text-2xl font-bold text-foreground">
                  {o.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {o.desc}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent transition group-hover:gap-3">
                  Escolher <span>→</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (!section) return null;

  return (
    <main className="min-h-screen">
      {topBar}

      {/* Hero */}
      <header className="border-b border-border/60 px-6 pb-16 pt-20 md:pb-24 md:pt-28">
        <div className="mx-auto max-w-3xl">
          <h1 className="serif text-5xl font-bold leading-[1.02] tracking-tight text-foreground md:text-7xl">
            Vamos construir algo{" "}
            <span className="gradient-text">extraordinário</span>.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Quase tudo é múltipla escolha. Toque, avance e pronto.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrack(null);
              setStep(0);
              setData({});
            }}
            className="mt-6 text-xs uppercase tracking-[0.25em] text-muted-foreground transition hover:text-accent"
          >
            ← trocar caminho
          </button>
        </div>
      </header>

      {/* Progress */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-background/85 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-6">
          <span className="text-sm text-muted-foreground">
            Seção {step + 1} de {total}
          </span>
          <div className="h-px flex-1 bg-border">
            <div
              className="h-px bg-accent transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-semibold tracking-widest text-foreground/70">
            {section.number}
          </span>
        </div>
      </div>

      {/* Section */}
      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-2xl">
          <div key={section.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <p className="text-xs font-semibold tracking-[0.3em] uppercase text-accent">
              {section.kicker}
            </p>
            <h2 className="serif mt-5 text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
              {section.title}
            </h2>
            {section.intro && (
              <p className="mt-6 border-l-2 border-accent pl-5 text-base leading-relaxed text-muted-foreground">
                {section.intro}
              </p>
            )}

            <div className="mt-14 space-y-12">
              {section.fields.map((f) => (
                <FieldRow
                  key={f.name}
                  field={f}
                  value={data[f.name]}
                  onChange={(v) => setField(f.name, v)}
                />
              ))}
            </div>

            <div className="mt-16 flex items-center justify-between border-t border-border pt-8">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className="text-sm tracking-wide text-muted-foreground transition hover:text-foreground disabled:opacity-30"
              >
                ← voltar
              </button>
              <button
                type="button"
                onClick={next}
                className="group inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 text-sm font-semibold tracking-wide text-primary-foreground shadow-[0_0_30px_rgba(0,102,255,0.35)] transition hover:shadow-[0_0_45px_rgba(0,102,255,0.55)] hover:brightness-110"
              >
                <span>{step === total - 1 ? "Enviar briefing" : "Continuar"}</span>
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 px-6 py-10 text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
          © Avero<span className="text-accent">.</span>
        </p>
      </footer>
    </main>
  );
}
