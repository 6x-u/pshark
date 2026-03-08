"use client"

import { useState, useEffect } from "react"
import { Activity, MapPin, Clock, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Earthquake {
  id: string
  location: string
  country: string
  magnitude: number
  depth: number
  time: string
  coordinates: { lat: number; lng: number }
}

const mockEarthquakes: Earthquake[] = [
  {
    id: "1",
    location: "جنوب غرب إيران - كرمان",
    country: "إيران",
    magnitude: 4.5,
    depth: 12,
    time: "منذ 45 دقيقة",
    coordinates: { lat: 29.5, lng: 57.1 },
  },
  {
    id: "2",
    location: "شمال العراق - السليمانية",
    country: "العراق",
    magnitude: 3.2,
    depth: 8,
    time: "منذ 3 ساعات",
    coordinates: { lat: 35.8, lng: 45.2 },
  },
  {
    id: "3",
    location: "جنوب تركيا - أنطاكيا",
    country: "تركيا",
    magnitude: 4.8,
    depth: 15,
    time: "منذ 6 ساعات",
    coordinates: { lat: 36.2, lng: 36.1 },
  },
  {
    id: "4",
    location: "خليج عمان",
    country: "عمان",
    magnitude: 3.8,
    depth: 20,
    time: "منذ 12 ساعة",
    coordinates: { lat: 24.8, lng: 58.5 },
  },
  {
    id: "5",
    location: "شمال غرب إيران - تبريز",
    country: "إيران",
    magnitude: 3.9,
    depth: 10,
    time: "منذ يوم",
    coordinates: { lat: 38.1, lng: 46.3 },
  },
  {
    id: "6",
    location: "البحر الأحمر - جدة",
    country: "السعودية",
    magnitude: 2.8,
    depth: 25,
    time: "منذ يومين",
    coordinates: { lat: 21.5, lng: 38.8 },
  },
  {
    id: "7",
    location: "خليج العقبة",
    country: "الأردن",
    magnitude: 3.1,
    depth: 14,
    time: "منذ 3 أيام",
    coordinates: { lat: 29.5, lng: 35.0 },
  },
]

function getMagnitudeColor(mag: number): string {
  if (mag >= 5) return "bg-destructive text-destructive-foreground"
  if (mag >= 4) return "bg-chart-3 text-background"
  if (mag >= 3) return "bg-chart-2 text-background"
  return "bg-muted text-muted-foreground"
}

function getMagnitudeLevel(mag: number): string {
  if (mag >= 6) return "قوي جداً"
  if (mag >= 5) return "قوي"
  if (mag >= 4) return "متوسط"
  if (mag >= 3) return "خفيف"
  return "طفيف"
}

export function EarthquakeCard() {
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>(mockEarthquakes)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  // Update earthquakes every second
  useEffect(() => {
    setLastUpdate(new Date())
    const interval = setInterval(() => {
      setEarthquakes(prev => prev.map(eq => ({
        ...eq,
        magnitude: eq.magnitude + (Math.random() > 0.9 ? (Math.random() * 0.2 - 0.1) : 0),
        depth: Math.max(1, eq.depth + Math.floor(Math.random() * 3) - 1),
      })))
      // Random chance of new earthquake
      if (Math.random() > 0.98) {
        setEarthquakes(prev => [{
          id: Date.now().toString(),
          location: ["غرب إيران", "شرق تركيا", "جنوب العراق", "شمال الأردن"][Math.floor(Math.random() * 4)],
          country: ["إيران", "تركيا", "العراق", "الأردن"][Math.floor(Math.random() * 4)],
          magnitude: 2.5 + Math.random() * 2,
          depth: 5 + Math.floor(Math.random() * 20),
          time: "الآن",
          coordinates: { lat: 30 + Math.random() * 10, lng: 40 + Math.random() * 20 },
        }, ...prev.slice(0, 9)])
      }
      setLastUpdate(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="glass-card border-border/50 h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="w-5 h-5 text-destructive" />
            <span>النشاط الزلزالي</span>
          </CardTitle>
          <div className="flex items-center gap-2">
            {lastUpdate && (
              <span className="text-[10px] text-muted-foreground">
                {lastUpdate.toLocaleTimeString("ar-SA")}
              </span>
            )}
            <Badge variant="outline" className="text-xs">
              آخر 7 أيام
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2 rounded-lg bg-secondary/50">
            <p className="text-2xl font-bold text-foreground">{earthquakes.length}</p>
            <p className="text-xs text-muted-foreground">إجمالي</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-destructive/20">
            <p className="text-2xl font-bold text-destructive">
              {earthquakes.filter(e => e.magnitude >= 4).length}
            </p>
            <p className="text-xs text-muted-foreground">متوسط+</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-chart-3/20">
            <p className="text-2xl font-bold text-chart-3">
              {Math.max(...earthquakes.map(e => e.magnitude)).toFixed(1)}
            </p>
            <p className="text-xs text-muted-foreground">الأقوى</p>
          </div>
        </div>

        <ScrollArea className="h-[300px] pr-2">
          <div className="space-y-3">
            {earthquakes.map((eq) => (
              <div
                key={eq.id}
                className="p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${getMagnitudeColor(eq.magnitude)}`}>
                    <span className="text-lg font-bold">{eq.magnitude}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-medium text-foreground truncate">
                        {eq.location}
                      </h4>
                      {eq.magnitude >= 4 && (
                        <AlertTriangle className="w-3.5 h-3.5 text-chart-3 flex-shrink-0" />
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {eq.country}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {eq.time}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-1.5">
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        عمق: {eq.depth} كم
                      </Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {getMagnitudeLevel(eq.magnitude)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
