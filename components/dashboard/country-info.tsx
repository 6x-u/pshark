"use client"

import { MapPin, Users, Building2, Globe, Flag } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface CountryData {
  name: string
  capital: string
  population: string
  area: string
  currency: string
  language: string
  timezone: string
}

const countriesData: Record<string, CountryData> = {
  "السعودية": {
    name: "المملكة العربية السعودية",
    capital: "الرياض",
    population: "35 مليون",
    area: "2,149,690 كم²",
    currency: "ريال سعودي",
    language: "العربية",
    timezone: "UTC+3",
  },
  "الإمارات": {
    name: "الإمارات العربية المتحدة",
    capital: "أبو ظبي",
    population: "10 مليون",
    area: "83,600 كم²",
    currency: "درهم إماراتي",
    language: "العربية",
    timezone: "UTC+4",
  },
  "الكويت": {
    name: "دولة الكويت",
    capital: "الكويت",
    population: "4.3 مليون",
    area: "17,818 كم²",
    currency: "دينار كويتي",
    language: "العربية",
    timezone: "UTC+3",
  },
  "البحرين": {
    name: "مملكة البحرين",
    capital: "المنامة",
    population: "1.5 مليون",
    area: "780 كم²",
    currency: "دينار بحريني",
    language: "العربية",
    timezone: "UTC+3",
  },
  "قطر": {
    name: "دولة قطر",
    capital: "الدوحة",
    population: "2.9 مليون",
    area: "11,581 كم²",
    currency: "ريال قطري",
    language: "العربية",
    timezone: "UTC+3",
  },
  "عمان": {
    name: "سلطنة عمان",
    capital: "مسقط",
    population: "5 مليون",
    area: "309,500 كم²",
    currency: "ريال عماني",
    language: "العربية",
    timezone: "UTC+4",
  },
  "العراق": {
    name: "جمهورية العراق",
    capital: "بغداد",
    population: "42 مليون",
    area: "438,317 كم²",
    currency: "دينار عراقي",
    language: "العربية، الكردية",
    timezone: "UTC+3",
  },
  "سوريا": {
    name: "الجمهورية العربية السورية",
    capital: "دمشق",
    population: "22 مليون",
    area: "185,180 كم²",
    currency: "ليرة سورية",
    language: "العربية",
    timezone: "UTC+3",
  },
  "لبنان": {
    name: "الجمهورية اللبنانية",
    capital: "بيروت",
    population: "6.8 مليون",
    area: "10,452 كم²",
    currency: "ليرة لبنانية",
    language: "العربية",
    timezone: "UTC+2",
  },
  "الأردن": {
    name: "المملكة الأردنية الهاشمية",
    capital: "عمّان",
    population: "11 مليون",
    area: "89,342 كم²",
    currency: "دينار أردني",
    language: "العربية",
    timezone: "UTC+3",
  },
  "إيران": {
    name: "جمهورية إيران الإسلامية",
    capital: "طهران",
    population: "87 مليون",
    area: "1,648,195 كم²",
    currency: "ريال إيراني",
    language: "الفارسية",
    timezone: "UTC+3:30",
  },
  "اليمن": {
    name: "الجمهورية اليمنية",
    capital: "صنعاء",
    population: "32 مليون",
    area: "527,968 كم²",
    currency: "ريال يمني",
    language: "العربية",
    timezone: "UTC+3",
  },
  "فلسطين": {
    name: "دولة فلسطين",
    capital: "القدس (المعلنة) / رام الله (الإدارية)",
    population: "5.4 مليون",
    area: "6,220 كم²",
    currency: "شيكل",
    language: "العربية",
    timezone: "UTC+2",
  },
  "غزة": {
    name: "قطاع غزة",
    capital: "غزة",
    population: "2.1 مليون",
    area: "365 كم²",
    currency: "شيكل",
    language: "العربية",
    timezone: "UTC+2",
  },
  "الضفة الغربية": {
    name: "الضفة الغربية",
    capital: "رام الله",
    population: "3.2 مليون",
    area: "5,860 كم²",
    currency: "شيكل / دينار أردني",
    language: "العربية",
    timezone: "UTC+2",
  },
  "القدس": {
    name: "القدس الشريف",
    capital: "القدس",
    population: "950 ألف",
    area: "125 كم²",
    currency: "شيكل",
    language: "العربية / العبرية",
    timezone: "UTC+2",
  },
  "إسرائيل": {
    name: "إسرائيل",
    capital: "تل أبيب (معترف بها دولياً)",
    population: "9.5 مليون",
    area: "22,072 كم²",
    currency: "شيكل",
    language: "العبرية / العربية",
    timezone: "UTC+2",
  },
  "تل أبيب": {
    name: "تل أبيب",
    capital: "تل أبيب",
    population: "460 ألف",
    area: "52 كم²",
    currency: "شيكل",
    language: "العبرية",
    timezone: "UTC+2",
  },
  "حيفا": {
    name: "حيفا",
    capital: "حيفا",
    population: "285 ألف",
    area: "64 كم²",
    currency: "شيكل",
    language: "العبرية / العربية",
    timezone: "UTC+2",
  },
  "طهران": {
    name: "طهران - العاصمة",
    capital: "طهران",
    population: "9 مليون",
    area: "730 كم²",
    currency: "ريال إيراني",
    language: "الفارسية",
    timezone: "UTC+3:30",
  },
}

interface CountryInfoProps {
  countryName: string | null
}

export function CountryInfo({ countryName }: CountryInfoProps) {
  if (!countryName || countryName === "الكل" || !countriesData[countryName]) {
    return null
  }

  const country = countriesData[countryName]

  return (
    <Card className="glass-card border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Flag className="w-4 h-4 text-primary" />
            <span>{country.name}</span>
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {country.timezone}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">العاصمة</p>
              <p className="text-sm font-medium text-foreground">{country.capital}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30">
            <Users className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">السكان</p>
              <p className="text-sm font-medium text-foreground">{country.population}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">المساحة</p>
              <p className="text-sm font-medium text-foreground">{country.area}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">اللغة</p>
              <p className="text-sm font-medium text-foreground">{country.language}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
