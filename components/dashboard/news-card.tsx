"use client"

import { useState, useEffect, useCallback } from "react"
import useSWR from "swr"
import { Newspaper, Clock, ExternalLink, TrendingUp, AlertTriangle, RefreshCw, Bomb, Shield, Globe } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"

interface NewsItem {
  id: string
  title: string
  description?: string
  source: string
  url?: string
  publishedAt: string
  category: string
  imageUrl?: string
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

const categoryConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  "عاجل": { color: "bg-red-600 text-white", icon: <AlertTriangle className="w-3 h-3" /> },
  "عسكري": { color: "bg-orange-600 text-white", icon: <Bomb className="w-3 h-3" /> },
  "فلسطين": { color: "bg-green-700 text-white", icon: <Shield className="w-3 h-3" /> },
  "الشام": { color: "bg-blue-600 text-white", icon: <Globe className="w-3 h-3" /> },
  "إيران": { color: "bg-purple-600 text-white", icon: <Globe className="w-3 h-3" /> },
  "الخليج": { color: "bg-amber-600 text-white", icon: <Globe className="w-3 h-3" /> },
  "سياسة": { color: "bg-slate-600 text-white", icon: <Globe className="w-3 h-3" /> },
  "اقتصاد": { color: "bg-emerald-600 text-white", icon: <TrendingUp className="w-3 h-3" /> },
  "رياضة": { color: "bg-cyan-600 text-white", icon: <Globe className="w-3 h-3" /> },
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return "الآن"
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`
  if (diffHours < 24) return `منذ ${diffHours} ساعة`
  return `منذ ${diffDays} يوم`
}

export function NewsCard() {
  const { data, error, isLoading, mutate } = useSWR("/api/news", fetcher, {
    refreshInterval: 5000, // Refresh every 5 seconds for live updates
    revalidateOnFocus: true,
  })

  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const news: NewsItem[] = data?.news || []
  
  const filteredNews = activeCategory 
    ? news.filter(n => n.category === activeCategory)
    : news

  const categories = ["الكل", "عاجل", "عسكري", "فلسطين", "الشام", "إيران", "الخليج", "سياسة", "اقتصاد"]

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    await mutate()
    setTimeout(() => setIsRefreshing(false), 500)
  }, [mutate])

  // Count breaking news
  const breakingCount = news.filter(n => n.category === "عاجل" || n.category === "عسكري").length

  return (
    <Card className="glass-card border-border/50 h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Newspaper className="w-5 h-5 text-primary" />
            <span>الأخبار والتطورات</span>
          </CardTitle>
          <div className="flex items-center gap-2">
            {breakingCount > 0 && (
              <Badge variant="destructive" className="animate-pulse">
                {breakingCount} عاجل
              </Badge>
            )}
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </Button>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-muted-foreground">مباشر</span>
            </div>
          </div>
        </div>
        
        {/* Category filters */}
        <div className="flex gap-1.5 flex-wrap mt-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat === "الكل" ? null : cat)}
              className={`px-2.5 py-1 rounded-full text-xs transition-all ${
                (cat === "الكل" && !activeCategory) || cat === activeCategory
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {cat}
              {cat !== "الكل" && (
                <span className="mr-1 opacity-70">
                  ({news.filter(n => n.category === cat).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Data source indicator */}
        {data?.source && (
          <div className="text-xs text-muted-foreground mt-2">
            المصدر: {data.source === "live" ? "بيانات حية" : "أخبار محدثة"} - 
            آخر تحديث: {data.lastUpdate ? new Date(data.lastUpdate).toLocaleTimeString("ar-SA") : "غير معروف"}
          </div>
        )}
      </CardHeader>
      
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-[350px]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-muted-foreground">جاري تحميل الأخبار...</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-[350px]">
            <div className="text-center text-muted-foreground">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2" />
              <p>حدث خطأ في تحميل الأخبار</p>
              <Button size="sm" variant="outline" onClick={handleRefresh} className="mt-2">
                إعادة المحاولة
              </Button>
            </div>
          </div>
        ) : (
          <ScrollArea className="h-[350px] pr-2">
            <div className="space-y-3">
              {filteredNews.map((item) => {
                const isBreaking = item.category === "عاجل" || item.category === "عسكري"
                const config = categoryConfig[item.category] || categoryConfig["سياسة"]
                
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-lg transition-all cursor-pointer hover:bg-secondary/50 ${
                      isBreaking ? "bg-destructive/10 border border-destructive/30" : "bg-secondary/30"
                    }`}
                    onClick={() => item.url && window.open(item.url, "_blank")}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <Badge 
                            variant="secondary" 
                            className={`text-[10px] px-1.5 py-0 flex items-center gap-1 ${config.color}`}
                          >
                            {config.icon}
                            {item.category}
                          </Badge>
                          {isBreaking && (
                            <Badge variant="destructive" className="text-[10px] px-1.5 py-0 animate-pulse">
                              تحديث عاجل
                            </Badge>
                          )}
                        </div>
                        <h4 className="text-sm font-medium text-foreground leading-relaxed">
                          {item.title}
                        </h4>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTimeAgo(item.publishedAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <ExternalLink className="w-3 h-3" />
                            {item.source}
                          </span>
                        </div>
                      </div>
                      {isBreaking && (
                        <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 animate-pulse" />
                      )}
                    </div>
                  </div>
                )
              })}

              {filteredNews.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Newspaper className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>لا توجد أخبار في هذا التصنيف</p>
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
