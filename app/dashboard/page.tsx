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
                      <Dialog open={showAddRouteDialog} onOpenChange={setShowAddRouteDialog}>
                        <DialogTrigger asChild>
                          <Button size="sm" className="flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            เพิ่มเส้นทาง
                          </Button>
                        </DialogTrigger>
                      </Dialog>
                      <Button onClick={fetchRoutes} variant="outline" size="sm" className="flex items-center gap-2">
                        <RefreshCw className="h-4 w-4" />
                        รีเฟรช
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {routesLoading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>กำลังโหลดเส้นทาง...</p>
                    </div>
                  ) : routes.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Route className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>ไม่พบข้อมูลเส้นทาง</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {routes.map((route) => (
                        <Card key={route.id} className="relative">
                          {route.popular && (
                            <div className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                              ยอดนิยม
                            </div>
                          )}
                          <CardHeader className="text-center pb-4">
                            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                              <Route className="h-6 w-6 text-blue-600" />
                            </div>
                            <CardTitle className="text-lg">{route.name}</CardTitle>
                            <p className="text-sm text-muted-foreground">{route.duration}</p>
                          </CardHeader>
                          <CardContent className="text-center">
                            <div className="text-2xl font-bold text-blue-600 mb-4">
                              ฿{route.price.toLocaleString()}
                            </div>
                            <div className="flex justify-between items-center text-sm text-muted-foreground mb-4">
                              <span>สถานะ:</span>
                              <Badge variant={route.active ? "default" : "secondary"}>
                                {route.active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                              </Badge>
                            </div>
                            <div className="flex gap-2 justify-center">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditDialog(route)}
                                className="flex items-center gap-1"
                              >
                                <Edit className="h-3 w-3" />
                                แก้ไข
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => openDeleteDialog(route)}
                                className="flex items-center gap-1"
                              >
                                <Trash2 className="h-3 w-3" />
                                ลบ
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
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

      {/* Add Route Dialog */}
      <Dialog open={showAddRouteDialog} onOpenChange={setShowAddRouteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>เพิ่มเส้นทางใหม่</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="route-name">ชื่อเส้นทาง</Label>
              <Input
                id="route-name"
                value={routeForm.name}
                onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })}
                placeholder="เช่น สุวรรณภูมิ ⇄ พัทยา"
              />
            </div>
            <div>
              <Label htmlFor="route-price">ราคา (บาท)</Label>
              <Input
                id="route-price"
                type="number"
                value={routeForm.price}
                onChange={(e) => setRouteForm({ ...routeForm, price: e.target.value })}
                placeholder="1200"
              />
            </div>
            <div>
              <Label htmlFor="route-duration">ระยะเวลา</Label>
              <Input
                id="route-duration"
                value={routeForm.duration}
                onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })}
                placeholder="เช่น 1.5 ชม."
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="route-popular"
                checked={routeForm.popular}
                onCheckedChange={(checked) => setRouteForm({ ...routeForm, popular: !!checked })}
              />
              <Label htmlFor="route-popular">เส้นทางยอดนิยม</Label>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleAddRoute} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                บันทึก
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowAddRouteDialog(false)
                  setRouteForm({ name: '', price: '', duration: '', popular: false })
                }}
                className="flex-1"
              >
                ยกเลิก
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Route Dialog */}
      <Dialog open={showEditRouteDialog} onOpenChange={setShowEditRouteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>แก้ไขเส้นทาง</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-route-name">ชื่อเส้นทาง</Label>
              <Input
                id="edit-route-name"
                value={routeForm.name}
                onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })}
                placeholder="เช่น สุวรรณภูมิ ⇄ พัทยา"
              />
            </div>
            <div>
              <Label htmlFor="edit-route-price">ราคา (บาท)</Label>
              <Input
                id="edit-route-price"
                type="number"
                value={routeForm.price}
                onChange={(e) => setRouteForm({ ...routeForm, price: e.target.value })}
                placeholder="1200"
              />
            </div>
            <div>
              <Label htmlFor="edit-route-duration">ระยะเวลา</Label>
              <Input
                id="edit-route-duration"
                value={routeForm.duration}
                onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })}
                placeholder="เช่น 1.5 ชม."
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="edit-route-popular"
                checked={routeForm.popular}
                onCheckedChange={(checked) => setRouteForm({ ...routeForm, popular: !!checked })}
              />
              <Label htmlFor="edit-route-popular">เส้นทางยอดนิยม</Label>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleEditRoute} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                บันทึก
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowEditRouteDialog(false)
                  setEditingRoute(null)
                  setRouteForm({ name: '', price: '', duration: '', popular: false })
                }}
                className="flex-1"
              >
                ยกเลิก
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              ยืนยันการลบเส้นทาง
            </AlertDialogTitle>
            <AlertDialogDescription>
              คุณแน่ใจหรือไม่ที่จะลบเส้นทาง "{deletingRoute?.name}"?
              <br />
              <span className="text-sm text-muted-foreground mt-2 block">
                หากเส้นทางนี้มีการจองอยู่ ระบบจะปิดการใช้งานแทนการลบ
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRoute} className="bg-red-600 hover:bg-red-700">
              ลบเส้นทาง
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
