"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Plane, AlertTriangle, Volume2, VolumeX, Radio, Shield, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface Flight {
  id: string
  callsign: string
  from: string
  to: string
  lat: number
  lng: number
  altitude: number
  speed: number
  heading: number
  aircraft: string
}

interface Alert {
  id: string
  type: "siren" | "missile" | "warning" | "safe"
  region: string
  city: string
  lat: number
  lng: number
  message: string
  time: Date
  active: boolean
}

interface WeatherPoint {
  city: string
  lat: number
  lng: number
  temp: number
  condition: "sunny" | "cloudy" | "rainy" | "stormy"
}

interface Earthquake {
  id: string
  location: string
  lat: number
  lng: number
  magnitude: number
  depth: number
  time: string
}

// Real flight data simulation
const realFlights: Flight[] = [
  { id: "EK2030", callsign: "UAE2030", from: "دبي الدولي", to: "الملك خالد - الرياض", lat: 25.1, lng: 51.8, altitude: 38000, speed: 485, heading: 285, aircraft: "Boeing 777-300ER" },
  { id: "SV301", callsign: "SVA301", from: "الملك عبدالعزيز - جدة", to: "الملكة علياء - عمان", lat: 27.5, lng: 39.2, altitude: 41000, speed: 502, heading: 35, aircraft: "Airbus A330-300" },
  { id: "QR8501", callsign: "QTR8501", from: "حمد الدولي - الدوحة", to: "رفيق الحريري - بيروت", lat: 29.8, lng: 41.5, altitude: 39000, speed: 478, heading: 315, aircraft: "Boeing 787-9" },
  { id: "IR710", callsign: "IRA710", from: "الإمام الخميني - طهران", to: "دمشق الدولي", lat: 34.2, lng: 47.1, altitude: 36000, speed: 465, heading: 265, aircraft: "Airbus A320" },
  { id: "ME432", callsign: "MEA432", from: "رفيق الحريري - بيروت", to: "الكويت الدولي", lat: 31.5, lng: 39.8, altitude: 34000, speed: 445, heading: 125, aircraft: "Airbus A321neo" },
  { id: "GF120", callsign: "GFA120", from: "البحرين الدولي", to: "مسقط الدولي", lat: 25.2, lng: 53.5, altitude: 28000, speed: 420, heading: 165, aircraft: "Airbus A320" },
  { id: "RJ181", callsign: "RJA181", from: "الملكة علياء - عمان", to: "الملك خالد - الرياض", lat: 29.1, lng: 40.2, altitude: 35000, speed: 455, heading: 150, aircraft: "Embraer E195" },
  { id: "FZ291", callsign: "FDB291", from: "آل مكتوم - دبي", to: "أربيل الدولي", lat: 30.5, lng: 48.5, altitude: 37000, speed: 468, heading: 340, aircraft: "Boeing 737 MAX 8" },
  { id: "KU175", callsign: "KAC175", from: "الكويت الدولي", to: "بيروت الدولي", lat: 30.8, lng: 44.2, altitude: 38000, speed: 475, heading: 305, aircraft: "Boeing 777-200" },
  { id: "OV501", callsign: "SQC501", from: "مسقط الدولي", to: "الدوحة الدولي", lat: 24.1, lng: 55.8, altitude: 32000, speed: 435, heading: 290, aircraft: "Airbus A330" },
  { id: "IA223", callsign: "IAW223", from: "بغداد الدولي", to: "عمان الدولي", lat: 32.8, lng: 41.5, altitude: 33000, speed: 448, heading: 225, aircraft: "Boeing 737-800" },
  { id: "W5112", callsign: "IRM112", from: "مهرآباد - طهران", to: "الكويت الدولي", lat: 31.2, lng: 49.8, altitude: 36000, speed: 460, heading: 235, aircraft: "Airbus A310" },
]

