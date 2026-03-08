"use client"

import { useState } from "react"
import { Header } from "@/components/dashboard/header"
import { QuickStats } from "@/components/dashboard/quick-stats"
import { InteractiveMap } from "@/components/dashboard/interactive-map"
import { ControlPanel } from "@/components/dashboard/control-panel"
import { NewsCard } from "@/components/dashboard/news-card"
import { WeatherCard } from "@/components/dashboard/weather-card"
import { EarthquakeCard } from "@/components/dashboard/earthquake-card"
import { FlightsCard } from "@/components/dashboard/flights-card"
import { AlertsCard } from "@/components/dashboard/alerts-card"
import { CountryInfo } from "@/components/dashboard/country-info"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plane, Cloud, Activity, Newspaper, Map, LayoutGrid, Siren } from "lucide-react"

export default function Dashboard() {
  const [showFlights, setShowFlights] = useState(true)
  const [showWeather, setShowWeather] = useState(true)
  const [showEarthquakes, setShowEarthquakes] = useState(true)
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)
  const [activeView, setActiveView] = useState<"map" | "grid">("map")

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Quick Stats */}
        <QuickStats />

        {/* View toggle for mobile */}
        <div className="lg:hidden">
          <Tabs value={activeView} onValueChange={(v) => setActiveView(v as "map" | "grid")}>
            <TabsList className="grid w-full grid-cols-2 glass-card">
              <TabsTrigger value="map" className="flex items-center gap-2">
                <Map className="w-4 h-4" />
                الخريطة
              </TabsTrigger>
              <TabsTrigger value="grid" className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" />
                البطاقات
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left sidebar - Control Panel (Desktop only) */}
          <aside className="hidden lg:block lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <ControlPanel
                showFlights={showFlights}
                setShowFlights={setShowFlights}
                showWeather={showWeather}
                setShowWeather={setShowWeather}
                showEarthquakes={showEarthquakes}
                setShowEarthquakes={setShowEarthquakes}
                selectedCountry={selectedCountry}
                setSelectedCountry={setSelectedCountry}
              />
              {selectedCountry && (
                <CountryInfo countryName={selectedCountry} />
              )}
            </div>
          </aside>

          {/* Main Map Area */}
          <div className={`lg:col-span-7 ${activeView === "grid" ? "hidden lg:block" : ""}`}>
            <div className="glass-card rounded-2xl p-2 h-[550px] lg:h-[700px]">
              <InteractiveMap
                showFlights={showFlights}
                showWeather={showWeather}
                showEarthquakes={showEarthquakes}
                selectedCountry={selectedCountry}
              />
            </div>

            {/* Mobile Control Panel */}
            <div className="lg:hidden mt-4">
              <ControlPanel
                showFlights={showFlights}
                setShowFlights={setShowFlights}
                showWeather={showWeather}
                setShowWeather={setShowWeather}
                showEarthquakes={showEarthquakes}
                setShowEarthquakes={setShowEarthquakes}
                selectedCountry={selectedCountry}
                setSelectedCountry={setSelectedCountry}
              />
            </div>
          </div>

          {/* Right sidebar - Info Cards */}
          <aside className={`lg:col-span-3 space-y-4 ${activeView === "map" ? "hidden lg:block" : ""}`}>
            <Tabs defaultValue="alerts" className="w-full">
              <TabsList className="grid w-full grid-cols-5 glass-card mb-4">
                <TabsTrigger value="alerts" className="data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground">
                  <Siren className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="flights" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Plane className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="weather" className="data-[state=active]:bg-chart-3 data-[state=active]:text-background">
                  <Cloud className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="earthquakes" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                  <Activity className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="news" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Newspaper className="w-4 h-4" />
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="alerts" className="mt-0">
                <AlertsCard />
              </TabsContent>
              
              <TabsContent value="flights" className="mt-0">
                <FlightsCard />
              </TabsContent>
              
              <TabsContent value="weather" className="mt-0">
                <WeatherCard />
              </TabsContent>
              
              <TabsContent value="earthquakes" className="mt-0">
                <EarthquakeCard />
              </TabsContent>
              
              <TabsContent value="news" className="mt-0">
                <NewsCard />
              </TabsContent>
            </Tabs>
          </aside>
        </div>

        {/* Bottom section - Full width cards on desktop */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6">
          <AlertsCard />
          <NewsCard />
          <div className="grid grid-cols-1 gap-4">
            <WeatherCard />
            <EarthquakeCard />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="glass border-t border-border/50 mt-8">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary pulse-live" />
              <span className="text-sm text-muted-foreground">
                جميع البيانات تُحدث كل ثانية
              </span>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
              <p className="text-sm text-muted-foreground">
                رادار الشرق - لوحة المعلومات الذكية &copy; 2026
              </p>
              <span className="hidden md:inline text-border">|</span>
              <a 
                href="https://t.me/QP4RM" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
              >
                MERO:TG@QP4RM
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
