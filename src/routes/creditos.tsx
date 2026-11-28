import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, BookOpen, Award, CheckCircle2, Circle, CalendarClock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { rewards } from "@/lib/data";
import { useCredits } from "@/lib/credits";
import botJoy from "@/assets/bot-joy.png";
import botWink from "@/assets/bot-wink.png";
import icon from "@/assets/app-icon.png";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AccessibleContent } from "@/components/AccessibleContent";

const islandDescription = "A Ilha da Queimada Grande, perto do litoral de Itanhaém e Peruíbe, abriga a jararaca-ilhoa, serpente exclusiva deste lugar. A ilha tem encostas rochosas e vegetação de Mata Atlântica. A espécie está criticamente ameaçada. O desembarque é restrito a pesquisadores autorizados. Preserve a fauna e apoie a pesquisa científica.";

const GOALS_STORAGE_KEY = "ecotravel-daily-goals-v1";

const todayGoals = [
  {
    id: "garrafa-ecobag",
    title: "Garrafa e ecobag na mochila",
    desc: "Leve garrafa reutilizável e sacola retornável para evitar plásticos descartáveis no passeio.",
    points: 5,
  },
  {
    id: "baixo-impacto",
    title: "Deslocamento de baixo impacto",
    desc: "Priorize transporte coletivo, bicicleta ou caminhada nos trechos curtos do roteiro.",
    points: 5,
  },
] as const;

