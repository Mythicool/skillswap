'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { useForm } from 'react-hook-form'
import { offersApi, matchmakerApi } from '@/lib/api'
import { CreateOfferData } from '@/types'
import { Sparkles, MapPin, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CreateOfferPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [extractingSkills, setExtractingSkills] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CreateOfferData>()
  const description = watch('description')

  const onSubmit = async (data: CreateOfferData) => {
    if (!user) {
      toast.error('Please sign in to create an offer')
      return
    }

    setLoading(true)
    try {
      await offersApi.create(data)
      toast.success('Offer created successfully!')
      router.push('/offers/my-offers')
    } catch (error) {
      toast.error('Failed to create offer')
      console.error('Error creating offer:', error)
    } finally {
      setLoading(false)
    }
  }

  const extractSkills = async () => {
    if (!description) {
      toast.error('Please enter a description first')
      return
    }

    setExtractingSkills(true)
    try {
      const response = await matchmakerApi.extractSkills(description)
      const skills = response.data.skills
      
      if (skills.length > 0) {
        setValue('skillOffered', skills[0])
        toast.success(`Extracted skill: ${skills[0]}`)
      } else {
        toast('No skills detected in description')
      }
    } catch (error) {
      toast.error('Failed to extract skills')
      console.error('Error extracting skills:', error)
    } finally {
      setExtractingSkills(false)
    }
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-secondary-900 mb-4">Sign In Required</h1>
        <p className="text-secondary-600 mb-6">Please sign in to create an offer.</p>
        <a href="/auth/signin" className="btn btn-primary">
          Sign In
        </a>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 mb-2">Create Skill Offer</h1>
        <p className="text-secondary-600">Share your skills with the community</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Title *
              </label>
              <input
                {...register('title', { required: 'Title is required' })}
                type="text"
                className="input"
                placeholder="e.g., Learn React Development from Scratch"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Description *
              </label>
              <div className="relative">
                <textarea
                  {...register('description', { required: 'Description is required' })}
                  rows={4}
                  className="input resize-none"
                  placeholder="Describe what you're offering, your experience level, and what students can expect to learn..."
                />
                <button
                  type="button"
                  onClick={extractSkills}
                  disabled={extractingSkills || !description}
                  className="absolute top-2 right-2 btn btn-outline btn-sm flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  {extractingSkills ? 'Extracting...' : 'AI Extract'}
                </button>
              </div>
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Skill You're Offering *
              </label>
              <input
                {...register('skillOffered', { required: 'Skill offered is required' })}
                type="text"
                className="input"
                placeholder="e.g., React Development, Guitar Lessons, Photography"
              />
              {errors.skillOffered && (
                <p className="mt-1 text-sm text-red-600">{errors.skillOffered.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Skill You Want (Optional)
              </label>
              <input
                {...register('skillWanted')}
                type="text"
                className="input"
                placeholder="e.g., UI/UX Design, Spanish Language, Cooking"
              />
              <p className="mt-1 text-sm text-secondary-500">
                Leave empty if you only want credits
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Credits Offered
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-4 w-4 text-secondary-400" />
                  </div>
                  <input
                    {...register('credits', { 
                      min: { value: 0, message: 'Credits must be 0 or more' },
                      max: { value: 1000, message: 'Credits cannot exceed 1000' }
                    })}
                    type="number"
                    min="0"
                    max="1000"
                    className="input pl-10"
                    placeholder="0"
                  />
                </div>
                {errors.credits && (
                  <p className="mt-1 text-sm text-red-600">{errors.credits.message}</p>
                )}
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
                    {...register('location')}
                    type="text"
                    className="input pl-10"
                    placeholder="City, State"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  {...register('isRemote')}
                  type="checkbox"
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-secondary-700">
                  This can be done remotely
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary flex-1"
          >
            {loading ? 'Creating...' : 'Create Offer'}
          </button>
        </div>
      </form>
    </div>
  )
}
