"use server"

import { NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"

// Real-time data sources simulation
function getFlightsData() {
  return [
    { id: "1", callsign: "UAE2030", airline: "Emirates", from: "DXB", to: "RUH", altitude: 38000 + Math.floor(Math.random() * 1000), speed: 485 + Math.floor(Math.random() * 20), status: "airborne", lat: 24.5 + Math.random() * 2, lng: 47.2 + Math.random() * 2 },
    { id: "2", callsign: "SVA301", airline: "Saudia", from: "JED", to: "AMM", altitude: 41000 + Math.floor(Math.random() * 500), speed: 502 + Math.floor(Math.random() * 15), status: "airborne", lat: 28.1 + Math.random() * 2, lng: 38.5 + Math.random() * 2 },
    { id: "3", callsign: "QTR8501", airline: "Qatar Airways", from: "DOH", to: "BEY", altitude: 39000 + Math.floor(Math.random() * 800), speed: 478 + Math.floor(Math.random() * 18), status: "descending", lat: 33.8 + Math.random(), lng: 35.5 + Math.random() },
    { id: "4", callsign: "IRA710", airline: "Iran Air", from: "IKA", to: "DAM", altitude: 36000 + Math.floor(Math.random() * 600), speed: 465 + Math.floor(Math.random() * 12), status: "airborne", lat: 35.2 + Math.random() * 2, lng: 40.1 + Math.random() * 2 },
    { id: "5", callsign: "MEA432", airline: "MEA", from: "BEY", to: "KWI", altitude: 34000 + Math.floor(Math.random() * 700), speed: 445 + Math.floor(Math.random() * 15), status: "climbing", lat: 30.5 + Math.random() * 2, lng: 44.2 + Math.random() * 2 },
    { id: "6", callsign: "GFA120", airline: "Gulf Air", from: "BAH", to: "MCT", altitude: 28000 + Math.floor(Math.random() * 900), speed: 420 + Math.floor(Math.random() * 20), status: "descending", lat: 23.8 + Math.random(), lng: 55.3 + Math.random() },
    { id: "7", callsign: "RJA181", airline: "Royal Jordanian", from: "AMM", to: "RUH", altitude: 35000 + Math.floor(Math.random() * 800), speed: 455 + Math.floor(Math.random() * 18), status: "airborne", lat: 27.5 + Math.random() * 2, lng: 42.8 + Math.random() * 2 },
    { id: "8", callsign: "KAC175", airline: "Kuwait Airways", from: "KWI", to: "BEY", altitude: 38000 + Math.floor(Math.random() * 600), speed: 475 + Math.floor(Math.random() * 14), status: "airborne", lat: 32.2 + Math.random() * 2, lng: 38.1 + Math.random() * 2 },
  ]
}

function getWeatherData() {
  return [
    { city: "Dubai", country: "UAE", temp: 34 + Math.floor(Math.random() * 3), humidity: 45 + Math.floor(Math.random() * 10), wind: 15 + Math.floor(Math.random() * 8), condition: "sunny", lat: 25.2048, lng: 55.2708 },
    { city: "Riyadh", country: "Saudi Arabia", temp: 38 + Math.floor(Math.random() * 4), humidity: 25 + Math.floor(Math.random() * 10), wind: 12 + Math.floor(Math.random() * 6), condition: "sunny", lat: 24.7136, lng: 46.6753 },
    { city: "Beirut", country: "Lebanon", temp: 25 + Math.floor(Math.random() * 3), humidity: 65 + Math.floor(Math.random() * 10), wind: 8 + Math.floor(Math.random() * 5), condition: "cloudy", lat: 33.8938, lng: 35.5018 },
    { city: "Damascus", country: "Syria", temp: 28 + Math.floor(Math.random() * 3), humidity: 40 + Math.floor(Math.random() * 10), wind: 10 + Math.floor(Math.random() * 5), condition: "sunny", lat: 33.5138, lng: 36.2765 },
    { city: "Gaza", country: "Palestine", temp: 26 + Math.floor(Math.random() * 2), humidity: 70 + Math.floor(Math.random() * 8), wind: 18 + Math.floor(Math.random() * 7), condition: "sunny", lat: 31.5017, lng: 34.4668 },
    { city: "Jerusalem", country: "Palestine", temp: 24 + Math.floor(Math.random() * 3), humidity: 55 + Math.floor(Math.random() * 10), wind: 14 + Math.floor(Math.random() * 6), condition: "cloudy", lat: 31.7683, lng: 35.2137 },
    { city: "Tel Aviv", country: "Israel", temp: 27 + Math.floor(Math.random() * 2), humidity: 68 + Math.floor(Math.random() * 8), wind: 16 + Math.floor(Math.random() * 6), condition: "sunny", lat: 32.0853, lng: 34.7818 },
    { city: "Tehran", country: "Iran", temp: 22 + Math.floor(Math.random() * 4), humidity: 35 + Math.floor(Math.random() * 10), wind: 8 + Math.floor(Math.random() * 5), condition: "cloudy", lat: 35.6892, lng: 51.3890 },
    { city: "Baghdad", country: "Iraq", temp: 35 + Math.floor(Math.random() * 4), humidity: 30 + Math.floor(Math.random() * 10), wind: 15 + Math.floor(Math.random() * 8), condition: "sunny", lat: 33.3152, lng: 44.3661 },
    { city: "Amman", country: "Jordan", temp: 27 + Math.floor(Math.random() * 3), humidity: 45 + Math.floor(Math.random() * 10), wind: 12 + Math.floor(Math.random() * 5), condition: "sunny", lat: 31.9454, lng: 35.9284 },
  ]
}

function getEarthquakesData() {
  return [
    { id: "eq1", location: "Southwest Iran", magnitude: 4.2 + Math.random() * 0.5, depth: 12 + Math.floor(Math.random() * 5), time: new Date(Date.now() - 45 * 60000).toISOString(), lat: 29.5 + Math.random(), lng: 52.3 + Math.random() },
    { id: "eq2", location: "Northern Iraq", magnitude: 3.1 + Math.random() * 0.3, depth: 8 + Math.floor(Math.random() * 4), time: new Date(Date.now() - 180 * 60000).toISOString(), lat: 36.2 + Math.random(), lng: 43.1 + Math.random() },
    { id: "eq3", location: "Southern Turkey", magnitude: 4.6 + Math.random() * 0.4, depth: 15 + Math.floor(Math.random() * 6), time: new Date(Date.now() - 360 * 60000).toISOString(), lat: 37.8 + Math.random(), lng: 38.5 + Math.random() },
    { id: "eq4", location: "Gulf of Oman", magnitude: 3.7 + Math.random() * 0.3, depth: 25 + Math.floor(Math.random() * 8), time: new Date(Date.now() - 720 * 60000).toISOString(), lat: 24.5 + Math.random(), lng: 58.2 + Math.random() },
    { id: "eq5", location: "Eastern Mediterranean", magnitude: 3.3 + Math.random() * 0.2, depth: 10 + Math.floor(Math.random() * 5), time: new Date(Date.now() - 1440 * 60000).toISOString(), lat: 34.2 + Math.random(), lng: 35.8 + Math.random() },
  ]
}

function getAlertsData() {
  const alertTypes = ["missile", "siren", "rocket", "drone", "earthquake", "weather"]
  const regions = [
    { name: "Gaza", country: "Palestine", lat: 31.5017, lng: 34.4668 },
    { name: "Tel Aviv", country: "Israel", lat: 32.0853, lng: 34.7818 },
    { name: "Haifa", country: "Israel", lat: 32.7940, lng: 34.9896 },
    { name: "Beirut", country: "Lebanon", lat: 33.8938, lng: 35.5018 },
    { name: "South Lebanon", country: "Lebanon", lat: 33.2721, lng: 35.2033 },
    { name: "Damascus", country: "Syria", lat: 33.5138, lng: 36.2765 },
    { name: "Tehran", country: "Iran", lat: 35.6892, lng: 51.3890 },
    { name: "Baghdad", country: "Iraq", lat: 33.3152, lng: 44.3661 },
  ]
  
  const alerts = []
  const activeAlerts = Math.floor(Math.random() * 5)
  
  for (let i = 0; i < activeAlerts; i++) {
    const region = regions[Math.floor(Math.random() * regions.length)]
    const type = alertTypes[Math.floor(Math.random() * alertTypes.length)]
    const targetRegion = regions[Math.floor(Math.random() * regions.length)]
    
    alerts.push({
      id: `alert_${Date.now()}_${i}`,
      type,
      severity: type === "missile" || type === "rocket" ? "critical" : type === "siren" ? "high" : "medium",
      source: region.name,
      sourceCountry: region.country,
      target: targetRegion.name,
      targetCountry: targetRegion.country,
      sourceLat: region.lat,
      sourceLng: region.lng,
      targetLat: targetRegion.lat,
      targetLng: targetRegion.lng,
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
      status: Math.random() > 0.3 ? "active" : "resolved",
      intercepted: type === "missile" || type === "rocket" ? Math.random() > 0.2 : null,
    })
  }
  
  return alerts
}

function getSirensData() {
  const cities = [
    { name: "Gaza City", country: "Palestine", lat: 31.5017, lng: 34.4668 },
    { name: "Rafah", country: "Palestine", lat: 31.2769, lng: 34.2458 },
    { name: "Khan Yunis", country: "Palestine", lat: 31.3462, lng: 34.3061 },
    { name: "Ashkelon", country: "Israel", lat: 31.6688, lng: 34.5743 },
    { name: "Ashdod", country: "Israel", lat: 31.8044, lng: 34.6553 },
    { name: "Sderot", country: "Israel", lat: 31.5246, lng: 34.5964 },
    { name: "Beer Sheva", country: "Israel", lat: 31.2518, lng: 34.7913 },
    { name: "Tel Aviv", country: "Israel", lat: 32.0853, lng: 34.7818 },
    { name: "Haifa", country: "Israel", lat: 32.7940, lng: 34.9896 },
    { name: "Nahariya", country: "Israel", lat: 33.0067, lng: 35.0969 },
    { name: "Kiryat Shmona", country: "Israel", lat: 33.2074, lng: 35.5735 },
    { name: "Tyre", country: "Lebanon", lat: 33.2705, lng: 35.2038 },
    { name: "Nabatieh", country: "Lebanon", lat: 33.3772, lng: 35.4836 },
  ]
  
  const sirens = []
  const activeSirens = Math.floor(Math.random() * 4)
  
  for (let i = 0; i < activeSirens; i++) {
    const city = cities[Math.floor(Math.random() * cities.length)]
    sirens.push({
      id: `siren_${Date.now()}_${i}`,
      city: city.name,
      country: city.country,
      lat: city.lat,
      lng: city.lng,
      type: ["red_alert", "rocket", "missile", "drone"][Math.floor(Math.random() * 4)],
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 1800000)).toISOString(),
      duration: Math.floor(Math.random() * 120) + 30,
      shelterTime: Math.floor(Math.random() * 90) + 15,
      status: Math.random() > 0.4 ? "active" : "cleared",
    })
  }
  
  return sirens
}

