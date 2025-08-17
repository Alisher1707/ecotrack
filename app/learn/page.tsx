"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, BookOpen, Search, Play, FileText, Image } from "lucide-react"
import Link from "next/link"
import { ArticleCard } from "@/components/education/article-card"
import { VideoCard } from "@/components/education/video-card"
import { ResourceCard } from "@/components/education/resource-card"
import { CategoryFilter } from "@/components/education/category-filter"

export interface Article {
  id: string
  title: string
  excerpt: string
  content: string
  category: "climate" | "energy" | "transport" | "food" | "waste" | "lifestyle"
  readTime: number
  publishedAt: Date
  author: string
  featured: boolean
  tags: string[]
}

export interface Video {
  id: string
  title: string
  description: string
  thumbnail: string
  duration: string
  category: "climate" | "energy" | "transport" | "food" | "waste" | "lifestyle"
  publishedAt: Date
  views: number
  featured: boolean
}

export interface Resource {
  id: string
  title: string
  description: string
  type: "infographic" | "guide" | "checklist" | "calculator" | "template"
  category: "climate" | "energy" | "transport" | "food" | "waste" | "lifestyle"
  downloadUrl: string
  fileSize: string
  featured: boolean
}

const sampleArticles: Article[] = [
  {
    id: "1",
    title: "Understanding Your Carbon Footprint: A Complete Guide",
    excerpt:
      "Learn what a carbon footprint is, how it's calculated, and practical steps to reduce your environmental impact.",
    content:
      "Your carbon footprint represents the total amount of greenhouse gases produced directly and indirectly by your activities...",
    category: "climate",
    readTime: 8,
    publishedAt: new Date("2024-01-15"),
    author: "Dr. Sarah Green",
    featured: true,
    tags: ["carbon footprint", "climate change", "sustainability"],
  },
  {
    id: "2",
    title: "Renewable Energy at Home: Solar, Wind, and More",
    excerpt: "Explore different renewable energy options for your home and their environmental and economic benefits.",
    content: "Renewable energy sources are becoming increasingly accessible for homeowners...",
    category: "energy",
    readTime: 12,
    publishedAt: new Date("2024-01-12"),
    author: "Mike Solar",
    featured: true,
    tags: ["renewable energy", "solar power", "home improvement"],
  },
  {
    id: "3",
    title: "Sustainable Transportation: Beyond Electric Cars",
    excerpt: "Discover various sustainable transportation options and their impact on reducing carbon emissions.",
    content:
      "While electric vehicles get most of the attention, there are many ways to make transportation more sustainable...",
    category: "transport",
    readTime: 6,
    publishedAt: new Date("2024-01-10"),
    author: "Emma Transit",
    featured: false,
    tags: ["transportation", "electric vehicles", "public transport"],
  },
  {
    id: "4",
    title: "Plant-Based Eating: Environmental Impact and Health Benefits",
    excerpt: "Learn how dietary choices affect the environment and discover delicious plant-based alternatives.",
    content: "The food we eat has a significant impact on our planet's health...",
    category: "food",
    readTime: 10,
    publishedAt: new Date("2024-01-08"),
    author: "Chef Verde",
    featured: false,
    tags: ["plant-based", "nutrition", "sustainable food"],
  },
  {
    id: "5",
    title: "Zero Waste Living: Practical Tips for Beginners",
    excerpt: "Start your zero waste journey with these simple, actionable tips that make a real difference.",
    content:
      "Zero waste living doesn't mean producing absolutely no waste, but rather minimizing waste as much as possible...",
    category: "waste",
    readTime: 7,
    publishedAt: new Date("2024-01-05"),
    author: "Anna Zero",
    featured: false,
    tags: ["zero waste", "minimalism", "recycling"],
  },
]

const sampleVideos: Video[] = [
  {
    id: "1",
    title: "Climate Change Explained in 10 Minutes",
    description: "A comprehensive overview of climate change, its causes, and potential solutions.",
    thumbnail: "/placeholder-a1jdh.png",
    duration: "10:24",
    category: "climate",
    publishedAt: new Date("2024-01-14"),
    views: 15420,
    featured: true,
  },
  {
    id: "2",
    title: "How to Install Solar Panels: DIY Guide",
    description: "Step-by-step guide to installing solar panels on your home.",
    thumbnail: "/solar-panel-installation.png",
    duration: "18:45",
    category: "energy",
    publishedAt: new Date("2024-01-11"),
    views: 8930,
    featured: true,
  },
  {
    id: "3",
    title: "Sustainable Cooking: Reducing Food Waste",
    description: "Learn techniques to minimize food waste in your kitchen.",
    thumbnail: "/sustainable-cooking-kitchen.png",
    duration: "12:15",
    category: "food",
    publishedAt: new Date("2024-01-09"),
    views: 6750,
    featured: false,
  },
]

