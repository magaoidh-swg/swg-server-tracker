import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FilterBar, useServerFilters } from '@/components/ServerTable';
import { backendGroups, label, type Features, type Server } from '@/lib/site';
import { resolveCell, displayCell, mark, vLabel } from '@/lib/matrix.js';
import { cn } from '@/lib/utils';

function Mark({ v, base }: { v: string; base?: boolean }) {
  return <span className={cn('mk', 'mk-' + v, base && 'base')} aria-hidden="true">{mark[v as keyof typeof mark]}</span>;
}

export default function FeatureMatrix({ servers, feat, base }: { servers: Server[]; feat: Features; base: string }) {
  const state = useServerFilters(servers);
  const [group, setGroup] = useState('all');
  const groups = feat.groups.filter(g => group === 'all' || g.id === group);
  const cols = backendGroups.flatMap(g => state.shown.filter(s => s.backend === g.id));
  const firstIds = new Set(backendGroups.map(g => cols.find(s => s.backend === g.id)?.id).filter(Boolean));
  const yesnoNames = [...new Set(feat.groups.filter(g => g.yesno).map(g => g.name.replace(/ \(.*\)$/, '').replace(/:.*$/, '')))];

  return (
    <div className="space-y-4">
      <FilterBar state={state}>
        <Select value={group} onValueChange={setGroup}>
          <SelectTrigger aria-label="Feature group" className="w-full sm:w-64"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All feature groups</SelectItem>
            {feat.groups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </FilterBar>

      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground" aria-label="Key">
        {Object.entries(feat.values).map(([v, text]) => (
          <li key={v} title={text} className="flex items-center gap-1.5"><Mark v={v} /> {vLabel[v as keyof typeof vLabel]}</li>
        ))}
        <li className="flex items-center gap-1.5"><Mark v="stock" base /> Faded: assumed from the server's base code</li>
        {yesnoNames.length > 0 && <li className="flex items-center gap-1.5"><Mark v="yes" /><Mark v="nope" /> In {yesnoNames.join(' and ')} rows: simply yes or no</li>}
      </ul>

      <div className="max-h-[78vh] overflow-auto rounded-lg border bg-card">
        <table className="border-separate border-spacing-0 text-sm">
          <thead className="sticky top-0 z-20 bg-card">
            <tr>
              <th rowSpan={2} scope="col" className="sticky left-0 z-30 min-w-56 border-b border-r bg-card px-3 py-2 text-left align-bottom font-medium">Feature</th>
              {backendGroups.map(g => {
                const n = cols.filter(s => s.backend === g.id).length;
                return n ? (
                  <th key={g.id} colSpan={n} scope="colgroup" className="border-b border-l px-2 py-1.5 text-center text-xs font-medium">
                    {g.arch} <span className="block font-normal text-muted-foreground">({g.team})</span>
                  </th>
                ) : null;
              })}
            </tr>
            <tr>
              {cols.map(s => (
                <th key={s.id} scope="col" title={`${s.name} · ${label.backend[s.backend]} · ${label.era[s.era]} · ${s.tagline}`}
                  className={cn('h-36 w-9 border-b px-0 align-bottom font-normal', firstIds.has(s.id) && 'border-l')}>
                  <a href={base + 'servers/' + s.id + '/'} className="mx-auto block max-h-34 overflow-hidden text-ellipsis whitespace-nowrap pb-2 text-xs hover:underline [writing-mode:vertical-rl] rotate-180">{s.name}</a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map(g => [
              <tr key={g.id}>
                <th scope="rowgroup" className="sticky left-0 z-10 border-b border-r bg-muted px-3 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g.name}</th>
                <td colSpan={cols.length} className="border-b bg-muted" />
              </tr>,
              ...g.features.map(f => (
                <tr key={f.id} className="group/row">
                  <th scope="row" title={f.desc + (f.introduced ? ' (' + f.introduced + ')' : '')}
                    className="sticky left-0 z-10 border-b border-r bg-card px-3 py-1.5 text-left font-normal group-hover/row:bg-muted">{f.name}</th>
                  {cols.map(s => {
                    const c = displayCell(g, resolveCell(s, f, feat));
                    const cls = cn('relative h-8 w-9 border-b text-center group-hover/row:bg-muted/60', firstIds.has(s.id) && 'border-l');
                    if (c.v === 'unknown') return <td key={s.id} className={cls}><span className="sr-only">Unknown</span></td>;
                    return (
                      <td key={s.id} className={cls}>
                        <Popover>
                          <PopoverTrigger aria-label={`${f.name}, ${s.name}: ${vLabel[c.v as keyof typeof vLabel]}`}
                            className="size-full cursor-pointer rounded-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:ring-2 data-[state=open]:ring-ring">
                            <Mark v={c.v} base={c.base} />
                          </PopoverTrigger>
                          <PopoverContent side="right" align="center" collisionPadding={12} className="w-80 text-sm">
                            <div className="space-y-2">
                              <div>
                                <div className="font-semibold">{f.name}</div>
                                <div className="text-xs text-muted-foreground">{s.name} · {label.backend[s.backend]} · {label.era[s.era]}</div>
                              </div>
                              <div className="flex items-center gap-2 font-medium">
                                <Mark v={c.v} base={c.base} /> {vLabel[c.v as keyof typeof vLabel]}{c.base ? ' (assumed from base code)' : ''}
                              </div>
                              {c.note && <p className="leading-relaxed">{c.note}</p>}
                              {c.src && <p><a href={c.src} rel="noopener" className="tlink">Source</a></p>}
                              {f.introduced && <p className="text-xs text-muted-foreground">Official since {f.introduced}</p>}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </td>
                    );
                  })}
                </tr>
              ))
            ])}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">{cols.length} servers shown. Columns are grouped by server architecture: Core3 (SWGEmu team), MMOServer (SWG:ANH team), Holocore (ProjectSWG team) and SWG-Source (built from SOE's leaked NGE code).</p>
    </div>
  );
}
