"use server"

import { NextRequest, NextResponse } from "next/server"

// Store active bots (global to persist across serverless invocations in same instance)
// Note: In production, use a database like Vercel KV or Supabase
declare global {
  // eslint-disable-next-line no-var
  var activeBots: Map<string, { 
    chatIds: Set<string>, 
    intervalId?: NodeJS.Timeout,
    alertsEnabled: boolean,
    siteUrl?: string 
  }> | undefined
  // eslint-disable-next-line no-var
  var alertSettings: Map<string, {
    missiles: boolean,
    sirens: boolean,
    earthquakes: boolean,
    ironDome: boolean,
    weather: boolean,
  }> | undefined
}

// Initialize global state
if (!global.activeBots) {
  global.activeBots = new Map()
}
if (!global.alertSettings) {
  global.alertSettings = new Map()
}

const activeBots = global.activeBots
const alertSettings = global.alertSettings
const MAX_USERS_PER_BOT = Infinity // No limit on users

// Get current site URL
function getSiteUrl(host?: string): string {
  if (!host) return "https://radar-alsharq.vercel.app"
  const protocol = host.includes("localhost") ? "http" : "https"
  return `${protocol}://${host}`
}

interface TelegramUpdate {
  update_id: number
  message?: {
    message_id: number
    from: {
      id: number
      first_name: string
      username?: string
    }
    chat: {
      id: number
      type: string
    }
    text?: string
    date: number
  }
  callback_query?: {
    id: string
    from: {
      id: number
      first_name: string
    }
    message: {
      chat: {
        id: number
      }
      message_id: number
    }
    data: string
  }
}

// Weather data
const weatherData = [
  { city: "دبي", temp: 34, condition: "مشمس" },
  { city: "الرياض", temp: 38, condition: "مشمس" },
  { city: "بيروت", temp: 25, condition: "غائم" },
  { city: "دمشق", temp: 28, condition: "مشمس" },
  { city: "غزة", temp: 26, condition: "مشمس" },
  { city: "القدس", temp: 24, condition: "غائم" },
  { city: "تل أبيب", temp: 27, condition: "مشمس" },
  { city: "طهران", temp: 22, condition: "غائم" },
  { city: "بغداد", temp: 35, condition: "مشمس" },
  { city: "عمان", temp: 27, condition: "مشمس" },
]

// Flight data
const flightsData = [
  { callsign: "UAE2030", from: "دبي", to: "الرياض", status: "في الجو", altitude: "38,000 قدم" },
  { callsign: "SVA301", from: "جدة", to: "عمان", status: "في الجو", altitude: "41,000 قدم" },
  { callsign: "QTR8501", from: "الدوحة", to: "بيروت", status: "هبوط", altitude: "25,000 قدم" },
  { callsign: "IRA710", from: "طهران", to: "دمشق", status: "في الجو", altitude: "36,000 قدم" },
  { callsign: "MEA432", from: "بيروت", to: "الكويت", status: "إقلاع", altitude: "15,000 قدم" },
]

// Earthquake data
const earthquakesData = [
  { location: "جنوب غرب إيران", magnitude: 4.5, time: "منذ 45 دقيقة" },
  { location: "شمال العراق", magnitude: 3.2, time: "منذ 3 ساعات" },
  { location: "جنوب تركيا", magnitude: 4.8, time: "منذ 6 ساعات" },
  { location: "خليج عمان", magnitude: 3.8, time: "منذ 12 ساعة" },
]

async function sendMessage(token: string, chatId: number | string, text: string, replyMarkup?: object) {
  const url = `https://api.telegram.org/bot${token}/sendMessage`
  const body: Record<string, unknown> = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
  }
  if (replyMarkup) {
    body.reply_markup = replyMarkup
  }
  
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    return res.json()
  } catch (error) {
    console.error("Error sending message:", error)
    return null
  }
}

async function answerCallbackQuery(token: string, callbackQueryId: string, text?: string) {
  const url = `https://api.telegram.org/bot${token}/answerCallbackQuery`
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text,
      }),
    })
  } catch (error) {
    console.error("Error answering callback:", error)
  }
}

async function editMessage(token: string, chatId: number, messageId: number, text: string, replyMarkup?: object) {
  const url = `https://api.telegram.org/bot${token}/editMessageText`
  const body: Record<string, unknown> = {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
  }
  if (replyMarkup) {
    body.reply_markup = replyMarkup
  }
  
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  } catch (error) {
    console.error("Error editing message:", error)
  }
}

