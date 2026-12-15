import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { label } from '@/lib/site';

const statusTone: Record<string, string> = {
  live: 'text-st-live border-st-live/40 bg-st-live/10',
  beta: 'text-st-beta border-st-beta/40 bg-st-beta/10',
  dev: 'text-st-dev border-st-dev/40 bg-st-dev/10',
  dormant: 'text-st-dev border-st-dev/40 bg-st-dev/10',
  closing: 'text-st-closing border-st-closing/40 bg-st-closing/10',
  offline: 'text-st-off border-st-off/40 bg-st-off/10',
  unknown: 'text-st-off border-st-off/40 bg-st-off/10'
};
const sourceTone: Record<string, string> = {
  public: 'text-st-live border-st-live/40',
  partial: 'text-st-dev border-st-dev/40',
  closed: 'text-st-closing border-st-closing/40'
};
const verdictTone: Record<string, string> = {
  confirmed: 'text-st-live border-st-live/40',
  corrected: 'text-st-dev border-st-dev/40',
  unverified: 'text-st-off border-st-off/40'
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return <Badge variant="outline" className={cn(statusTone[status], className)}>{label.status[status] ?? status}</Badge>;
}
export function SourceBadge({ source, suffix = '' }: { source: string; suffix?: string }) {
  return <Badge variant="outline" className={sourceTone[source]}>{(label.source[source] ?? source) + suffix}</Badge>;
}
export function VerdictBadge({ verdict }: { verdict: string }) {
  return <Badge variant="outline" className={cn('capitalize', verdictTone[verdict])}>{verdict}</Badge>;
}
