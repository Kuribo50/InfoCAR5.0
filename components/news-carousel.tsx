"use client"

import * as React from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Clock, User, Play } from "lucide-react"
import { cn } from "@/lib/utils"

interface NewsItem {
  id: string
  title: string
  description: string
  category: string
  author: string
  time: string
  image_url?: string
  video_url?: string
  featured: boolean
}

interface NewsCarouselProps {
  news: NewsItem[]
}

export function NewsCarousel({ news }: NewsCarouselProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(true)

  const featuredNews = news.filter((item) => item.featured)

  React.useEffect(() => {
    if (!isAutoPlaying || featuredNews.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex === featuredNews.length - 1 ? 0 : prevIndex + 1))
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying, featuredNews.length])

  const goToPrevious = () => {
    setIsAutoPlaying(false)
    setCurrentIndex(currentIndex === 0 ? featuredNews.length - 1 : currentIndex - 1)
  }

  const goToNext = () => {
    setIsAutoPlaying(false)
    setCurrentIndex(currentIndex === featuredNews.length - 1 ? 0 : currentIndex + 1)
  }

  const goToSlide = (index: number) => {
    setIsAutoPlaying(false)
    setCurrentIndex(index)
  }

  if (featuredNews.length === 0) {
    return (
      <Card className="h-96 flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">No hay noticias destacadas disponibles</p>
      </Card>
    )
  }

  const currentNews = featuredNews[currentIndex]

  return (
    <div className="relative">
      <Card className="overflow-hidden bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="relative h-96">
          <div className="absolute inset-0 bg-black/50 z-10"></div>

          {/* Background Image/Video */}
          {currentNews.video_url ? (
            <div className="relative w-full h-full bg-black flex items-center justify-center">
              <video
                className="w-full h-full object-cover"
                poster={currentNews.image_url || "/placeholder.svg?height=400&width=800"}
                muted
                loop
              >
                <source src={currentNews.video_url} type="video/mp4" />
              </video>
              <div className="absolute inset-0 flex items-center justify-center z-5">
                <Button size="lg" className="rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm">
                  <Play className="h-6 w-6" />
                </Button>
              </div>
            </div>
          ) : (
            <img
              src={currentNews.image_url || "/placeholder.svg?height=400&width=800"}
              alt={currentNews.title}
              className="w-full h-full object-cover"
            />
          )}

          {/* Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 z-20">
            <Badge className="mb-3 bg-blue-600">{currentNews.category}</Badge>
            <div className="flex items-center text-sm text-gray-300 mb-2">
              <Clock className="h-4 w-4 mr-1" />
              {currentNews.time}
            </div>
            <h3
              className="text-2xl font-bold mb-3 line-clamp-2 cursor-pointer hover:text-blue-600 transition-colors duration-200"
              onClick={() => (window.location.href = `/news/${currentNews.id}`)}
            >
              {currentNews.title}
            </h3>
            <p className="text-gray-200 mb-4 line-clamp-2">{currentNews.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center text-sm text-gray-300">
                <User className="h-4 w-4 mr-1" />
                {currentNews.author}
              </div>
              <Button variant="secondary" size="sm" onClick={() => (window.location.href = `/news/${currentNews.id}`)}>
                Leer más
              </Button>
            </div>
          </div>

          {/* Navigation Arrows */}
          {featuredNews.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-black/20 hover:bg-black/40 text-white"
                onClick={goToPrevious}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-black/20 hover:bg-black/40 text-white"
                onClick={goToNext}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* Dots Indicator */}
      {featuredNews.length > 1 && (
        <div className="flex justify-center space-x-2 mt-4">
          {featuredNews.map((_, index) => (
            <button
              key={index}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-200",
                index === currentIndex ? "bg-blue-600 w-8" : "bg-gray-300 hover:bg-gray-400",
              )}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