// Simulated alerts
const initialAlerts: Alert[] = [
  { id: "1", type: "safe", region: "الرياض", city: "الرياض", lat: 24.7, lng: 46.7, message: "الوضع آمن", time: new Date(), active: false },
  { id: "2", type: "safe", region: "دبي", city: "دبي", lat: 25.2, lng: 55.3, message: "الوضع آمن", time: new Date(), active: false },
]

const weatherData: WeatherPoint[] = [
  // الخليج
  { city: "دبي", lat: 25.2, lng: 55.3, temp: 34, condition: "sunny" },
  { city: "أبوظبي", lat: 24.5, lng: 54.4, temp: 35, condition: "sunny" },
  { city: "الرياض", lat: 24.7, lng: 46.7, temp: 38, condition: "sunny" },
  { city: "جدة", lat: 21.5, lng: 39.2, temp: 32, condition: "sunny" },
  { city: "مكة", lat: 21.4, lng: 39.8, temp: 36, condition: "sunny" },
  { city: "الكويت", lat: 29.4, lng: 47.9, temp: 40, condition: "sunny" },
  { city: "الدوحة", lat: 25.3, lng: 51.5, temp: 36, condition: "sunny" },
  { city: "المنامة", lat: 26.2, lng: 50.6, temp: 35, condition: "sunny" },
  { city: "مسقط", lat: 23.6, lng: 58.5, temp: 33, condition: "sunny" },
  { city: "صنعاء", lat: 15.4, lng: 44.2, temp: 24, condition: "sunny" },
  // الشام
  { city: "بيروت", lat: 33.9, lng: 35.5, temp: 25, condition: "cloudy" },
  { city: "دمشق", lat: 33.5, lng: 36.3, temp: 28, condition: "sunny" },
  { city: "حلب", lat: 36.2, lng: 37.1, temp: 26, condition: "cloudy" },
  { city: "عمان", lat: 31.9, lng: 35.9, temp: 27, condition: "sunny" },
  { city: "بغداد", lat: 33.3, lng: 44.4, temp: 35, condition: "sunny" },
  { city: "البصرة", lat: 30.5, lng: 47.8, temp: 38, condition: "sunny" },
  { city: "أربيل", lat: 36.2, lng: 44.0, temp: 28, condition: "sunny" },
  // فلسطين وإسرائيل
  { city: "غزة", lat: 31.5, lng: 34.45, temp: 26, condition: "sunny" },
  { city: "القدس", lat: 31.77, lng: 35.23, temp: 24, condition: "cloudy" },
  { city: "رام الله", lat: 31.9, lng: 35.2, temp: 23, condition: "cloudy" },
  { city: "نابلس", lat: 32.22, lng: 35.26, temp: 25, condition: "sunny" },
  { city: "الخليل", lat: 31.53, lng: 35.09, temp: 24, condition: "sunny" },
  { city: "تل أبيب", lat: 32.08, lng: 34.78, temp: 27, condition: "sunny" },
  { city: "حيفا", lat: 32.79, lng: 34.99, temp: 26, condition: "cloudy" },
  { city: "بئر السبع", lat: 31.25, lng: 34.79, temp: 30, condition: "sunny" },
  // إيران
  { city: "طهران", lat: 35.7, lng: 51.4, temp: 22, condition: "cloudy" },
  { city: "أصفهان", lat: 32.6, lng: 51.6, temp: 24, condition: "sunny" },
  { city: "شيراز", lat: 29.6, lng: 52.5, temp: 28, condition: "sunny" },
  { city: "تبريز", lat: 38.1, lng: 46.3, temp: 18, condition: "cloudy" },
  { city: "مشهد", lat: 36.3, lng: 59.6, temp: 20, condition: "sunny" },
]

