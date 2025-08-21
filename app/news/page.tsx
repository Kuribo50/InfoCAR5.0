import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Clock, User, Filter } from "lucide-react"
import Link from "next/link"
import { prisma } from "@/lib/prisma"

export default async function NewsPage() {
  const newsArticles = await prisma.news.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: { author: true },
    take: 50,
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <Link href="/dashboard" className="inline-flex items-center text-blue-600 hover:text-blue-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Dashboard
            </Link>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">Noticias InfoCAR</h1>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input placeholder="Buscar noticias..." className="pl-10" />
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="cursor-pointer hover:bg-blue-50">
                Todos
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-blue-50">
                Protocolos
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-blue-50">
                Capacitación
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-blue-50">
                Eventos
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {newsArticles.map((article: any, index: number) => (
              <Card
                key={article.id}
                className={`overflow-hidden ${article.featured ? "border-blue-200 shadow-lg" : ""}`}
              >
                <div className="md:flex">
                  <div className="md:w-1/3">
                    <img
                      src={article.imageUrl || "/placeholder.svg"}
                      alt={article.title}
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </div>
                  <div className="md:w-2/3 p-6">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={article.featured ? "default" : "secondary"}>{article.category}</Badge>
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(article.createdAt).toLocaleString("es-CL", { hour12: false })}
                      </div>
                    </div>

                    <h2
                      className={`font-bold mb-3 ${article.featured ? "text-xl" : "text-lg"} text-gray-900 hover:text-blue-600 cursor-pointer`}
                    >
                      {article.title}
                    </h2>

                    <p className="text-gray-600 mb-4 line-clamp-3">{article.description}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-500">
                        <User className="h-4 w-4 mr-1" />
                        {article.author?.name || "Autor desconocido"}
                      </div>
                      <Button variant="outline" size="sm">
                        Leer más
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Categorías</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded cursor-pointer">
                  <span className="text-sm">Protocolos</span>
                  <Badge variant="secondary">8</Badge>
                </div>
                <div className="flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded cursor-pointer">
                  <span className="text-sm">Capacitación</span>
                  <Badge variant="secondary">12</Badge>
                </div>
                <div className="flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded cursor-pointer">
                  <span className="text-sm">Eventos</span>
                  <Badge variant="secondary">6</Badge>
                </div>
                <div className="flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded cursor-pointer">
                  <span className="text-sm">Anuncios</span>
                  <Badge variant="secondary">4</Badge>
                </div>
                <div className="flex justify-between items-center py-2 hover:bg-gray-50 px-2 rounded cursor-pointer">
                  <span className="text-sm">Investigación</span>
                  <Badge variant="secondary">3</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actividad Reciente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Nueva publicación</div>
                  <div className="text-gray-600">Dr. María González publicó sobre protocolos cardiovasculares</div>
                  <div className="text-xs text-gray-500 mt-1">Hace 2 horas</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Evento programado</div>
                  <div className="text-gray-600">Taller de diabetes programado para mañana</div>
                  <div className="text-xs text-gray-500 mt-1">Hace 4 horas</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Actualización</div>
                  <div className="text-gray-600">Nuevos horarios de atención publicados</div>
                  <div className="text-xs text-gray-500 mt-1">Hace 1 día</div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Estadísticas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total noticias</span>
                  <span className="font-semibold">23</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Esta semana</span>
                  <span className="font-semibold">5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Más leídas</span>
                  <span className="font-semibold">Protocolos</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
