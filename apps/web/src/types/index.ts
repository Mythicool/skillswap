export interface User {
  id: string
  firebaseUid: string
  email: string
  name: string
  bio?: string
  avatar?: string
  location?: string
  rating: number
  totalRatings: number
  credits: number
  isPremium: boolean
  createdAt: string
  updatedAt: string
  skills: UserSkill[]
  subscription?: Subscription
}

export interface UserSkill {
  id: string
  userId: string
  name: string
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
  description?: string
  verified: boolean
}

export interface Offer {
  id: string
  creatorId: string
  title: string
  description: string
  skillOffered: string
  skillWanted?: string
  credits: number
  location?: string
  isRemote: boolean
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
  updatedAt: string
  creator: {
    id: string
    name: string
    avatar?: string
    rating: number
  }
  similarity?: number
  matchReason?: string
}

export interface Transaction {
  id: string
  senderId: string
  receiverId: string
  offerId: string
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED'
  creditsAmount: number
  escrowReleased: boolean
  completedAt?: string
  createdAt: string
  updatedAt: string
  sender: {
    id: string
    name: string
    avatar?: string
  }
  receiver: {
    id: string
    name: string
    avatar?: string
  }
  offer: Offer
  review?: Review
}

export interface Review {
  id: string
  transactionId: string
  giverId: string
  receiverId: string
  rating: number
  comment?: string
  createdAt: string
  giver: {
    id: string
    name: string
    avatar?: string
  }
  receiver: {
    id: string
    name: string
    avatar?: string
  }
}

export interface CreditTransaction {
  id: string
  userId: string
  type: 'EARNED' | 'SPENT' | 'PURCHASED' | 'REFUNDED'
  amount: number
  description?: string
  stripePaymentIntentId?: string
  createdAt: string
}

export interface Subscription {
  id: string
  userId: string
  stripeCustomerId: string
  stripeSubscriptionId?: string
  status: 'ACTIVE' | 'INACTIVE' | 'CANCELLED' | 'PAST_DUE'
  plan: 'BASIC' | 'PREMIUM'
  currentPeriodStart?: string
  currentPeriodEnd?: string
  createdAt: string
  updatedAt: string
}

export interface CreateOfferData {
  title: string
  description: string
  skillOffered: string
  skillWanted?: string
  credits?: number
  location?: string
  isRemote?: boolean
}

export interface UpdateUserData {
  name?: string
  bio?: string
  avatar?: string
  location?: string
}

export interface CreateTransactionData {
  receiverId: string
  offerId: string
  creditsAmount: number
}

export interface CreateReviewData {
  transactionId: string
  receiverId: string
  rating: number
  comment?: string
}
