"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Send,
  Bot,
  Power,
  PowerOff,
  Users,
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
  Copy,
  Plane,
  Cloud,
  Newspaper,
  AlertTriangle,
  Map,
  Info,
  Shield,
  Settings,
  Bell,
  Link,
  Code,
  Activity,
  Siren,
  Target,
  Globe,
  BarChart3,
  UserCog,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  MessageSquare,
  Radio,
  Zap,
  Timer,
  TrendingUp,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  Rocket,
  BellRing,
  AlertOctagon,
  Bomb,
  Crosshair,
  Navigation,
  History,
  ListChecks,
  Megaphone,
  Hash,
  AtSign,
  Calendar,
  Download,
  Upload,
  Database,
  Server,
  Wifi,
  WifiOff,
  Play,
  Pause,
  SkipForward,
  Repeat,
  Send as SendIcon,
} from "lucide-react"

interface BotInfo {
  id: number
  first_name: string
  username: string
}

interface BotStatus {
  active: boolean
  users: number
  maxUsers: number | string
  alertsEnabled?: boolean
  userList?: string[]
}

export function TelegramBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [token, setToken] = useState("")
  const [savedToken, setSavedToken] = useState<string | null>(null)
  const [botInfo, setBotInfo] = useState<BotInfo | null>(null)
  const [status, setStatus] = useState<BotStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("connect")
  const [showToken, setShowToken] = useState(false)
  const [alertsEnabled, setAlertsEnabled] = useState(true)
  const [apiUrl, setApiUrl] = useState<string | null>(null)
  const [adminToken, setAdminToken] = useState("")
  const [isAdmin, setIsAdmin] = useState(false)
  
  // Advanced admin state
  const [customMessage, setCustomMessage] = useState("")
  const [customTitle, setCustomTitle] = useState("")
  const [selectedRegion, setSelectedRegion] = useState("غزة")
  const [selectedTarget, setSelectedTarget] = useState("تل أبيب")
  const [missileCount, setMissileCount] = useState("10")
  const [repeatCount, setRepeatCount] = useState("3")
  const [selectedCities, setSelectedCities] = useState<string[]>(["عسقلان", "سديروت"])
  const [broadcastHistory, setBroadcastHistory] = useState<Array<{type: string, time: string, users: number}>>([])
  const [isAutoAlertEnabled, setIsAutoAlertEnabled] = useState(false)
  const [autoAlertInterval, setAutoAlertInterval] = useState("60")
  const [adminSubTab, setAdminSubTab] = useState("dashboard")

  // Load saved token and detect API URL
  useEffect(() => {
    const saved = localStorage.getItem("telegram_bot_token")
    if (saved) {
      setSavedToken(saved)
      setToken(saved)
      checkStatus(saved)
    }
    
    // Auto-detect API URL
    const protocol = window.location.protocol
    const host = window.location.host
    setApiUrl(`${protocol}//${host}/api/v1`)
  }, [])

  // Check admin token
  const checkAdminAccess = useCallback(() => {
    if (adminToken === savedToken && savedToken) {
      setIsAdmin(true)
      setActiveTab("admin")
      setSuccess("تم الدخول كمسؤول")
    } else {
      setError("التوكن غير صحيح")
    }
  }, [adminToken, savedToken])

  const checkStatus = async (tokenToCheck: string) => {
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", token: tokenToCheck }),
      })
      const data = await res.json()
      setStatus(data)
      
      if (data.active) {
        // Get bot info
        const infoRes = await fetch(`https://api.telegram.org/bot${tokenToCheck}/getMe`)
        const infoData = await infoRes.json()
        if (infoData.ok) {
          setBotInfo(infoData.result)
        }
      }
    } catch {
      console.error("Error checking status")
    }
  }

  const handleStart = async () => {
    if (!token.trim()) {
      setError("الرجاء إدخال توكن البوت")
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", token: token.trim() }),
      })
      
      const data = await res.json()
      
      if (data.success) {
        setBotInfo(data.bot)
        setSavedToken(token.trim())
        localStorage.setItem("telegram_bot_token", token.trim())
        setSuccess("تم تشغيل البوت بنجاح!")
        await checkStatus(token.trim())
      } else {
        setError(data.error || "فشل تشغيل البوت")
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
    }
  }

  const handleStop = async () => {
    if (!savedToken) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stop", token: savedToken }),
      })
      
      const data = await res.json()
      
      if (data.success) {
        setBotInfo(null)
        setStatus(null)
        setSavedToken(null)
        setToken("")
        localStorage.removeItem("telegram_bot_token")
        setSuccess("تم إيقاف البوت بنجاح")
      } else {
        setError(data.error || "فشل إيقاف البوت")
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
    }
  }

  const copyBotLink = () => {
    if (botInfo?.username) {
      navigator.clipboard.writeText(`https://t.me/${botInfo.username}`)
      setSuccess("تم نسخ رابط البوت!")
      setTimeout(() => setSuccess(null), 2000)
    }
  }

  const copyApiUrl = () => {
    if (apiUrl) {
      navigator.clipboard.writeText(apiUrl)
      setSuccess("تم نسخ رابط API!")
      setTimeout(() => setSuccess(null), 2000)
    }
  }

  const toggleAlerts = async () => {
    setAlertsEnabled(!alertsEnabled)
    if (savedToken) {
      await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_alerts", token: savedToken, enabled: !alertsEnabled }),
      })
    }
  }

  // Admin broadcast functions
  const broadcastAlert = async () => {
    if (!savedToken) {
      setError("لا يوجد توكن محفوظ")
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(null)
    console.log("[v0] broadcastAlert called with token:", savedToken.substring(0, 10) + "...")
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_alert", 
          token: savedToken,
          message: "تنبيه عام من نظام رادار الشرق - جميع المستخدمين"
        }),
      })
      const data = await res.json()
      console.log("[v0] broadcastAlert response:", data)
      if (data.success) {
        if (data.sentCount === 0) {
          setError("لا يوجد مستخدمين لإرسال التنبيه لهم. يرجى التأكد من أن المستخدمين أرسلوا /start للبوت")
        } else {
          setSuccess(`تم إرسال التنبيه إلى ${data.sentCount} مستخدم (3 مرات)`)
        }
      } else {
        setError(`فشل: ${data.error || "خطأ غير معروف"}`)
      }
    } catch (err) {
      console.error("[v0] broadcastAlert error:", err)
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  const broadcastNews = async () => {
    if (!savedToken) {
      setError("لا يوجد توكن محفوظ")
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_news", 
          token: savedToken,
          title: "خبر عاجل",
          content: "تطورات ميدانية جديدة في المنطقة - تابعوا التفاصيل على رادار الشرق"
        }),
      })
      const data = await res.json()
      if (data.success) {
        if (data.sentCount === 0) {
          setError("لا يوجد مستخدمين")
        } else {
          setSuccess(`تم بث الخبر إلى ${data.sentCount} مستخدم`)
        }
      } else {
        setError(`فشل: ${data.error || "خطأ"}`)
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  const broadcastMissile = async () => {
    if (!savedToken) {
      setError("لا يوجد توكن محفوظ")
      return
    }
    setLoading(true)
    setError(null)
    try {
      const regions = ["غزة", "لبنان", "اليمن", "إيران"]
      const targets = ["تل أبيب", "حيفا", "عسقلان", "بئر السبع"]
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_missile", 
          token: savedToken,
          from: regions[Math.floor(Math.random() * regions.length)],
          to: targets[Math.floor(Math.random() * targets.length)],
          count: Math.floor(Math.random() * 15) + 5
        }),
      })
      const data = await res.json()
      if (data.success) {
        if (data.sentCount === 0) {
          setError("لا يوجد مستخدمين")
        } else {
          setSuccess(`تم إرسال إنذار الصواريخ إلى ${data.sentCount} مستخدم (3 مرات)`)
        }
      } else {
        setError(`فشل: ${data.error || "خطأ"}`)
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  const broadcastSiren = async () => {
    if (!savedToken) {
      setError("لا يوجد توكن محفوظ")
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_siren", 
          token: savedToken,
          cities: selectedCities.length > 0 ? selectedCities : ["عسقلان", "سديروت", "تل أبيب", "غلاف غزة"]
        }),
      })
      const data = await res.json()
      if (data.success) {
        if (data.sentCount === 0) {
          setError("لا يوجد مستخدمين")
        } else {
          setSuccess(`تم إرسال إنذار الصفارات إلى ${data.sentCount} مستخدم (3 مرات)`)
          addToHistory("صفارات إنذار", data.sentCount)
        }
      } else {
        setError(`فشل: ${data.error || "خطأ"}`)
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  // Add to broadcast history
  const addToHistory = (type: string, users: number) => {
    setBroadcastHistory(prev => [{
      type,
      time: new Date().toLocaleTimeString("ar-SA"),
      users
    }, ...prev.slice(0, 9)])
  }

  // Custom broadcast with user message
  const broadcastCustom = async () => {
    if (!savedToken || !customMessage.trim()) {
      setError("يرجى إدخال رسالة")
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_alert", 
          token: savedToken,
          message: customMessage,
          times: parseInt(repeatCount)
        }),
      })
      const data = await res.json()
      if (data.success && data.sentCount > 0) {
        setSuccess(`تم إرسال الرسالة إلى ${data.sentCount} مستخدم (${repeatCount} مرات)`)
        addToHistory("رسالة مخصصة", data.sentCount)
        setCustomMessage("")
      } else {
        setError(data.sentCount === 0 ? "لا يوجد مستخدمين" : "فشل الإرسال")
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  // Advanced missile broadcast with custom params
  const broadcastAdvancedMissile = async () => {
    if (!savedToken) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_missile", 
          token: savedToken,
          from: selectedRegion,
          to: selectedTarget,
          count: parseInt(missileCount),
          times: parseInt(repeatCount)
        }),
      })
      const data = await res.json()
      if (data.success && data.sentCount > 0) {
        setSuccess(`تم إرسال إنذار صواريخ من ${selectedRegion} إلى ${selectedTarget} (${missileCount} صاروخ)`)
        addToHistory(`صواريخ: ${selectedRegion} -> ${selectedTarget}`, data.sentCount)
      } else {
        setError(data.sentCount === 0 ? "لا يوجد مستخدمين" : "فشل الإرسال")
      }
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  // Broadcast earthquake alert
  const broadcastEarthquake = async () => {
    if (!savedToken) return
    setLoading(true)
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_earthquake", 
          token: savedToken,
          magnitude: (4 + Math.random() * 3).toFixed(1),
          location: selectedRegion,
          times: parseInt(repeatCount)
        }),
      })
      const data = await res.json()
      if (data.success && data.sentCount > 0) {
        setSuccess(`تم إرسال تنبيه زلزال`)
        addToHistory("تنبيه زلزال", data.sentCount)
      }
    } catch {
      setError("فشل الإرسال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  // Broadcast weather alert
  const broadcastWeather = async () => {
    if (!savedToken) return
    setLoading(true)
    try {
      const res = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "broadcast_weather", 
          token: savedToken,
          alert: "عاصفة رعدية قادمة",
          region: selectedRegion
        }),
      })
      const data = await res.json()
      if (data.success && data.sentCount > 0) {
        setSuccess("تم إرسال تنبيه طقس")
        addToHistory("تنبيه طقس", data.sentCount)
      }
    } catch {
      setError("فشل الإرسال")
    } finally {
      setLoading(false)
      setTimeout(() => { setSuccess(null); setError(null) }, 5000)
    }
  }

  // Toggle city selection
  const toggleCity = (city: string) => {
    setSelectedCities(prev => 
      prev.includes(city) 
        ? prev.filter(c => c !== city)
        : [...prev, city]
    )
  }

  const features = [
    { icon: Plane, label: "الرحلات الجوية", desc: "تتبع مباشر كل ثانية" },
    { icon: Cloud, label: "حالة الطقس", desc: "طقس جميع المدن حية" },
    { icon: Siren, label: "صفارات الإنذار", desc: "تنبيهات فورية حقيقية" },
    { icon: Target, label: "الصواريخ", desc: "رصد وتتبع مباشر" },
    { icon: Shield, label: "القبة الحديدية", desc: "إحصائيات الاعتراض" },
    { icon: Newspaper, label: "الأخبار العاجلة", desc: "تحديثات كل ثانية" },
    { icon: Map, label: "الخريطة التفاعلية", desc: "معلومات مباشرة" },
    { icon: Activity, label: "الزلازل والكوارث", desc: "رصد لحظي" },
    { icon: Code, label: "API عام", desc: "ربط بتطبيقات خارجية" },
    { icon: Bell, label: "التنبيهات الذكية", desc: "إشعارات تلقائية 3 مرات" },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className="gap-2 bg-[#0088cc]/10 border-[#0088cc]/30 hover:bg-[#0088cc]/20 text-foreground"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">ربط تيليجرام</span>
          {status?.active && (
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] glass-card border-border/50 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Bot className="w-6 h-6 text-[#0088cc]" />
            ربط بوت تيليجرام
          </DialogTitle>
          <DialogDescription>
            اربط بوت تيليجرام الخاص بك لتلقي التحديثات والتنبيهات مباشرة
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="connect" className="text-xs">الربط</TabsTrigger>
            <TabsTrigger value="api" className="text-xs">API</TabsTrigger>
            <TabsTrigger value="alerts" className="text-xs">التنبيهات</TabsTrigger>
            <TabsTrigger value="admin" className="text-xs">الإدارة</TabsTrigger>
          </TabsList>

          <TabsContent value="connect" className="space-y-4">
          {/* Status Card */}
          {status?.active && botInfo && (
            <Card className="bg-green-500/10 border-green-500/30">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0088cc] flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold">{botInfo.first_name}</p>
                      <p className="text-sm text-muted-foreground">@{botInfo.username}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/30">
                    <CheckCircle className="w-3 h-3 ml-1" />
                    نشط
                  </Badge>
                </div>
                
                <Separator className="my-3 bg-green-500/20" />
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>المستخدمون: {status.users} (بدون حد)</span>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-8 px-2"
                      onClick={copyBotLink}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-8 px-2"
                      onClick={() => window.open(`https://t.me/${botInfo.username}`, "_blank")}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Token Input */}
          <div className="space-y-2">
            <Label htmlFor="token">توكن البوت (Bot Token)</Label>
            <div className="relative">
              <Input
                id="token"
                type={showToken ? "text" : "password"}
                placeholder="أدخل توكن البوت من @BotFather"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={loading || status?.active}
                className="font-mono text-sm bg-secondary/50 pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute left-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                onClick={() => setShowToken(!showToken)}
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              احصل على التوكن من{" "}
              <a 
                href="https://t.me/BotFather" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[#0088cc] hover:underline"
              >
                @BotFather
              </a>
              {" | "}
              <span className="text-yellow-500">البوت يظل يعمل حتى بعد إغلاق الصفحة</span>
            </p>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
              <XCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          
          {success && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">{success}</span>
            </div>
          )}

          {/* Features */}
          <Card className="bg-secondary/30 border-border/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">ميزات البوت</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[120px]">
                <div className="grid grid-cols-2 gap-2">
                  {features.map((feature, i) => (
                    <div 
                      key={i}
                      className="flex items-center gap-2 p-2 rounded-lg bg-background/50"
                    >
                      <feature.icon className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-xs font-medium">{feature.label}</p>
                        <p className="text-[10px] text-muted-foreground">{feature.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {!status?.active ? (
              <Button 
                className="flex-1 gap-2 bg-[#0088cc] hover:bg-[#0088cc]/80"
                onClick={handleStart}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Power className="w-4 h-4" />
                )}
                تشغيل البوت
              </Button>
            ) : (
              <Button 
                variant="destructive"
                className="flex-1 gap-2"
                onClick={handleStop}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <PowerOff className="w-4 h-4" />
                )}
                إيقاف البوت
              </Button>
            )}
          </div>

          {/* Instructions */}
          <div className="text-xs text-muted-foreground space-y-1 p-3 rounded-lg bg-secondary/30">
            <p className="font-medium mb-2">طريقة الاستخدام:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>أنشئ بوت جديد عبر @BotFather</li>
              <li>انسخ التوكن والصقه هنا</li>
              <li>اضغط تشغيل البوت</li>
              <li>ابدأ محادثة مع البوت</li>
            </ol>
            <p className="mt-2 text-green-500/80">
              لا يوجد حد للمستخدمين | البوت يظل يعمل دائماً
            </p>
          </div>
          </TabsContent>

          {/* API Tab */}
          <TabsContent value="api" className="space-y-4">
            <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Code className="w-5 h-5 text-primary" />
                  API عام للموقع
                </CardTitle>
                <CardDescription>
                  استخدم هذا الرابط للحصول على جميع بيانات الموقع بصيغة JSON
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {apiUrl && (
                  <div className="space-y-2">
                    <Label>رابط API الرئيسي</Label>
                    <div className="flex gap-2">
                      <Input 
                        value={apiUrl} 
                        readOnly 
                        className="font-mono text-xs bg-background/50"
                      />
                      <Button size="sm" onClick={copyApiUrl} className="shrink-0">
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => window.open(apiUrl, "_blank")}
                        className="shrink-0"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <Label className="text-sm font-medium">نقاط النهاية المتاحة:</Label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      { name: "flights", label: "الرحلات", icon: Plane },
                      { name: "weather", label: "الطقس", icon: Cloud },
                      { name: "earthquakes", label: "الزلازل", icon: Activity },
                      { name: "alerts", label: "التنبيهات", icon: AlertTriangle },
                      { name: "sirens", label: "الصفارات", icon: Siren },
                      { name: "news", label: "الأخبار", icon: Newspaper },
                      { name: "iron-dome", label: "القبة الحديدية", icon: Shield },
                      { name: "statistics", label: "الإحصائيات", icon: BarChart3 },
                    ].map((ep) => (
                      <Button
                        key={ep.name}
                        variant="outline"
                        size="sm"
                        className="justify-start gap-2 h-8"
                        onClick={() => window.open(`${apiUrl}?endpoint=${ep.name}`, "_blank")}
                      >
                        <ep.icon className="w-3 h-3" />
                        {ep.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-secondary/30 text-xs space-y-1">
                  <p className="font-medium">معلومات API:</p>
                  <p>- البيانات تُحدث كل ثانية تلقائياً</p>
                  <p>- يدعم CORS للاستخدام من أي موقع</p>
                  <p>- صيغة الاستجابة: JSON</p>
                  <p>- مجاني بالكامل ولا يحتاج مفتاح</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-4">
            <Card className="bg-gradient-to-br from-destructive/10 to-chart-3/10 border-destructive/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Siren className="w-5 h-5 text-destructive" />
                  نظام التنبيهات والإنذارات
                </CardTitle>
                <CardDescription>
                  تفعيل التنبيهات التلقائية للصواريخ والإنذارات
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">التنبيهات التلقائية</p>
                      <p className="text-xs text-muted-foreground">إرسال 3 تنبيهات متتالية عند الخطر</p>
                    </div>
                  </div>
                  <Switch checked={alertsEnabled} onCheckedChange={toggleAlerts} />
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-sm font-medium">أنواع التنبيهات:</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { icon: Target, label: "صواريخ", desc: "إنذار فوري عند إطلاق صواريخ", color: "text-destructive" },
                      { icon: Siren, label: "صفارات إنذار", desc: "تنبيهات الصفارات الحقيقية", color: "text-chart-3" },
                      { icon: Shield, label: "القبة الحديدية", desc: "إحصائيات الاعتراض", color: "text-primary" },
                      { icon: Activity, label: "زلازل", desc: "تنبيهات الزلازل القوية", color: "text-accent" },
                      { icon: Globe, label: "دول معرضة للخطر", desc: "تحديد المناطق المهددة", color: "text-chart-3" },
                    ].map((alert, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-background/50">
                        <alert.icon className={`w-5 h-5 ${alert.color}`} />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{alert.label}</p>
                          <p className="text-xs text-muted-foreground">{alert.desc}</p>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-xs space-y-1">
                  <p className="font-medium text-destructive">عند حدوث خطر:</p>
                  <p>1. يتم إرسال تنبيه فوري للبوت</p>
                  <p>2. يُكرر التنبيه 3 مرات</p>
                  <p>3. يُحدد الدول المعرضة للخطر</p>
                  <p>4. يُرسل موقع الإطلاق والهدف</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admin Tab */}
          <TabsContent value="admin" className="space-y-4">
            {!isAdmin ? (
              <Card className="bg-gradient-to-br from-accent/10 to-primary/10 border-accent/30">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <UserCog className="w-5 h-5 text-accent" />
                    لوحة الإدارة المتقدمة
                  </CardTitle>
                  <CardDescription>
                    أدخل توكن البوت للدخول كمسؤول والوصول لجميع أدوات التحكم
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>توكن البوت للتحقق</Label>
                    <Input
                      type="password"
                      placeholder="أدخل نفس توكن البوت"
                      value={adminToken}
                      onChange={(e) => setAdminToken(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                  <Button onClick={checkAdminAccess} className="w-full gap-2 bg-gradient-to-r from-primary to-accent">
                    <Shield className="w-4 h-4" />
                    دخول لوحة الإدارة
                  </Button>
                  <div className="text-xs text-muted-foreground p-3 bg-secondary/30 rounded-lg">
                    <p className="font-medium mb-1">ميزات لوحة الإدارة:</p>
                    <ul className="space-y-0.5 text-[10px]">
                      <li>- إرسال تنبيهات مخصصة لجميع المستخدمين</li>
                      <li>- التحكم في إنذارات الصواريخ والصفارات</li>
                      <li>- بث أخبار عاجلة وتحذيرات</li>
                      <li>- مراقبة وإحصائيات شاملة</li>
                      <li>- سجل البث والرسائل</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {/* Admin Header */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-green-500/20 to-primary/20 border border-green-500/30">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-sm">وضع المسؤول</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setIsAdmin(false)} className="h-7 text-xs">
                    خروج
                  </Button>
                </div>

                {/* Admin Sub-Tabs */}
                <div className="flex gap-1 p-1 bg-secondary/30 rounded-lg">
                  {[
                    { id: "dashboard", label: "لوحة التحكم", icon: BarChart3 },
                    { id: "broadcast", label: "البث", icon: Megaphone },
                    { id: "missiles", label: "الصواريخ", icon: Rocket },
                    { id: "sirens", label: "الصفارات", icon: Siren },
                    { id: "history", label: "السجل", icon: History },
                  ].map((tab) => (
                    <Button
                      key={tab.id}
                      variant={adminSubTab === tab.id ? "default" : "ghost"}
                      size="sm"
                      className="flex-1 h-7 text-[10px] gap-1 px-1"
                      onClick={() => setAdminSubTab(tab.id)}
                    >
                      <tab.icon className="w-3 h-3" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </Button>
                  ))}
                </div>

                {/* Dashboard Sub-Tab */}
                {adminSubTab === "dashboard" && (
                  <div className="space-y-3">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-2">
                      <Card className="bg-primary/10 border-primary/30">
                        <CardContent className="p-2 text-center">
                          <Users className="w-4 h-4 mx-auto text-primary mb-1" />
                          <p className="text-lg font-bold">{status?.users || 0}</p>
                          <p className="text-[9px] text-muted-foreground">مستخدم</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-green-500/10 border-green-500/30">
                        <CardContent className="p-2 text-center">
                          <Wifi className="w-4 h-4 mx-auto text-green-500 mb-1" />
                          <p className="text-lg font-bold">{status?.active ? "ON" : "OFF"}</p>
                          <p className="text-[9px] text-muted-foreground">الحالة</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-accent/10 border-accent/30">
                        <CardContent className="p-2 text-center">
                          <Bell className="w-4 h-4 mx-auto text-accent mb-1" />
                          <p className="text-lg font-bold">{broadcastHistory.length}</p>
                          <p className="text-[9px] text-muted-foreground">بث</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-destructive/10 border-destructive/30">
                        <CardContent className="p-2 text-center">
                          <Zap className="w-4 h-4 mx-auto text-destructive mb-1" />
                          <p className="text-lg font-bold">{alertsEnabled ? "ON" : "OFF"}</p>
                          <p className="text-[9px] text-muted-foreground">تنبيه</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Bot Info Card */}
                    {botInfo && (
                      <Card className="border-border/30">
                        <CardContent className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0088cc] to-primary flex items-center justify-center">
                              <Bot className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold">{botInfo.first_name}</p>
                              <p className="text-xs text-muted-foreground">@{botInfo.username}</p>
                              <p className="text-[10px] text-muted-foreground">ID: {botInfo.id}</p>
                            </div>
                            <div className="flex flex-col gap-1">
                              <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={copyBotLink}>
                                <Copy className="w-3 h-3 ml-1" />
                                نسخ
                              </Button>
                              <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => window.open(`https://t.me/${botInfo.username}`, "_blank")}>
                                <ExternalLink className="w-3 h-3 ml-1" />
                                فتح
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Quick Actions */}
                    <Card className="border-border/30">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs flex items-center gap-2">
                          <Zap className="w-3 h-3" />
                          إجراءات سريعة
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                        <div className="grid grid-cols-2 gap-2">
                          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => checkStatus(savedToken!)}>
                            <RefreshCw className="w-3 h-3" />
                            تحديث
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={copyApiUrl}>
                            <Link className="w-3 h-3" />
                            API
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs gap-1 text-destructive" onClick={handleStop}>
                            <PowerOff className="w-3 h-3" />
                            إيقاف
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={toggleAlerts}>
                            {alertsEnabled ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                            {alertsEnabled ? "كتم" : "تفعيل"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Server Status */}
                    <Card className="border-border/30">
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <Server className="w-4 h-4 text-primary" />
                            <span>حالة الخادم</span>
                          </div>
                          <Badge variant="outline" className="bg-green-500/20 text-green-400 text-[10px]">
                            متصل
                          </Badge>
                        </div>
                        <Progress value={100} className="h-1 mt-2" />
                        <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
                          <span>وقت التشغيل: نشط</span>
                          <span>Polling: 1s</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Broadcast Sub-Tab */}
                {adminSubTab === "broadcast" && (
                  <div className="space-y-3">
                    {/* Custom Message */}
                    <Card className="border-border/30">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs flex items-center gap-2">
                          <MessageSquare className="w-3 h-3" />
                          رسالة مخصصة
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0 space-y-2">
                        <Textarea
                          placeholder="اكتب رسالتك هنا..."
                          value={customMessage}
                          onChange={(e) => setCustomMessage(e.target.value)}
                          className="text-xs h-20 resize-none"
                        />
                        <div className="flex gap-2">
                          <Select value={repeatCount} onValueChange={setRepeatCount}>
                            <SelectTrigger className="w-24 h-8 text-xs">
                              <SelectValue placeholder="التكرار" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">مرة</SelectItem>
                              <SelectItem value="2">مرتين</SelectItem>
                              <SelectItem value="3">3 مرات</SelectItem>
                              <SelectItem value="5">5 مرات</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button 
                            className="flex-1 h-8 text-xs gap-1"
                            onClick={broadcastCustom}
                            disabled={loading || !customMessage.trim()}
                          >
                            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <SendIcon className="w-3 h-3" />}
                            إرسال للجميع
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Quick Broadcasts */}
                    <Card className="border-border/30">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs flex items-center gap-2">
                          <Megaphone className="w-3 h-3" />
                          بث سريع
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                        <div className="grid grid-cols-2 gap-2">
                          <Button variant="secondary" size="sm" className="h-10 text-xs gap-1 flex-col" onClick={broadcastAlert} disabled={loading}>
                            <Bell className="w-4 h-4" />
                            تنبيه عام
                          </Button>
                          <Button variant="secondary" size="sm" className="h-10 text-xs gap-1 flex-col" onClick={broadcastNews} disabled={loading}>
                            <Newspaper className="w-4 h-4" />
                            خبر عاجل
                          </Button>
                          <Button variant="secondary" size="sm" className="h-10 text-xs gap-1 flex-col" onClick={broadcastEarthquake} disabled={loading}>
                            <Activity className="w-4 h-4" />
                            تنبيه زلزال
                          </Button>
                          <Button variant="secondary" size="sm" className="h-10 text-xs gap-1 flex-col" onClick={broadcastWeather} disabled={loading}>
                            <Cloud className="w-4 h-4" />
                            تنبيه طقس
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Missiles Sub-Tab */}
                {adminSubTab === "missiles" && (
                  <div className="space-y-3">
                    <Card className="border-destructive/30 bg-destructive/5">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs flex items-center gap-2 text-destructive">
                          <Rocket className="w-3 h-3" />
                          إنذار صواريخ متقدم
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0 space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-[10px]">منطقة الإطلاق</Label>
                            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["غزة", "لبنان", "اليمن", "إيران", "سوريا", "العراق"].map(r => (
                                  <SelectItem key={r} value={r}>{r}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">الهدف</Label>
                            <Select value={selectedTarget} onValueChange={setSelectedTarget}>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["تل أبيب", "حيفا", "عسقلان", "بئر السبع", "إيلات", "القدس", "أسدود"].map(t => (
                                  <SelectItem key={t} value={t}>{t}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-[10px]">عدد الصواريخ</Label>
                            <Select value={missileCount} onValueChange={setMissileCount}>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["5", "10", "15", "20", "30", "50"].map(n => (
                                  <SelectItem key={n} value={n}>{n} صاروخ</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">التكرار</Label>
                            <Select value={repeatCount} onValueChange={setRepeatCount}>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {["1", "2", "3", "5"].map(n => (
                                  <SelectItem key={n} value={n}>{n} مرات</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button 
                          variant="destructive" 
                          className="w-full h-10 gap-2"
                          onClick={broadcastAdvancedMissile}
                          disabled={loading}
                        >
                          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                          إرسال إنذار صواريخ
                        </Button>
                        
                        {/* Preview */}
                        <div className="p-2 rounded bg-destructive/10 border border-destructive/20 text-[10px]">
                          <p className="font-medium text-destructive mb-1">معاينة الإنذار:</p>
                          <p>من: {selectedRegion} --{'>'} إلى: {selectedTarget}</p>
                          <p>العدد: {missileCount} صاروخ | التكرار: {repeatCount} مرات</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Quick Missile Buttons */}
                    <Card className="border-border/30">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs">إنذارات سريعة</CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { from: "غزة", to: "تل أبيب" },
                            { from: "لبنان", to: "حيفا" },
                            { from: "اليمن", to: "إيلات" },
                            { from: "إيران", to: "القدس" },
                            { from: "سوريا", to: "الجولان" },
                            { from: "العراق", to: "أربيل" },
                          ].map((m, i) => (
                            <Button
                              key={i}
                              variant="outline"
                              size="sm"
                              className="h-8 text-[9px] px-1"
                              onClick={() => {
                                setSelectedRegion(m.from)
                                setSelectedTarget(m.to)
                              }}
                            >
                              {m.from} {"->"} {m.to}
                            </Button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Sirens Sub-Tab */}
                {adminSubTab === "sirens" && (
                  <div className="space-y-3">
                    <Card className="border-chart-3/30 bg-chart-3/5">
                      <CardHeader className="py-2 px-3">
                        <CardTitle className="text-xs flex items-center gap-2 text-chart-3">
                          <Siren className="w-3 h-3" />
                          صفارات الإنذار
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0 space-y-3">
                        <div className="space-y-2">
                          <Label className="text-[10px]">اختر المدن المتأثرة:</Label>
                          <div className="grid grid-cols-3 gap-1">
                            {["عسقلان", "سديروت", "تل أبيب", "حيفا", "أسدود", "بئر السبع", "غلاف غزة", "نهاريا", "كريات شمونة"].map(city => (
                              <Button
                                key={city}
                                variant={selectedCities.includes(city) ? "default" : "outline"}
                                size="sm"
                                className="h-7 text-[9px] px-1"
                                onClick={() => toggleCity(city)}
                              >
                                {city}
                              </Button>
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between p-2 bg-secondary/30 rounded text-xs">
                          <span>المدن المختارة:</span>
                          <Badge variant="outline">{selectedCities.length}</Badge>
                        </div>

                        <Button 
                          className="w-full h-10 gap-2 bg-chart-3 hover:bg-chart-3/80"
                          onClick={broadcastSiren}
                          disabled={loading || selectedCities.length === 0}
                        >
                          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Siren className="w-4 h-4" />}
                          إرسال صفارات إنذار
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* History Sub-Tab */}
                {adminSubTab === "history" && (
                  <Card className="border-border/30">
                    <CardHeader className="py-2 px-3">
                      <CardTitle className="text-xs flex items-center gap-2">
                        <History className="w-3 h-3" />
                        سجل البث (آخر 10)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 pt-0">
                      <ScrollArea className="h-[200px]">
                        {broadcastHistory.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground text-xs">
                            لا يوجد سجل بث بعد
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {broadcastHistory.map((item, i) => (
                              <div key={i} className="flex items-center justify-between p-2 bg-secondary/30 rounded text-xs">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-green-500" />
                                  <span>{item.type}</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <span>{item.users} مستخدم</span>
                                  <span>{item.time}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}

                {/* Error/Success Messages */}
                {error && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs">
                    <XCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}
                {success && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-xs">
                    <CheckCircle className="w-4 h-4" />
                    <span>{success}</span>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
