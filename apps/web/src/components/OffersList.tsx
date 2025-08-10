'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MapPin, Star, Clock, Zap, Search } from 'lucide-react'
import { offersApi } from '@/lib/api'
import { Offer } from '@/types'
import toast from 'react-hot-toast'

interface OffersListProps {
  limit?: number
  filters?: any
}

export default function OffersList({ limit, filters }: OffersListProps) {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const params = { ...filters }
        if (limit) params.limit = limit
        
        const response = await offersApi.getAll(params)
        setOffers(response.data)
      } catch (error) {
        toast.error('Failed to load offers')
        console.error('Error fetching offers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOffers()
  }, [limit, filters])

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: limit || 6 }).map((_, i) => (
          <div key={i} className="card p-6 animate-pulse">
            <div className="h-4 bg-secondary-200 rounded mb-4"></div>
            <div className="h-3 bg-secondary-200 rounded mb-2"></div>
            <div className="h-3 bg-secondary-200 rounded mb-4"></div>
            <div className="flex justify-between">
              <div className="h-3 bg-secondary-200 rounded w-20"></div>
              <div className="h-3 bg-secondary-200 rounded w-16"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (offers.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-secondary-400 mb-4">
          <Search className="w-16 h-16 mx-auto" />
        </div>
        <h3 className="text-xl font-semibold text-secondary-700 mb-2">No offers found</h3>
        <p className="text-secondary-500">Try adjusting your search criteria or check back later.</p>
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {offers.map((offer) => (
        <Link key={offer.id} href={`/offers/${offer.id}`}>
          <div className="card p-6 hover:shadow-lg transition-shadow duration-200 cursor-pointer h-full">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-semibold text-secondary-900 line-clamp-2">
                {offer.title}
              </h3>
              {offer.similarity && (
                <div className="flex items-center gap-1 text-primary-600 text-sm font-medium">
                  <Zap className="w-4 h-4" />
                  {Math.round(offer.similarity * 100)}%
                </div>
              )}
            </div>

            <p className="text-secondary-600 mb-4 line-clamp-3">
              {offer.description}
            </p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-primary-600">Offering:</span>
                <span className="text-secondary-700">{offer.skillOffered}</span>
              </div>
              {offer.skillWanted && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-secondary-500">Wants:</span>
                  <span className="text-secondary-700">{offer.skillWanted}</span>
                </div>
              )}
              {offer.credits > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-secondary-500">Credits:</span>
                  <span className="text-secondary-700">{offer.credits}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-sm text-secondary-500">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-current text-yellow-400" />
                  <span>{offer.creator.rating.toFixed(1)}</span>
                </div>
                {offer.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate max-w-20">{offer.location}</span>
                  </div>
                )}
                {offer.isRemote && (
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                    Remote
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{new Date(offer.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {offer.matchReason && (
              <div className="mt-3 text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded">
                {offer.matchReason}
              </div>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}
