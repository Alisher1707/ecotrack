"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, FileText, Image, CheckSquare, Calculator, FileIcon as FileTemplate, Star } from "lucide-react"
import type { Resource } from "@/app/learn/page"

interface ResourceCardProps {
  resource: Resource
  featured?: boolean
}

const typeIcons = {
  infographic: Image,
  guide: FileText,
  checklist: CheckSquare,
  calculator: Calculator,
  template: FileTemplate,
}

const categoryColors = {
  climate: "bg-blue-100 text-blue-800 border-blue-200",
  energy: "bg-yellow-100 text-yellow-800 border-yellow-200",
  transport: "bg-green-100 text-green-800 border-green-200",
  food: "bg-orange-100 text-orange-800 border-orange-200",
  waste: "bg-purple-100 text-purple-800 border-purple-200",
  lifestyle: "bg-pink-100 text-pink-800 border-pink-200",
}

export function ResourceCard({ resource, featured = false }: ResourceCardProps) {
  const TypeIcon = typeIcons[resource.type]

  const handleDownload = () => {
    // In a real app, this would trigger the actual download
    console.log(`Downloading ${resource.title}`)
  }

  return (
    <Card className={`transition-all hover:shadow-md ${featured ? "border-primary/20 bg-primary/5" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={categoryColors[resource.category]}>
              {resource.category}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {resource.type}
            </Badge>
          </div>
          {featured && <Star className="h-4 w-4 text-primary" />}
        </div>
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
            <TypeIcon className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <CardTitle className="font-heading text-lg leading-tight">{resource.title}</CardTitle>
            <CardDescription className="line-clamp-2 mt-1">{resource.description}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>File size: {resource.fileSize}</span>
          <span className="capitalize">{resource.type}</span>
        </div>

        <Button onClick={handleDownload} variant="outline" size="sm" className="w-full bg-transparent">
          <Download className="h-4 w-4 mr-2" />
          Download Resource
        </Button>
      </CardContent>
    </Card>
  )
}