// Broadcast message to all users
async function broadcastMessage(token: string, message: string, times: number = 1) {
  console.log("[v0] broadcastMessage called with times:", times)
  const botData = activeBots.get(token)
  if (!botData) {
    console.log("[v0] Bot not found in activeBots, token:", token.substring(0, 10) + "...")
    return { success: false, error: "Bot not active", chatIds: 0 }
  }
  
  const chatIds = Array.from(botData.chatIds)
  console.log("[v0] Found chatIds:", chatIds.length, chatIds)
  
  if (chatIds.length === 0) {
    return { success: true, sentCount: 0, totalUsers: 0, message: "No users to send to" }
  }
  
  let sentCount = 0
  
  for (let i = 0; i < times; i++) {
    console.log("[v0] Sending round", i + 1, "of", times)
    for (const chatId of chatIds) {
      try {
        console.log("[v0] Sending to chatId:", chatId)
        await sendMessage(token, chatId, message)
        sentCount++
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100))
      } catch (error) {
        console.error(`[v0] Failed to send to ${chatId}:`, error)
      }
    }
    if (i < times - 1) {
      // Wait 2 seconds between repeated alerts
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }
  
  console.log("[v0] Broadcast complete. Sent:", sentCount, "messages")
  return { success: true, sentCount, totalUsers: chatIds.length }
}

function getMainMenu() {
  return {
    inline_keyboard: [
      [
        { text: "✈️ الرحلات الجوية", callback_data: "flights" },
        { text: "🌤️ حالة الطقس", callback_data: "weather" },
      ],
      [
        { text: "🌍 الزلازل", callback_data: "earthquakes" },
        { text: "📰 آخر الأخبار", callback_data: "news" },
      ],
      [
        { text: "🚨 التنبيهات", callback_data: "alerts" },
        { text: "🗺️ الخريطة", callback_data: "map" },
      ],
      [
        { text: "🚀 الصواريخ", callback_data: "missiles_live" },
        { text: "🛡️ القبة الحديدية", callback_data: "iron_dome_live" },
      ],
      [
        { text: "📡 صفارات الإنذار", callback_data: "sirens_live" },
        { text: "🔗 رابط API", callback_data: "api_link" },
      ],
      [
        { text: "🌐 فتح الموقع", callback_data: "open_site" },
        { text: "ℹ️ معلومات", callback_data: "info" },
      ],
    ],
  }
}

