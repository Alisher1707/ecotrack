"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play, Clock, Eye, Calendar, Star } from "lucide-react"
import type { Video } from "@/app/learn/page"

interface VideoCardProps {
  video: Video
  featured?: boolean
}

const categoryColors = {
  climate: "bg-blue-100 text-blue-800 border-blue-200",
  energy: "bg-yellow-100 text-yellow-800 border-yellow-200",
  transport: "bg-green-100 text-green-800 border-green-200",
  food: "bg-orange-100 text-orange-800 border-orange-200",
  waste: "bg-purple-100 text-purple-800 border-purple-200",
  lifestyle: "bg-pink-100 text-pink-800 border-pink-200",
}

export function VideoCard({ video, featured = false }: VideoCardProps) {
  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`
    return views.toString()
  }

  return (
    <Card className={`transition-all hover:shadow-md ${featured ? "border-primary/20 bg-primary/5" : ""}`}>
      <div className="relative">
        <img
          src={video.thumbnail || "/placeholder.svg"}
          alt={video.title}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        <div className="absolute inset-0 bg-black/20 rounded-t-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <div className="bg-white/90 rounded-full p-3">
            <Play className="h-6 w-6 text-primary" />
          </div>
        </div>
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
          {video.duration}
        </div>
        {featured && (
          <div className="absolute top-2 left-2">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
          </div>
        )}
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-2">
          <Badge variant="outline" className={categoryColors[video.category]}>
            {video.category}
          </Badge>
        </div>
        <CardTitle className="font-heading text-lg leading-tight">{video.title}</CardTitle>
        <CardDescription className="line-clamp-2">{video.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              <span>{formatViews(video.views)} views</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{video.duration}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{video.publishedAt.toLocaleDateString()}</span>
          </div>
        </div>

        <Button variant="outline" size="sm" className="w-full bg-transparent">
          <Play className="h-4 w-4 mr-2" />
          Watch Video
        </Button>
      </CardContent>
    </Card>
  )
}
