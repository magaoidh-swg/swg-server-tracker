import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge, SourceBadge } from '@/components/tags';
import { label, quickLinks, type Server } from '@/lib/site';
import { fmtMoney } from '@/lib/money.js';

const KEYS = ['backend', 'era', 'status', 'source'] as const;
type Key = typeof KEYS[number];
const anyLabel: Record<Key, string> = { backend: 'Any backend', era: 'Any era', status: 'Any status', source: 'Any source' };

export function useServerFilters(servers: Server[]) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<Record<Key, string>>({ backend: 'all', era: 'all', status: 'all', source: 'all' });
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return servers.filter(s =>
      KEYS.every(k => f[k] === 'all' || s[k] === f[k]) &&
      (!needle || (s.name + ' ' + s.tagline + ' ' + s.summary + ' ' + s.client).toLowerCase().includes(needle)));
  }, [servers, q, f]);
  const active = !!q || KEYS.some(k => f[k] !== 'all');
  const reset = () => { setQ(''); setF({ backend: 'all', era: 'all', status: 'all', source: 'all' }); };
  return { q, setQ, f, setF, shown, active, reset };
}

export function FilterBar({ state, keys = KEYS, children }: { state: ReturnType<typeof useServerFilters>; keys?: readonly Key[]; children?: React.ReactNode }) {
  const { q, setQ, f, setF, active, reset } = state;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
      <Input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search servers" aria-label="Search servers" className="w-full sm:w-56" />
      {keys.map(k => (
        <Select key={k} value={f[k]} onValueChange={v => setF({ ...f, [k]: v })}>
          <SelectTrigger aria-label={k} className="w-[calc(50%-0.25rem)] sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{anyLabel[k]}</SelectItem>
            {Object.entries(label[k]).map(([v, n]) => <SelectItem key={v} value={v}>{n}</SelectItem>)}
          </SelectContent>
        </Select>
      ))}
      {children}
      {active && <Button variant="ghost" size="sm" onClick={reset}>Clear</Button>}
    </div>
  );
}

export default function ServerTable({ servers, base }: { servers: Server[]; base: string }) {
  const state = useServerFilters(servers);
  const { shown } = state;
  return (
    <div className="space-y-3">
      <FilterBar state={state} />
      <p className="text-sm text-muted-foreground" aria-live="polite">{shown.length} of {servers.length} servers</p>
      {/* Phones and small tablets: one card per server instead of a wide table. */}
      <ul className="grid gap-3 sm:grid-cols-2 md:hidden">
        {shown.map(s => {
          const cost = (s.funding || {}).cost;
          return (
            <li key={s.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <a href={base + 'servers/' + s.id + '/'} className="font-medium hover:underline underline-offset-4">{s.name}</a>
                <StatusBadge status={s.status} />
              </div>
              <p className="mt-1 text-sm">{s.tagline}</p>
              <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1 text-sm">
                <dt className="text-muted-foreground">Backend</dt><dd>{label.backend[s.backend]} · {label.era[s.era]}</dd>
                <dt className="text-muted-foreground">Client</dt><dd>{s.clientShort}</dd>
                <dt className="text-muted-foreground">Source</dt><dd><SourceBadge source={s.source} /></dd>
                {cost && <><dt className="text-muted-foreground">Cost</dt><dd className="tabular-nums">{fmtMoney(cost)}</dd></>}
                {s.domain?.registered && <><dt className="text-muted-foreground">Domain reg.</dt><dd className="tabular-nums">{s.domain.registered}</dd></>}
              </dl>
              <div className="mt-3 flex flex-wrap gap-3">
                {quickLinks(s).map(([n, u]) => <a key={n} href={u} rel="noopener" className="tlink text-sm">{n}</a>)}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-hidden rounded-lg border bg-card md:block">
        <Table className="min-w-[1050px]">
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-44">Server</TableHead>
              <TableHead>Backend</TableHead>
              <TableHead>Era</TableHead>
              <TableHead className="w-48">Client</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead>Status</TableHead>
              <TableHead title="When the server's domain name was registered (RDAP or WHOIS)">Domain reg.</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Links</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map(s => {
              const d = s.domain;
              const cost = (s.funding || {}).cost;
              return (
                <TableRow key={s.id} className="align-top">
                  <TableCell className="whitespace-normal font-medium">
                    <a href={base + 'servers/' + s.id + '/'} className="hover:underline underline-offset-4">{s.name}</a>
                  </TableCell>
                  <TableCell>{label.backend[s.backend]}</TableCell>
                  <TableCell>{label.era[s.era]}</TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">{s.clientShort}</TableCell>
                  <TableCell className="min-w-64 whitespace-normal">{s.tagline}</TableCell>
                  <TableCell><StatusBadge status={s.status} /></TableCell>
                  <TableCell className="tabular-nums text-muted-foreground" title={d?.registered ? `${d.name}: registered ${d.registered}${d.expires ? ', expires ' + d.expires : ''}` : d?.note || 'Not found'}>
                    {d?.registered || '?'}
                  </TableCell>
                  <TableCell><SourceBadge source={s.source} /></TableCell>
                  <TableCell className={cost ? 'tabular-nums' : 'text-muted-foreground'}>{fmtMoney(cost)}</TableCell>
                  <TableCell className="space-x-2 whitespace-nowrap">
                    {quickLinks(s).map(([n, u]) => <a key={n} href={u} rel="noopener" className="tlink text-sm">{n}</a>)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <p className="text-sm text-muted-foreground">Select a server's name for its full profile: links, the claims we checked, and its column of the feature matrix.</p>
    </div>
  );
}