const sampleResources: Resource[] = [
  {
    id: "1",
    title: "Home Energy Audit Checklist",
    description: "Complete checklist to assess your home's energy efficiency and identify improvement opportunities.",
    type: "checklist",
    category: "energy",
    downloadUrl: "/resources/energy-audit-checklist.pdf",
    fileSize: "2.1 MB",
    featured: true,
  },
  {
    id: "2",
    title: "Carbon Footprint Infographic",
    description: "Visual guide showing the carbon footprint of common activities and products.",
    type: "infographic",
    category: "climate",
    downloadUrl: "/resources/carbon-footprint-infographic.pdf",
    fileSize: "1.8 MB",
    featured: true,
  },
  {
    id: "3",
    title: "Sustainable Living Guide",
    description: "Comprehensive 50-page guide to adopting a more sustainable lifestyle.",
    type: "guide",
    category: "lifestyle",
    downloadUrl: "/resources/sustainable-living-guide.pdf",
    fileSize: "5.2 MB",
    featured: false,
  },
]

export default function LearnPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [articles] = useState<Article[]>(sampleArticles)
  const [videos] = useState<Video[]>(sampleVideos)
  const [resources] = useState<Resource[]>(sampleResources)

  const categories = [
    { id: "all", label: "All Topics", count: articles.length + videos.length + resources.length },
    { id: "climate", label: "Climate Change", count: 3 },
    { id: "energy", label: "Energy", count: 4 },
    { id: "transport", label: "Transport", count: 2 },
    { id: "food", label: "Food & Diet", count: 3 },
    { id: "waste", label: "Waste", count: 2 },
    { id: "lifestyle", label: "Lifestyle", count: 2 },
  ]

  const filterContent = (items: any[], category: string, query: string) => {
    return items.filter((item) => {
      const matchesCategory = category === "all" || item.category === category
      const matchesQuery =
        query === "" ||
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        (item.excerpt && item.excerpt.toLowerCase().includes(query.toLowerCase())) ||
        (item.description && item.description.toLowerCase().includes(query.toLowerCase()))
      return matchesCategory && matchesQuery
    })
  }

  const filteredArticles = filterContent(articles, selectedCategory, searchQuery)
  const filteredVideos = filterContent(videos, selectedCategory, searchQuery)
  const filteredResources = filterContent(resources, selectedCategory, searchQuery)

  const featuredArticles = articles.filter((a) => a.featured)
  const featuredVideos = videos.filter((v) => v.featured)

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <BookOpen className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-heading font-bold">Learn & Discover</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Expand Your Environmental Knowledge</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover articles, videos, and resources to deepen your understanding of sustainability and climate action.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-md mx-auto mb-8">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles, videos, and resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Featured Content */}
        {searchQuery === "" && selectedCategory === "all" && (
          <div className="mb-12">
            <h3 className="text-2xl font-heading font-bold mb-6">Featured Content</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArticles.slice(0, 2).map((article) => (
                <ArticleCard key={article.id} article={article} featured />
              ))}
              {featuredVideos.slice(0, 1).map((video) => (
                <VideoCard key={video.id} video={video} featured />
              ))}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="font-heading text-lg">Learning Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Articles Read</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Videos Watched</span>
                  <span className="font-medium">8</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Resources Downloaded</span>
                  <span className="font-medium">5</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Learning Streak</span>
                  <span className="font-medium">7 days</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="articles" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="articles" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Articles ({filteredArticles.length})
                </TabsTrigger>
                <TabsTrigger value="videos" className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  Videos ({filteredVideos.length})
                </TabsTrigger>
                <TabsTrigger value="resources" className="flex items-center gap-2">
                  <Image className="h-4 w-4" />
                  Resources ({filteredResources.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="articles">
                <div className="space-y-6">
                  {filteredArticles.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {filteredArticles.map((article) => (
                        <ArticleCard key={article.id} article={article} />
                      ))}
                    </div>
                  ) : (
                    <Card className="text-center py-12">
                      <CardContent>
                        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-heading text-lg mb-2">No articles found</h3>
                        <p className="text-muted-foreground">Try adjusting your search or category filter</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="videos">
                <div className="space-y-6">
                  {filteredVideos.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredVideos.map((video) => (
                        <VideoCard key={video.id} video={video} />
                      ))}
                    </div>
                  ) : (
                    <Card className="text-center py-12">
                      <CardContent>
                        <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-heading text-lg mb-2">No videos found</h3>
                        <p className="text-muted-foreground">Try adjusting your search or category filter</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="resources">
                <div className="space-y-6">
                  {filteredResources.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {filteredResources.map((resource) => (
                        <ResourceCard key={resource.id} resource={resource} />
                      ))}
                    </div>
                  ) : (
                    <Card className="text-center py-12">
                      <CardContent>
                        <Image className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-heading text-lg mb-2">No resources found</h3>
                        <p className="text-muted-foreground">Try adjusting your search or category filter</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
