import { createFileRoute } from '@tanstack/react-router'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code,
  Database,
  Info,
  Play,
  RefreshCw,
  Search,
  Server,
  Settings,
  Terminal,
  XCircle,
  Zap,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { AppShell } from '@/layouts/AppShell'
import { SectionHeader } from '@/components/common/SectionHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApi, useStoreVersion } from '@/hooks/usePlatform'
import { cn } from '@/lib/utils'
import { db, pushActivity } from '@/mock/store'
import { departmentService, integrationService } from '@/services'
import { Department, Integration } from '@/types'
import { formatDate } from '@/utils/format'

export const Route = createFileRoute('/admin/simulator')({
  head: () => ({
    meta: [{ title: 'Department Simulator — Admin Console | GovConnect' }],
  }),
  component: DepartmentSimulatorPage,
})

interface TestRun {
  id: string
  departmentId: string
  type: 'PING' | 'FETCH_CITIZEN'
  timestamp: string
  status: 'SUCCESS' | 'ERROR' | 'WARNING'
  latency: number
  statusCode?: number
  requestPayload?: any
  responsePayload?: any
  rawResponse?: any
  normalizedResponse?: any
}

function DepartmentSimulatorPage() {
  useStoreVersion() // Subscribe to store changes

  const [departments, setDepartments] = useState<Department[]>([])
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [testRuns, setTestRuns] = useState<TestRun[]>([])
  const [isTesting, setIsTesting] = useState(false)
  
  const [viewMode, setViewMode] = useState<'RAW' | 'NORMALIZED'>('NORMALIZED')
  const [statusChangeValue, setStatusChangeValue] = useState<string>('')
  
  const terminalEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    // Scroll terminal to bottom
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [db.activity])

  useEffect(() => {
    if (selectedDeptId) {
      const integration = integrations.find(i => i.departmentId === selectedDeptId)
      if (integration) {
        setStatusChangeValue(integration.status)
      }
    }
  }, [selectedDeptId, integrations])

  const fetchData = async () => {
    const [depts, ints] = await Promise.all([
      departmentService.list(),
      integrationService.list(),
    ])
    setDepartments(depts)
    setIntegrations(ints)
  }

  const selectedDept = departments.find(d => d.departmentId === selectedDeptId)
  const selectedIntegration = integrations.find(i => i.departmentId === selectedDeptId)
  const activities = db.activity || []
  
  // Quick Stats
  const onlineCount = integrations.filter(i => i.status === 'CONNECTED').length
  const totalTestRuns = testRuns.length
  const avgLatency = testRuns.length > 0 
    ? Math.round(testRuns.reduce((acc, curr) => acc + curr.latency, 0) / testRuns.length) 
    : 0

  const handlePing = async () => {
    if (!selectedDeptId || isTesting) return
    
    setIsTesting(true)
    const runId = `req_${Math.random().toString(36).substring(2, 9)}`
    
    try {
      const res = await integrationService.test(selectedDeptId)
      
      const newRun: TestRun = {
        id: res.requestId || runId,
        departmentId: selectedDeptId,
        type: 'PING',
        timestamp: new Date().toISOString(),
        status: res.ok ? 'SUCCESS' : 'ERROR',
        latency: res.latencyMs || 0,
        statusCode: res.ok ? 200 : 500,
        responsePayload: res
      }
      
      setTestRuns(prev => [newRun, ...prev])
      pushActivity(`Pinged API for ${selectedDept?.name} - Latency: ${res.latencyMs}ms`, res.ok ? 'SUCCESS' : 'ERROR', newRun.id)
      
      if (res.ok) {
        toast.success(`Ping successful: ${res.latencyMs}ms`)
      } else {
        toast.error(`Ping failed`)
      }
    } catch (err: any) {
      toast.error(`Ping error: ${err.message}`)
    } finally {
      setIsTesting(false)
    }
  }

  const handleFetchCitizen = async () => {
    if (!selectedDeptId || isTesting) return
    
    setIsTesting(true)
    const runId = `req_${Math.random().toString(36).substring(2, 9)}`
    
    try {
      const res = await integrationService.fetchCitizen(selectedDeptId)
      
      const newRun: TestRun = {
        id: res.requestId || runId,
        departmentId: selectedDeptId,
        type: 'FETCH_CITIZEN',
        timestamp: new Date().toISOString(),
        status: res.status === 200 ? 'SUCCESS' : (res.status >= 500 ? 'ERROR' : 'WARNING'),
        latency: Math.floor(Math.random() * 200) + 50, // simulated latency for citizen fetch
        statusCode: res.status,
        rawResponse: res.raw,
        normalizedResponse: res.normalised
      }
      
      setTestRuns(prev => [newRun, ...prev])
      pushActivity(`Fetched citizen data from ${selectedDept?.name}`, newRun.status === 'WARNING' ? 'WARN' : newRun.status, newRun.id)
      
      if (res.status === 200) {
        toast.success(`Successfully fetched and normalized citizen data`)
      } else {
        toast.error(`Failed to fetch citizen data (HTTP ${res.status})`)
      }
    } catch (err: any) {
      toast.error(`Fetch error: ${err.message}`)
    } finally {
      setIsTesting(false)
    }
  }

  const handleStatusChange = async () => {
    if (!selectedDeptId) return
    
    try {
      await integrationService.setStatus(selectedDeptId, statusChangeValue as any)
      await fetchData()
      pushActivity(`Changed ${selectedDept?.name} status to ${statusChangeValue}`, 'INFO')
      toast.success(`Status updated to ${statusChangeValue}`)
    } catch (err: any) {
      toast.error(`Could not change status: ${err.message}`)
    }
  }

  const filteredDepts = departments.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.shortName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const activeTest = testRuns[0]

  return (
    <AppShell role="ADMIN" title="Department Simulator" breadcrumb={["Admin", "Simulator"]}>
      <div className="flex flex-col space-y-6">
        <SectionHeader
          title="Department API Simulator"
          eyebrow="Test & Simulation Console"
          description="Simulate real API calls to connected department systems. Test authentication, data normalisation, and latency without affecting live citizen data."
        />

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900 text-slate-50 border-slate-800">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 font-medium">Online APIs</p>
                <div className="text-2xl font-bold flex items-center gap-2 mt-1">
                  <span className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
                  {onlineCount} / {departments.length}
                </div>
              </div>
              <Server className="h-8 w-8 text-slate-600" />
            </CardContent>
          </Card>
          
          <Card className="bg-slate-900 text-slate-50 border-slate-800">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 font-medium">Avg Latency</p>
                <div className="text-2xl font-bold mt-1">
                  {avgLatency} <span className="text-sm font-normal text-slate-400">ms</span>
                </div>
              </div>
              <Clock className="h-8 w-8 text-slate-600" />
            </CardContent>
          </Card>
          
          <Card className="bg-slate-900 text-slate-50 border-slate-800">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 font-medium">Test Runs (Session)</p>
                <div className="text-2xl font-bold mt-1">
                  {totalTestRuns}
                </div>
              </div>
              <Zap className="h-8 w-8 text-slate-600" />
            </CardContent>
          </Card>
        </div>

        {/* Mission Control Split Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT PANEL: Department List */}
          <Card className="flex flex-col h-[700px]">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="w-5 h-5 text-muted-foreground" />
                Target Systems
              </CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search departments..."
                  className="pl-9 bg-muted/50"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0">
              <div className="divide-y divide-border/50">
                {filteredDepts.map(dept => {
                  const integration = integrations.find(i => i.departmentId === dept.departmentId)
                  const isSelected = selectedDeptId === dept.departmentId
                  const statusColors: Record<string, string> = {
                    CONNECTED: 'bg-emerald-500',
                    DEGRADED: 'bg-amber-500',
                    OFFLINE: 'bg-red-500',
                    MAINTENANCE: 'bg-blue-500'
                  }
                  const statusDot = statusColors[integration?.status || 'OFFLINE']

                  return (
                    <button
                      key={dept.departmentId}
                      onClick={() => setSelectedDeptId(dept.departmentId)}
                      className={cn(
                        "w-full text-left p-4 hover:bg-muted/50 transition-colors group flex items-start gap-3",
                        isSelected && "bg-primary/5 border-l-4 border-primary"
                      )}
                    >
                      <div className={cn("mt-1.5 w-2.5 h-2.5 rounded-full shrink-0", statusDot)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate pr-2">{dept.name}</p>
                          <Badge variant="outline" className="text-[10px] h-5">{integration?.authType}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{dept.name}</p>
                        <p className="text-[10px] text-muted-foreground/70 font-mono mt-1.5 truncate">
                          {integration?.apiBaseUrl}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* RIGHT PANEL: Simulation Console */}
          <div className="lg:col-span-2 flex flex-col space-y-6">
            {!selectedDept ? (
              <Card className="h-[700px] flex items-center justify-center border-dashed">
                <div className="text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <Zap className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-medium">Select a Target System</h3>
                  <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">
                    Choose a department from the left panel to begin API simulation and testing.
                  </p>
                </div>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader className="pb-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle>{selectedDept.name}</CardTitle>
                          <StatusBadge status={selectedIntegration?.status || 'OFFLINE'} />
                        </div>
                        <p className="text-sm text-muted-foreground font-mono flex items-center gap-1.5">
                          <Server className="w-3.5 h-3.5" />
                          {selectedIntegration?.apiBaseUrl}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 bg-muted p-1 rounded-md">
                        <Select value={statusChangeValue} onValueChange={setStatusChangeValue}>
                          <SelectTrigger className="w-[140px] h-8 text-xs bg-background border-none shadow-sm">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CONNECTED">Online</SelectItem>
                            <SelectItem value="DEGRADED">Degraded</SelectItem>
                            <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                            <SelectItem value="OFFLINE">Offline</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button size="sm" variant="secondary" className="h-8 text-xs" onClick={handleStatusChange}>
                          Apply
                        </Button>
                      </div>
                    </div>

                    {(selectedIntegration?.status === 'OFFLINE' || selectedIntegration?.status === 'MAINTENANCE') && (
                      <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-md flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-sm text-amber-800 dark:text-amber-300">
                          <strong>System Unavailable.</strong> The target API is currently marked as {selectedIntegration.status}. 
                          Simulation requests will simulate timeouts or 503 Service Unavailable responses.
                        </div>
                      </div>
                    )}
                  </CardHeader>
                  <Separator />
                  <CardContent className="p-6">
                    <div className="flex flex-wrap gap-3">
                      <Button onClick={handlePing} disabled={isTesting} className="gap-2">
                        {isTesting && activeTest?.type === 'PING' ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Activity className="w-4 h-4" />
                        )}
                        Ping API
                      </Button>
                      <Button onClick={handleFetchCitizen} disabled={isTesting} variant="outline" className="gap-2 border-primary/20 hover:bg-primary/5">
                        {isTesting && activeTest?.type === 'FETCH_CITIZEN' ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Database className="w-4 h-4 text-primary" />
                        )}
                        Fetch Citizen Data
                      </Button>
                    </div>

                    {/* Timeline Visualization */}
                    {activeTest && activeTest.departmentId === selectedDept.departmentId && (
                      <div className="mt-8 relative pt-2 pb-6">
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-muted-foreground/20 -translate-y-1/2 z-0" />
                        <div className="relative z-10 flex justify-between items-center px-4">
                          <div className="flex flex-col items-center bg-background px-2 gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
                              <Terminal className="w-4 h-4 text-primary" />
                            </div>
                            <span className="text-xs font-medium">Gateway</span>
                          </div>
                          
                          <div className="flex-1 px-4 flex justify-center mt-[-30px]">
                            <Badge variant="outline" className="bg-background text-[10px]">
                              {activeTest.type}
                            </Badge>
                          </div>

                          <div className="flex flex-col items-center bg-background px-2 gap-2">
                            <div className={cn(
                              "w-8 h-8 rounded-full border-2 flex items-center justify-center",
                              activeTest.status === 'SUCCESS' ? "bg-emerald-500/10 border-emerald-500" :
                              activeTest.status === 'WARNING' ? "bg-amber-500/10 border-amber-500" :
                              "bg-red-500/10 border-red-500"
                            )}>
                              <Server className={cn(
                                "w-4 h-4",
                                activeTest.status === 'SUCCESS' ? "text-emerald-500" :
                                activeTest.status === 'WARNING' ? "text-amber-500" :
                                "text-red-500"
                              )} />
                            </div>
                            <span className="text-xs font-medium">{selectedDept.shortName} API</span>
                          </div>
                          
                          <div className="flex-1 px-4 flex justify-center mt-[30px]">
                            <Badge variant="outline" className="bg-background text-[10px]">
                              {activeTest.latency}ms
                            </Badge>
                          </div>

                          <div className="flex flex-col items-center bg-background px-2 gap-2">
                            <div className={cn(
                              "w-8 h-8 rounded-full border-2 flex items-center justify-center",
                              activeTest.status === 'SUCCESS' ? "bg-emerald-500/10 border-emerald-500" :
                              activeTest.status === 'WARNING' ? "bg-amber-500/10 border-amber-500" :
                              "bg-red-500/10 border-red-500"
                            )}>
                              {activeTest.status === 'SUCCESS' ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> :
                               activeTest.status === 'WARNING' ? <AlertTriangle className="w-4 h-4 text-amber-500" /> :
                               <XCircle className="w-4 h-4 text-red-500" />}
                            </div>
                            <span className="text-xs font-medium">Response</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Response Viewer */}
                {activeTest && activeTest.departmentId === selectedDept.departmentId && (
                  <Card className="flex-1 flex flex-col min-h-[300px] border-slate-800 bg-slate-950 text-slate-300">
                    <CardHeader className="py-3 px-4 border-b border-slate-800 flex flex-row items-center justify-between bg-slate-900 rounded-t-xl">
                      <div className="flex items-center gap-4">
                        <CardTitle className="text-sm font-medium flex items-center gap-2 text-slate-200">
                          <Code className="w-4 h-4" />
                          Response Viewer
                        </CardTitle>
                        <div className="flex items-center gap-2 text-xs">
                          <Badge variant="outline" className={cn(
                            "bg-transparent border-slate-700",
                            activeTest.statusCode === 200 ? "text-emerald-400 border-emerald-400/30" : "text-red-400 border-red-400/30"
                          )}>
                            HTTP {activeTest.statusCode}
                          </Badge>
                          <span className="text-slate-500">{activeTest.id}</span>
                        </div>
                      </div>
                      
                      {activeTest.type === 'FETCH_CITIZEN' && (
                        <div className="flex bg-slate-800 rounded-md p-0.5">
                          <button 
                            onClick={() => setViewMode('RAW')}
                            className={cn(
                              "text-xs px-2.5 py-1 rounded-sm transition-colors",
                              viewMode === 'RAW' ? "bg-slate-700 text-white shadow-sm" : "text-slate-400 hover:text-slate-300"
                            )}
                          >
                            Raw Payload
                          </button>
                          <button 
                            onClick={() => setViewMode('NORMALIZED')}
                            className={cn(
                              "text-xs px-2.5 py-1 rounded-sm transition-colors",
                              viewMode === 'NORMALIZED' ? "bg-slate-700 text-white shadow-sm" : "text-slate-400 hover:text-slate-300"
                            )}
                          >
                            Normalized
                          </button>
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="p-0 overflow-auto flex-1 font-mono text-[13px] leading-relaxed">
                      <pre className="p-4">
                        {activeTest.type === 'PING' && JSON.stringify(activeTest.responsePayload, null, 2)}
                        {activeTest.type === 'FETCH_CITIZEN' && (
                          viewMode === 'RAW' 
                            ? JSON.stringify(activeTest.rawResponse, null, 2)
                            : JSON.stringify(activeTest.normalizedResponse, null, 2)
                        )}
                      </pre>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>

        {/* BOTTOM PANEL: Live Activity Terminal */}
        <Card className="border-slate-800 bg-slate-950 overflow-hidden shadow-xl">
          <CardHeader className="py-2.5 px-4 bg-slate-900 border-b border-slate-800 flex flex-row justify-between items-center">
            <CardTitle className="text-xs font-mono text-slate-400 flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5" />
              system_activity_monitor.log
            </CardTitle>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[250px] overflow-y-auto p-4 font-mono text-xs">
              <div className="space-y-1.5">
                {activities.map((event, idx) => {
                  const colors: Record<string, string> = {
                    INFO: 'text-blue-400',
                    SUCCESS: 'text-emerald-400',
                    WARN: 'text-amber-400',
                    ERROR: 'text-red-400'
                  }
                  return (
                    <div key={event.id || idx} className="flex hover:bg-slate-900/50 px-1 rounded">
                      <span className="text-slate-600 w-20 shrink-0">
                        {new Date(event.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                      <span className={cn("w-20 shrink-0", colors[event.level || 'INFO'])}>
                        [{event.level || 'INFO'}]
                      </span>
                      <span className="text-slate-300">
                        {event.message}
                      </span>
                      {event.requestId && (
                        <span className="text-slate-600 ml-auto pl-4 shrink-0 text-[10px]">
                          ID:{event.requestId}
                        </span>
                      )}
                    </div>
                  )
                })}
                <div ref={terminalEndRef} />
              </div>
            </div>
          </CardContent>
        </Card>
        
      </div>
    </AppShell>
  )
}