const earthquakeData: Earthquake[] = [
  { id: "eq1", location: "جنوب غرب إيران - كرمان", lat: 29.5, lng: 57.1, magnitude: 4.5, depth: 12, time: "منذ 45 دقيقة" },
  { id: "eq2", location: "شمال العراق - السليمانية", lat: 35.8, lng: 45.2, magnitude: 3.2, depth: 8, time: "منذ 3 ساعات" },
  { id: "eq3", location: "جنوب تركيا - أنطاكيا", lat: 36.2, lng: 36.1, magnitude: 4.8, depth: 15, time: "منذ 6 ساعات" },
  { id: "eq4", location: "خليج عمان", lat: 24.8, lng: 58.5, magnitude: 3.8, depth: 20, time: "منذ 12 ساعة" },
]

interface InteractiveMapProps {
  showFlights: boolean
  showWeather: boolean
  showEarthquakes: boolean
  selectedCountry: string | null
}

export function InteractiveMap({ showFlights, showWeather, showEarthquakes, selectedCountry }: InteractiveMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const flightMarkersRef = useRef<Map<string, L.Marker>>(new Map())
  const alertMarkersRef = useRef<Map<string, L.CircleMarker>>(new Map())
  
  const [flights, setFlights] = useState<Flight[]>(realFlights)
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts)
  const [hoveredFlight, setHoveredFlight] = useState<Flight | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [mapStyle, setMapStyle] = useState<"satellite" | "dark" | "terrain">("satellite")
  const [isMapReady, setIsMapReady] = useState(false)
  const [lastUpdateTime, setLastUpdateTime] = useState<string | null>(null)
  
  // Set time on client only to avoid hydration mismatch
  useEffect(() => {
    setLastUpdateTime(new Date().toLocaleTimeString("ar-SA"))
    const interval = setInterval(() => {
      setLastUpdateTime(new Date().toLocaleTimeString("ar-SA"))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Simulate alert
  const triggerAlert = useCallback((region: string, city: string, lat: number, lng: number, type: Alert["type"]) => {
    const newAlert: Alert = {
      id: Date.now().toString(),
      type,
      region,
      city,
      lat,
      lng,
      message: type === "siren" ? "تم تفعيل صفارات الإنذار!" : 
               type === "missile" ? "تحذير: صاروخ قادم!" : 
               type === "warning" ? "تحذير أمني" : "الوضع آمن",
      time: new Date(),
      active: true
    }
    setAlerts(prev => [newAlert, ...prev.filter(a => a.region !== region)])
    
    // Play alert sound if enabled
    if (soundEnabled && type !== "safe") {
      const audio = new Audio("/alert.mp3")
      audio.play().catch(() => {})
    }
    
    // Auto-clear after 30 seconds
    setTimeout(() => {
      setAlerts(prev => prev.map(a => a.id === newAlert.id ? { ...a, active: false, type: "safe" as const } : a))
    }, 30000)
  }, [soundEnabled])

  // Initialize map
  useEffect(() => {
    if (typeof window === "undefined" || !mapContainer.current) return
    
    // Prevent double initialization (React Strict Mode)
    if (mapRef.current) {
      return
    }

    let isMounted = true

    const initMap = async () => {
      // Double-check we haven't initialized while waiting for dynamic import
      if (mapRef.current || !isMounted) return
      
      const L = (await import("leaflet")).default
      await import("leaflet/dist/leaflet.css")

      // Final check before creating map
      if (mapRef.current || !isMounted || !mapContainer.current) return

      // Map tile layers
      const tileLayers = {
        satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        terrain: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}"
      }

      const map = L.map(mapContainer.current, {
        center: [28, 47],
        zoom: 5,
        minZoom: 4,
        maxZoom: 18,
        zoomControl: false,
        attributionControl: false
      })

      // Add satellite tiles
      L.tileLayer(tileLayers[mapStyle], {
        maxZoom: 19,
      }).addTo(map)

      // Add zoom control to bottom right
      L.control.zoom({ position: "bottomright" }).addTo(map)

      // Create markers layer
      markersRef.current = L.layerGroup().addTo(map)

      mapRef.current = map
      setIsMapReady(true)
    }

    initMap()

    return () => {
      isMounted = false
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        setIsMapReady(false)
      }
    }
  }, [])

  // Update map style
  useEffect(() => {
    if (!mapRef.current || !isMapReady) return

    const updateTiles = async () => {
      const L = (await import("leaflet")).default
      
      const tileLayers = {
        satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        terrain: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}"
      }

      mapRef.current!.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
          mapRef.current!.removeLayer(layer)
        }
      })

      L.tileLayer(tileLayers[mapStyle], {
        maxZoom: 19,
      }).addTo(mapRef.current!)
    }

    updateTiles()
  }, [mapStyle, isMapReady])

  // Update flight positions
  useEffect(() => {
    if (!isMapReady) return

    const interval = setInterval(() => {
      setFlights(prev => prev.map(flight => {
        const headingRad = (flight.heading * Math.PI) / 180
        const speed = 0.002 + Math.random() * 0.001
        return {
          ...flight,
          lat: flight.lat + Math.cos(headingRad) * speed,
          lng: flight.lng + Math.sin(headingRad) * speed,
          altitude: flight.altitude + (Math.random() - 0.5) * 100,
          speed: flight.speed + (Math.random() - 0.5) * 5
        }
      }))
    }, 2000)

    return () => clearInterval(interval)
  }, [isMapReady])

  // Update markers on map
  useEffect(() => {
    if (!mapRef.current || !markersRef.current || !isMapReady) return

    const updateMarkers = async () => {
      const L = (await import("leaflet")).default
      markersRef.current!.clearLayers()

      // Add flight markers
      if (showFlights) {
        flights.forEach(flight => {
          const planeIcon = L.divIcon({
            className: "flight-marker",
            html: `
              <div class="relative group cursor-pointer">
                <div class="absolute -inset-2 bg-primary/20 rounded-full animate-ping opacity-75"></div>
                <div style="transform: rotate(${flight.heading}deg);" class="relative">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L8 10H4L2 14H8L6 22H10L12 18L14 22H18L16 14H22L20 10H16L12 2Z" fill="#00d4aa" stroke="#00ffc8" stroke-width="1"/>
                  </svg>
                </div>
                <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-background/90 backdrop-blur px-1.5 py-0.5 rounded text-[10px] font-bold text-primary whitespace-nowrap">
                  ${flight.callsign}
                </div>
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          })

          const marker = L.marker([flight.lat, flight.lng], { icon: planeIcon })
          marker.bindPopup(`
            <div class="p-3 min-w-[200px]" dir="rtl">
              <div class="flex items-center gap-2 mb-2 border-b border-border pb-2">
                <span class="text-lg font-bold text-primary">${flight.callsign}</span>
                <span class="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">${flight.id}</span>
              </div>
              <div class="space-y-1.5 text-sm">
                <p><strong>الطائرة:</strong> ${flight.aircraft}</p>
                <p><strong>من:</strong> ${flight.from}</p>
                <p><strong>إلى:</strong> ${flight.to}</p>
                <p><strong>الارتفاع:</strong> ${flight.altitude.toLocaleString()} قدم</p>
                <p><strong>السرعة:</strong> ${Math.round(flight.speed)} عقدة</p>
                <p><strong>الاتجاه:</strong> ${flight.heading}°</p>
              </div>
            </div>
          `, { className: "custom-popup" })
          
          marker.on("mouseover", () => setHoveredFlight(flight))
          marker.on("mouseout", () => setHoveredFlight(null))
          
          markersRef.current!.addLayer(marker)
        })
      }

      // Add weather markers
      if (showWeather) {
        weatherData.forEach(weather => {
          const weatherIcon = L.divIcon({
            className: "weather-marker",
            html: `
              <div class="flex flex-col items-center">
                <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg ${
                  weather.condition === "sunny" ? "bg-amber-500" :
                  weather.condition === "cloudy" ? "bg-slate-500" :
                  weather.condition === "rainy" ? "bg-blue-500" : "bg-purple-500"
                }">
                  ${weather.temp}°
                </div>
                <div class="mt-1 bg-background/80 backdrop-blur px-1.5 py-0.5 rounded text-[9px] font-medium text-foreground">
                  ${weather.city}
                </div>
              </div>
            `,
            iconSize: [50, 60],
            iconAnchor: [25, 30]
          })

          const marker = L.marker([weather.lat, weather.lng], { icon: weatherIcon })
          marker.bindPopup(`
            <div class="p-2 text-center" dir="rtl">
              <div class="text-lg font-bold">${weather.city}</div>
              <div class="text-3xl font-bold text-primary">${weather.temp}°C</div>
              <div class="text-sm text-muted-foreground">
                ${weather.condition === "sunny" ? "مشمس" :
                  weather.condition === "cloudy" ? "غائم" :
                  weather.condition === "rainy" ? "ماطر" : "عاصف"}
              </div>
            </div>
          `)
          markersRef.current!.addLayer(marker)
        })
      }

      // Add earthquake markers
      if (showEarthquakes) {
        earthquakeData.forEach(eq => {
          const radius = eq.magnitude * 8
          const circle = L.circleMarker([eq.lat, eq.lng], {
            radius: radius,
            fillColor: eq.magnitude >= 5 ? "#ef4444" : eq.magnitude >= 4 ? "#f97316" : "#eab308",
            fillOpacity: 0.6,
            color: eq.magnitude >= 5 ? "#dc2626" : eq.magnitude >= 4 ? "#ea580c" : "#ca8a04",
            weight: 2
          })
          
          circle.bindPopup(`
            <div class="p-2" dir="rtl">
              <div class="text-lg font-bold text-destructive mb-1">زلزال ${eq.magnitude}</div>
              <div class="text-sm space-y-1">
                <p><strong>الموقع:</strong> ${eq.location}</p>
                <p><strong>العمق:</strong> ${eq.depth} كم</p>
                <p><strong>التوقيت:</strong> ${eq.time}</p>
              </div>
            </div>
          `)
          
          markersRef.current!.addLayer(circle)

          // Add pulsing effect for recent earthquakes
          const pulseCircle = L.circleMarker([eq.lat, eq.lng], {
            radius: radius * 1.5,
            fillColor: "transparent",
            color: eq.magnitude >= 5 ? "#ef4444" : eq.magnitude >= 4 ? "#f97316" : "#eab308",
            weight: 1,
            opacity: 0.5,
            className: "earthquake-pulse"
          })
          markersRef.current!.addLayer(pulseCircle)
        })
      }

      // Add alert markers
      alerts.forEach(alert => {
        if (alert.active && alert.type !== "safe") {
          const alertCircle = L.circleMarker([alert.lat, alert.lng], {
            radius: 30,
            fillColor: alert.type === "missile" ? "#ef4444" : alert.type === "siren" ? "#f97316" : "#eab308",
            fillOpacity: 0.4,
            color: alert.type === "missile" ? "#dc2626" : alert.type === "siren" ? "#ea580c" : "#ca8a04",
            weight: 3,
            className: "alert-pulse"
          })
          
          alertCircle.bindPopup(`
            <div class="p-3 text-center" dir="rtl">
              <div class="text-xl font-bold text-destructive mb-2">${alert.message}</div>
              <div class="text-sm">
                <p><strong>المنطقة:</strong> ${alert.region}</p>
                <p><strong>المدينة:</strong> ${alert.city}</p>
                <p><strong>التوقيت:</strong> ${alert.time.toLocaleTimeString("ar-SA")}</p>
              </div>
            </div>
          `)
          
          markersRef.current!.addLayer(alertCircle)
        }
      })
    }

    updateMarkers()
  }, [flights, showFlights, showWeather, showEarthquakes, alerts, isMapReady])

  // Focus on selected country
  useEffect(() => {
    if (!mapRef.current || !selectedCountry || !isMapReady) return

    const countryCoords: Record<string, [number, number, number]> = {
      // دول الخليج
      "السعودية": [24.7, 46.7, 5],
      "الإمارات": [24.5, 54.4, 7],
      "قطر": [25.3, 51.2, 8],
      "الكويت": [29.4, 47.9, 8],
      "البحرين": [26.2, 50.6, 10],
      "عمان": [23.6, 58.5, 6],
      "اليمن": [15.5, 48.5, 6],
      // دول الشام
      "العراق": [33.3, 44.4, 6],
      "سوريا": [35.0, 38.0, 7],
      "لبنان": [33.9, 35.5, 9],
      "الأردن": [31.5, 36.0, 8],
      "فلسطين": [31.7, 35.2, 9],
      "غزة": [31.5, 34.45, 11],
      "الضفة الغربية": [32.0, 35.2, 10],
      "القدس": [31.77, 35.23, 12],
      // إسرائيل
      "إسرائيل": [31.5, 34.8, 8],
      "تل أبيب": [32.08, 34.78, 11],
      "حيفا": [32.79, 34.99, 11],
      // إيران
      "إيران": [32.4, 53.7, 5],
      "طهران": [35.7, 51.4, 10],
      // الكل
      "الكل": [28, 47, 4],
    }

    const coords = countryCoords[selectedCountry]
    if (coords) {
      mapRef.current.flyTo([coords[0], coords[1]], coords[2], {
        duration: 1.5
      })
    }
  }, [selectedCountry, isMapReady])

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden">
      {/* Map container */}
      <div ref={mapContainer} className="absolute inset-0 z-0" />

      {/* Loading overlay */}
      {!isMapReady && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur flex items-center justify-center z-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-foreground font-medium">جاري تحميل الخريطة...</span>
          </div>
        </div>
      )}

      {/* Top controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        {/* Map style selector */}
        <div className="glass-card rounded-lg p-2 flex gap-1">
          <Button
            size="sm"
            variant={mapStyle === "satellite" ? "default" : "ghost"}
            onClick={() => setMapStyle("satellite")}
            className="text-xs px-2"
          >
            قمر صناعي
          </Button>
          <Button
            size="sm"
            variant={mapStyle === "dark" ? "default" : "ghost"}
            onClick={() => setMapStyle("dark")}
            className="text-xs px-2"
          >
            داكن
          </Button>
          <Button
            size="sm"
            variant={mapStyle === "terrain" ? "default" : "ghost"}
            onClick={() => setMapStyle("terrain")}
            className="text-xs px-2"
          >
            تضاريس
          </Button>
        </div>

        {/* Sound toggle */}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="glass-card w-fit"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </Button>
      </div>

      {/* Live indicator */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-3">
        <div className="glass-card rounded-full px-4 py-2 flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-bold text-foreground">بث مباشر</span>
        </div>
      </div>

      {/* Alert controls - Demo buttons */}
      <div className="absolute top-16 left-4 z-10">
        <div className="glass-card rounded-lg p-2 space-y-2">
          <div className="text-xs text-muted-foreground mb-2 font-bold">اختبار التنبيهات</div>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => triggerAlert("الرياض", "الرياض", 24.7, 46.7, "siren")}
            className="w-full text-xs gap-1"
          >
            <Radio className="w-3 h-3" />
            صفارة إنذار
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => triggerAlert("دمشق", "دمشق", 33.5, 36.3, "missile")}
            className="w-full text-xs gap-1 bg-red-600 hover:bg-red-700"
          >
            <Zap className="w-3 h-3" />
            تحذير صاروخ
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setAlerts(prev => prev.map(a => ({ ...a, active: false, type: "safe" as const })))
            }}
            className="w-full text-xs gap-1"
          >
            <Shield className="w-3 h-3" />
            إلغاء الكل
          </Button>
        </div>
      </div>

      {/* Active alerts panel */}
      {alerts.some(a => a.active && a.type !== "safe") && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <div className="bg-red-600/95 backdrop-blur-lg rounded-xl p-4 shadow-2xl animate-pulse min-w-[300px]">
            <div className="flex items-center justify-center gap-2 text-white mb-2">
              <AlertTriangle className="w-6 h-6" />
              <span className="text-xl font-bold">تحذير!</span>
            </div>
            {alerts.filter(a => a.active && a.type !== "safe").map(alert => (
              <div key={alert.id} className="text-center text-white">
                <div className="text-lg font-bold">{alert.message}</div>
                <div className="text-sm opacity-90">{alert.region} - {alert.city}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flight info tooltip */}
      {hoveredFlight && (
        <div className="absolute bottom-20 right-4 z-10 glass-card rounded-xl p-4 min-w-[250px]">
          <div className="flex items-center gap-2 mb-3 border-b border-border pb-2">
            <Plane className="w-5 h-5 text-primary" />
            <span className="text-lg font-bold text-foreground">{hoveredFlight.callsign}</span>
            <Badge variant="secondary" className="text-xs">{hoveredFlight.id}</Badge>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">الطائرة</span>
              <span className="text-foreground font-medium">{hoveredFlight.aircraft}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">من</span>
              <span className="text-foreground">{hoveredFlight.from}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">إلى</span>
              <span className="text-foreground">{hoveredFlight.to}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">الارتفاع</span>
              <span className="text-foreground">{hoveredFlight.altitude.toLocaleString()} قدم</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">السرعة</span>
              <span className="text-foreground">{Math.round(hoveredFlight.speed)} عقدة</span>
            </div>
          </div>
        </div>
      )}

      {/* Stats bar */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="glass-card rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            {showFlights && (
              <div className="flex items-center gap-2">
                <Plane className="w-4 h-4 text-primary" />
                <span className="text-sm text-foreground font-medium">{flights.length} رحلة نشطة</span>
              </div>
            )}
            {showWeather && (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-amber-500" />
                <span className="text-sm text-foreground font-medium">{weatherData.length} محطة طقس</span>
              </div>
            )}
            {showEarthquakes && (
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-foreground font-medium">{earthquakeData.length} زلازل مسجلة</span>
              </div>
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            آخر تحديث: {lastUpdateTime || "--:--:--"}
          </div>
        </div>
      </div>

      {/* Custom styles for Leaflet */}
      <style jsx global>{`
        .leaflet-container {
          background: oklch(0.13 0.02 260);
          font-family: var(--font-cairo), Cairo, sans-serif;
        }
        .leaflet-popup-content-wrapper {
          background: oklch(0.16 0.015 260 / 0.95);
          backdrop-filter: blur(12px);
          border: 1px solid oklch(0.30 0.02 260);
          border-radius: 12px;
          color: oklch(0.98 0 0);
        }
        .leaflet-popup-tip {
          background: oklch(0.16 0.015 260 / 0.95);
        }
        .leaflet-popup-close-button {
          color: oklch(0.65 0 0) !important;
        }
        .flight-marker {
          background: transparent;
          border: none;
        }
        .weather-marker {
          background: transparent;
          border: none;
        }
        .alert-pulse {
          animation: alert-pulse 1s ease-in-out infinite;
        }
        @keyframes alert-pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        .earthquake-pulse {
          animation: eq-pulse 2s ease-out infinite;
        }
        @keyframes eq-pulse {
          0% { opacity: 0.6; transform: scale(1); }
          100% { opacity: 0; transform: scale(2); }
        }
        .leaflet-control-zoom {
          border: none !important;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3) !important;
        }
        .leaflet-control-zoom a {
          background: oklch(0.16 0.015 260 / 0.9) !important;
          backdrop-filter: blur(8px);
          color: oklch(0.98 0 0) !important;
          border: 1px solid oklch(0.30 0.02 260) !important;
        }
        .leaflet-control-zoom a:hover {
          background: oklch(0.22 0.02 260) !important;
        }
      `}</style>
    </div>
  )
}
