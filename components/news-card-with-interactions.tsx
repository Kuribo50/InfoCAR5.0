"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Heart, MessageCircle, Share2, Clock, Send, MoreHorizontal } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface Comment {
  id: string
  user: {
    name: string
    avatar?: string
  }
  content: string
  created_at: string
}

interface NewsCardProps {
  news: {
    id: string
    title: string
    description: string
    content: string
    category: string
    author: string
    created_at: string
    image_url?: string
    likes_count: number
    comments_count: number
    user_liked: boolean
  }
  comments: Comment[]
  onLike: (newsId: string) => void
  onComment: (newsId: string, content: string) => void
}

export function NewsCardWithInteractions({ news, comments, onLike, onComment }: NewsCardProps) {
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState("")
  const [isLiked, setIsLiked] = useState(news.user_liked)
  const [likesCount, setLikesCount] = useState(news.likes_count)

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1))
    onLike(news.id)
  }

  const handleComment = () => {
    if (newComment.trim()) {
      onComment(news.id, newComment)
      setNewComment("")
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 bg-white">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src="/placeholder.svg?height=40&width=40" />
              <AvatarFallback className="bg-blue-600 text-white">
                {news.author
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-gray-900">{news.author}</div>
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="h-3 w-3 mr-1" />
                {format(new Date(news.created_at), "dd MMM yyyy 'a las' HH:mm", { locale: es })}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary">{news.category}</Badge>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <h3
            className="text-xl font-bold text-gray-900 mb-2 leading-tight cursor-pointer hover:text-blue-600 transition-colors duration-200"
            onClick={() => (window.location.href = `/news/${news.id}`)}
          >
            {news.title}
          </h3>
          <p className="text-gray-600 leading-relaxed">{news.description}</p>
        </div>

        {news.image_url && (
          <div className="rounded-lg overflow-hidden">
            <img
              src={news.image_url || "/placeholder.svg"}
              alt={news.title}
              className="w-full h-64 object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {/* Interaction Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`flex items-center space-x-2 transition-colors duration-200 ${
                isLiked ? "text-red-600 hover:text-red-700" : "text-gray-600 hover:text-red-600"
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
              <span>{likesCount}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors duration-200"
            >
              <MessageCircle className="h-5 w-5" />
              <span>{comments.length}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="flex items-center space-x-2 text-gray-600 hover:text-green-600 transition-colors duration-200"
            >
              <Share2 className="h-5 w-5" />
              <span>Compartir</span>
            </Button>
          </div>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="space-y-4 pt-4 border-t border-gray-100">
            {/* Add Comment */}
            <div className="flex space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg?height=32&width=32" />
                <AvatarFallback className="bg-gray-600 text-white text-xs">TU</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Textarea
                  placeholder="Escribe un comentario..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="min-h-[60px] resize-none"
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleComment}
                    disabled={!newComment.trim()}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="h-4 w-4 mr-1" />
                    Comentar
                  </Button>
                </div>
              </div>
            </div>

            {/* Comments List */}
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.user.avatar || "/placeholder.svg?height=32&width=32"} />
                    <AvatarFallback className="bg-gray-600 text-white text-xs">
                      {comment.user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="font-semibold text-sm text-gray-900 mb-1">{comment.user.name}</div>
                      <p className="text-sm text-gray-700">{comment.content}</p>
                    </div>
                    <div className="text-xs text-gray-500 mt-1 ml-3">
                      {format(new Date(comment.created_at), "dd MMM yyyy 'a las' HH:mm", { locale: es })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
