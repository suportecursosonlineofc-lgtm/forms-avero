import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { sections } from "@/lib/briefing";
import { jsPDF } from "jspdf";

const ADMIN_EMAIL = "averoagencypi@gmail.com";
const ADMIN_PASSWORD = "@vero25112025";
const AUTH_KEY = "avero-admin-auth";

type Submission = {
  key: string;
  date: Date;
  data: Record<string, unknown>;
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Avero" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Admin,
});

function loadSubmissions(): Submission[] {
  const items: Submission[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith("briefing-")) continue;
    const ts = Number(key.replace("briefing-", ""));
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      items.push({
        key,
        date: new Date(ts),
        data: JSON.parse(raw) as Record<string, unknown>,
      });
    } catch {}
  }
  return items.sort((a, b) => b.date.getTime() - a.date.getTime());
}

const allFields = sections.flatMap((s) =>
  s.fields.map((f) => ({ section: s.title, name: f.name, label: f.label })),
);

function Admin() {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem(AUTH_KEY) === "1") setAuthed(true);
  }, []);

  useEffect(() => {
    if (authed) setSubmissions(loadSubmissions());
  }, [authed]);

  const current = useMemo(
    () => submissions.find((s) => s.key === selected) ?? submissions[0],
    [selected, submissions],
  );

  const onLogin = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "1");
      setAuthed(true);
      setError("");
    } else {
      setError("E-mail ou senha incorretos.");
    }
  };

  const logout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setAuthed(false);
    setEmail("");
    setPassword("");
  };

  const remove = (key: string) => {
    if (!confirm("Excluir este briefing?")) return;
    localStorage.removeItem(key);
    setSubmissions(loadSubmissions());
    if (selected === key) setSelected(null);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(submissions, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `avero-briefings-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPdf = (sub: Submission) => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 48;
    const contentW = pageW - marginX * 2;
    let y = 56;

    const ensureSpace = (needed: number) => {
      if (y + needed > pageH - 56) {
        doc.addPage();
        y = 56;
      }
    };

    // Logo "Avero."
    doc.setFont("times", "bold");
    doc.setFontSize(28);
    doc.setTextColor(15, 15, 15);
    doc.text("Avero", marginX, y);
    const aveWidth = doc.getTextWidth("Avero");
    doc.setTextColor(0, 102, 255);
    doc.text(".", marginX + aveWidth, y);
    doc.setTextColor(15, 15, 15);

    // Header right
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text("BRIEFING", pageW - marginX, y - 14, { align: "right" });
    doc.text(sub.date.toLocaleString("pt-BR"), pageW - marginX, y, {
      align: "right",
    });

    y += 24;
    doc.setDrawColor(220, 220, 220);
    doc.line(marginX, y, pageW - marginX, y);
    y += 28;

    // Name + brand
    doc.setTextColor(15, 15, 15);
    doc.setFont("times", "bold");
    doc.setFontSize(22);
    const nome = (sub.data.nome as string) || "Sem nome";
    doc.text(nome, marginX, y);
    y += 22;
    const marca = (sub.data.marca as string) || "";
    if (marca) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(110, 110, 110);
      doc.text(marca, marginX, y);
      y += 18;
    }
    y += 18;

    // Sections
    for (const section of sections) {
      const sectionFields = section.fields.filter((f) => {
        const v = sub.data[f.name];
        return !(v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0));
      });
      if (sectionFields.length === 0) continue;

      ensureSpace(40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(0, 102, 255);
      doc.text(
        `${section.number}  ${section.kicker.toUpperCase()}`,
        marginX,
        y,
      );
      y += 14;
      doc.setFont("times", "bold");
      doc.setFontSize(15);
      doc.setTextColor(15, 15, 15);
      const titleLines = doc.splitTextToSize(section.title, contentW) as string[];
      titleLines.forEach((line) => {
        ensureSpace(18);
        doc.text(line, marginX, y);
        y += 18;
      });
      y += 6;

      for (const f of sectionFields) {
        const v = sub.data[f.name];
        const value = Array.isArray(v) ? (v as string[]).join(", ") : String(v);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(40, 40, 40);
        const labelLines = doc.splitTextToSize(f.label, contentW) as string[];
        ensureSpace(labelLines.length * 13 + 6);
        labelLines.forEach((line) => {
          doc.text(line, marginX, y);
          y += 13;
        });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        const valueLines = doc.splitTextToSize(value, contentW) as string[];
        valueLines.forEach((line) => {
          ensureSpace(13);
          doc.text(line, marginX, y);
          y += 13;
        });
        y += 10;
      }
      y += 8;
    }

    // Footer on each page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(160, 160, 160);
      doc.text("Avero.", marginX, pageH - 28);
      doc.text(`${i} / ${pageCount}`, pageW - marginX, pageH - 28, {
        align: "right",
      });
    }

    const safe = nome.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "briefing";
    doc.save(`avero-${safe}-${sub.date.getTime()}.pdf`);
  };

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <form
          onSubmit={onLogin}
          className="w-full max-w-sm space-y-5 rounded-2xl border border-border bg-card/60 p-8 shadow-[0_0_60px_rgba(0,102,255,0.15)]"
        >
          <div>
            <a href="/" className="serif text-2xl font-bold tracking-tight text-foreground">
              Avero<span className="text-accent">.</span>
            </a>
            <h1 className="serif mt-4 text-2xl font-bold text-foreground">Acesso restrito</h1>
            <p className="mt-1 text-sm text-muted-foreground">Entre para visualizar os briefings.</p>
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
              autoComplete="email"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_rgba(0,102,255,0.35)] hover:shadow-[0_0_45px_rgba(0,102,255,0.55)] hover:brightness-110 transition"
          >
            Entrar
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <div className="border-b border-border/60 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a href="/" className="serif text-2xl font-bold tracking-tight text-foreground">
            Avero<span className="text-accent">.</span>
          </a>
          <div className="flex items-center gap-3">
            <button
              onClick={exportJson}
              className="rounded-full border border-border px-4 py-2 text-xs uppercase tracking-[0.2em] text-foreground hover:bg-card"
            >
              Exportar
            </button>
            <button
              onClick={logout}
              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground hover:brightness-110"
            >
              Sair
            </button>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="serif text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          Briefings recebidos
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {submissions.length} {submissions.length === 1 ? "resposta" : "respostas"}
        </p>

        {submissions.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            Nenhum briefing recebido ainda.
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-[280px_1fr]">
            <aside className="space-y-2">
              {submissions.map((s) => {
                const nome = (s.data.nome as string) || "Sem nome";
                const marca = (s.data.marca as string) || "";
                const isActive = (current?.key ?? null) === s.key;
                return (
                  <button
                    key={s.key}
                    onClick={() => setSelected(s.key)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      isActive
                        ? "border-accent bg-accent/10"
                        : "border-border bg-card/50 hover:border-accent/60"
                    }`}
                  >
                    <p className="text-sm font-semibold text-foreground truncate">{nome}</p>
                    {marca && (
                      <p className="text-xs text-muted-foreground truncate">{marca}</p>
                    )}
                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      {s.date.toLocaleString("pt-BR")}
                    </p>
                  </button>
                );
              })}
            </aside>

            {current && (
              <article className="rounded-2xl border border-border bg-card/50 p-8">
                <header className="flex items-start justify-between border-b border-border pb-6">
                  <div>
                    <h2 className="serif text-2xl font-bold text-foreground">
                      {(current.data.nome as string) || "Sem nome"}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {(current.data.marca as string) || ""}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Recebido em {current.date.toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => downloadPdf(current)}
                      className="rounded-full border border-accent px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent transition hover:bg-accent hover:text-accent-foreground"
                    >
                      Baixar PDF
                    </button>
                    <button
                      onClick={() => remove(current.key)}
                      className="text-xs uppercase tracking-[0.2em] text-destructive hover:underline"
                    >
                      Excluir
                    </button>
                  </div>
                </header>

                <div className="mt-6 space-y-6">
                  {allFields.map((f) => {
                    const v = current.data[f.name];
                    if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0))
                      return null;
                    return (
                      <div key={f.name} className="space-y-1">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-accent">
                          {f.section}
                        </p>
                        <p className="text-sm font-semibold text-foreground">{f.label}</p>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                          {Array.isArray(v) ? (v as string[]).join(", ") : String(v)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </article>
            )}
          </div>
        )}
      </section>
    </main>
  );
}