"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, User, Calendar, BookOpen } from "lucide-react"
import Link from "next/link"
import { ShareButton } from "@/components/social/share-button"

// Mock article data - in a real app, this would be fetched based on the ID
const mockArticle = {
  id: "1",
  title: "Understanding Your Carbon Footprint: A Complete Guide",
  excerpt:
    "Learn what a carbon footprint is, how it's calculated, and practical steps to reduce your environmental impact.",
  content: `
    <h2>What is a Carbon Footprint?</h2>
    <p>Your carbon footprint represents the total amount of greenhouse gases produced directly and indirectly by your activities. It's measured in tons of carbon dioxide equivalent (CO₂e) per year.</p>
    
    <h2>Components of Your Carbon Footprint</h2>
    <p>Your carbon footprint consists of several key components:</p>
    <ul>
      <li><strong>Transportation:</strong> Cars, flights, public transport</li>
      <li><strong>Energy:</strong> Electricity, heating, cooling</li>
      <li><strong>Food:</strong> Diet choices, food miles, packaging</li>
      <li><strong>Consumption:</strong> Goods, services, waste</li>
    </ul>
    
    <h2>How to Calculate Your Carbon Footprint</h2>
    <p>Calculating your carbon footprint involves tracking your activities and applying emission factors. Here's how to get started:</p>
    <ol>
      <li>Track your energy usage (electricity, gas, heating oil)</li>
      <li>Monitor your transportation habits</li>
      <li>Assess your diet and food choices</li>
      <li>Consider your consumption patterns</li>
    </ol>
    
    <h2>Practical Steps to Reduce Your Impact</h2>
    <p>Once you understand your carbon footprint, you can take action to reduce it:</p>
    <ul>
      <li>Switch to renewable energy sources</li>
      <li>Use public transportation or electric vehicles</li>
      <li>Adopt a more plant-based diet</li>
      <li>Reduce, reuse, and recycle</li>
      <li>Support sustainable businesses</li>
    </ul>
    
    <h2>The Bigger Picture</h2>
    <p>While individual action is important, systemic change is also crucial. Support policies and businesses that prioritize environmental sustainability.</p>
  `,
  category: "climate" as const,
  readTime: 8,
  publishedAt: new Date("2024-01-15"),
  author: "Dr. Sarah Green",
  tags: ["carbon footprint", "climate change", "sustainability"],
}

const categoryColors = {
  climate: "bg-blue-100 text-blue-800 border-blue-200",
  energy: "bg-yellow-100 text-yellow-800 border-yellow-200",
  transport: "bg-green-100 text-green-800 border-green-200",
  food: "bg-orange-100 text-orange-800 border-orange-200",
  waste: "bg-purple-100 text-purple-800 border-purple-200",
  lifestyle: "bg-pink-100 text-pink-800 border-pink-200",
}

export default function ArticlePage() {
  const shareText = `📚 Just read "${mockArticle.title}" on EcoTrack! 

Great insights on understanding and reducing your environmental impact. 

Check it out and start your sustainability journey! 🌱`

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/learn">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Learn
              </Button>
            </Link>
            <ShareButton
              title={mockArticle.title}
              text={shareText}
              hashtags={["EcoTrack", "Education", "Sustainability"]}
              size="sm"
            />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Article Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className={categoryColors[mockArticle.category]}>
                {mockArticle.category}
              </Badge>
              {mockArticle.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            <CardTitle className="font-heading text-3xl mb-4">{mockArticle.title}</CardTitle>
            <CardDescription className="text-lg mb-6">{mockArticle.excerpt}</CardDescription>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>{mockArticle.author}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{mockArticle.publishedAt.toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{mockArticle.readTime} min read</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Article Content */}
        <Card>
          <CardContent className="prose prose-lg max-w-none p-8">
            <div dangerouslySetInnerHTML={{ __html: mockArticle.content }} />
          </CardContent>
        </Card>

        {/* Related Articles */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Continue Learning
            </CardTitle>
            <CardDescription>Explore more articles to deepen your environmental knowledge</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/learn" className="flex-1">
                <Button variant="outline" className="w-full bg-transparent">
                  Browse All Articles
                </Button>
              </Link>
              <Link href="/calculator" className="flex-1">
                <Button className="w-full">Calculate Your Footprint</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
