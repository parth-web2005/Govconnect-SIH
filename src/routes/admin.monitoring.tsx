import { useState, useMemo } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import {
  Activity, Server, Zap, RefreshCcw, CheckCircle2,
  AlertTriangle, AlertCircle, Clock, Download,
  Search, ShieldCheck, Database, ArrowRight, XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppShell } from '@/layouts/AppShell';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useApi, useStoreVersion } from '@/hooks/usePlatform';
import { integrationService, auditService } from '@/services';
import { db } from '@/mock/store';
import { requestSeries } from '@/mock/data';
import { formatDate, formatTime } from '@/utils/format';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const Route = createFileRoute('/admin/monitoring')({
  head: () => ({
    meta: [{ title: 'API Monitoring — Admin Console | GovConnect' }],
  }),
  component: ApiMonitoringPage,
});

type TransactionStatus = 'ALL' | 'SUCCESS' | 'FAILED' | 'QUEUED' | 'RETRYING';

function ApiMonitoringPage() {
  const version = useStoreVersion();
  const [filterStatus, setFilterStatus] = useState<TransactionStatus>('ALL');
  const [testingId, setTestingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const integrationsApi = useApi(() => integrationService.list(), [version]);
  const auditsApi = useApi(() => auditService.list(), [version]);

  const integrations = integrationsApi.data ?? [];
  const auditLogs = auditsApi.data ?? db.auditLogs;
  const transactions = db.transactions;

  const handleTestConnection = async (departmentId: string, departmentName: string) => {
    setTestingId(departmentId);
    try {
      const res = await integrationService.test(departmentId);
      if (res.ok) {
        toast.success(`Connection to ${departmentName} successful — ${res.latencyMs}ms (${res.requestId})`);
      } else {
        toast.error(`Connection to ${departmentName} failed — HTTP ${res.status}`);
      }
    } catch {
      toast.error(`Error testing connection to ${departmentName}`);
    } finally {
      setTestingId(null);
    }
  };

  const handleExportCsv = () => {
    toast.success('Exporting transactions to CSV…');
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus;
      const matchesSearch = searchQuery === '' ||
        t.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.destination.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [transactions, filterStatus, searchQuery]);

  const stats = useMemo(() => {
    const connected = integrations.filter(i => i.status === 'CONNECTED').length;
    const avgLat = integrations.reduce((acc, i) => acc + i.avgLatencyMs, 0) / (integrations.length || 1);
    const totalReq = integrations.reduce((acc, i) => acc + i.requests24h, 0);
    return { total: integrations.length, connected, avgLatency: Math.round(avgLat), totalRequests: totalReq };
  }, [integrations]);

  return (
    <AppShell role="ADMIN" title="API Monitoring" breadcrumb={["Admin", "API Monitoring"]}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <SectionHeader
            eyebrow="Platform Operations"
            title="Live API Monitoring Dashboard"
            description="Real-time observability, health status, and transaction logs across all interconnected departments."
          />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={integrationsApi.reload} className="gap-1.5 text-xs">
              <RefreshCcw className="size-3.5" /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 text-xs">
              <Download className="size-3.5" /> Export Logs
            </Button>
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Integrations" value={stats.total} icon={Server} tone="default" />
          <StatCard label="Connected APIs" value={stats.connected} icon={CheckCircle2} tone="success" hint={`${Math.round((stats.connected / (stats.total || 1)) * 100)}% uptime`} />
          <StatCard label="Global Avg Latency" value={`${stats.avgLatency} ms`} icon={Zap} tone={stats.avgLatency < 300 ? 'success' : stats.avgLatency < 500 ? 'warning' : 'danger'} />
          <StatCard label="24h Request Volume" value={stats.totalRequests.toLocaleString()} icon={Activity} tone="info" />
        </div>

        <>
          {/* Real-time Health Status Grid */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Database className="size-4 text-muted-foreground" /> Department API Health
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {integrations?.map(dept => (
                  <Card key={dept.integrationId} className="overflow-hidden border-border/50 relative">
                    {/* Status Header Bar */}
                    <div className={cn(
                      "h-1.5 w-full absolute top-0 left-0",
                      dept.status === 'CONNECTED' ? "bg-green-500" :
                      dept.status === 'DEGRADED' ? "bg-amber-500" :
                      dept.status === 'MAINTENANCE' ? "bg-blue-500" : "bg-red-500"
                    )} />
                    
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-semibold text-lg line-clamp-1" title={dept.departmentName}>
                            {dept.departmentName}
                          </h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <Badge variant="outline" className="text-[10px] uppercase font-mono py-0 h-5">v{dept.version}</Badge>
                            <span>{dept.authType}</span>
                            <span>•</span>
                            <span>{dept.dataFormat}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="relative flex h-3 w-3">
                            {dept.status === 'CONNECTED' && (
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            )}
                            <span className={cn(
                              "relative inline-flex rounded-full h-3 w-3",
                              dept.status === 'CONNECTED' ? "bg-green-500" :
                              dept.status === 'DEGRADED' ? "bg-amber-500" :
                              dept.status === 'MAINTENANCE' ? "bg-blue-500" : "bg-red-500"
                            )}></span>
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground block">Uptime</span>
                          <div className={cn(
                            "text-2xl font-bold",
                            dept.uptimePercent >= 99.9 ? "text-green-600 dark:text-green-400" : 
                            dept.uptimePercent >= 99.0 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"
                          )}>
                            {dept.uptimePercent}%
                          </div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs text-muted-foreground block">Avg Latency</span>
                          <div className="flex items-center gap-1">
                            <span className="text-xl font-semibold">{dept.avgLatencyMs}</span>
                            <span className="text-sm text-muted-foreground">ms</span>
                          </div>
                          <Progress 
                            value={Math.min(100, (dept.avgLatencyMs / 1000) * 100)} 
                            className={cn(
                              "h-1.5",
                              dept.avgLatencyMs < 300 ? "[&>div]:bg-green-500" :
                              dept.avgLatencyMs < 500 ? "[&>div]:bg-amber-500" : "[&>div]:bg-red-500"
                            )}
                          />
                        </div>
                      </div>

                      <div className="flex items-end justify-between border-t pt-4">
                        <div className="space-y-1 w-1/2">
                          <div className="text-xs text-muted-foreground">24h Requests</div>
                          <div className="flex h-6 items-end gap-0.5" title={`${dept.requests24h} reqs, ${dept.errors24h} errors`}>
                            {/* Dummy mini bar chart */}
                            {[...Array(12)].map((_, i) => (
                              <div 
                                key={i} 
                                className={cn(
                                  "w-2 rounded-t-[1px]",
                                  i % 4 === 0 && dept.errors24h > 10 ? "bg-red-400 dark:bg-red-500/80" : "bg-primary/40 dark:bg-primary/60"
                                )}
                                style={{ height: `${Math.max(20, Math.random() * 100)}%` }}
                              />
                            ))}
                          </div>
                        </div>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="text-xs h-7"
                          disabled={testingId === dept.departmentId}
                          onClick={() => handleTestConnection(dept.departmentId, dept.departmentName)}
                        >
                          {testingId === dept.departmentId ? <RefreshCcw className="w-3 h-3 mr-1 animate-spin" /> : <Zap className="w-3 h-3 mr-1" />}
                          Ping
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
          </div>
        </>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Live Request Volume Sparkline */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  Live Request Volume (Last 12h)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-40 flex items-end gap-2 w-full pt-4">
                  {requestSeries?.slice(-12).map((point, idx) => {
                    const maxReq = Math.max(...requestSeries.map(p => p.requests));
                    const height = `${(point.requests / maxReq) * 100}%`;
                    const failHeight = `${(point.failures / maxReq) * 100}%`;
                    return (
                      <div key={idx} className="flex-1 flex flex-col justify-end group relative h-full">
                        <div className="absolute opacity-0 group-hover:opacity-100 -top-8 left-1/2 -translate-x-1/2 bg-foreground text-background text-xs py-1 px-2 rounded whitespace-nowrap z-10 transition-opacity">
                          {point.hour}: {point.requests} reqs
                        </div>
                        <div className="w-full bg-primary/20 dark:bg-primary/30 rounded-t-sm relative transition-all duration-300 hover:bg-primary/30 dark:hover:bg-primary/40" style={{ height }}>
                           {point.failures > 0 && (
                             <div className="absolute bottom-0 w-full bg-destructive/80 rounded-t-sm" style={{ height: failHeight }} />
                           )}
                        </div>
                        <div className="text-[10px] text-muted-foreground text-center mt-2 border-t pt-1 border-border/30 truncate">
                          {point.hour}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Transaction Log */}
            <Card className="flex flex-col h-full overflow-hidden">
              <CardHeader className="pb-3 border-b flex flex-row items-center justify-between sticky top-0 bg-card z-10">
                <CardTitle className="text-base font-medium">Transaction Log</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                    <Input 
                      placeholder="Search ID, endpoint..." 
                      className="pl-8 h-9 w-[200px] text-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <div className="px-4 py-2 border-b bg-muted/20 flex gap-1 overflow-x-auto hide-scrollbar">
                {(['ALL', 'SUCCESS', 'FAILED', 'QUEUED', 'RETRYING'] as TransactionStatus[]).map(status => (
                  <Button
                    key={status}
                    variant={filterStatus === status ? 'secondary' : 'ghost'}
                    size="sm"
                    className={cn(
                      "text-xs h-7 px-3 rounded-full",
                      filterStatus === status && "font-medium shadow-sm"
                    )}
                    onClick={() => setFilterStatus(status)}
                  >
                    {status}
                  </Button>
                ))}
              </div>
              <CardContent className="p-0 overflow-auto flex-1 max-h-[500px]">
                <Table>
                  <TableHeader className="sticky top-0 bg-card z-10 shadow-sm">
                    <TableRow>
                      <TableHead className="w-[100px]">Req ID</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Endpoint</TableHead>
                      <TableHead className="w-[100px]">Status</TableHead>
                      <TableHead className="text-right w-[100px]">Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No transactions found for current filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTransactions.map(tx => (
                        <TableRow key={tx.transactionId} className={cn(
                          tx.status === 'FAILED' && "bg-destructive/5 hover:bg-destructive/10",
                          (tx.status === 'QUEUED' || tx.status === 'RETRYING') && "bg-amber-500/5 hover:bg-amber-500/10"
                        )}>
                          <TableCell className="font-mono text-xs truncate max-w-[100px]" title={tx.requestId}>
                            {tx.requestId.substring(0, 8)}...
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
                              <span className="font-medium text-foreground truncate max-w-[80px]" title={tx.source}>{tx.source}</span>
                              <ArrowRight className="w-3 h-3" />
                              <span className="font-medium text-foreground truncate max-w-[80px]" title={tx.destination}>{tx.destination}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className={cn(
                                "text-[10px] font-mono py-0 h-5 px-1.5 uppercase",
                                tx.method === 'GET' ? "text-blue-500 border-blue-200" :
                                tx.method === 'POST' ? "text-green-500 border-green-200" :
                                tx.method === 'PUT' ? "text-amber-500 border-amber-200" : "text-red-500 border-red-200"
                              )}>
                                {tx.method}
                              </Badge>
                              <span className="text-xs truncate max-w-[120px]" title={tx.endpoint}>{tx.endpoint}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <StatusBadge status={tx.status} />
                              {tx.httpStatus && (
                                <span className={cn(
                                  "text-[10px] font-mono",
                                  tx.httpStatus >= 500 ? "text-destructive" :
                                  tx.httpStatus >= 400 ? "text-amber-500" : "text-muted-foreground"
                                  )}>
                                  HTTP {tx.httpStatus}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col items-end gap-0.5">
                              <span className={cn(
                                "text-xs font-medium",
                                tx.responseTimeMs > 1000 ? "text-destructive" :
                                tx.responseTimeMs > 500 ? "text-amber-500" : "text-muted-foreground"
                              )}>
                                {tx.responseTimeMs}ms
                              </span>
                              <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                                {formatTime(tx.timestamp)}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Audit Activity Feed */}
            <Card className="h-full max-h-[720px] flex flex-col">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  Security & Audit Feed
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto flex-1">
                {!auditLogs || auditLogs.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">No recent activity.</div>
                ) : (
                  <div className="px-4 py-3 relative">
                    <div className="absolute left-[27px] top-4 bottom-4 w-px bg-border z-0" />
                    <div className="space-y-4 relative z-10">
                      {auditLogs.slice(0, 15).map((log) => (
                        <div key={log.auditId} className="flex gap-3 items-start">
                          <div className={cn(
                            "w-7 h-7 rounded-full flex items-center justify-center shrink-0 border bg-background mt-0.5",
                            log.status === 'SUCCESS' ? "border-green-200 text-green-500" :
                            log.status === 'DENIED' ? "border-red-200 text-red-500" : "border-amber-200 text-amber-500"
                          )}>
                            {log.status === 'SUCCESS' ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                             log.status === 'DENIED' ? <XCircle className="w-3.5 h-3.5" /> : 
                             <AlertTriangle className="w-3.5 h-3.5" />}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-start gap-2">
                              <p className="text-sm font-medium leading-tight">
                                {log.action}
                              </p>
                              <span className="text-[10px] text-muted-foreground whitespace-nowrap shrink-0">
                                {formatTime(log.timestamp)}
                              </span>
                            </div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
                              <span className="font-medium text-foreground/80">{log.actor}</span>
                              <span>in</span>
                              <Badge variant="outline" className="text-[9px] h-4 py-0 px-1 rounded-sm">{log.departmentId}</Badge>
                            </div>
                            <div className="text-[10px] font-mono text-muted-foreground/70 truncate max-w-[200px]" title={log.requestId}>
                              Ref: {log.requestId}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
