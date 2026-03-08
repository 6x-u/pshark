"use client"

import { useState, useEffect, useCallback } from "react"
import { Plane, PlaneTakeoff, PlaneLanding, Clock, Gauge, ArrowLeftRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"

interface Flight {
  id: string
  callsign: string
  airline: string
  from: { city: string; code: string }
  to: { city: string; code: string }
  altitude: number
  speed: number
  progress: number
  status: "في الجو" | "هبوط" | "إقلاع"
  eta: string
}

const initialFlights: Flight[] = [
  {
    id: "1",
    callsign: "UAE2030",
    airline: "طيران الإمارات",
    from: { city: "دبي الدولي", code: "DXB" },
    to: { city: "الملك خالد", code: "RUH" },
    altitude: 38000,
    speed: 485,
    progress: 65,
    status: "في الجو",
    eta: "45 دقيقة",
  },
  {
    id: "2",
    callsign: "SVA301",
    airline: "الخطوط السعودية",
    from: { city: "الملك عبدالعزيز", code: "JED" },
    to: { city: "الملكة علياء", code: "AMM" },
    altitude: 41000,
    speed: 502,
    progress: 40,
    status: "في الجو",
    eta: "1 ساعة 20 دقيقة",
  },
  {
    id: "3",
    callsign: "QTR8501",
    airline: "الخطوط القطرية",
    from: { city: "حمد الدولي", code: "DOH" },
    to: { city: "رفيق الحريري", code: "BEY" },
    altitude: 39000,
    speed: 478,
    progress: 80,
    status: "هبوط",
    eta: "20 دقيقة",
  },
  {
    id: "4",
    callsign: "IRA710",
    airline: "إيران إير",
    from: { city: "الإمام الخميني", code: "IKA" },
    to: { city: "دمشق الدولي", code: "DAM" },
    altitude: 36000,
    speed: 465,
    progress: 55,
    status: "في الجو",
    eta: "55 دقيقة",
  },
  {
    id: "5",
    callsign: "MEA432",
    airline: "طيران الشرق الأوسط",
    from: { city: "رفيق الحريري", code: "BEY" },
    to: { city: "الكويت الدولي", code: "KWI" },
    altitude: 34000,
    speed: 445,
    progress: 25,
    status: "إقلاع",
    eta: "2 ساعة",
  },
  {
    id: "6",
    callsign: "GFA120",
    airline: "طيران الخليج",
    from: { city: "البحرين الدولي", code: "BAH" },
    to: { city: "مسقط الدولي", code: "MCT" },
    altitude: 28000,
    speed: 420,
    progress: 90,
    status: "هبوط",
    eta: "10 دقائق",
  },
  {
    id: "7",
    callsign: "RJA181",
    airline: "الملكية الأردنية",
    from: { city: "الملكة علياء", code: "AMM" },
    to: { city: "الملك خالد", code: "RUH" },
    altitude: 35000,
    speed: 455,
    progress: 35,
    status: "في الجو",
    eta: "1 ساعة 45 دقيقة",
  },
  {
    id: "8",
    callsign: "KAC175",
    airline: "الخطوط الكويتية",
    from: { city: "الكويت الدولي", code: "KWI" },
    to: { city: "رفيق الحريري", code: "BEY" },
    altitude: 38000,
    speed: 475,
    progress: 50,
    status: "في الجو",
    eta: "1 ساعة",
  },
]

function generateRandomFlightUpdate(flight: Flight): Flight {
  const altitudeChange = Math.floor(Math.random() * 200) - 100
  const speedChange = Math.floor(Math.random() * 10) - 5
  const progressChange = flight.progress < 100 ? Math.random() * 0.5 : 0
  
  let newStatus = flight.status
  const newProgress = Math.min(100, flight.progress + progressChange)
  
  if (newProgress >= 90 && flight.status === "في الجو") {
    newStatus = "هبوط"
  } else if (newProgress >= 100) {
    // Reset flight
    return {
      ...flight,
      progress: Math.random() * 10,
      status: "إقلاع",
      altitude: 15000 + Math.floor(Math.random() * 5000),
    }
  }
  
  return {
    ...flight,
    altitude: Math.max(15000, Math.min(45000, flight.altitude + altitudeChange)),
    speed: Math.max(400, Math.min(550, flight.speed + speedChange)),
    progress: newProgress,
    status: newStatus,
  }
}

const statusColors = {
  "في الجو": "bg-primary text-primary-foreground",
  "هبوط": "bg-chart-3 text-background",
  "إقلاع": "bg-accent text-accent-foreground",
}

const statusIcons = {
  "في الجو": Plane,
  "هبوط": PlaneLanding,
  "إقلاع": PlaneTakeoff,
}

export function FlightsCard() {
  const [flights, setFlights] = useState<Flight[]>(initialFlights)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  // Update flights every second
  useEffect(() => {
    setLastUpdate(new Date())
    const interval = setInterval(() => {
      setFlights(prev => prev.map(generateRandomFlightUpdate))
      setLastUpdate(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="glass-card border-border/50 h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plane className="w-5 h-5 text-primary" />
            <span>الرحلات الجوية</span>
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary pulse-live" />
            <span className="text-xs text-muted-foreground">{flights.length} رحلة</span>
            {lastUpdate && (
              <span className="text-[10px] text-muted-foreground/70">
                ({lastUpdate.toLocaleTimeString("ar-SA")})
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2 rounded-lg bg-primary/20">
            <p className="text-lg font-bold text-primary">
              {flights.filter(f => f.status === "في الجو").length}
            </p>
            <p className="text-xs text-muted-foreground">في الجو</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-chart-3/20">
            <p className="text-lg font-bold text-chart-3">
              {flights.filter(f => f.status === "هبوط").length}
            </p>
            <p className="text-xs text-muted-foreground">هبوط</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-accent/20">
            <p className="text-lg font-bold text-accent">
              {flights.filter(f => f.status === "إقلاع").length}
            </p>
            <p className="text-xs text-muted-foreground">إقلاع</p>
          </div>
        </div>

        <ScrollArea className="h-[350px] pr-2">
          <div className="space-y-3">
            {flights.map((flight) => {
              const StatusIcon = statusIcons[flight.status]
              return (
                <div
                  key={flight.id}
                  className="p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                        <StatusIcon className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{flight.callsign}</p>
                        <p className="text-xs text-muted-foreground">{flight.airline}</p>
                      </div>
                    </div>
                    <Badge className={`text-[10px] ${statusColors[flight.status]}`}>
                      {flight.status}
                    </Badge>
                  </div>
                  
                  {/* Route */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="text-center">
                      <p className="text-lg font-bold text-foreground">{flight.from.code}</p>
                      <p className="text-xs text-muted-foreground">{flight.from.city}</p>
                    </div>
                    <div className="flex-1 flex items-center gap-1 px-2">
                      <div className="h-px flex-1 bg-border" />
                      <Plane className="w-4 h-4 text-primary transform -rotate-90" />
                      <div className="h-px flex-1 bg-border" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-foreground">{flight.to.code}</p>
                      <p className="text-xs text-muted-foreground">{flight.to.city}</p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mb-2">
                    <Progress value={flight.progress} className="h-1.5" />
                    <p className="text-[10px] text-muted-foreground mt-1 text-center">
                      {flight.progress}% من الرحلة
                    </p>
                  </div>
                  
                  {/* Flight info */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3 h-3" />
                      {flight.altitude.toLocaleString()} قدم
                    </span>
                    <span className="flex items-center gap-1">
                      <ArrowLeftRight className="w-3 h-3" />
                      {flight.speed} عقدة
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {flight.eta}
                    </span>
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
