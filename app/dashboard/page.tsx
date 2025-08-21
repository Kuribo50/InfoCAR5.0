"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Mail, TrendingUp, ArrowRight, Plus, Calendar, Users, FileText, Activity } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { AppSidebar } from "@/components/app-sidebar"
import { NewsCarousel } from "@/components/news-carousel"
import { NotificationsDropdown } from "@/components/notifications-dropdown"
import { UserDropdown } from "@/components/user-dropdown"
import { NewsCardWithInteractions } from "@/components/news-card-with-interactions"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

export default function DashboardPage() {
  const [news, setNews] = useState([])
  const [users, setUsers] = useState([])
  const [events, setEvents] = useState([])
  const [notifications, setNotifications] = useState([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    todayEvents: 0,
    activeNews: 0,
    activePrograms: 0,
  })

  // Mock user data
  const currentUser = {
    name: "Dr. María González",
    email: "maria.gonzalez@cesfam.cl",
    role: "Administrador",
    avatar: "/placeholder.svg?height=36&width=36",
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch news with author information
      const { data: newsData } = await supabase
        .from("news")
        .select(`
          *,
          users!news_author_id_fkey(name)
        `)
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(10)

      // Fetch users for birthdays
      const { data: usersData } = await supabase.from("users").select("*").eq("is_active", true)

      // Fetch today's events
      const today = new Date().toISOString().split("T")[0]
      const { data: eventsData } = await supabase
        .from("events")
        .select(`
          *,
          users!events_created_by_fkey(name),
          event_attendees(count)
        `)
        .gte("event_date", today)
        .order("event_date", { ascending: true })
        .limit(10)

      // Mock notifications
      const mockNotifications = [
        {
          id: "1",
          title: "Nueva noticia publicada",
          message: "Dr. María González ha publicado una nueva noticia sobre protocolos cardiovasculares",
          type: "news",
          read: false,
          created_at: new Date().toISOString(),
          action_url: "/news",
        },
        {
          id: "2",
          title: "Evento próximo",
          message: "Reunión del equipo cardiovascular programada para mañana a las 9:00 AM",
          type: "event",
          read: false,
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          action_url: "/events",
        },
        {
          id: "3",
          title: "Nuevo miembro en programa",
          message: "Se ha agregado un nuevo miembro al Programa de Diabetes",
          type: "program",
          read: true,
          created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          action_url: "/programs",
        },
      ]

      // Calculate stats
      const totalUsers = usersData?.length || 0
      const todayEvents =
        eventsData?.filter((event) => new Date(event.event_date).toDateString() === new Date().toDateString()).length ||
        0
      const activeNews = newsData?.length || 0

      setNews(
        newsData?.map((item) => ({
          ...item,
          author: item.users?.name || "Autor desconocido",
          time: formatTimeAgo(item.created_at),
          likes_count: Math.floor(Math.random() * 50),
          comments_count: Math.floor(Math.random() * 20),
          user_liked: Math.random() > 0.5,
        })) || [],
      )

      setUsers(usersData || [])
      setEvents(eventsData || [])
      setNotifications(mockNotifications)
      setStats({
        totalUsers,
        todayEvents,
        activeNews,
        activePrograms: 4, // Mock data
      })
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Hace unos minutos"
    if (diffInHours < 24) return `Hace ${diffInHours} horas`
    return `Hace ${Math.floor(diffInHours / 24)} días`
  }

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)))
  }

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })))
  }

  const handleLike = (newsId: string) => {
    setNews((prev) =>
      prev.map((item) =>
        item.id === newsId
          ? {
              ...item,
              user_liked: !item.user_liked,
              likes_count: item.user_liked ? item.likes_count - 1 : item.likes_count + 1,
            }
          : item,
      ),
    )
  }

  const handleComment = (newsId: string, content: string) => {
    // In a real app, this would make an API call
    console.log(`Adding comment to news ${newsId}: ${content}`)
  }

  const statsData = [
    {
      label: "Funcionarios Totales",
      value: stats.totalUsers.toString(),
      change: "+8 este mes",
      trend: "up",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    {
      label: "Eventos Hoy",
      value: stats.todayEvents.toString(),
      change: "+3 programados",
      trend: "up",
      icon: Calendar,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
    {
      label: "Noticias Activas",
      value: stats.activeNews.toString(),
      change: "+5 esta semana",
      trend: "up",
      icon: FileText,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
    },
    {
      label: "Programas",
      value: stats.activePrograms.toString(),
      change: "100% operativos",
      trend: "neutral",
      icon: Activity,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
    },
  ]

  // Mock comments data
  const mockComments = [
    {
      id: "1",
      user: { name: "Dr. Luis Fernández", avatar: "/placeholder.svg?height=32&width=32" },
      content: "Excelente información, muy útil para nuestro trabajo diario.",
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "2",
      user: { name: "Enf. Carmen Silva", avatar: "/placeholder.svg?height=32&width=32" },
      content: "¿Cuándo se implementará este nuevo protocolo?",
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Full Width Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <div className="flex h-16 items-center px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="-ml-1 transition-all duration-200 hover:bg-gray-100 rounded-md" />

              {/* Date */}
              <div className="hidden md:flex items-center gap-4">
                <div className="text-sm text-gray-600 font-medium">
                  {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es })}
                </div>
              </div>
            </div>

            {/* Search Bar - Centered */}
            <div className="flex-1 max-w-2xl mx-8">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 transition-colors group-focus-within:text-blue-500" />
                <Input
                  placeholder="Buscar funcionarios, programas, noticias..."
                  className="pl-10 bg-gray-50/50 border-gray-200 focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative hover:bg-gray-100 transition-colors duration-200">
                <Mail className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs bg-red-500 animate-pulse">2</Badge>
              </Button>

              <NotificationsDropdown
                notifications={notifications}
                onMarkAsRead={handleMarkNotificationAsRead}
                onMarkAllAsRead={handleMarkAllNotificationsAsRead}
              />

              <div className="h-6 w-px bg-gray-300" />

              <UserDropdown user={currentUser} />
            </div>
          </div>
        </header>

        {/* Main Content with Animations */}
        <main className="flex-1 p-6 bg-gradient-to-br from-gray-50 to-gray-100/50 min-h-screen">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
              {/* Main Content Area - 3 columns */}
              <div className="xl:col-span-3 space-y-6">
                {/* Quick Actions with Animation */}
                <div className="flex flex-wrap gap-3 animate-in slide-in-from-top-2 duration-500">
                  <Button
                    asChild
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  >
                    <Link href="/news/new">
                      <Plus className="h-4 w-4 mr-2" />
                      Nueva Noticia
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="border-2 hover:border-green-300 hover:bg-green-50 transition-all duration-300 transform hover:scale-105 bg-transparent"
                  >
                    <Link href="/events/create">
                      <Calendar className="h-4 w-4 mr-2" />
                      Crear Evento
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="border-2 hover:border-purple-300 hover:bg-purple-50 transition-all duration-300 transform hover:scale-105 bg-transparent"
                  >
                    <Link href="/programs/create">
                      <FileText className="h-4 w-4 mr-2" />
                      Nuevo Programa
                    </Link>
                  </Button>
                </div>

                {/* Featured News Carousel */}
                <div className="animate-in slide-in-from-left-4 duration-700 delay-200">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-3xl font-bold text-gray-900 flex items-center">
                      <div className="p-2 bg-blue-100 rounded-lg mr-3">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      Noticias Destacadas
                    </h2>
                  </div>
                  <NewsCarousel news={news} />
                </div>

                {/* Stats Cards with Staggered Animation */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in slide-in-from-bottom-4 duration-700 delay-300">
                  {statsData.map((stat, index) => {
                    const Icon = stat.icon
                    return (
                      <Card
                        key={index}
                        className={`hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 ${stat.bgColor} ${stat.borderColor} border-2 group cursor-pointer`}
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div
                              className={`p-3 rounded-xl ${stat.bgColor} group-hover:scale-110 transition-transform duration-300`}
                            >
                              <Icon className={`h-6 w-6 ${stat.color}`} />
                            </div>
                            {stat.trend === "up" && <TrendingUp className="h-5 w-5 text-green-600 animate-pulse" />}
                          </div>
                          <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                          <div className="text-sm font-medium text-gray-600 mb-2">{stat.label}</div>
                          <div
                            className={`text-xs flex items-center ${
                              stat.trend === "up" ? "text-green-600" : "text-gray-500"
                            }`}
                          >
                            {stat.change}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>

                {/* News Feed with Interactions */}
                <div className="animate-in slide-in-from-right-4 duration-700 delay-400 space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Feed de Noticias</h2>
                    <Link
                      href="/news"
                      className="text-sm text-blue-600 hover:text-blue-700 flex items-center group transition-colors duration-200"
                    >
                      Ver todas
                      <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                    </Link>
                  </div>

                  {news.slice(0, 3).map((article) => (
                    <NewsCardWithInteractions
                      key={article.id}
                      news={article}
                      comments={mockComments}
                      onLike={handleLike}
                      onComment={handleComment}
                    />
                  ))}
                </div>
              </div>

              {/* Right Sidebar - 1 column */}
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-700 delay-500">
                {/* Weather Widget */}
                <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-blue-50 to-blue-100">
                  <CardContent className="p-6">
                    <div className="text-center mb-6">
                      <div className="text-4xl font-bold text-blue-600 mb-1">18°C</div>
                      <div className="text-sm font-medium text-gray-700">Concepción</div>
                      <div className="text-xs text-gray-500">Soleado</div>
                    </div>
                    <div className="grid grid-cols-5 gap-2 text-center">
                      {["Mar", "Mié", "Jue", "Vie", "Sáb"].map((day, index) => (
                        <div
                          key={index}
                          className="text-xs p-2 rounded-lg hover:bg-white/50 transition-colors duration-200 cursor-pointer"
                        >
                          <div className="text-gray-600 font-medium">{day}</div>
                          <div className="font-bold text-blue-700">{16 + index}°</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-purple-50 to-purple-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center">
                      <div className="p-2 bg-purple-100 rounded-lg mr-2">
                        <Activity className="h-5 w-5 text-purple-600" />
                      </div>
                      Resumen Rápido
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 p-6">
                    <div className="flex justify-between items-center p-2 hover:bg-white/50 rounded-lg transition-colors duration-200">
                      <span className="text-sm text-gray-600">Usuarios activos</span>
                      <span className="font-bold text-purple-700">{stats.totalUsers}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 hover:bg-white/50 rounded-lg transition-colors duration-200">
                      <span className="text-sm text-gray-600">Eventos esta semana</span>
                      <span className="font-bold text-purple-700">{events.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 hover:bg-white/50 rounded-lg transition-colors duration-200">
                      <span className="text-sm text-gray-600">Noticias publicadas</span>
                      <span className="font-bold text-purple-700">{stats.activeNews}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 hover:bg-white/50 rounded-lg transition-colors duration-200">
                      <span className="text-sm text-gray-600">Programas activos</span>
                      <span className="font-bold text-purple-700">{stats.activePrograms}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
