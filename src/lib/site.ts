// Data and labels shared by every page. The JSON files in /data are the single source of truth.
import serversJson from '../../data/servers.json';
import featuresJson from '../../data/features.json';
import launchersJson from '../../data/launchers.json';

export type Money = { amount?: number; currency?: string; period?: string; percent?: number; src?: string; note?: string };
export type Cell = { v: string; note?: string; src?: string; base?: boolean; inferred?: boolean };
export type Server = {
  id: string; name: string; tagline: string; backend: string; era: string; status: string;
  clientShort: string; client: string; source: string; launched?: string; summary: string;
  links?: Record<string, string>; claims?: { claim: string; verdict: string; note?: string }[];
  highlights?: string[]; features?: Record<string, Cell>;
  funding?: { cost?: Money; goal?: Money; raised?: Money; raisedTotal?: Money & { scope?: string }; asOf?: string };
  domain?: { name?: string; registered?: string; expires?: string; via?: string; checked?: string; note?: string };
  inspected?: { date: string; method: string; findings: string[] };
};
export type Feature = { id: string; name: string; desc: string; introduced?: string; era?: string; onlyEra?: string; ngeRemoved?: boolean; base?: Record<string, string> };
export type FeatureGroup = { id: string; name: string; desc?: string; yesno?: boolean; features: Feature[] };
export type Features = { values: Record<string, string>; baselines: Record<string, { note?: string }>; groups: FeatureGroup[] };

export const data = serversJson as unknown as { updated: string; legend: Record<string, Record<string, string>>; servers: Server[]; clients: any[]; clientLineage: { date: string; text: string; src: string }[] };
export const features = featuresJson as unknown as Features;
export const launchers = (launchersJson as any).launchers as any[];

export const label: Record<string, Record<string, string>> = {
  backend: { core3: 'Core3', mmoserver: 'MMOServer', 'nge-source': 'SOE', holocore: 'Holocore', unknown: 'Unknown' },
  era: { 'pre-cu': 'Pre-CU', cu: 'CU', nge: 'NGE', hybrid: 'Hybrid' },
  status: { live: 'Live', beta: 'Beta', dev: 'In development', closing: 'Closing', dormant: 'Dormant', offline: 'Offline', unknown: 'Unknown' },
  source: { public: 'Public', partial: 'Partial', closed: 'Closed' }
};

// Column groups for the matrix: one per server architecture, with the team behind it.
export const backendGroups = [
  { id: 'core3', arch: 'Core3', team: 'SWGEmu' },
  { id: 'mmoserver', arch: 'MMOServer', team: 'ANH' },
  { id: 'holocore', arch: 'Holocore', team: 'ProjectSWG' },
  { id: 'nge-source', arch: 'SWG-Source', team: 'SOE' },
  { id: 'unknown', arch: 'Unknown', team: 'not stated' }
];

const statusOrder = ['live', 'beta', 'closing', 'dev', 'dormant', 'unknown', 'offline'];
export const servers = [...data.servers].sort((a, b) =>
  statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) || a.name.localeCompare(b.name));
export const serverName = Object.fromEntries(data.servers.map(s => [s.id, s.name])) as Record<string, string>;

// Prefix a site path with the GitHub Pages base (/swg-server-tracker).
export function url(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + '/' + path.replace(/^\//, '');
}

// "linuxGuide" -> "Linux guide", "faq" -> "FAQ"
const linkWords: Record<string, string> = { faq: 'FAQ', patchNotes: 'Patch notes', site2: 'Second site', gitlab: 'GitLab', github: 'GitHub', youtube: 'YouTube', devTools: 'Developer tools' };
export function linkLabel(k: string) {
  if (linkWords[k]) return linkWords[k];
  const w = k.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return w.charAt(0).toUpperCase() + w.slice(1);
}

// The main ways in: website, wiki, Discord, and code.
export function quickLinks(s: Server): [string, string][] {
  const l = s.links || {};
  return ([['Site', l.site || l.site2], ['Wiki', l.wiki], ['Discord', l.discord], ['Code', l.source || l.github || l.gitlab]] as [string, string | undefined][])
    .filter((x): x is [string, string] => !!x[1]);
}

export const issueUrl = (name?: string) => name
  ? 'https://github.com/magaoidh-swg/swg-server-tracker/issues/new?template=correction.yml&title=' + encodeURIComponent('[Correction] ' + name) + '&server=' + encodeURIComponent(name)
  : 'https://github.com/magaoidh-swg/swg-server-tracker/issues/new/choose';
