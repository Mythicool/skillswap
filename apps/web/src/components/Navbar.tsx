'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { Menu, X, User, LogOut, Wallet, Search } from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <nav className="bg-white shadow-md border-b border-secondary-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-primary-600">
            SkillSwap
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/offers" className="text-secondary-700 hover:text-primary-600 transition-colors">
              Browse Skills
            </Link>
            <Link href="/matchmaker" className="text-secondary-700 hover:text-primary-600 transition-colors">
              Find Matches
            </Link>
            {user && (
              <Link href="/offers/create" className="text-secondary-700 hover:text-primary-600 transition-colors">
                Offer Skills
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/wallet" className="flex items-center gap-2 text-secondary-700 hover:text-primary-600 transition-colors">
                  <Wallet className="w-4 h-4" />
                  Wallet
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 text-secondary-700 hover:text-primary-600 transition-colors">
                    <User className="w-4 h-4" />
                    {user.displayName || user.email}
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-secondary-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <Link href="/profile" className="block px-4 py-2 text-secondary-700 hover:bg-secondary-50 rounded-t-lg">
                      Profile
                    </Link>
                    <Link href="/transactions" className="block px-4 py-2 text-secondary-700 hover:bg-secondary-50">
                      Transactions
                    </Link>
                    <Link href="/offers/my-offers" className="block px-4 py-2 text-secondary-700 hover:bg-secondary-50">
                      My Offers
                    </Link>
                    <button 
                      onClick={signOut}
                      className="w-full text-left px-4 py-2 text-secondary-700 hover:bg-secondary-50 rounded-b-lg flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/auth/signin" className="text-secondary-700 hover:text-primary-600 transition-colors">
                  Sign In
                </Link>
                <Link href="/auth/signup" className="btn btn-primary">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-secondary-200">
            <div className="flex flex-col space-y-4">
              <Link href="/offers" className="text-secondary-700 hover:text-primary-600 transition-colors">
                Browse Skills
              </Link>
              <Link href="/matchmaker" className="text-secondary-700 hover:text-primary-600 transition-colors">
                Find Matches
              </Link>
              {user ? (
                <>
                  <Link href="/offers/create" className="text-secondary-700 hover:text-primary-600 transition-colors">
                    Offer Skills
                  </Link>
                  <Link href="/wallet" className="text-secondary-700 hover:text-primary-600 transition-colors">
                    Wallet
                  </Link>
                  <Link href="/profile" className="text-secondary-700 hover:text-primary-600 transition-colors">
                    Profile
                  </Link>
                  <Link href="/transactions" className="text-secondary-700 hover:text-primary-600 transition-colors">
                    Transactions
                  </Link>
                  <Link href="/offers/my-offers" className="text-secondary-700 hover:text-primary-600 transition-colors">
                    My Offers
                  </Link>
                  <button 
                    onClick={signOut}
                    className="text-left text-secondary-700 hover:text-primary-600 transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/signin" className="text-secondary-700 hover:text-primary-600 transition-colors">
                    Sign In
                  </Link>
                  <Link href="/auth/signup" className="btn btn-primary w-fit">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