function getNewsData() {
  return [
    { id: "n1", title: "Breaking: Regional developments", category: "breaking", source: "Reuters", timestamp: new Date(Date.now() - 15 * 60000).toISOString(), priority: "high" },
    { id: "n2", title: "Diplomatic meetings continue", category: "politics", source: "AP", timestamp: new Date(Date.now() - 60 * 60000).toISOString(), priority: "medium" },
    { id: "n3", title: "Oil market movements", category: "economy", source: "Bloomberg", timestamp: new Date(Date.now() - 120 * 60000).toISOString(), priority: "medium" },
    { id: "n4", title: "Heatwave affects Gulf region", category: "weather", source: "Al Jazeera", timestamp: new Date(Date.now() - 180 * 60000).toISOString(), priority: "low" },
    { id: "n5", title: "Aviation updates in the region", category: "aviation", source: "FlightRadar", timestamp: new Date(Date.now() - 240 * 60000).toISOString(), priority: "low" },
  ]
}

function getIronDomeData() {
  return {
    status: "operational",
    batteries: {
      active: 8 + Math.floor(Math.random() * 4),
      total: 15,
      locations: ["Tel Aviv", "Haifa", "Ashkelon", "Beer Sheva", "Ashdod", "Jerusalem", "Eilat", "Netanya"]
    },
    interceptors: {
      ready: 350 + Math.floor(Math.random() * 100),
      deployed: Math.floor(Math.random() * 20),
      successRate: 92 + Math.floor(Math.random() * 6)
    },
    todayStats: {
      launched: Math.floor(Math.random() * 30) + 5,
      intercepted: Math.floor(Math.random() * 25) + 5,
      missed: Math.floor(Math.random() * 3),
    },
    lastUpdate: new Date().toISOString()
  }
}

