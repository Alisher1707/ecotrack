"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Heart, MessageCircle, Share2, Trophy, Target, Calculator, Send, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

interface SocialPost {
  id: string
  user: {
    name: string
    level: number
  }
  type: "achievement" | "mission" | "carbon_result"
  content: string
  timestamp: Date
  likes: number
  comments: number
  liked: boolean
  data?: any
}

export function SocialFeed() {
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [loading, setLoading] = useState(true)
  const [newPost, setNewPost] = useState("")
  const [posting, setPosting] = useState(false)
  const [likeLoading, setLikeLoading] = useState<string | null>(null)

  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      loadPosts()
    }
  }, [user])

  const loadPosts = async () => {
    if (!user) return

    setLoading(true)
    try {
      const response = await apiClient.getPosts()
      if (response.success && response.data) {
        // Transform backend data to match frontend interface
        const transformedPosts = response.data.map((post: any) => ({
          id: post._id || post.id,
          user: {
            name: post.author?.name || "Anonymous",
            level: post.author?.level || 1,
          },
          type: post.type || "achievement",
          content: post.content,
          timestamp: new Date(post.createdAt),
          likes: post.likes?.length || 0,
          comments: post.comments?.length || 0,
          liked: post.likes?.includes(user.id) || false,
          data: post.data,
        }))
        setPosts(transformedPosts)
      }
    } catch (error) {
      console.error("Failed to load posts:", error)
      toast({
        title: "Load Failed",
        description: "Failed to load community posts",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async () => {
    if (!user || !newPost.trim()) return

    setPosting(true)
    try {
      const response = await apiClient.createPost(newPost.trim(), "general")
      if (response.success) {
        setNewPost("")
        toast({
          title: "Post Created",
          description: "Your post has been shared with the community!",
        })
        // Reload posts to show the new one
        await loadPosts()
      } else {
        throw new Error(response.error || "Failed to create post")
      }
    } catch (error) {
      toast({
        title: "Post Failed",
        description: error instanceof Error ? error.message : "Failed to create post",
        variant: "destructive",
      })
    } finally {
      setPosting(false)
    }
  }

  const handleLike = async (postId: string) => {
    if (!user || likeLoading === postId) return

    setLikeLoading(postId)
    try {
      const response = await apiClient.likePost(postId)
      if (response.success) {
        // Update local state optimistically
        setPosts((prev) =>
          prev.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  liked: !post.liked,
                  likes: post.liked ? post.likes - 1 : post.likes + 1,
                }
              : post,
          ),
        )
      } else {
        throw new Error(response.error || "Failed to like post")
      }
    } catch (error) {
      toast({
        title: "Action Failed",
        description: error instanceof Error ? error.message : "Failed to like post",
        variant: "destructive",
      })
    } finally {
      setLikeLoading(null)
    }
  }

  const getPostIcon = (type: SocialPost["type"]) => {
    switch (type) {
      case "achievement":
        return <Trophy className="h-4 w-4 text-primary" />
      case "mission":
        return <Target className="h-4 w-4 text-accent" />
      case "carbon_result":
        return <Calculator className="h-4 w-4 text-green-600" />
    }
  }

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    return `${Math.floor(diffInHours / 24)}d ago`
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">Please log in to see the community feed</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Community Feed</CardTitle>
          <CardDescription>See what other eco-warriors are achieving</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Textarea
              placeholder="Share your eco-journey with the community..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              className="min-h-[80px]"
            />
            <div className="flex justify-end">
              <Button onClick={handleCreatePost} disabled={!newPost.trim() || posting} size="sm">
                {posting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                {posting ? "Posting..." : "Share"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p className="text-muted-foreground">Loading community posts...</p>
          </CardContent>
        </Card>
      ) : posts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
          </CardContent>
        </Card>
      ) : (
        posts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>
                      {post.user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{post.user.name}</span>
                      <Badge variant="outline" className="text-xs">
                        Level {post.user.level}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {getPostIcon(post.type)}
                      <span>{getTimeAgo(post.timestamp)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed">{post.content}</p>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLike(post.id)}
                    disabled={likeLoading === post.id}
                    className={`flex items-center gap-1 ${post.liked ? "text-red-500" : ""}`}
                  >
                    {likeLoading === post.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className={`h-4 w-4 ${post.liked ? "fill-current" : ""}`} />
                    )}
                    {post.likes}
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" />
                    {post.comments}
                  </Button>
                </div>
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )
}
