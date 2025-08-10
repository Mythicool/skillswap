import { Suspense } from 'react'
import Link from 'next/link'
import { Search, Users, Zap, Star } from 'lucide-react'
import OffersList from '@/components/OffersList'

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-16">
        <h1 className="text-5xl font-bold text-secondary-900 mb-6">
          Trade Skills, Build Community
        </h1>
        <p className="text-xl text-secondary-600 mb-8 max-w-2xl mx-auto">
          Connect with others to exchange skills directly. Teach what you know, learn what you need.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/offers" className="btn btn-primary text-lg px-8 py-3">
            Browse Skills
          </Link>
          <Link href="/offers/create" className="btn btn-outline text-lg px-8 py-3">
            Offer Your Skills
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8">
        <div className="card p-6 text-center">
          <Search className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">AI-Powered Matching</h3>
          <p className="text-secondary-600">
            Our smart algorithm finds the perfect skill matches for you
          </p>
        </div>
        <div className="card p-6 text-center">
          <Users className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Direct Trading</h3>
          <p className="text-secondary-600">
            Trade skills directly without money changing hands
          </p>
        </div>
        <div className="card p-6 text-center">
          <Zap className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Credit System</h3>
          <p className="text-secondary-600">
            Earn credits for teaching, spend them on learning
          </p>
        </div>
      </section>

      {/* Recent Offers */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-secondary-900">Recent Offers</h2>
          <Link href="/offers" className="btn btn-outline">
            View All
          </Link>
        </div>
        <Suspense fallback={<div className="text-center py-8">Loading offers...</div>}>
          <OffersList limit={6} />
        </Suspense>
      </section>

      {/* Stats */}
      <section className="bg-primary-600 text-white rounded-lg p-8">
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold mb-2">1,000+</div>
            <div className="text-primary-100">Skills Traded</div>
          </div>
          <div>
            <div className="text-3xl font-bold mb-2">500+</div>
            <div className="text-primary-100">Active Users</div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-3xl font-bold mb-2">
              4.9 <Star className="w-8 h-8 fill-current" />
            </div>
            <div className="text-primary-100">Average Rating</div>
          </div>
        </div>
      </section>
    </div>
  )
}
