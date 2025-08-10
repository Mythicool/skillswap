'use client'

import { useState } from 'react'
import { Search, Filter, MapPin } from 'lucide-react'
import OffersList from '@/components/OffersList'

export default function OffersPage() {
  const [filters, setFilters] = useState({
    search: '',
    skillOffered: '',
    skillWanted: '',
    location: '',
    isRemote: false,
    hasCredits: false,
  })
  const [showFilters, setShowFilters] = useState(false)

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      skillOffered: '',
      skillWanted: '',
      location: '',
      isRemote: false,
      hasCredits: false,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-secondary-900">Browse Skills</h1>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn btn-outline flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-secondary-400" />
        </div>
        <input
          type="text"
          placeholder="Search for skills..."
          className="input pl-10 w-full"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Skill Offered
              </label>
              <input
                type="text"
                placeholder="e.g., JavaScript"
                className="input"
                value={filters.skillOffered}
                onChange={(e) => handleFilterChange('skillOffered', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Skill Wanted
              </label>
              <input
                type="text"
                placeholder="e.g., Design"
                className="input"
                value={filters.skillWanted}
                onChange={(e) => handleFilterChange('skillWanted', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Location
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-4 w-4 text-secondary-400" />
                </div>
                <input
                  type="text"
                  placeholder="City, State"
                  className="input pl-10"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                  checked={filters.isRemote}
                  onChange={(e) => handleFilterChange('isRemote', e.target.checked)}
                />
                <span className="ml-2 text-sm text-secondary-700">Remote only</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                  checked={filters.hasCredits}
                  onChange={(e) => handleFilterChange('hasCredits', e.target.checked)}
                />
                <span className="ml-2 text-sm text-secondary-700">Offers credits</span>
              </label>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={clearFilters}
              className="btn btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      <OffersList filters={filters} />
    </div>
  )
}
