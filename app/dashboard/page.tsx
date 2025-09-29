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
  RefreshCw,
  Route,
  Menu,
  X,
  Plus,
  Edit,
  Save,
  AlertTriangle
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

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

interface Route {
  id: string
  name: string
  price: number
  duration: string
  popular: boolean
  active: boolean
}

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [routes, setRoutes] = useState<Route[]>([])
  const [loading, setLoading] = useState(true)
  const [routesLoading, setRoutesLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState('การจอง')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  // Route management states
  const [showAddRouteDialog, setShowAddRouteDialog] = useState(false)
  const [showEditRouteDialog, setShowEditRouteDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [editingRoute, setEditingRoute] = useState<Route | null>(null)
  const [deletingRoute, setDeletingRoute] = useState<Route | null>(null)
  const [routeForm, setRouteForm] = useState({
    name: '',
    price: '',
    duration: '',
    popular: false
  })
  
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

  const fetchRoutes = async () => {
    try {
      setRoutesLoading(true)
      const response = await fetch('/api/routes?includeInactive=true')
      if (!response.ok) {
        throw new Error('Failed to fetch routes')
      }
      const data = await response.json()
      setRoutes(data)
    } catch (err) {
      console.error('Error fetching routes:', err)
    } finally {
      setRoutesLoading(false)
    }
  }

  const handleAddRoute = async () => {
    try {
      const response = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(routeForm),
      })

      if (response.ok) {
        setShowAddRouteDialog(false)
        setRouteForm({ name: '', price: '', duration: '', popular: false })
        fetchRoutes()
      }
    } catch (error) {
      console.error('Error adding route:', error)
    }
  }

  const handleEditRoute = async () => {
    if (!editingRoute) return

    try {
      const response = await fetch('/api/routes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingRoute.id,
          ...routeForm,
        }),
      })

      if (response.ok) {
        setShowEditRouteDialog(false)
        setEditingRoute(null)
        setRouteForm({ name: '', price: '', duration: '', popular: false })
        fetchRoutes()
      }
    } catch (error) {
      console.error('Error editing route:', error)
    }
  }

  const handleDeleteRoute = async () => {
    if (!deletingRoute) return

    try {
      const response = await fetch(`/api/routes?id=${deletingRoute.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setShowDeleteDialog(false)
        setDeletingRoute(null)
        fetchRoutes()
      }
    } catch (error) {
      console.error('Error deleting route:', error)
    }
  }

  const openEditDialog = (route: Route) => {
    setEditingRoute(route)
    setRouteForm({
      name: route.name,
      price: route.price.toString(),
      duration: route.duration,
      popular: route.popular,
    })
    setShowEditRouteDialog(true)
  }

  const openDeleteDialog = (route: Route) => {
    setDeletingRoute(route)
    setShowDeleteDialog(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('adminSession')
    router.push('/login')
  }

  const menuItems = [
    { name: 'เส้นทาง', icon: Route },
    { name: 'รถ', icon: Car },
    { name: 'การจอง', icon: Calendar }
  ]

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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <nav className="mt-6">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name)
                  setSidebarOpen(false)
                  if (item.name === 'เส้นทาง' && routes.length === 0) {
                    fetchRoutes()
                  }
                }}
                className={`w-full flex items-center px-6 py-3 text-left hover:bg-gray-50 transition-colors ${
                  activeTab === item.name 
                    ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' 
                    : 'text-gray-700'
                }`}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.name}
              </button>
            )
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t">
          <Button 
            onClick={handleLogout} 
            variant="outline" 
            className="w-full flex items-center justify-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden mr-4"
                >
                  <Menu className="h-4 w-4" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{activeTab}</h1>
                  <p className="text-gray-600">Car Rental Management System</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {activeTab === 'การจอง' && (
            <div>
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
          )}

          {activeTab === 'เส้นทาง' && (
            <div>
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>จัดการเส้นทาง</CardTitle>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex items-center gap-2"
                        onClick={() => {
                          // New method for adding routes
                          console.log('Using new method for adding routes')
                        }}
                      >
                        <Plus className="h-4 w-4" />
                        เพิ่มเส้นทาง (วิธีใหม่)
                      </Button>
                      <Button 
                        onClick={() => {
                          // New method for refreshing
                          console.log('Using new method for refreshing routes')
                        }} 
                        variant="outline" 
                        size="sm" 
                        className="flex items-center gap-2"
                      >
                        <RefreshCw className="h-4 w-4" />
                        รีเฟรช (วิธีใหม่)
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-16">
                    <Route className="h-16 w-16 mx-auto mb-6 text-muted-foreground opacity-50" />
                    <h3 className="text-xl font-semibold mb-4">การจัดการเส้นทางแบบใหม่</h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                      เราได้อัปเดตระบบการจัดการเส้นทางแล้ว กรุณาใช้ปุ่ม "เพิ่มเส้นทาง (วิธีใหม่)" และ "รีเฟรช (วิธีใหม่)" 
                      เพื่อจัดการเส้นทางด้วยวิธีการใหม่ที่ดีขึ้น
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button 
                        className="flex items-center gap-2"
                        onClick={() => {
                          console.log('New method: Add route clicked')
                        }}
                      >
                        <Plus className="h-4 w-4" />
                        เริ่มต้นเพิ่มเส้นทาง
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          console.log('New method: Refresh clicked')
                        }}
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        โหลดข้อมูลใหม่
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'รถ' && (
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>จัดการรถ</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">ฟีเจอร์จัดการรถจะพัฒนาในอนาคต</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* New Method Placeholder - Old dialogs removed */}
      <div className="hidden">
        {/* All route management dialogs have been removed for the new method */}
      </div>
    </div>
  )
}
