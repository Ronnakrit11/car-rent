'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  Car, 
  Calendar, 
  DollarSign, 
  LogOut,
  Eye,
  Trash2,
  RefreshCw
} from "lucide-react"

interface Booking {
  id: string
  bookingNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  status: string
  paymentStatus: string
  totalPrice: number
  createdAt: string
  pickupDate: string
  pickupTime: string
  flightNumber: string | null
  passengers: number
  route: {
    name: string
    price: number
  }
  vehicle: {
    type: string
  }
  car: {
    name: string
  } | null
}

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const session = localStorage.getItem('adminSession')
    if (!session) {
      router.push('/login')
      return
    }

    try {
      const sessionData = JSON.parse(session)
      const loginTime = sessionData.loginTime
      const currentTime = Date.now()
      const sessionDuration = 24 * 60 * 60 * 1000 // 24 hours

      if (currentTime - loginTime > sessionDuration) {
        localStorage.removeItem('adminSession')
        router.push('/login')
        return
      }

      setIsAuthenticated(true)
      fetchBookings()
    } catch (err) {
      localStorage.removeItem('adminSession')
      router.push('/login')
    }
  }, [router])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/bookings')
      if (!response.ok) {
        throw new Error('Failed to fetch bookings')
      }
      const data = await response.json()
      setBookings(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminSession')
    router.push('/login')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Checking authentication...</p>
        </div>
      </div>
    )
  }

  // Calculate statistics
  const totalBookings = bookings.length
  const totalRevenue = bookings.reduce((sum, booking) => sum + booking.totalPrice, 0)
  const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED').length
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Car Rental Management System</p>
            </div>
            <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBookings}</div>
              <p className="text-xs text-muted-foreground">All time bookings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">Total earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{confirmedBookings}</div>
              <p className="text-xs text-muted-foreground">Confirmed bookings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{pendingBookings}</div>
              <p className="text-xs text-muted-foreground">Pending bookings</p>
            </CardContent>
          </Card>
        </div>

        {/* Bookings Table */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recent Bookings</CardTitle>
              <Button onClick={fetchBookings} variant="outline" size="sm" className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p>Loading bookings...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8 text-red-600">
                <p>Error: {error}</p>
                <Button onClick={fetchBookings} className="mt-4">Try Again</Button>
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Car className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No bookings found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{booking.bookingNumber}</h3>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(booking.createdAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant={booking.status === 'CONFIRMED' ? 'default' : 'secondary'}>
                          {booking.status}
                        </Badge>
                        <Badge variant={booking.paymentStatus === 'PAID' ? 'default' : 'destructive'}>
                          {booking.paymentStatus}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="font-medium">Customer</p>
                        <p>{booking.customerName}</p>
                        <p className="text-muted-foreground">{booking.customerEmail}</p>
                        {booking.customerPhone && (
                          <p className="text-muted-foreground">{booking.customerPhone}</p>
                        )}
                      </div>

                      <div>
                        <p className="font-medium">Trip Details</p>
                        <p>{booking.route.name}</p>
                        <p className="text-muted-foreground">
                          {booking.vehicle.type} {booking.car ? `- ${booking.car.name}` : ''}
                        </p>
                        <p className="text-muted-foreground">
                          {new Date(booking.pickupDate).toLocaleDateString('th-TH')} at {booking.pickupTime}
                        </p>
                        <p className="text-muted-foreground">
                          {booking.passengers} passenger{booking.passengers > 1 ? 's' : ''}
                        </p>
                        {booking.flightNumber && (
                          <p className="text-muted-foreground">Flight: {booking.flightNumber}</p>
                        )}
                      </div>

                      <div>
                        <p className="font-medium">Payment</p>
                        <p className="text-lg font-bold text-green-600">
                          {formatCurrency(booking.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
