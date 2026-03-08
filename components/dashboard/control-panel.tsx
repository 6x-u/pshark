"use client"

import { Plane, Cloud, Activity, MapPin, Layers, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ControlPanelProps {
  showFlights: boolean
  setShowFlights: (value: boolean) => void
  showWeather: boolean
  setShowWeather: (value: boolean) => void
  showEarthquakes: boolean
  setShowEarthquakes: (value: boolean) => void
  selectedCountry: string | null
  setSelectedCountry: (value: string | null) => void
}

const countryGroups = [
  {
    label: "عرض عام",
    countries: ["الكل"]
  },
  {
    label: "فلسطين",
    countries: ["فلسطين", "غزة", "الضفة الغربية", "القدس"]
  },
  {
    label: "إسرائيل",
    countries: ["إسرائيل", "تل أبيب", "حيفا"]
  },
  {
    label: "دول الشام",
    countries: ["سوريا", "لبنان", "الأردن", "العراق"]
  },
  {
    label: "دول الخليج",
    countries: ["السعودية", "الإمارات", "الكويت", "البحرين", "قطر", "عمان", "اليمن"]
  },
  {
    label: "إيران",
    countries: ["إيران", "طهران"]
  }
]

const allCountries = countryGroups.flatMap(g => g.countries)

export function ControlPanel({
  showFlights,
  setShowFlights,
  showWeather,
  setShowWeather,
  showEarthquakes,
  setShowEarthquakes,
  selectedCountry,
  setSelectedCountry,
}: ControlPanelProps) {
  return (
    <Card className="glass-card border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Layers className="w-4 h-4 text-primary" />
          <span>لوحة التحكم</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Country selector */}
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" />
            اختر الدولة
          </Label>
          <Select
            value={selectedCountry || "الكل"}
            onValueChange={(value) => setSelectedCountry(value === "الكل" ? null : value)}
          >
            <SelectTrigger className="bg-secondary/50 border-border/50">
              <SelectValue placeholder="اختر دولة أو منطقة" />
            </SelectTrigger>
            <SelectContent className="glass-card max-h-[300px]">
              {countryGroups.map((group) => (
                <div key={group.label}>
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-secondary/50">
                    {group.label}
                  </div>
                  {group.countries.map((country) => (
                    <SelectItem key={country} value={country} className="pr-4">
                      {country}
                    </SelectItem>
                  ))}
                </div>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator className="bg-border/50" />

        {/* Layer toggles */}
        <div className="space-y-3">
          <Label className="text-sm text-muted-foreground">طبقات الخريطة</Label>
          
          <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <Plane className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">الرحلات الجوية</p>
                <p className="text-xs text-muted-foreground">عرض مسارات الطيران</p>
              </div>
            </div>
            <Switch
              checked={showFlights}
              onCheckedChange={setShowFlights}
            />
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-chart-3/20 flex items-center justify-center">
                <Cloud className="w-4 h-4 text-chart-3" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">حالة الطقس</p>
                <p className="text-xs text-muted-foreground">درجات الحرارة</p>
              </div>
            </div>
            <Switch
              checked={showWeather}
              onCheckedChange={setShowWeather}
            />
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-destructive/20 flex items-center justify-center">
                <Activity className="w-4 h-4 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">النشاط الزلزالي</p>
                <p className="text-xs text-muted-foreground">آخر الزلازل</p>
              </div>
            </div>
            <Switch
              checked={showEarthquakes}
              onCheckedChange={setShowEarthquakes}
            />
          </div>
        </div>

        <Separator className="bg-border/50" />

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => {
              setShowFlights(true)
              setShowWeather(true)
              setShowEarthquakes(true)
            }}
          >
            <Eye className="w-3.5 h-3.5 ml-1.5" />
            إظهار الكل
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              setShowFlights(false)
              setShowWeather(false)
              setShowEarthquakes(false)
            }}
          >
            <EyeOff className="w-3.5 h-3.5 ml-1.5" />
            إخفاء الكل
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
