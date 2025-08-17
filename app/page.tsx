"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, Target, Users, Award, Calculator, BookOpen, TrendingUp, Trophy } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth/auth-provider"
import { LoginModal } from "@/components/auth/login-modal"

export default function HomePage() {
  const { user } = useAuth()
  const [showLoginModal, setShowLoginModal] = useState(false)

  const handleProfileClick = () => {
    if (!user) {
      setShowLoginModal(true)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Leaf className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-heading font-bold text-primary">EcoTrack</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/learn">
                <Button variant="ghost">Learn</Button>
              </Link>
              <Link href="/community">
                <Button variant="ghost">Community</Button>
              </Link>
              {user ? (
                <Link href="/profile">
                  <Button variant="ghost">Profile</Button>
                </Link>
              ) : (
                <Button variant="ghost" onClick={handleProfileClick}>
                  Profile
                </Button>
              )}
              <Link href="/leaderboard">
                <Button variant="ghost">Leaderboard</Button>
              </Link>
              <Link href="/admin">
                <Button variant="ghost">Admin</Button>
              </Link>
              {user ? (
                <Link href="/profile">
                  <Button variant="outline">{user.name || 'Profile'}</Button>
                </Link>
              ) : (
                <Button onClick={() => setShowLoginModal(true)}>Get Started</Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge variant="secondary" className="mb-4">
            🌱 Join the Environmental Movement
          </Badge>
          <h2 className="text-4xl md:text-6xl font-heading font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Track Your Impact,
            <br />
            Change the World
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Monitor your carbon footprint, complete eco-challenges, and join a global community committed to
            environmental sustainability.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/calculator">
              <Button size="lg" className="text-lg px-8">
                Calculate Your Footprint
              </Button>
            </Link>
            <Link href="/missions">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-transparent">
                View Eco Challenges
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-heading font-bold mb-4">Everything You Need to Go Green</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools and features to help you understand and reduce your environmental impact.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/calculator">
              <Card className="border-2 hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <Calculator className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="font-heading">Carbon Calculator</CardTitle>
                  <CardDescription>
                    Track your daily activities and calculate your carbon footprint with precision.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/missions">
              <Card className="border-2 hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <Target className="h-12 w-12 text-accent mb-4" />
                  <CardTitle className="font-heading">Eco Challenges</CardTitle>
                  <CardDescription>
                    Complete personalized missions to reduce your environmental impact step by step.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/profile">
              <Card className="border-2 hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <Award className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="font-heading">Achievements</CardTitle>
                  <CardDescription>
                    Earn points, unlock achievements, and track your environmental progress.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/leaderboard">
              <Card className="border-2 hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <Trophy className="h-12 w-12 text-accent mb-4" />
                  <CardTitle className="font-heading">Leaderboard</CardTitle>
                  <CardDescription>Compete with other eco-warriors and see how you rank globally.</CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/community">
              <Card className="border-2 hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <Users className="h-12 w-12 text-primary mb-4" />
                  <CardTitle className="font-heading">Community</CardTitle>
                  <CardDescription>
                    Connect with like-minded individuals and share your environmental journey.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/learn">
              <Card className="border-2 hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <BookOpen className="h-12 w-12 text-accent mb-4" />
                  <CardTitle className="font-heading">Education Hub</CardTitle>
                  <CardDescription>
                    Access articles, videos, and resources to learn about environmental sustainability.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-heading">Progress Tracking</CardTitle>
                <CardDescription>
                  Visualize your environmental impact reduction with detailed analytics and insights.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="container mx-auto text-center">
          <h3 className="text-3xl font-heading font-bold mb-4">Ready to Make a Difference?</h3>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Join thousands of users who are already tracking their environmental impact and making positive changes.
          </p>
          <Link href="/calculator">
            <Button size="lg" className="text-lg px-8">
              Start Your Journey Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-muted-foreground">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Leaf className="h-5 w-5 text-primary" />
            <span className="font-heading font-semibold">EcoTrack</span>
          </div>
          <p>&copy; 2024 EcoTrack. Making the world greener, one step at a time.</p>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}