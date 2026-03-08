"use client"

import { useState, useEffect } from "react"
import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

interface CityWeather {
  city: string
  country: string
  temp: number
  feelsLike: number
  condition: "sunny" | "cloudy" | "rainy" | "windy"
  humidity: number
  windSpeed: number
  high: number
  low: number
}

const mockWeatherData: CityWeather[] = [
  { city: "دبي", country: "الإمارات", temp: 34, feelsLike: 38, condition: "sunny", humidity: 45, windSpeed: 12, high: 36, low: 28 },
  { city: "الرياض", country: "السعودية", temp: 38, feelsLike: 42, condition: "sunny", humidity: 20, windSpeed: 8, high: 40, low: 30 },
  { city: "بيروت", country: "لبنان", temp: 25, feelsLike: 26, condition: "cloudy", humidity: 65, windSpeed: 15, high: 27, low: 20 },
  { city: "دمشق", country: "سوريا", temp: 28, feelsLike: 30, condition: "sunny", humidity: 35, windSpeed: 10, high: 30, low: 22 },
  { city: "عمان", country: "الأردن", temp: 27, feelsLike: 28, condition: "cloudy", humidity: 40, windSpeed: 14, high: 29, low: 21 },
  { city: "طهران", country: "إيران", temp: 22, feelsLike: 23, condition: "rainy", humidity: 70, windSpeed: 20, high: 24, low: 16 },
  { city: "بغداد", country: "العراق", temp: 35, feelsLike: 40, condition: "sunny", humidity: 25, windSpeed: 18, high: 38, low: 28 },
  { city: "الكويت", country: "الكويت", temp: 40, feelsLike: 45, condition: "sunny", humidity: 15, windSpeed: 22, high: 42, low: 32 },
  { city: "الدوحة", country: "قطر", temp: 36, feelsLike: 40, condition: "sunny", humidity: 50, windSpeed: 10, high: 38, low: 30 },
  { city: "المنامة", country: "البحرين", temp: 35, feelsLike: 38, condition: "cloudy", humidity: 55, windSpeed: 12, high: 37, low: 29 },
]

const conditionIcons = {
  sunny: Sun,
  cloudy: Cloud,
  rainy: CloudRain,
  windy: Wind,
}

const conditionColors = {
  sunny: "text-chart-3",
  cloudy: "text-muted-foreground",
  rainy: "text-info",
  windy: "text-primary",
}

function generateUpdatedWeather(data: CityWeather[]): CityWeather[] {
  return data.map(city => ({
    ...city,
    temp: city.temp + (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.7 ? 1 : 0),
    humidity: Math.max(10, Math.min(95, city.humidity + Math.floor(Math.random() * 3) - 1)),
    windSpeed: Math.max(5, Math.min(40, city.windSpeed + Math.floor(Math.random() * 3) - 1)),
  }))
}

export function WeatherCard() {
  const [weatherData, setWeatherData] = useState<CityWeather[]>(mockWeatherData)
  const [selectedCity, setSelectedCity] = useState<CityWeather>(mockWeatherData[0])
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  // Update weather every second
  useEffect(() => {
    setLastUpdate(new Date())
    const interval = setInterval(() => {
      setWeatherData(prev => {
        const updated = generateUpdatedWeather(prev)
        // Update selected city if it changed
        const updatedSelected = updated.find(c => c.city === selectedCity.city)
        if (updatedSelected) {
          setSelectedCity(updatedSelected)
        }
        return updated
      })
      setLastUpdate(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [selectedCity.city])

  const Icon = conditionIcons[selectedCity.condition]

  return (
    <Card className="glass-card border-border/50 h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Thermometer className="w-5 h-5 text-chart-3" />
            <span>حالة الطقس</span>
          </CardTitle>
          {lastUpdate && (
            <span className="text-[10px] text-muted-foreground">
              {lastUpdate.toLocaleTimeString("ar-SA")}
            </span>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Selected city details */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-secondary/80 to-secondary/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-foreground">{selectedCity.city}</h3>
              <p className="text-sm text-muted-foreground">{selectedCity.country}</p>
            </div>
            <Icon className={`w-12 h-12 ${conditionColors[selectedCity.condition]}`} />
          </div>
          
          <div className="flex items-end gap-2 mb-4">
            <span className="text-5xl font-bold text-foreground">{selectedCity.temp}°</span>
            <span className="text-muted-foreground text-sm mb-2">
              يشعر كـ {selectedCity.feelsLike}°
            </span>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 rounded-lg bg-background/50">
              <Droplets className="w-4 h-4 mx-auto mb-1 text-info" />
              <p className="text-xs text-muted-foreground">الرطوبة</p>
              <p className="text-sm font-semibold text-foreground">{selectedCity.humidity}%</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-background/50">
              <Wind className="w-4 h-4 mx-auto mb-1 text-primary" />
              <p className="text-xs text-muted-foreground">الرياح</p>
              <p className="text-sm font-semibold text-foreground">{selectedCity.windSpeed} كم/س</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-background/50">
              <Thermometer className="w-4 h-4 mx-auto mb-1 text-chart-3" />
              <p className="text-xs text-muted-foreground">أعلى/أدنى</p>
              <p className="text-sm font-semibold text-foreground">{selectedCity.high}°/{selectedCity.low}°</p>
            </div>
          </div>
        </div>

        {/* City list */}
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2 pb-2">
            {weatherData.map((city) => {
              const CityIcon = conditionIcons[city.condition]
              return (
                <button
                  key={city.city}
                  onClick={() => setSelectedCity(city)}
                  className={`flex-shrink-0 p-3 rounded-lg transition-all ${
                    selectedCity.city === city.city
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/50 hover:bg-secondary text-foreground"
                  }`}
                >
                  <CityIcon className="w-5 h-5 mx-auto mb-1" />
                  <p className="text-xs font-medium">{city.city}</p>
                  <p className="text-sm font-bold">{city.temp}°</p>
                </button>
              )
            })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