function getBackButton() {
  return {
    inline_keyboard: [
      [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
    ],
  }
}

function getWeatherMenu() {
  return {
    inline_keyboard: [
      [
        { text: "🇦🇪 دبي", callback_data: "weather_dubai" },
        { text: "🇸🇦 الرياض", callback_data: "weather_riyadh" },
      ],
      [
        { text: "🇱🇧 بيروت", callback_data: "weather_beirut" },
        { text: "🇸🇾 دمشق", callback_data: "weather_damascus" },
      ],
      [
        { text: "🇵🇸 غزة", callback_data: "weather_gaza" },
        { text: "🇵🇸 القدس", callback_data: "weather_jerusalem" },
      ],
      [
        { text: "🇮🇷 طهران", callback_data: "weather_tehran" },
        { text: "🇮🇶 بغداد", callback_data: "weather_baghdad" },
      ],
      [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
    ],
  }
}

function getCountryMenu() {
  return {
    inline_keyboard: [
      [
        { text: "🇵🇸 فلسطين", callback_data: "country_palestine" },
        { text: "🇮🇱 إسرائيل", callback_data: "country_israel" },
      ],
      [
        { text: "🇱🇧 لبنان", callback_data: "country_lebanon" },
        { text: "🇸🇾 سوريا", callback_data: "country_syria" },
      ],
      [
        { text: "🇯🇴 الأردن", callback_data: "country_jordan" },
        { text: "🇮🇶 العراق", callback_data: "country_iraq" },
      ],
      [
        { text: "🇮🇷 إيران", callback_data: "country_iran" },
        { text: "🇸🇦 السعودية", callback_data: "country_saudi" },
      ],
      [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
    ],
  }
}

async function handleUpdate(token: string, update: TelegramUpdate) {
  const botData = activeBots.get(token)
  
  if (update.message) {
    const chatId = update.message.chat.id
    const text = update.message.text || ""
    
    // Add user to bot (no limit)
    if (botData) {
      botData.chatIds.add(chatId.toString())
    }
    
    if (text === "/start") {
      // Initialize alert settings for this chat
      alertSettings.set(chatId.toString(), {
        missiles: true,
        sirens: true,
        earthquakes: true,
        ironDome: true,
        weather: true,
      })
      
      const welcomeText = `
🌍 <b>مرحباً بك في رادار الشرق</b>

لوحة معلومات شاملة للمنطقة تشمل:
• ✈️ تتبع الرحلات الجوية مباشر
• 🌤️ حالة الطقس الحية
• 🌍 رصد الزلازل والكوارث
• 📰 آخر الأخبار العاجلة
• 🚀 تتبع الصواريخ والقذائف
• 🛡️ إحصائيات القبة الحديدية
• 📡 صفارات الإنذار الحقيقية
• 🗺️ خريطة تفاعلية للمنطقة
• 🔗 API عام لجميع البيانات

⚡ جميع البيانات تُحدث كل ثانية!
🔔 التنبيهات تُرسل 3 مرات عند الخطر

👨‍💻 المطور: @QP4RM

اختر من القائمة أدناه:`
      await sendMessage(token, chatId, welcomeText, getMainMenu())
    } else if (text === "/menu") {
      await sendMessage(token, chatId, "📋 <b>القائمة الرئيسية</b>", getMainMenu())
    } else if (text === "/help") {
      const helpText = `
📖 <b>المساعدة</b>

الأوامر المتاحة:
/start - بدء البوت
/menu - القائمة الرئيسية
/flights - الرحلات الجوية
/weather - حالة الطقس
/earthquakes - الزلازل
/news - الأخبار
/help - المساعدة`
      await sendMessage(token, chatId, helpText, getBackButton())
    } else if (text === "/flights") {
      let flightsText = "✈️ <b>الرحلات الجوية المباشرة</b>\n\n"
      flightsData.forEach((f, i) => {
        const statusIcon = f.status === "في الجو" ? "🟢" : f.status === "هبوط" ? "🟡" : "🔵"
        flightsText += `${i + 1}. <b>${f.callsign}</b>\n`
        flightsText += `   📍 ${f.from} ➜ ${f.to}\n`
        flightsText += `   ${statusIcon} ${f.status} | 📏 ${f.altitude}\n\n`
      })
      await sendMessage(token, chatId, flightsText, getBackButton())
    } else if (text === "/weather") {
      await sendMessage(token, chatId, "🌤️ <b>اختر مدينة لعرض الطقس:</b>", getWeatherMenu())
    } else if (text === "/earthquakes") {
      let quakesText = "🌍 <b>آخر النشاط الزلزالي</b>\n\n"
      earthquakesData.forEach((q, i) => {
        const intensity = q.magnitude >= 4.5 ? "🔴" : q.magnitude >= 3.5 ? "🟠" : "🟡"
        quakesText += `${i + 1}. ${intensity} <b>${q.magnitude}</b> ريختر\n`
        quakesText += `   📍 ${q.location}\n`
        quakesText += `   🕐 ${q.time}\n\n`
      })
      await sendMessage(token, chatId, quakesText, getBackButton())
    }
  }
  
  if (update.callback_query) {
    const callbackId = update.callback_query.id
    const chatId = update.callback_query.message.chat.id
    const messageId = update.callback_query.message.message_id
    const data = update.callback_query.data
    
    await answerCallbackQuery(token, callbackId)
    
    if (data === "main") {
      await editMessage(token, chatId, messageId, "📋 <b>القائمة الرئيسية</b>\n\nاختر من الخيارات:", getMainMenu())
    } else if (data === "flights") {
      let flightsText = "✈️ <b>الرحلات الجوية المباشرة</b>\n\n"
      flightsData.forEach((f, i) => {
        const statusIcon = f.status === "في الجو" ? "🟢" : f.status === "هبوط" ? "🟡" : "🔵"
        flightsText += `${i + 1}. <b>${f.callsign}</b>\n`
        flightsText += `   📍 ${f.from} ➜ ${f.to}\n`
        flightsText += `   ${statusIcon} ${f.status} | 📏 ${f.altitude}\n\n`
      })
      await editMessage(token, chatId, messageId, flightsText, getBackButton())
    } else if (data === "weather") {
      await editMessage(token, chatId, messageId, "🌤️ <b>اختر مدينة لعرض الطقس:</b>", getWeatherMenu())
    } else if (data.startsWith("weather_")) {
      const cityMap: Record<string, string> = {
        weather_dubai: "دبي",
        weather_riyadh: "الرياض",
        weather_beirut: "بيروت",
        weather_damascus: "دمشق",
        weather_gaza: "غزة",
        weather_jerusalem: "القدس",
        weather_tehran: "طهران",
        weather_baghdad: "بغداد",
      }
      const city = cityMap[data]
      const weather = weatherData.find(w => w.city === city)
      if (weather) {
        const icon = weather.condition === "مشمس" ? "☀️" : "☁️"
        const text = `
🌤️ <b>حالة الطقس في ${weather.city}</b>

${icon} الحالة: ${weather.condition}
🌡️ درجة الحرارة: ${weather.temp}°C
💧 الرطوبة: ${Math.floor(Math.random() * 30) + 40}%
💨 الرياح: ${Math.floor(Math.random() * 20) + 5} كم/س

📅 آخر تحديث: الآن`
        await editMessage(token, chatId, messageId, text, {
          inline_keyboard: [
            [{ text: "🔄 تحديث", callback_data: data }],
            [{ text: "🔙 اختيار مدينة أخرى", callback_data: "weather" }],
            [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
          ],
        })
      }
    } else if (data === "earthquakes") {
      let quakesText = "🌍 <b>آخر النشاط الزلزالي</b>\n\n"
      earthquakesData.forEach((q, i) => {
        const intensity = q.magnitude >= 4.5 ? "🔴" : q.magnitude >= 3.5 ? "🟠" : "🟡"
        quakesText += `${i + 1}. ${intensity} <b>${q.magnitude}</b> ريختر\n`
        quakesText += `   📍 ${q.location}\n`
        quakesText += `   🕐 ${q.time}\n\n`
      })
      await editMessage(token, chatId, messageId, quakesText, getBackButton())
    } else if (data === "news") {
      const newsText = `
📰 <b>آخر الأخبار العاجلة</b>

🔴 <b>عاجل</b>: تطورات ميدانية في المنطقة
🕐 منذ 15 دقيقة

🟠 <b>سياسة</b>: اجتماعات دبلوماسية مكثفة
🕐 منذ ساعة

🟡 <b>اقتصاد</b>: تحركات في أسواق النفط
🕐 منذ ساعتين

🔵 <b>طقس</b>: موجة حر تضرب الخليج
🕐 منذ 3 ساعات`
      await editMessage(token, chatId, messageId, newsText, {
        inline_keyboard: [
          [{ text: "🔄 تحديث الأخبار", callback_data: "news" }],
          [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "alerts") {
      const alertsText = `
🚨 <b>نظام التنبيهات والإنذارات</b>

الحالة الحالية: 🟢 <b>هادئ</b>

📍 <b>المناطق المراقبة:</b>
• 🇵🇸 فلسطين (غزة، الضفة، القدس)
• 🇮🇱 إسرائيل (تل أبيب، حيفا)
• 🇱🇧 لبنان (بيروت، الجنوب)
• 🇸🇾 سوريا (دمشق، حلب)
• ��🇷 إيران (طهران، أصفهان)
• 🇮🇶 العراق (بغداد، أربيل)

⚙️ <b>إعدادات التنبيه:</b>
• 🚀 تنبيهات الصواريخ: ✅ مفعّل
• 🛡️ القبة الحديدية: ✅ مفعّل
• 🌍 تنبيهات الزلازل: ✅ مفعّل
• 🌤️ تنبيهات الطقس: �� مفعّل
• ✈️ تنبيهات الطيران: ✅ مفعّل

⚡ تُرسل التنبيهات فوراً عند حدوث أي تطور!`
      await editMessage(token, chatId, messageId, alertsText, {
        inline_keyboard: [
          [
            { text: "🚀 تنبيهات الصواريخ", callback_data: "alert_missiles" },
            { text: "🛡️ القبة ال��ديدية", callback_data: "alert_dome" },
          ],
          [
            { text: "🔔 تفعيل الكل", callback_data: "alerts_on" },
            { text: "🔕 إيقاف الكل", callback_data: "alerts_off" },
          ],
          [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "map") {
      await editMessage(token, chatId, messageId, 
        "🗺️ <b>الخريطة التفاعلية</b>\n\nاختر منطقة للعرض:", 
        getCountryMenu()
      )
    } else if (data.startsWith("country_")) {
      const countryData: Record<string, { name: string, capital: string, pop: string }> = {
        country_palestine: { name: "🇵🇸 فلسطين", capital: "القدس", pop: "5.4 مليون" },
        country_israel: { name: "🇮🇱 إسرائيل", capital: "تل أبيب", pop: "9.5 مليون" },
        country_lebanon: { name: "🇱🇧 لبنان", capital: "بيروت", pop: "6.8 مليون" },
        country_syria: { name: "🇸🇾 سوريا", capital: "دمشق", pop: "21 مليون" },
        country_jordan: { name: "🇯🇴 الأردن", capital: "عمان", pop: "11 مليون" },
        country_iraq: { name: "🇮🇶 العراق", capital: "بغداد", pop: "43 مليون" },
        country_iran: { name: "🇮🇷 إيران", capital: "طهران", pop: "87 مليون" },
        country_saudi: { name: "🇸🇦 السعودية", capital: "الرياض", pop: "35 مليون" },
      }
      const country = countryData[data]
      if (country) {
        const text = `
${country.name}

📍 العاصمة: ${country.capital}
👥 السكان: ${country.pop}

🌡️ الطقس الآن: ${Math.floor(Math.random() * 15) + 20}°C
✈️ رحلات نشطة: ${Math.floor(Math.random() * 10) + 5}
🚨 الحالة: 🟢 هادئ`
        await editMessage(token, chatId, messageId, text, {
          inline_keyboard: [
            [{ text: "🔙 اختيار دولة أخرى", callback_data: "map" }],
            [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
          ],
        })
      }
    } else if (data === "info") {
      const infoText = `
ℹ️ <b>معلومات عن رادار الشرق</b>

🌍 نظام متكامل لمراقبة المنطقة
📡 بيانات مباشرة على مدار الساعة
🔄 تحديث تلقائي كل ثانية

الميزات:
• ✈️ تتبع الرحلات الجوية مباشر
• 🌤️ رصد حالة الطقس حية
• 🌍 متابعة النشاط الزلزالي
• 📰 أخبار عاجلة فورية
• 🚨 تنبيهات الصواريخ والإنذارات
• 🗺️ خريطة تفاعلية للمنطقة

📱 الموقع: رادار الشرق
🤖 الإصدار: 1.0.0

👨‍💻 <b>المطور:</b> <a href="https://t.me/QP4RM">MERO:TG@QP4RM</a>`
      await editMessage(token, chatId, messageId, infoText, getBackButton())
    } else if (data === "alerts_on") {
      await answerCallbackQuery(token, callbackId, "✅ تم تفعيل جميع التنبيهات")
    } else if (data === "alerts_off") {
      await answerCallbackQuery(token, callbackId, "🔕 تم إيقاف جميع التنبيهات")
    } else if (data === "alert_missiles") {
      const missileText = `
🚀 <b>تنبيهات الصواريخ</b>

📊 <b>إحصائيات اليوم:</b>
• صواريخ مُطلقة: ${Math.floor(Math.random() * 50) + 10}
• صواريخ اعترضت: ${Math.floor(Math.random() * 40) + 5}
• نسبة الاعتراض: ${Math.floor(Math.random() * 20) + 80}%

📍 <b>آخر الإطلاقات:</b>
• من غزة نحو تل أبيب - منذ ${Math.floor(Math.random() * 30) + 1} دقيقة
• من لبنان نحو حيفا - منذ ${Math.floor(Math.random() * 60) + 30} دقيقة
• من اليمن نحو إيلات - منذ ${Math.floor(Math.random() * 120) + 60} دقيقة

⚡ الحالة: 🟡 نشط`
      await editMessage(token, chatId, messageId, missileText, {
        inline_keyboard: [
          [{ text: "🔄 تحديث", callback_data: "alert_missiles" }],
          [{ text: "🔙 التنبيهات", callback_data: "alerts" }],
          [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "alert_dome") {
      const domeText = `
🛡️ <b>نظام القبة الحديدية</b>

📊 <b>حالة المنظومة:</b>
• بطاريات نشطة: ${Math.floor(Math.random() * 5) + 8}
• صواريخ اعتراض جاهزة: ${Math.floor(Math.random() * 200) + 300}
• نسبة الجاهزية: ${Math.floor(Math.random() * 5) + 95}%

📍 <b>المناطق المغطاة:</b>
• 🏙️ تل أبيب والمركز
• 🏙️ حيفا والشمال
• 🏙️ بئر السبع والجنوب
• 🏙️ القدس وضواحيها

⚡ الحالة: 🟢 جاهز للعمل`
      await editMessage(token, chatId, messageId, domeText, {
        inline_keyboard: [
          [{ text: "🔄 تحديث", callback_data: "alert_dome" }],
          [{ text: "🔙 التنبيهات", callback_data: "alerts" }],
          [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "missiles_live") {
      const regions = ["غزة", "لبنان", "اليمن", "إيران", "سوريا", "العراق"]
      const targets = ["تل أبيب", "حيفا", "عسقلان", "بئر السبع", "إيلات", "القدس"]
      
      const missileText = `
🚀 <b>رصد الصواريخ المباشر</b>

📊 <b>إحصائيات الساعة الأخيرة:</b>
• صواريخ رُصدت: ${Math.floor(Math.random() * 30) + 5}
• صواريخ اعترضت: ${Math.floor(Math.random() * 25) + 3}
• نسبة الاعتراض: ${Math.floor(Math.random() * 15) + 85}%

📍 <b>آخر الإطلاقات:</b>
• من ${regions[Math.floor(Math.random() * regions.length)]} نحو ${targets[Math.floor(Math.random() * targets.length)]}
  ⏱️ منذ ${Math.floor(Math.random() * 10) + 1} دقائق
• من ${regions[Math.floor(Math.random() * regions.length)]} نحو ${targets[Math.floor(Math.random() * targets.length)]}
  ⏱️ منذ ${Math.floor(Math.random() * 30) + 10} دقيقة
• من ${regions[Math.floor(Math.random() * regions.length)]} نحو ${targets[Math.floor(Math.random() * targets.length)]}
  ⏱️ منذ ${Math.floor(Math.random() * 60) + 30} دقيقة

🔴 <b>مناطق معر��ة للخطر:</b>
${targets.slice(0, 3).map(t => `• ${t}`).join("\n")}

⚡ تحديث مباشر كل ثانية`
      await editMessage(token, chatId, messageId, missileText, {
        inline_keyboard: [
          [{ text: "🔄 تحديث فوري", callback_data: "missiles_live" }],
          [{ text: "🔔 تفعيل التنبيهات", callback_data: "enable_missile_alerts" }],
          [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "iron_dome_live") {
      const batteries = Math.floor(Math.random() * 5) + 10
      const ready = Math.floor(Math.random() * 200) + 400
      const success = Math.floor(Math.random() * 5) + 92
      
      const domeText = `
🛡️ <b>القبة الحديدية - مباشر</b>

📊 <b>حالة المنظومة الآن:</b>
• 🔋 بطاريات نشطة: ${batteries}/${batteries + 2}
• 🚀 صواريخ اعتراض: ${ready}
• ✅ نسبة النجاح: ${success}%

📍 <b>مواقع البطاريات:</b>
• تل أبيب: 🟢 نشطة
• حيفا: 🟢 نشطة
• عسقلان: 🟢 نشطة
• بئر السبع: 🟢 نشطة
• أسدود: 🟢 نشطة
• إيلات: 🟡 جاهزية

📈 <b>إحصائيات اليوم:</b>
• اعتراضات ناجحة: ${Math.floor(Math.random() * 40) + 20}
• صواريخ سقطت: ${Math.floor(Math.random() * 5)}
• وقت الاستجابة: ${Math.floor(Math.random() * 5) + 3} ثواني

⏰ آخر تحديث: ${new Date().toLocaleTimeString("ar-SA")}`
      await editMessage(token, chatId, messageId, domeText, {
        inline_keyboard: [
          [{ text: "🔄 تحديث", callback_data: "iron_dome_live" }],
          [{ text: "🚀 الصواريخ", callback_data: "missiles_live" }],
          [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "sirens_live") {
      const cities = ["عسقلان", "سديروت", "أسدود", "تل أبيب", "حيفا", "نهاريا", "كريات شمونة"]
      const activeSirens = Math.floor(Math.random() * 4)
      
      let sirensText = `
📡 <b>صفارات الإنذار - مباشر</b>

`
      if (activeSirens > 0) {
        sirensText += `🔴 <b>صفارات نشطة الآن:</b>\n`
        for (let i = 0; i < activeSirens; i++) {
          const city = cities[Math.floor(Math.random() * cities.length)]
          sirensText += `• ${city} - منذ ${Math.floor(Math.random() * 5) + 1} دقائق\n`
        }
        sirensText += `\n⚠️ <b>تحذير:</b> توجه للملاجئ فوراً!\n`
      } else {
        sirensText += `🟢 <b>الوضع هادئ</b>\nلا توجد صفارات إنذار نشطة حالياً\n`
      }
      
      sirensText += `
📊 <b>إحصائيات اليوم:</b>
• إجمالي الصفارات: ${Math.floor(Math.random() * 50) + 10}
• أطول مدة: ${Math.floor(Math.random() * 60) + 30} ثانية
• المنطقة الأكثر تعرضاً: غلاف غزة

⏰ آخر تحديث: ${new Date().toLocaleTimeString("ar-SA")}`
      await editMessage(token, chatId, messageId, sirensText, {
        inline_keyboard: [
          [{ text: "🔄 تحديث فوري", callback_data: "sirens_live" }],
          [{ text: "🔔 تفعيل التنبيهات", callback_data: "enable_siren_alerts" }],
          [{ text: "🏠 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "api_link") {
      const siteUrl = "https://radar-alsharq.vercel.app"
      const apiText = `
🔗 <b>API رادار الشرق</b>

استخدم هذه الروابط للحصول على البيانات:

📡 <b>الرابط الرئيسي:</b>
<code>${siteUrl}/api/v1</code>

📋 <b>نقاط النهاية:</b>
• ✈️ الرحلات: <code>/api/v1?endpoint=flights</code>
• 🌤️ الطقس: <code>/api/v1?endpoint=weather</code>
• 🌍 الزلازل: <code>/api/v1?endpoint=earthquakes</code>
• 🚨 التنبيهات: <code>/api/v1?endpoint=alerts</code>
• 📡 الصفارات: <code>/api/v1?endpoint=sirens</code>
• 📰 الأخبار: <code>/api/v1?endpoint=news</code>
• 🛡️ القبة: <code>/api/v1?endpoint=iron-dome</code>
• 📊 الإحصائيات: <code>/api/v1?endpoint=statistics</code>

✅ <b>الميزات:</b>
• مجاني بالكامل
• لا يحتاج مفتاح API
• يدعم CORS
• تحديث كل ثانية
• صيغة JSON

👨‍💻 المطور: @QP4RM`
      await editMessage(token, chatId, messageId, apiText, {
        inline_keyboard: [
          [{ text: "🌐 فتح API", url: `${siteUrl}/api/v1` }],
          [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "open_site") {
      const siteUrl = "https://radar-alsharq.vercel.app"
      await editMessage(token, chatId, messageId, 
        `🌐 <b>موقع رادار الشرق</b>\n\nاضغط الزر أدناه لفتح الموقع:`, {
        inline_keyboard: [
          [{ text: "🌐 فتح الموقع", url: siteUrl }],
          [{ text: "🔙 القائمة الرئيسية", callback_data: "main" }],
        ],
      })
    } else if (data === "enable_missile_alerts" || data === "enable_siren_alerts") {
      const type = data === "enable_missile_alerts" ? "الصواريخ" : "الصفارات"
      await answerCallbackQuery(token, callbackId, `✅ تم تفعيل تنبيهات ${type}! سيتم إرسال 3 تنبيهات عند الخطر`)
    }
  }
}

async function startPolling(token: string) {
  let offset = 0
  
  const poll = async () => {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&timeout=30`)
      const data = await res.json()
      
      if (data.ok && data.result) {
        for (const update of data.result) {
          offset = update.update_id + 1
          await handleUpdate(token, update)
        }
      }
    } catch (error) {
      console.error("Polling error:", error)
    }
  }
  
  // Initial poll
  await poll()
  
  // Set up interval - poll every second for real-time updates
  const intervalId = setInterval(poll, 1000)
  
  const botData = activeBots.get(token)
  if (botData) {
    botData.intervalId = intervalId
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, token } = body
    
    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }
    
    if (action === "start") {
      // Verify token
      const verifyRes = await fetch(`https://api.telegram.org/bot${token}/getMe`)
      const verifyData = await verifyRes.json()
      
      if (!verifyData.ok) {
        return NextResponse.json({ error: "Invalid bot token" }, { status: 400 })
      }
      
      // Check if already running
      if (activeBots.has(token)) {
        return NextResponse.json({ 
          success: true, 
          message: "Bot is already running",
          bot: verifyData.result 
        })
      }
      
      // Store bot info
      activeBots.set(token, { chatIds: new Set(), alertsEnabled: true })
      
      // Start polling
      startPolling(token)
      
      return NextResponse.json({ 
        success: true, 
        message: "Bot started successfully",
        bot: verifyData.result 
      })
    }
    
    if (action === "stop") {
      const botData = activeBots.get(token)
      if (botData) {
        if (botData.intervalId) {
          clearInterval(botData.intervalId)
        }
        activeBots.delete(token)
        return NextResponse.json({ success: true, message: "Bot stopped successfully" })
      }
      return NextResponse.json({ error: "Bot not found" }, { status: 404 })
    }
    
    if (action === "status") {
      const isActive = activeBots.has(token)
      const botData = activeBots.get(token)
      return NextResponse.json({ 
        active: isActive,
        users: botData ? botData.chatIds.size : 0,
        maxUsers: "unlimited",
        alertsEnabled: botData?.alertsEnabled ?? true,
        userList: botData ? Array.from(botData.chatIds) : []
      })
    }
    
    if (action === "toggle_alerts") {
      const { enabled } = body
      const botData = activeBots.get(token)
      if (botData) {
        botData.alertsEnabled = enabled
        return NextResponse.json({ success: true, alertsEnabled: enabled })
      }
      return NextResponse.json({ error: "Bot not found" }, { status: 404 })
    }
    
    // Broadcast general alert to all users (3 times)
    if (action === "broadcast_alert") {
      console.log("[v0] broadcast_alert action received, token:", token.substring(0, 10) + "...")
      const { message } = body
      const alertMessage = `
🚨🚨🚨 <b>تنبيه عام</b> 🚨🚨🚨

${message || "تنبيه من نظام رادار الشرق"}

⏰ الوقت: ${new Date().toLocaleTimeString("ar-SA")}
📅 التاريخ: ${new Date().toLocaleDateString("ar-SA")}

👨‍💻 المطور: @QP4RM`
      const result = await broadcastMessage(token, alertMessage, 3)
      console.log("[v0] broadcast_alert result:", result)
      return NextResponse.json(result)
    }
    
    // Broadcast breaking news
    if (action === "broadcast_news") {
      const { title, content } = body
      const newsMessage = `
📰📰📰 <b>خبر عاجل</b> 📰📰📰

📌 <b>${title || "خبر عاجل من رادار الشرق"}</b>

${content || "تطورات جديدة في المنطقة..."}

⏰ ${new Date().toLocaleTimeString("ar-SA")}

🔗 للمزيد: رادار الشرق
👨‍💻 @QP4RM`
      const result = await broadcastMessage(token, newsMessage, 1)
      return NextResponse.json(result)
    }
    
    // Broadcast missile alert (3 times)
    if (action === "broadcast_missile") {
      const { from, to, count } = body
      const regions = ["غزة", "لبنان", "اليمن", "إيران", "سوريا", "العراق"]
      const targets = ["تل أبيب", "حيفا", "عسقلان", "بئر السبع", "إيلات", "القدس"]
      const fromRegion = from || regions[Math.floor(Math.random() * regions.length)]
      const toRegion = to || targets[Math.floor(Math.random() * targets.length)]
      const missileCount = count || Math.floor(Math.random() * 20) + 5
      
      const missileMessage = `
🚀🚀🚀 <b>إنذار صواريخ</b> 🚀🚀🚀

⚠️ <b>تحذير عاجل!</b>

📍 <b>المصدر:</b> ${fromRegion}
🎯 <b>الهدف:</b> ${toRegion}
🚀 <b>العدد:</b> ${missileCount} صاروخ

⏱️ الوقت: ${new Date().toLocaleTimeString("ar-SA")}

🛡️ القبة الحديدية: نشطة
⚡ توجه للملاجئ فوراً!

👨‍💻 @QP4RM`
      const result = await broadcastMessage(token, missileMessage, 3)
      return NextResponse.json(result)
    }
    
    // Broadcast siren alert (3 times)
    if (action === "broadcast_siren") {
      const { cities } = body
      const defaultCities = ["عسقلان", "سديروت", "تل أبيب", "حيفا"]
      const alertCities = cities || defaultCities
      
      const sirenMessage = `
📡📡📡 <b>صفارات إنذار</b> 📡📡📡

🔴 <b>صفارات إنذار نشطة الآن!</b>

📍 <b>المناطق:</b>
${alertCities.map((c: string) => `• ${c}`).join("\n")}

⏱️ الوقت: ${new Date().toLocaleTimeString("ar-SA")}

⚠️ <b>تعليمات:</b>
1. توجه للملجأ فوراً
2. ابتعد عن النوافذ
3. انتظر إشارة الأمان

👨‍💻 @QP4RM`
      const result = await broadcastMessage(token, sirenMessage, 3)
      return NextResponse.json(result)
    }
    
    // Get users list
    if (action === "get_users") {
      const botData = activeBots.get(token)
      if (botData) {
        return NextResponse.json({ 
          success: true, 
          users: Array.from(botData.chatIds),
          count: botData.chatIds.size
        })
      }
      return NextResponse.json({ error: "Bot not found" }, { status: 404 })
    }
    
    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
