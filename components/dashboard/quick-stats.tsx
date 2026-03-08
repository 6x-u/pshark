"use client"

import { useState, useEffect } from "react"
import { Plane, Cloud, Activity, Newspaper, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface StatCard {
  title: string
  value: string | number
  change?: number
  icon: React.ElementType
  color: string
  bgColor: string
}

const initialStats: StatCard[] = [
  {
    title: "رحلات نشطة",
    value: 127,
    change: 12,
    icon: Plane,
    color: "text-primary",
    bgColor: "bg-primary/20",
  },
  {
    title: "متوسط الحرارة",
    value: "32°C",
    change: 3,
    icon: Cloud,
    color: "text-chart-3",
    bgColor: "bg-chart-3/20",
  },
  {
    title: "زلازل اليوم",
    value: 5,
    change: -2,
    icon: Activity,
    color: "text-destructive",
    bgColor: "bg-destructive/20",
  },
  {
    title: "تنبيهات",
    value: 3,
    change: 1,
    icon: AlertTriangle,
    color: "text-chart-3",
    bgColor: "bg-chart-3/20",
  },
]

export function QuickStats() {
  const [stats, setStats] = useState<StatCard[]>(initialStats)

  // Update stats every second
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => prev.map(stat => {
        if (stat.title === "رحلات نشطة") {
          const newValue = (stat.value as number) + Math.floor(Math.random() * 3) - 1
          return { ...stat, value: Math.max(100, Math.min(150, newValue)) }
        }
        if (stat.title === "متوسط الحرارة") {
          const currentTemp = parseInt(stat.value as string)
          const newTemp = currentTemp + (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.8 ? 1 : 0)
          return { ...stat, value: `${Math.max(25, Math.min(42, newTemp))}°C` }
        }
        if (stat.title === "زلازل اليوم") {
          const newValue = Math.random() > 0.95 ? (stat.value as number) + 1 : stat.value
          return { ...stat, value: newValue }
        }
        if (stat.title === "تنبيهات") {
          const newValue = Math.random() > 0.9 ? (stat.value as number) + 1 : stat.value
          return { ...stat, value: Math.min(20, newValue as number) }
        }
        return stat
      }))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <Card key={stat.title} className="glass-card border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              {stat.change !== undefined && (
                <div className={`flex items-center gap-0.5 text-xs ${stat.change >= 0 ? "text-accent" : "text-destructive"}`}>
                  {stat.change >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>{Math.abs(stat.change)}%</span>
                </div>
              )}
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
