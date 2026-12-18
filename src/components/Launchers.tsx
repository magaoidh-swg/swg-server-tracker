import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Info } from 'lucide-react';

type L = any;
const FAMILY_ORDER = ['Qt (C++)', 'Tauri', '.NET', 'Java', 'Kotlin (JVM)', 'Electron'];

function YesNo({ v, why }: { v?: boolean | null; why?: string | null }) {
  const text = v === true ? 'Yes' : v === false ? 'No' : 'Not checked';
  const mark = v === true ? <span className="mk mk-yes">✓</span> : v === false ? <span className="mk mk-nope">✕</span> : <span className="text-muted-foreground">–</span>;
  if (!why) return <>{mark}<span className="sr-only">{text}</span></>;
  return (
    <Tooltip>
      <TooltipTrigger className="cursor-help">{mark}<span className="sr-only">{text}</span></TooltipTrigger>
      <TooltipContent className="max-w-64">{why}</TooltipContent>
    </Tooltip>
  );
}

// "Until Jan 2027 (Electron 43)" -> "Until Jan 2027"; "Ended 2013 (...)" -> "Ended 2013". Anything else keeps the plain status.
function supportDate(s?: string) {
  const m = s && /^(Until|Ended) ([^(;,]+)/.exec(s);
  return m ? m[1] + ' ' + m[2].trim() : null;
}

// One badge per launcher: in or out of support, with the date when known. The full remarks open on hover or focus.
function SupportBadge({ f }: { f: any }) {
  if (f.runtimeSupported == null) return <span className="text-muted-foreground">–</span>;
  const ok = !!f.runtimeSupported;
  const text = supportDate(f.support) || (ok ? 'In support' : 'Out of support');
  const remarks = [f.support, f.runtimeSupportNote].filter(Boolean);
  const badge = (
    <Badge variant="outline" className={cn('gap-1', ok ? 'border-st-live/40 bg-st-live/10 text-st-live' : 'border-st-closing/40 bg-st-closing/10 text-st-closing')}>
      <span aria-hidden="true">{ok ? '✓' : '✕'}</span>{text}
      {remarks.length > 0 && <Info className="opacity-70" aria-hidden="true" />}
    </Badge>
  );
  if (!remarks.length) return badge;
  return (
    <Tooltip>
      <TooltipTrigger className="cursor-help rounded-4xl outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={(ok ? 'In support' : 'Out of support') + ': ' + remarks.join(' ')}>{badge}</TooltipTrigger>
      <TooltipContent className="max-w-72 space-y-1 text-left">
        <p className="font-medium">{ok ? 'In support' : 'Out of support'}{f.support ? ': ' + f.support : ''}</p>
        {f.runtimeSupportNote && <p className="opacity-80">{f.runtimeSupportNote}</p>}
      </TooltipContent>
    </Tooltip>
  );
}

export function LauncherTable({ launchers, names }: { launchers: L[]; names: Record<string, string> }) {
  const rank = (l: L) => { const i = FAMILY_ORDER.indexOf(l.family); return i < 0 ? FAMILY_ORDER.length : i; };
  const rows = launchers.filter(l => !l.status).sort((a, b) => rank(a) - rank(b) || (names[a.server] || a.server).localeCompare(names[b.server] || b.server));
  const cols: [string, string][] = [
    ['Self-contained', 'Runs without installing anything first'],
    ['Native', 'No bundled browser engine and no virtual machine'],
    ['64-bit', 'The launcher program is 64-bit'],
    ['Signed', 'The program carries a valid code-signing signature'],
    ['Auto-updates', 'Updates itself']
  ];
  return (
    <TooltipProvider delayDuration={150}>
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table className="min-w-[1000px]">
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Server</TableHead>
              <TableHead>Launcher</TableHead>
              <TableHead>Built with</TableHead>
              <TableHead>Runtime</TableHead>
              <TableHead title="Whether the runtime version is still supported by its makers">Runtime support</TableHead>
              {cols.map(([n, t]) => <TableHead key={n} title={t} className="text-center">{n}</TableHead>)}
              <TableHead title="Systems the server offers a launcher for">Platforms</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(l => {
              const f = l.facts || {};
              const deps: string[] = l.dependencies || [];
              return (
                <TableRow key={l.server + l.name}>
                  <TableCell className="font-medium">{names[l.server] || l.server}</TableCell>
                  <TableCell className="whitespace-normal">{l.name}{l.version && <span className="block text-xs text-muted-foreground">v{l.version}</span>}</TableCell>
                  <TableCell>{l.family || ''}</TableCell>
                  <TableCell className="whitespace-normal">{f.runtime || l.tech || ''}{f.runtimeReleased && <span className="block text-xs text-muted-foreground">released {f.runtimeReleased}</span>}</TableCell>
                  <TableCell><SupportBadge f={f} /></TableCell>
                  <TableCell className="text-center"><YesNo v={l.selfContained} why={deps.length ? 'Needs ' + deps.join(', ') : null} /></TableCell>
                  <TableCell className="text-center"><YesNo v={f.native} why={f.nativeNote} /></TableCell>
                  <TableCell className="text-center"><YesNo v={f.arch ? f.arch === 'x64' || f.arch === 'arm64' : null} why={f.arch} /></TableCell>
                  <TableCell className="text-center"><YesNo v={f.signed} why={f.signer} /></TableCell>
                  <TableCell className="text-center"><YesNo v={f.autoUpdate} why={f.autoUpdateHow} /></TableCell>
                  <TableCell>
                    {f.platforms && (
                      <span className="flex gap-1">
                        {([['windows', 'W', 'Windows'], ['macos', 'M', 'macOS'], ['linux', 'L', 'Linux']] as const).map(([k, n, full]) => {
                          const has = f.platforms.includes(k);
                          return <span key={k} title={(has ? '' : 'No ') + full}
                            className={cn('inline-flex size-6 items-center justify-center rounded border text-xs font-medium', has ? 'border-foreground/30 bg-muted text-foreground' : 'border-dashed text-muted-foreground/50')}>{n}</span>;
                        })}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}

const WHY: Record<string, string> = { 'no-launcher': 'No launcher', 'not-public': 'Not publicly downloadable', unreachable: "Couldn't download", pending: 'Screenshot to follow' };

export default function LauncherGallery({ launchers, names, base }: { launchers: L[]; names: Record<string, string>; base: string }) {
  const [open, setOpen] = useState<{ src: string; alt: string; cap: string } | null>(null);
  const items = launchers.filter(l => !l.status);
  const missing = launchers.filter(l => l.status);
  const src = (p: string) => base + p.replace(/^\//, '');
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(l => {
          const name = names[l.server] || l.server;
          const shots: { src: string; caption?: string }[] = l.shots || (l.image ? [{ src: l.image, caption: 'Before login' }] : []);
          const cap = name + ' · ' + l.name + (l.version ? ' ' + l.version : '') + (l.tech ? ' · ' + l.tech : '');
          const deps: string[] = l.dependencies || [];
          const show = (sh: { src: string; caption?: string }) => setOpen({ src: src(sh.src), alt: 'The ' + name + ' launcher' + (sh.caption ? ', ' + sh.caption.toLowerCase() : ''), cap: cap + (sh.caption ? ' · ' + sh.caption : '') });
          return (
            <Card key={l.server + l.name} className="gap-0 overflow-hidden py-0">
              {shots.length ? (
                <button type="button" onClick={() => show(shots[0])} aria-label={'Enlarge ' + name + ' launcher'} className="block aspect-video overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <img src={src(shots[0].src)} alt={'The ' + name + ' launcher'} loading="lazy" className="size-full object-cover object-top transition-transform duration-300 hover:scale-[1.02]" />
                </button>
              ) : <div className="flex aspect-video items-center justify-center bg-muted text-sm text-muted-foreground">No screenshot</div>}
              {shots.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t p-2">
                  {shots.map(sh => (
                    <button key={sh.src} type="button" onClick={() => show(sh)} className="w-24 shrink-0 text-left text-xs text-muted-foreground" aria-label={name + ': ' + (sh.caption || 'screenshot')}>
                      <img src={src(sh.src)} alt="" loading="lazy" className="aspect-video w-full rounded border object-cover" />
                      <span className="line-clamp-1">{sh.caption}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="space-y-2 p-4">
                <div><div className="font-medium">{name}</div><div className="text-sm text-muted-foreground">{l.name}{l.version ? ' ' + l.version : ''}</div></div>
                <div className="flex flex-wrap gap-1.5">
                  {l.tech && <Badge variant="secondary">{l.tech}</Badge>}
                  {deps.length > 0 ? <Badge variant="outline" className="border-st-closing/40 text-st-closing" title="You must install this yourself first">Needs: {deps.join(', ')}</Badge>
                    : l.selfContained ? <Badge variant="outline" className="border-st-live/40 text-st-live" title="Runs without installing anything first">Self-contained</Badge> : null}
                  {(l.systemComponents || []).map((c: string) => <Badge key={c} variant="outline" title="Usually already present on Windows 10/11">{c}</Badge>)}
                </div>
                {l.note && <p className="text-sm leading-relaxed text-muted-foreground">{l.note}</p>}
              </div>
            </Card>
          );
        })}
        {missing.map(l => (
          <Card key={l.server} className="gap-0 overflow-hidden border-dashed py-0">
            <div className="flex aspect-video items-center justify-center bg-muted/40 text-sm text-muted-foreground">{WHY[l.status] || 'Not captured'}</div>
            <div className="space-y-1 p-4">
              <div className="font-medium">{names[l.server] || l.server}</div>
              {l.name && <div className="text-sm text-muted-foreground">{l.name}{l.version ? ' ' + l.version : ''}</div>}
              <p className="text-sm leading-relaxed text-muted-foreground">{l.reason}</p>
            </div>
          </Card>
        ))}
      </div>
      <Dialog open={!!open} onOpenChange={o => !o && setOpen(null)}>
        <DialogContent className="max-w-[min(96vw,1400px)] sm:max-w-[min(96vw,1400px)]">
          <DialogTitle className="pr-8 text-sm font-medium">{open?.cap}</DialogTitle>
          <DialogDescription className="sr-only">Full-size launcher screenshot</DialogDescription>
          {open && <img src={open.src} alt={open.alt} className="max-h-[80vh] w-full rounded-md object-contain" />}
        </DialogContent>
      </Dialog>
    </>
  );
}

// What removing a launcher on Windows does and leaves behind. Static: rendered without a client directive.
export function UninstallCards({ launchers, names }: { launchers: L[]; names: Record<string, string> }) {
  const rows = launchers.filter(l => l.uninstall).sort((a, b) => (names[a.server] || a.server).localeCompare(names[b.server] || b.server));
  const mark = (v: boolean | null | undefined, yes: string, no: string, unknown: string) => (
    <li className="flex items-center gap-2">
      {v === true ? <span className="mk mk-yes" aria-hidden="true">✓</span> : v === false ? <span className="mk mk-nope" aria-hidden="true">✕</span> : <span className="text-muted-foreground" aria-hidden="true">–</span>}
      <span>{v === true ? yes : v === false ? no : unknown}</span>
    </li>
  );
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {rows.map(l => {
        const u = l.uninstall;
        const installer = l.facts?.installer;
        return (
          <Card key={l.server} id={'uninstall-' + l.server} className="gap-3 p-4 text-sm">
            <div>
              <div className="font-medium">{names[l.server] || l.server}</div>
              {installer && <div className="text-muted-foreground">{installer}</div>}
            </div>
            <ul className="space-y-1">
              {mark(u.registered, "Listed in Windows' Apps", "Not listed in Windows' Apps", 'Apps listing not confirmed')}
              {mark(u.uninstaller, 'Has an uninstaller', 'No uninstaller', 'Uninstaller not checked')}
            </ul>
            {u.silent && (
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">Silent uninstall</div>
                <code className="block overflow-x-auto rounded bg-muted px-2 py-1 font-mono text-xs whitespace-nowrap">{u.silent}</code>
              </div>
            )}
            {u.removes?.length > 0 && (
              <div>
                <div className="text-xs text-muted-foreground">Removes</div>
                <ul className="list-disc pl-5">{u.removes.map((x: string) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            {u.leaves?.length > 0 && (
              <div>
                <div className="text-xs text-muted-foreground">Left for you to delete</div>
                <ul className="list-disc pl-5 break-words">{u.leaves.map((x: string) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            {u.note && <p className="leading-relaxed text-muted-foreground">{u.note}</p>}
            <p className="mt-auto text-xs text-muted-foreground">Tested {u.checked}{u.src && <> · <a className="tlink" href={u.src}>details</a></>}</p>
          </Card>
        );
      })}
    </div>
  );
}
