"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, User, Calendar, Star } from "lucide-react"
import Link from "next/link"
import type { Article } from "@/app/learn/page"

interface ArticleCardProps {
  article: Article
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

export function ArticleCard({ article, featured = false }: ArticleCardProps) {
  return (
    <Card className={`transition-all hover:shadow-md ${featured ? "border-primary/20 bg-primary/5" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-2">
          <Badge variant="outline" className={categoryColors[article.category]}>
            {article.category}
          </Badge>
          {featured && <Star className="h-4 w-4 text-primary" />}
        </div>
        <CardTitle className="font-heading text-lg leading-tight">{article.title}</CardTitle>
        <CardDescription className="line-clamp-2">{article.excerpt}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{article.readTime} min read</span>
            </div>
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{article.author}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{article.publishedAt.toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {article.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        <Link href={`/learn/articles/${article.id}`}>
          <Button variant="outline" size="sm" className="w-full bg-transparent">
            Read Article
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