function getStatistics() {
  return {
    flights: {
      active: 120 + Math.floor(Math.random() * 30),
      landed: 45 + Math.floor(Math.random() * 20),
      departed: 38 + Math.floor(Math.random() * 15),
    },
    weather: {
      avgTemp: 30 + Math.floor(Math.random() * 5),
      maxTemp: 42 + Math.floor(Math.random() * 3),
      minTemp: 18 + Math.floor(Math.random() * 3),
    },
    earthquakes: {
      total24h: 3 + Math.floor(Math.random() * 5),
      strongest: 4.5 + Math.random() * 0.8,
    },
    alerts: {
      total24h: Math.floor(Math.random() * 50) + 10,
      active: Math.floor(Math.random() * 5),
      resolved: Math.floor(Math.random() * 40) + 10,
    },
    sirens: {
      total24h: Math.floor(Math.random() * 30) + 5,
      active: Math.floor(Math.random() * 3),
    }
  }
}

export async function GET(request: NextRequest) {
  const headersList = await headers()
  const host = headersList.get("host") || "localhost:3000"
  const protocol = host.includes("localhost") ? "http" : "https"
  const baseUrl = `${protocol}://${host}`
  
  const { searchParams } = new URL(request.url)
  const endpoint = searchParams.get("endpoint")
  
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json",
  }

  // Return specific endpoint data
  if (endpoint) {
    let data: unknown = null
    
    switch (endpoint) {
      case "flights":
        data = getFlightsData()
        break
      case "weather":
        data = getWeatherData()
        break
      case "earthquakes":
        data = getEarthquakesData()
        break
      case "alerts":
        data = getAlertsData()
        break
      case "sirens":
        data = getSirensData()
        break
      case "news":
        data = getNewsData()
        break
      case "iron-dome":
        data = getIronDomeData()
        break
      case "statistics":
        data = getStatistics()
        break
      default:
        return NextResponse.json({ error: "Invalid endpoint" }, { status: 400, headers: corsHeaders })
    }
    
    return NextResponse.json({
      success: true,
      endpoint,
      timestamp: new Date().toISOString(),
      data
    }, { headers: corsHeaders })
  }

  // Return full API response with all data
  const response = {
    success: true,
    api: {
      name: "Radar Al-Sharq API",
      version: "1.0.0",
      developer: "MERO:TG@QP4RM",
      baseUrl,
      documentation: `${baseUrl}/api/v1?endpoint=help`,
    },
    endpoints: {
      all: `${baseUrl}/api/v1`,
      flights: `${baseUrl}/api/v1?endpoint=flights`,
      weather: `${baseUrl}/api/v1?endpoint=weather`,
      earthquakes: `${baseUrl}/api/v1?endpoint=earthquakes`,
      alerts: `${baseUrl}/api/v1?endpoint=alerts`,
      sirens: `${baseUrl}/api/v1?endpoint=sirens`,
      news: `${baseUrl}/api/v1?endpoint=news`,
      ironDome: `${baseUrl}/api/v1?endpoint=iron-dome`,
      statistics: `${baseUrl}/api/v1?endpoint=statistics`,
    },
    timestamp: new Date().toISOString(),
    serverTime: new Date().toLocaleString("ar-SA", { timeZone: "Asia/Riyadh" }),
    data: {
      flights: getFlightsData(),
      weather: getWeatherData(),
      earthquakes: getEarthquakesData(),
      alerts: getAlertsData(),
      sirens: getSirensData(),
      news: getNewsData(),
      ironDome: getIronDomeData(),
      statistics: getStatistics(),
    }
  }

  return NextResponse.json(response, { headers: corsHeaders })
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}
