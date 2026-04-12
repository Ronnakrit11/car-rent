"use client"

import React, { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Eye, Route, DollarSign, Car, MapPin, MapPinned,
  Calendar, ClipboardList, CheckCircle, Users, UserPlus,
  FileText, Info, LogOut, X, Menu,
} from "lucide-react"

const menuItems = [
  { name: "แบนเนอร์",            icon: Eye,           href: "/dashboard?tab=แบนเนอร์" },
  { name: "เส้นทาง",              icon: Route,         href: "/dashboard?tab=เส้นทาง" },
  { name: "ตั้งค่าราคา",          icon: DollarSign,    href: "/dashboard?tab=ตั้งค่าราคา" },
  { name: "ประเภทรถ",             icon: Car,           href: "/dashboard/vehicles" },
  { name: "รุ่นรถ",               icon: Car,           href: "/dashboard/cars" },
  { name: "ต้นทางรับงาน",         icon: MapPin,        href: "/dashboard?tab=ต้นทางรับงาน" },
  { name: "สถานที่ท่องเที่ยว",    icon: MapPinned,     href: "/dashboard?tab=สถานที่ท่องเที่ยว" },
  { name: "การจอง",               icon: Calendar,      href: "/dashboard?tab=การจอง" },
  { name: "จ่ายงาน",              icon: ClipboardList, href: "/dashboard?tab=จ่ายงาน" },
  { name: "ประวัติการจ่ายงาน",    icon: CheckCircle,   href: "/dashboard?tab=ประวัติการจ่ายงาน" },
  { name: "คนขับ",                icon: Users,         href: "/dashboard?tab=คนขับ" },
  { name: "คำขอสมัคร",            icon: UserPlus,      href: "/dashboard?tab=คำขอสมัคร" },
  { name: "บทความ",               icon: FileText,      href: "/dashboard?tab=บทความ" },
  { name: "เกี่ยวกับเรา",         icon: Info,          href: "/dashboard?tab=เกี่ยวกับเรา" },
]

export function DashboardSidebar() {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem("adminToken")
    router.push("/sign-in")
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between h-16 px-6 border-b flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOpen(false)}
          className="lg:hidden"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <nav className="mt-6 flex-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = item.href.startsWith("/dashboard/")
            ? pathname === item.href
            : false
          return (
            <button
              key={item.name}
              onClick={() => {
                router.push(item.href)
                setOpen(false)
              }}
              className={`w-full flex items-center px-6 py-3 text-left hover:bg-gray-50 transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                  : "text-gray-700"
              }`}
            >
              <Icon className="h-5 w-5 mr-3 flex-shrink-0" />
              {item.name}
            </button>
          )
        })}
      </nav>

      <div className="p-6 border-t flex-shrink-0">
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
  )

  return (
    <>
      {/* Mobile toggle button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden bg-white shadow-md"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${
          open ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:transform-none`}
      >
        <SidebarContent />
      </div>
    </>
  )
}
