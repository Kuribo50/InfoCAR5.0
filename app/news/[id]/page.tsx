"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Clock, User, Heart, MessageCircle, Share2, Eye, Calendar } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"
// Migrado de Supabase a API interna con Prisma
import { NewsCardWithInteractions } from "@/components/news-card-with-interactions"

interface NewsArticle {
  id: string
  title: string
  description: string
  content: any 
  category: string
  author_id: string
  author_name: string
  created_at: string
  updated_at: string
  image_url?: string
  video_url?: string
  views: number
  featured: boolean
  published: boolean
}

export default function NewsDetailPage({ params }: { params: { id: string } }) {
  const [article, setArticle] = useState<NewsArticle | null>(null)
  const [relatedNews, setRelatedNews] = useState<NewsArticle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [likes, setLikes] = useState(0)
  const [isLiked, setIsLiked] = useState(false)
  const [comments, setComments] = useState([])

  useEffect(() => {
    fetchArticle()
    incrementViews()
  }, [params.id])

  const fetchArticle = async () => {
    try {
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      if (!uuidRegex.test(params.id)) {
        console.error("Invalid UUID format:", params.id)
        setIsLoading(false)
        return
      }

      // Fetch main article
      const res = await fetch(`/api/news/${params.id}`)
      if (!res.ok) throw new Error("Error obteniendo noticia")
      const articleData = await res.json()

      const formattedArticle = {
        ...articleData,
        author_name: articleData.author?.name || "Autor desconocido",
        created_at: articleData.createdAt,
        updated_at: articleData.updatedAt,
        image_url: articleData.imageUrl,
      }

      setArticle(formattedArticle)

      // Fetch related news (same category, excluding current)
      const listRes = await fetch(`/api/news`)
      const allNews = listRes.ok ? await listRes.json() : []
      setRelatedNews(
        (allNews as any[])
          .filter((n) => n.category === articleData.category && n.id !== params.id)
          .slice(0, 3)
          .map((item) => ({
            ...item,
            author_name: item.author?.name || "Autor desconocido",
            created_at: item.createdAt,
            updated_at: item.updatedAt,
            image_url: item.imageUrl,
          })),
      )

      // Mock likes and comments (replace with real data)
      setLikes(Math.floor(Math.random() * 50))
      setIsLiked(Math.random() > 0.5)
      setComments([
        {
          id: "1",
          user: { name: "Dr. Luis Fernández", avatar: "/placeholder.svg?height=32&width=32" },
          content: "Excelente artículo, muy informativo.",
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "2",
          user: { name: "Enf. Carmen Silva", avatar: "/placeholder.svg?height=32&width=32" },
          content: "Gracias por compartir esta información tan valiosa.",
          created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        },
      ])
    } catch (error) {
      console.error("Error fetching article:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const incrementViews = async () => {
    try {
      await fetch(`/api/news/${params.id}/views`, { method: "POST" })
    } catch (error) {
      console.error("Error incrementing views:", error)
    }
  }

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikes((prev) => (isLiked ? prev - 1 : prev + 1))
  }

  const handleComment = (content: string) => {
    console.log("Adding comment:", content)
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      protocolos: "bg-blue-100 text-blue-800",
      capacitacion: "bg-green-100 text-green-800",
      eventos: "bg-purple-100 text-purple-800",
      anuncios: "bg-yellow-100 text-yellow-800",
      investigacion: "bg-indigo-100 text-indigo-800",
      "salud-mental": "bg-pink-100 text-pink-800",
      prevencion: "bg-orange-100 text-orange-800",
      administracion: "bg-gray-100 text-gray-800",
    }
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando artículo...</p>
        </div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Artículo no encontrado</h1>
          <p className="text-gray-600 mb-4">El artículo que buscas no existe o ha sido eliminado.</p>
          <Link href="/news">
            <Button>Volver a Noticias</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link
            href="/news"
            className="inline-flex items-center text-blue-600 hover:text-blue-700 transition-colors duration-200 group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
            Volver a Noticias
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <article className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Article Header */}
          <div className="p-8 pb-6">
            <div className="flex items-center justify-between mb-6">
              <Badge className={getCategoryColor(article.category)}>{article.category}</Badge>
              <div className="flex items-center text-sm text-gray-500">
                <Eye className="h-4 w-4 mr-1" />
                {article.views} visualizaciones
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">{article.title}</h1>

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src="/placeholder.svg?height=48&width=48" />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {article.author_name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold text-gray-900">{article.author_name}</div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="h-4 w-4 mr-1" />
                    {format(new Date(article.created_at), "dd 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es })}
                  </div>
                </div>
              </div>

              {/* Social Actions */}
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  className={`flex items-center space-x-2 ${
                    isLiked ? "text-red-600 hover:text-red-700" : "text-gray-600 hover:text-red-600"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
                  <span>{likes}</span>
                </Button>

                <Button variant="ghost" size="sm" className="flex items-center space-x-2 text-gray-600">
                  <MessageCircle className="h-5 w-5" />
                  <span>{comments.length}</span>
                </Button>

                <Button variant="ghost" size="sm" className="flex items-center space-x-2 text-gray-600">
                  <Share2 className="h-5 w-5" />
                  <span>Compartir</span>
                </Button>
              </div>
            </div>

            {/* Description */}
            <p className="text-xl text-gray-600 leading-relaxed mb-8">{article.description}</p>
          </div>

          {/* Featured Image */}
          {article.image_url && (
            <div className="px-8 mb-8">
              <img
                src={article.image_url || "/placeholder.svg"}
                alt={article.title}
                className="w-full h-96 object-cover rounded-lg shadow-lg"
              />
            </div>
          )}

          {/* Article Content */}
          <div className="px-8 pb-8">
            {typeof article.content === "string" ? (
              // Contenido HTML legacy
              <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: article.content }} />
            ) : (
              // Contenido Editor.js
              <EditorJSRenderer data={article.content} />
            )}
          </div>

          <Separator />

          {/* Article Footer */}
          <div className="p-8">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Publicado el {format(new Date(article.created_at), "dd 'de' MMMM 'de' yyyy", { locale: es })}
                {article.updated_at !== article.created_at && (
                  <span className="ml-2">
                    • Actualizado el {format(new Date(article.updated_at), "dd 'de' MMMM 'de' yyyy", { locale: es })}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartir
                </Button>
              </div>
            </div>
          </div>
        </article>

        {/* Comments Section */}
        <Card className="mt-8">
          <CardHeader>
            <h3 className="text-xl font-bold">Comentarios ({comments.length})</h3>
          </CardHeader>
          <CardContent>
            <NewsCardWithInteractions
              news={{
                id: article.id,
                title: article.title,
                description: article.description,
                content: article.content,
                category: article.category,
                author: article.author_name,
                created_at: article.created_at,
                image_url: article.image_url,
                likes_count: likes,
                comments_count: comments.length,
                user_liked: isLiked,
              }}
              comments={comments}
              onLike={handleLike}
              onComment={handleComment}
            />
          </CardContent>
        </Card>

        {/* Related News */}
        {relatedNews.length > 0 && (
          <div className="mt-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Noticias Relacionadas</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedNews.map((news) => (
                <Link key={news.id} href={`/news/${news.id}`}>
                  <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer">
                    {news.image_url && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={news.image_url || "/placeholder.svg"}
                          alt={news.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardContent className="p-4">
                      <Badge className={`${getCategoryColor(news.category)} mb-2`}>{news.category}</Badge>
                      <h4 className="font-bold text-gray-900 mb-2 line-clamp-2">{news.title}</h4>
                      <p className="text-sm text-gray-600 line-clamp-3 mb-3">{news.description}</p>
                      <div className="flex items-center text-xs text-gray-500">
                        <User className="h-3 w-3 mr-1" />
                        {news.author_name}
                        <span className="mx-2">•</span>
                        <Calendar className="h-3 w-3 mr-1" />
                        {format(new Date(news.created_at), "dd MMM", { locale: es })}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
