"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AlertTriangle, Siren, Target, Shield, MapPin, Clock, RefreshCw } from "lucide-react"

interface Alert {
  id: string
  type: "missile" | "siren" | "rocket" | "drone" | "interception"
  severity: "critical" | "high" | "medium" | "low"
  source: string
  target: string
  timestamp: Date
  status: "active" | "resolved"
  intercepted?: boolean
}

const alertIcons = {
  missile: Target,
  siren: Siren,
  rocket: Target,
  drone: AlertTriangle,
  interception: Shield,
}

const severityColors = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-chart-3 text-white",
  medium: "bg-accent text-accent-foreground",
  low: "bg-muted text-muted-foreground",
}

const regions = ["غزة", "لبنان", "اليمن", "إيران", "سوريا", "العراق"]
const targets = ["تل أبيب", "حيفا", "عسقلان", "بئر السبع", "إيلات", "القدس", "أسدود", "نهاريا"]

function generateRandomAlert(): Alert {
  const types: Alert["type"][] = ["missile", "siren", "rocket", "drone", "interception"]
  const severities: Alert["severity"][] = ["critical", "high", "medium", "low"]
  
  return {
    id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: types[Math.floor(Math.random() * types.length)],
    severity: severities[Math.floor(Math.random() * severities.length)],
    source: regions[Math.floor(Math.random() * regions.length)],
    target: targets[Math.floor(Math.random() * targets.length)],
    timestamp: new Date(),
    status: Math.random() > 0.3 ? "active" : "resolved",
    intercepted: Math.random() > 0.2,
  }
}

const initialAlerts: Alert[] = [
  {
    id: "1",
    type: "missile",
    severity: "critical",
    source: "غزة",
    target: "تل أبيب",
    timestamp: new Date(Date.now() - 5 * 60000),
    status: "active",
    intercepted: true,
  },
  {
    id: "2",
    type: "siren",
    severity: "high",
    source: "حدود لبنان",
    target: "حيفا",
    timestamp: new Date(Date.now() - 15 * 60000),
    status: "resolved",
  },
  {
    id: "3",
    type: "rocket",
    severity: "critical",
    source: "اليمن",
    target: "إيلات",
    timestamp: new Date(Date.now() - 30 * 60000),
    status: "active",
    intercepted: true,
  },
  {
    id: "4",
    type: "drone",
    severity: "medium",
    source: "العراق",
    target: "الجولان",
    timestamp: new Date(Date.now() - 45 * 60000),
    status: "resolved",
    intercepted: true,
  },
]

export function AlertsCard() {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    setLastUpdate(new Date())
    const interval = setInterval(() => {
      // Random chance of new alert
      if (Math.random() > 0.9) {
        setAlerts(prev => [generateRandomAlert(), ...prev.slice(0, 9)])
      }
      // Update some existing alerts
      setAlerts(prev => prev.map(alert => {
        if (alert.status === "active" && Math.random() > 0.8) {
          return { ...alert, status: "resolved" as const, intercepted: Math.random() > 0.1 }
        }
        return alert
      }))
      setLastUpdate(new Date())
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const activeAlerts = alerts.filter(a => a.status === "active")
  const criticalCount = alerts.filter(a => a.severity === "critical" && a.status === "active").length

  function formatTime(date: Date): string {
    const diff = Math.floor((Date.now() - date.getTime()) / 60000)
    if (diff < 1) return "الآن"
    if (diff < 60) return `منذ ${diff} دقيقة`
    return `منذ ${Math.floor(diff / 60)} ساعة`
  }

  return (
    <Card className="glass-card border-border/50 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Siren className={`w-5 h-5 ${criticalCount > 0 ? "text-destructive animate-pulse" : "text-chart-3"}`} />
            <span>التنبيهات والإنذارات</span>
          </CardTitle>
          <div className="flex items-center gap-2">
            {lastUpdate && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <RefreshCw className="w-3 h-3" />
                {lastUpdate.toLocaleTimeString("ar-SA")}
              </span>
            )}
            <Badge 
              variant={activeAlerts.length > 0 ? "destructive" : "outline"} 
              className="text-xs"
            >
              {activeAlerts.length} نشط
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Quick stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="text-center p-2 rounded-lg bg-destructive/20">
            <p className="text-lg font-bold text-destructive">{criticalCount}</p>
            <p className="text-[10px] text-muted-foreground">حرج</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-chart-3/20">
            <p className="text-lg font-bold text-chart-3">
              {alerts.filter(a => a.severity === "high").length}
            </p>
            <p className="text-[10px] text-muted-foreground">عالي</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-green-500/20">
            <p className="text-lg font-bold text-green-500">
              {alerts.filter(a => a.intercepted).length}
            </p>
            <p className="text-[10px] text-muted-foreground">اعترض</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-secondary/50">
            <p className="text-lg font-bold text-foreground">{alerts.length}</p>
            <p className="text-[10px] text-muted-foreground">إجمالي</p>
          </div>
        </div>

        <ScrollArea className="h-[280px] pr-2">
          <div className="space-y-2">
            {alerts.map((alert) => {
              const Icon = alertIcons[alert.type]
              return (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border transition-all ${
                    alert.status === "active" 
                      ? "bg-destructive/5 border-destructive/30" 
                      : "bg-secondary/30 border-border/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      alert.status === "active" ? "bg-destructive/20" : "bg-secondary/50"
                    }`}>
                      <Icon className={`w-4 h-4 ${
                        alert.status === "active" ? "text-destructive" : "text-muted-foreground"
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={`${severityColors[alert.severity]} text-[10px] px-1.5 py-0`}>
                          {alert.severity === "critical" ? "حرج" : 
                           alert.severity === "high" ? "عالي" : 
                           alert.severity === "medium" ? "متوسط" : "منخفض"}
                        </Badge>
                        {alert.intercepted && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-green-500 border-green-500/30">
                            <Shield className="w-2.5 h-2.5 ml-1" />
                            اعترض
                          </Badge>
                        )}
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${
                          alert.status === "active" ? "text-destructive border-destructive/30" : "text-muted-foreground"
                        }`}>
                          {alert.status === "active" ? "نشط" : "انتهى"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs">
                        <MapPin className="w-3 h-3 text-muted-foreground" />
                        <span>{alert.source}</span>
                        <span className="text-muted-foreground">-&gt;</span>
                        <span className="text-primary">{alert.target}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{formatTime(alert.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