const tomorrowGoals = [
  {
    id: "residuo-zero",
    title: "Resíduo zero na trilha",
    desc: "Leve todo o lixo gerado de volta até um ponto de descarte adequado para proteger a fauna.",
  },
  {
    id: "apoio-local",
    title: "Apoio ao comércio e guia local",
    desc: "Compre de produtores, guias e negócios locais para fortalecer a economia da comunidade.",
  },
] as const;

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function readCompletedToday(): string[] {
  try {
    const raw = localStorage.getItem(GOALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { date?: string; ids?: string[] };
    return parsed.date === getTodayKey() && Array.isArray(parsed.ids) ? parsed.ids : [];
  } catch {
    return [];
  }
}

export const Route = createFileRoute("/creditos")({
  head: () => ({
    meta: [
      { title: "Créditos" },
      { name: "description", content: "Acumule créditos verdes e desbloqueie artigos e o certificado de apoio a projetos sustentáveis." },
      { property: "og:title", content: "Créditos verdes — EcoTravel" },
      { property: "og:description", content: "Desbloqueie conteúdos educativos exclusivos sobre o litoral paulista." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Creditos,
});

function Creditos() {
  const { credits, add } = useCredits();
  const [open, setOpen] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => readCompletedToday());
  const next = rewards.find((r) => credits < r.goal);
  const max = rewards[rewards.length - 1]?.goal ?? 1;

  useEffect(() => {
    try {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify({ date: getTodayKey(), ids: completedIds }));
    } catch {
      /* Storage unavailable. */
    }
  }, [completedIds]);

  function handleCheckIn(goalId: string, points: number) {
    if (completedIds.includes(goalId)) return;
    setCompletedIds((prev) => [...prev, goalId]);
    add(points);
  }

  return (
    <AppShell title="Créditos">
      <section className="px-5 pt-6 md:mx-auto md:max-w-5xl md:px-0 md:pt-10">
        <div className="relative overflow-hidden rounded-3xl bg-forest p-6 text-forest-foreground shadow-float">
          <img
            src={botJoy}
            alt=""
            width={144}
            height={144}
            loading="eager"
            decoding="async"
            className="absolute -right-3 -bottom-2 h-28 w-auto opacity-95"
          />
          <p className="text-xs uppercase tracking-wider opacity-70">Seus créditos verdes</p>
          <p className="mt-1 font-display text-5xl font-semibold">{credits}</p>
          <p className="mt-2 max-w-[60%] text-sm opacity-80">
            {next ? `Faltam ${next.goal - credits} para desbloquear “${next.title}”.` : "Você desbloqueou tudo! 🎉"}
          </p>
          <div className="mt-4 h-2 max-w-[65%] rounded-full bg-forest-foreground/20">
            <div className="h-full rounded-full bg-leaf" style={{ width: `${Math.min(100, (credits / max) * 100)}%` }} />
          </div>
        </div>

        <p className="mt-5 text-sm text-muted-foreground">Ganhe créditos usando a calculadora de carbono (transporte limpo vale mais), conversando com o EcoBot e concluindo metas diárias.</p>

        {/* Metas de compromisso ambiental */}
        <div className="mt-7">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">Metas de compromisso ambiental</h2>
            <span className="text-xs font-medium text-primary">+5 pts por check-in</span>
          </div>

          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hoje</p>
          <div className="mt-2 grid gap-3 md:grid-cols-2">
            {todayGoals.map((goal) => {
              const done = completedIds.includes(goal.id);
              return (
                <div
                  key={goal.id}
                  className="flex flex-col justify-between gap-3 rounded-3xl bg-card p-4 shadow-soft"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-forest dark:bg-forest dark:text-leaf">
                        +{goal.points} créditos
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                          <CheckCircle2 className="h-4 w-4" /> Concluída
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 font-semibold">{goal.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{goal.desc}</p>
                  </div>
                  <Button
                    type="button"
                    variant={done ? "ghost" : "leaf"}
                    disabled={done}
                    onClick={() => handleCheckIn(goal.id, goal.points)}
                    className={`w-full justify-center gap-2 rounded-2xl ${done ? "bg-accent text-forest dark:bg-forest dark:text-leaf" : ""}`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Check-in feito (+{goal.points})
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" /> Marcar check-in (+{goal.points} pts)
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Amanhã · Bloqueadas</span>
          </div>
          <div className="relative mt-2 grid gap-3 overflow-hidden rounded-3xl md:grid-cols-2">
            {tomorrowGoals.map((goal) => (
              <div
                key={goal.id}
                aria-disabled="true"
                className="relative overflow-hidden rounded-3xl border border-border bg-card/80 p-4 shadow-soft select-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    +5 créditos
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" /> Amanhã
                  </span>
                </div>
                <div className="mt-2.5 blur-[3px] opacity-60">
                  <h3 className="font-semibold">{goal.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{goal.desc}</p>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-background/95 via-background/60 to-transparent" />
              </div>
            ))}
          </div>
        </div>

        <h2 className="mt-7 text-xl font-semibold">Recompensas</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.map((r) => {
            const ok = credits >= r.goal;
            const Icon = r.id === "certificado" ? Award : BookOpen;
            return (
              <Button key={r.id} variant="ghost" disabled={!ok} onClick={() => setOpen(r.id)}
                className={`flex h-auto items-center gap-4 whitespace-normal rounded-3xl p-4 text-left shadow-soft ${ok ? "bg-card" : "bg-muted"}`}>
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${ok ? "bg-leaf text-leaf-foreground" : "bg-card text-muted-foreground"}`}>
                  {ok ? <Icon className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{r.title}</span>
                  <span className="block text-xs text-muted-foreground">{r.subtitle}</span>
                </span>
                <span className="shrink-0 text-xs font-bold">{ok ? "Abrir" : `${r.goal} pts`}</span>
              </Button>
            );
          })}
        </div>
      </section>

      <Dialog open={!!open} onOpenChange={(value) => { if (!value) setOpen(null); }}>
        {open && <DialogContent
          overlayClassName="bg-black/50 backdrop-blur-sm"
          closeClassName="flex h-9 w-9 items-center justify-center rounded-full bg-stone-200/80 text-foreground opacity-100 hover:bg-stone-200 sm:h-auto sm:w-auto sm:rounded-sm sm:bg-transparent sm:opacity-70 sm:hover:bg-transparent"
          className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-3xl rounded-b-none p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:inset-x-auto sm:bottom-auto sm:left-[50%] sm:right-auto sm:top-[50%] sm:m-0 sm:max-h-[90dvh] sm:w-[calc(100%-2rem)] sm:max-w-xl sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-lg sm:p-6">
          {open === "cobras" && <AccessibleContent key={open} title="Ilha da Queimada Grande" text={islandDescription} />}
          <DialogTitle className="sr-only">{rewards.find((r) => r.id === open)?.title}</DialogTitle>
          <DialogDescription className="sr-only">Conteúdo exclusivo do EcoTravel</DialogDescription>
          {open === "cobras" ? <Article /> : <Certificate />}
        </DialogContent>}
      </Dialog>
    </AppShell>
  );
}

function Article() {
  return (
    <article>
      <span className="text-xs font-semibold uppercase tracking-wider text-primary">Conteúdo exclusivo</span>
      <h2 className="mt-1 text-2xl font-semibold">Ilha da Queimada Grande, a Ilha das Cobras</h2>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
        <p>A cerca de 33 km da costa de Itanhaém e Peruíbe, a Ilha da Queimada Grande abriga a <b className="text-foreground">jararaca-ilhoa</b> (<i>Bothrops insularis</i>), serpente que só existe ali no mundo.</p>
        <p>Isolada do continente há cerca de 11 mil anos, quando o nível do mar subiu, a espécie se adaptou a caçar aves migratórias — por isso seu veneno é extremamente potente.</p>
        <p>A espécie está <b className="text-foreground">criticamente ameaçada</b>. O desembarque é proibido e só pesquisadores autorizados podem visitar a ilha, que integra a Área de Relevante Interesse Ecológico (ARIE) das Ilhas Queimada Grande e Queimada Pequena.</p>
        <p>Como ajudar: não compre animais silvestres, apoie a pesquisa científica e espalhe informação correta, sem sensacionalismo.</p>
      </div>
      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-accent p-3">
        <img
          src={botWink}
          alt="EcoBot"
          width={56}
          height={56}
          loading="eager"
          decoding="async"
          className="h-12 w-auto shrink-0"
        />
        <p className="text-sm">Curiosidade: é um dos lugares com maior densidade de serpentes do planeta!</p>
      </div>
    </article>
  );
}

function Certificate() {
  return (
    <div className="text-center">
      <div className="mx-auto mt-6 rounded-3xl border-2 border-dashed border-primary p-6">
        <img src={icon} alt="" className="mx-auto h-16 w-16 rounded-2xl" />
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-primary">Certificado digital</p>
        <h2 className="mt-2 text-2xl font-semibold">Viajante Consciente</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Certificamos a participação no programa de apoio a projetos sustentáveis do litoral paulista, em parceria com órgãos de proteção ambiental.
        </p>
        <p className="mt-4 font-display text-sm font-semibold">{new Date().toLocaleDateString("pt-BR")}</p>
      </div>
      <Button variant="leaf" onClick={() => window.print()} className="mt-5 w-full">Salvar / imprimir</Button>
    </div>
  );
}
