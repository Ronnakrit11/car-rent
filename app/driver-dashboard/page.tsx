"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Car,
  LogOut,
  User,
  Phone,
  CheckCircle,
  Calendar,
  Clock,
  Check,
  X,
  Menu,
  ClipboardList,
  MapPin,
  DollarSign,
} from "lucide-react";

interface DriverSession {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: string;
  loginTime: number;
}

interface AvailabilityData {
  date: string;
  availability: {
    id: string;
    isAvailable: boolean;
    confirmedAt: string;
    pickupOrigin?: string | null;
  } | null;
  hasConfirmed: boolean;
}

interface PickupOrigin {
  id: string;
  name: string;
  value: string;
  active: boolean;
  order: number;
}

interface JobData {
  totalJobs: number;
  upcomingJobs: any[];
  completedJobs: any[];
  cancelledJobs: any[];
  upcomingCount: number;
  completedCount: number;
  cancelledCount: number;
}

export default function DriverDashboardPage() {
  const router = useRouter();
  const [driver, setDriver] = useState<DriverSession | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [availabilityData, setAvailabilityData] =
    useState<AvailabilityData | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [jobData, setJobData] = useState<JobData | null>(null);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [pickupOrigins, setPickupOrigins] = useState<PickupOrigin[]>([]);
  const [showPickupOriginSelector, setShowPickupOriginSelector] =
    useState(false);
  const [selectedPickupOrigin, setSelectedPickupOrigin] = useState<
    string | null
  >(null);
  const [jobOriginFilter, setJobOriginFilter] = useState<string>("all");

  useEffect(() => {
    // Check driver session
    const session = localStorage.getItem("driverSession");
    if (!session) {
      router.push("/sign-in");
      return;
    }

    try {
      const sessionData = JSON.parse(session);
      const loginTime = sessionData.loginTime;
      const currentTime = Date.now();
      const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours

      if (currentTime - loginTime > sessionDuration) {
        localStorage.removeItem("driverSession");
        router.push("/sign-in");
        return;
      }

      setDriver(sessionData);
      setIsAuthenticated(true);
      fetchAvailability(sessionData.id);
      fetchJobs(sessionData.id);
      fetchPickupOrigins();
    } catch (err) {
      localStorage.removeItem("driverSession");
      router.push("/sign-in");
    }
  }, [router]);

  const fetchPickupOrigins = async () => {
    try {
      const response = await fetch("/api/pickup-origins");
      if (response.ok) {
        const data = await response.json();
        setPickupOrigins(data);
      }
    } catch (error) {
      console.error("Error fetching pickup origins:", error);
    }
  };

  const fetchAvailability = async (driverId: string) => {
    try {
      const response = await fetch(
        `/api/driver-availability?driverId=${driverId}`,
      );
      if (response.ok) {
        const data = await response.json();
        setAvailabilityData(data);
      }
    } catch (error) {
      console.error("Error fetching availability:", error);
    }
  };

  const fetchJobs = async (driverId: string) => {
    setLoadingJobs(true);
    try {
      const response = await fetch(`/api/driver-jobs?driverId=${driverId}`);
      if (response.ok) {
        const data = await response.json();
        setJobData(data);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoadingJobs(false);
    }
  };

  const handleConfirmAvailability = async (
    isAvailable: boolean,
    pickupOrigin?: string | null,
  ) => {
    if (!driver) return;

    setConfirming(true);
    try {
      const response = await fetch("/api/driver-availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driverId: driver.id,
          isAvailable,
          pickupOrigin: pickupOrigin ?? null,
        }),
      });

      if (response.ok) {
        fetchAvailability(driver.id);
        setShowPickupOriginSelector(false);
        setSelectedPickupOrigin(null);
        alert(
          isAvailable
            ? "ยืนยันว่างสำหรับวันพรุ่งนี้เรียบร้อย!"
            : "ยืนยันไม่ว่างสำหรับวันพรุ่งนี้เรียบร้อย!",
        );
      } else {
        alert("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
      }
    } catch (error) {
      console.error("Error confirming availability:", error);
      alert("เกิดข้ฯผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setConfirming(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("driverSession");
    router.push("/sign-in");
  };

  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  const menuItems = [
    { name: "dashboard", label: "แดชบอร์ด", icon: Car },
    { name: "availability", label: "ยืนยันสถานะ", icon: Calendar },
    { name: "jobs", label: "คิวงานของฉัน", icon: ClipboardList },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };

  const getCarTypeDisplayName = (carType: string) => {
    switch (carType) {
      case "sedan":
        return "SEDAN";
      case "innova":
        return "INNOVA";
      case "fortuner":
        return "FORTUNER";
      case "van":
        return "VAN";
      default:
        return carType.toUpperCase();
    }
  };

  // ฟังก์ชันแปลงชื่อต้นทาง/ปลายทางเป็นภาษาไทย
  const getLocationDisplayName = (locationKey: string) => {
    const locationMap: { [key: string]: string } = {
      // สนามบิน
      suvarnabhumi: "สนามบินสุวรรณภูมิ",
      donmueang: "สนามบินดอนเมือง",
      "suvarnabhumi-donmueang": "สนามบินสุวรรณภูมิ/ดอนเมือง",

      // จังหวัด/เมือง
      pattaya: "พัทยา",
      "banphe-huahin": "ท่าเรือบ้านเพ / หัวหิน",
      "banphe-port": "ท่าเรือบ้านเพ",
      "in-city": "ในเมือง (กรุงเทพฯ)",

      // พื้นที่
      "samutprakarn-thonglor-sukhumvit": "สมุทรปราการ / ทองหล่อ / สุขุมวิท",
      "donmueang-jaengwattana-bangkhen-charoennakorn":
        "ดอนเมือง / แจ้งวัฒนะ / บางเขน / เจริญนคร",
      "pattaya-jaengwattana-bangkhen-charoennakorn":
        "พัทยา / แจ้งวัฒนะ / บางเขน / เจริญนคร",
    };

    return locationMap[locationKey] || locationKey;
  };

  // Filter driver jobs by origin
  const filteredDriverJobs = jobOriginFilter === "all"
    ? (jobData?.upcomingJobs || [])
    : (jobData?.upcomingJobs || []).filter((j: any) =>
        j.origin === jobOriginFilter || j.originPlace?.toLowerCase().includes(jobOriginFilter?.toLowerCase())
      );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b bg-gradient-to-r from-green-500 to-emerald-600">
          <h2 className="text-lg font-semibold text-white">เมนูคนขับ</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav className="mt-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center px-6 py-3 text-left hover:bg-green-50 transition-colors ${
                  activeTab === item.name
                    ? "bg-green-50 text-green-600 border-r-2 border-green-600"
                    : "text-gray-700"
                }`}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full flex items-center justify-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            ออกจากระบบ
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
        <div className="bg-white shadow-lg border-b border-gray-200">
          <div className="px-6 py-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden mr-4 hover:bg-gray-100"
                >
                  <Menu className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full">
                    <Car className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      {activeTab === "dashboard" && "แดชบอร์ดคนขับ"}
                      {activeTab === "availability" && "ยืนยันสถานะ"}
                      {activeTab === "jobs" && "คิวงานของฉัน"}
                    </h1>
                    <p className="text-gray-500 mt-1">
                      ยินดีต้อนรับ, {driver?.firstName}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8">
          {activeTab === "dashboard" && (
            <div>
              {/* Welcome Card */}
              <Card className="border-0 shadow-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white mb-8">
                <CardContent className="pt-8 pb-8">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-bold border-4 border-white/30">
                      {driver?.firstName.charAt(0)}
                      {driver?.lastName.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold mb-2">
                        {driver?.firstName} {driver?.lastName}
                      </h2>
                      <div className="flex items-center gap-2 text-green-100">
                        <CheckCircle className="h-5 w-5" />
                        <span className="text-lg">
                          คนขับที่ได้รับการอนุมัติ
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Info Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-700">
                      <User className="h-5 w-5 text-green-600" />
                      ข้อมูลส่วนตัว
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-500">ชื่อ-นามสกุล</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {driver?.firstName} {driver?.lastName}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">เบอร์โทรศัพท์</p>
                        <p className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <Phone className="h-4 w-4 text-green-600" />
                          {driver?.phone}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-700">
                      <Car className="h-5 w-5 text-green-600" />
                      สถานะ
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-500">สถานะการอนุมัติ</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold flex items-center gap-2">
                            <CheckCircle className="h-4 w-4" />
                            อนุมัติแล้ว
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">การเข้าสู่ระบบ</p>
                        <p className="text-lg font-semibold text-gray-900">
                          เข้าสู่ระบบแล้ว
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Coming Soon Section */}
              <Card className="border-0 shadow-lg">
                <CardContent className="py-12 text-center">
                  <Car className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    กำลังพัฒนา
                  </h3>
                  <p className="text-gray-600">
                    ฟีเจอร์การจัดการงานและรายการเดินทางจะเปิดให้ใช้งานเร็วๆ นี้
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "availability" && (
            <div>
              {/* Availability Confirmation Card */}
              <Card className="border-0 shadow-2xl mb-8">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <Calendar className="h-6 w-6 text-green-600" />
                    ยืนยันสถานะสำหรับวันพรุ่งนี้
                  </CardTitle>
                  <p className="text-gray-600 mt-2">
                    กรุณายืนยันว่าคุณพร้อมรับงานในวันพรุ่งนี้หรือไม่
                  </p>
                </CardHeader>
                <CardContent className="pt-8">
                  {availabilityData && (
                    <div className="mb-6">
                      <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <Clock className="h-8 w-8 text-blue-600" />
                        <div>
                          <p className="text-sm text-gray-600">
                            วันที่ต้องยืนยัน
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {formatDate(availabilityData.date)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {availabilityData?.hasConfirmed ? (
                    <div className="space-y-6">
                      <div
                        className={`p-6 rounded-xl border-2 ${
                          availabilityData.availability?.isAvailable
                            ? "bg-green-50 border-green-300"
                            : "bg-red-50 border-red-300"
                        }`}
                      >
                        <div className="flex items-center gap-4 mb-4">
                          {availabilityData.availability?.isAvailable ? (
                            <Check className="h-12 w-12 text-green-600" />
                          ) : (
                            <X className="h-12 w-12 text-red-600" />
                          )}
                          <div>
                            <h3
                              className={`text-2xl font-bold ${
                                availabilityData.availability?.isAvailable
                                  ? "text-green-900"
                                  : "text-red-900"
                              }`}
                            >
                              {availabilityData.availability?.isAvailable
                                ? "ยืนยันว่างแล้ว ✓"
                                : "ยืนยันไม่ว่างแล้ว"}
                            </h3>
                            <p className="text-gray-600 mt-1">
                              ยืนยันเมื่อ:{" "}
                              {availabilityData.availability?.confirmedAt
                                ? new Date(
                                    availabilityData.availability.confirmedAt,
                                  ).toLocaleString("th-TH")
                                : "N/A"}
                            </p>
                          </div>
                        </div>
                        <Badge
                          className={
                            availabilityData.availability?.isAvailable
                              ? "bg-green-600 hover:bg-green-600"
                              : "bg-red-600 hover:bg-red-600"
                          }
                        >
                          {availabilityData.availability?.isAvailable
                            ? "พร้อมรับงาน"
                            : "ไม่พร้อมรับงาน"}
                        </Badge>
                        {availabilityData.availability?.isAvailable &&
                          availabilityData.availability?.pickupOrigin && (
                            <div className="mt-3 flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-green-600" />
                              <span className="text-sm font-medium text-green-800">
                                ต้นทางรับงาน:{" "}
                                {pickupOrigins.find(
                                  (o) =>
                                    o.value ===
                                    availabilityData.availability?.pickupOrigin,
                                )?.name ||
                                  availabilityData.availability.pickupOrigin}
                              </span>
                            </div>
                          )}
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-600 text-center">
                          ต้องการเปลี่ยนแปลงสถานะ? กดปุ่มด้านล่างเพื่อยืนยันใหม่
                        </p>
                      </div>

                      {showPickupOriginSelector ? (
                        <div className="p-6 bg-green-50 rounded-xl border-2 border-green-300">
                          <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            เลือกต้นทางรับงานวันพรุ่งนี้
                          </h4>
                          {pickupOrigins.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-2">
                              ไม่มีต้นทางให้เลือก - ยืนยันโดยไม่ระบุต้นทาง
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 gap-3 mb-4">
                              {pickupOrigins.map((origin) => (
                                <button
                                  key={origin.id}
                                  onClick={() =>
                                    setSelectedPickupOrigin(origin.value)
                                  }
                                  className={`p-4 rounded-xl border-2 font-semibold text-lg transition-all ${
                                    selectedPickupOrigin === origin.value
                                      ? "bg-green-600 text-white border-green-600 shadow-lg scale-105"
                                      : "bg-white text-gray-700 border-gray-300 hover:border-green-400 hover:bg-green-50"
                                  }`}
                                >
                                  {origin.name}
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="flex gap-3">
                            <Button
                              onClick={() =>
                                handleConfirmAvailability(
                                  true,
                                  selectedPickupOrigin,
                                )
                              }
                              disabled={
                                confirming ||
                                (pickupOrigins.length > 0 &&
                                  !selectedPickupOrigin)
                              }
                              className="flex-1 py-6 text-base bg-green-600 hover:bg-green-700"
                            >
                              <Check className="h-5 w-5 mr-2" />
                              {confirming
                                ? "กำลังบันทึก..."
                                : "ยืนยันว่างรับงาน"}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowPickupOriginSelector(false);
                                setSelectedPickupOrigin(null);
                              }}
                              className="px-6"
                            >
                              ยกเลิก
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Button
                            onClick={() => setShowPickupOriginSelector(true)}
                            disabled={confirming}
                            className="py-8 text-lg bg-green-600 hover:bg-green-700"
                          >
                            <Check className="h-6 w-6 mr-2" />
                            ว่าง - พร้อมรับงาน
                          </Button>
                          <Button
                            onClick={() => handleConfirmAvailability(false)}
                            disabled={confirming}
                            variant="destructive"
                            className="py-8 text-lg"
                          >
                            <X className="h-6 w-6 mr-2" />
                            {confirming
                              ? "กำลังบันทึก..."
                              : "ไม่ว่าง - ไม่สามารถรับงาน"}
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="p-6 bg-yellow-50 rounded-xl border-2 border-yellow-300">
                        <div className="flex items-center gap-4">
                          <Clock className="h-12 w-12 text-yellow-600" />
                          <div>
                            <h3 className="text-2xl font-bold text-yellow-900">
                              ยังไม่ได้ยืนยันสถานะ
                            </h3>
                            <p className="text-gray-600 mt-1">
                              กรุณายืนยันสถานะของคุณสำหรับวันพรุ่งนี้
                            </p>
                          </div>
                        </div>
                      </div>

                      {showPickupOriginSelector ? (
                        <div className="p-6 bg-green-50 rounded-xl border-2 border-green-300">
                          <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            เลือกต้นทางรับงานวันพรุ่งนี้
                          </h4>
                          {pickupOrigins.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-2">
                              ไม่มีต้นทางให้เลือก
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 gap-3 mb-4">
                              {pickupOrigins.map((origin) => (
                                <button
                                  key={origin.id}
                                  onClick={() =>
                                    setSelectedPickupOrigin(origin.value)
                                  }
                                  className={`p-4 rounded-xl border-2 font-semibold text-lg transition-all ${
                                    selectedPickupOrigin === origin.value
                                      ? "bg-green-600 text-white border-green-600 shadow-lg scale-105"
                                      : "bg-white text-gray-700 border-gray-300 hover:border-green-400 hover:bg-green-50"
                                  }`}
                                >
                                  {origin.name}
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="flex gap-3">
                            <Button
                              onClick={() =>
                                handleConfirmAvailability(
                                  true,
                                  selectedPickupOrigin,
                                )
                              }
                              disabled={
                                confirming ||
                                (pickupOrigins.length > 0 &&
                                  !selectedPickupOrigin)
                              }
                              className="flex-1 py-6 text-base bg-green-600 hover:bg-green-700"
                            >
                              <Check className="h-5 w-5 mr-2" />
                              {confirming
                                ? "กำลังบันทึก..."
                                : "ยืนยันว่างรับงาน"}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowPickupOriginSelector(false);
                                setSelectedPickupOrigin(null);
                              }}
                              className="px-6"
                            >
                              ยกเลิก
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Button
                            onClick={() => setShowPickupOriginSelector(true)}
                            disabled={confirming}
                            className="py-8 text-lg bg-green-600 hover:bg-green-700"
                          >
                            <Check className="h-6 w-6 mr-2" />
                            ว่าง - พร้อมรับงาน
                          </Button>
                          <Button
                            onClick={() => handleConfirmAvailability(false)}
                            disabled={confirming}
                            variant="destructive"
                            className="py-8 text-lg"
                          >
                            <X className="h-6 w-6 mr-2" />
                            {confirming
                              ? "กำลังบันทึก..."
                              : "ไม่ว่าง - ไม่สามารถรับงาน"}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Info Card */}
              <Card className="border-0 shadow-lg">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Calendar className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-2">
                        ข้อมูลสำคัญ
                      </h3>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>คุณต้องยืนยันสถานะทุกวันสำหรับวันถัดไป</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>ระบบจะใช้สถานะนี้ในการจ่ายงานให้คุณ</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>คุณสามารถเปลี่ยนแปลงสถานะได้ตลอดเวลา</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "jobs" && (
            <div>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      งานทั้งหมด
                    </CardTitle>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <ClipboardList className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {jobData?.totalJobs || 0}
                    </div>
                    <p className="text-sm text-gray-600">งานที่ได้รับมอบหมาย</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-amber-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      งานที่จะมาถึง
                    </CardTitle>
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {jobData?.upcomingCount || 0}
                    </div>
                    <p className="text-sm text-gray-600">งานที่รอดำเนินการ</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      เสร็จสิ้นแล้ว
                    </CardTitle>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {jobData?.completedCount || 0}
                    </div>
                    <p className="text-sm text-gray-600">งานที่ทำเสร็จแล้ว</p>
                  </CardContent>
                </Card>
              </div>

              {/* Origin Filter */}
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-600 mb-2">กรองตามต้นทาง:</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={jobOriginFilter === "all" ? "default" : "outline"}
                    onClick={() => setJobOriginFilter("all")}
                    className={jobOriginFilter === "all" ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    ทั้งหมด ({jobData?.upcomingJobs?.length || 0})
                  </Button>
                  {pickupOrigins.map((origin) => {
                    const count = (jobData?.upcomingJobs || []).filter(
                      (j: any) => j.origin === origin.value || j.originPlace?.toLowerCase().includes(origin.value?.toLowerCase())
                    ).length;
                    return (
                      <Button
                        key={origin.id}
                        size="sm"
                        variant={jobOriginFilter === origin.value ? "default" : "outline"}
                        onClick={() => setJobOriginFilter(origin.value)}
                        className={jobOriginFilter === origin.value ? "bg-green-600 hover:bg-green-700" : ""}
                      >
                        {origin.name} ({count})
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Jobs List */}
              <Card className="border-0 shadow-lg mb-8">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                  <CardTitle className="text-xl font-semibold text-gray-800">
                    งานที่จะมาถึง
                    {jobOriginFilter !== "all" && (
                      <span className="text-sm font-normal text-green-600 ml-2">
                        ({pickupOrigins.find((o) => o.value === jobOriginFilter)?.name || jobOriginFilter})
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  {loadingJobs ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>กำลังโหลดงาน...</p>
                    </div>
                  ) : filteredDriverJobs.length === 0 ? (
                    <div className="text-center py-12">
                      <ClipboardList className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {jobOriginFilter === "all" ? "ไม่มีงานที่จะมาถึง" : "ไม่มีงานจากต้นทางนี้"}
                      </h3>
                      <p className="text-gray-600">
                        {jobOriginFilter === "all" ? "คุณยังไม่มีงานที่รอดำเนินการ" : "ลองเลือกต้นทางอื่นหรือดูทั้งหมด"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredDriverJobs.map((job: any) => (
                        <div
                          key={job.id}
                          className="p-6 border border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">
                                {job.bookingNumber || job.bookingId}
                              </h3>
                              <p className="text-sm text-gray-600 mt-1">
                                {job.customerName} {job.customerSurname}
                              </p>
                            </div>
                            <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
                              {job.status === "CONFIRMED"
                                ? "ยืนยันแล้ว"
                                : job.status}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                                <Calendar className="h-5 w-5 text-purple-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">
                                  วันที่รับ
                                </p>
                                <p className="font-semibold text-gray-900">
                                  {job.date}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
                                <Clock className="h-5 w-5 text-orange-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">เวลา</p>
                                <p className="font-semibold text-gray-900">
                                  {job.time}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                                <Car className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">
                                  ประเภทรถ
                                </p>
                                <p className="font-semibold text-gray-900">
                                  {getCarTypeDisplayName(job.carType)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                                <DollarSign className="h-5 w-5 text-green-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">ราคา</p>
                                <p className="font-semibold text-gray-900">
                                  {formatCurrency(job.price)}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-pink-50 flex items-center justify-center">
                                <Phone className="h-5 w-5 text-pink-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">
                                  เบอร์ลูกค้า
                                </p>
                                <p className="font-semibold text-gray-900">
                                  {job.customerPhone || "-"}
                                </p>
                              </div>
                            </div>
                          </div>

                          {(job.origin || job.destination) && (
                            <div className="mb-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                              <p className="text-xs text-gray-600 font-semibold mb-2">
                                📍 เส้นทาง
                              </p>
                              <div className="space-y-2">
                                {job.origin && (
                                  <div className="flex items-start gap-2">
                                    <div className="flex-shrink-0 mt-1">
                                      <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold">
                                        A
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500">
                                        ต้นทาง
                                      </p>
                                      <p className="font-semibold text-gray-900">
                                        {getLocationDisplayName(job.origin)}
                                      </p>
                                      {job.originPlace && (
                                        <p className="text-sm text-gray-600 mt-0.5">
                                          {job.originPlace}
                                        </p>
                                      )}
                                      {job.originRoomNumber && (
                                        <p className="text-sm text-gray-600 mt-0.5">
                                          🏨 ห้อง: {job.originRoomNumber}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {job.destination && (
                                  <div className="flex items-start gap-2">
                                    <div className="flex-shrink-0 mt-1">
                                      <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold">
                                        B
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-xs text-gray-500">
                                        ปลายทาง
                                      </p>
                                      <p className="font-semibold text-gray-900">
                                        {getLocationDisplayName(
                                          job.destination,
                                        )}
                                      </p>
                                      {job.destinationPlace && (
                                        <p className="text-sm text-gray-600 mt-0.5">
                                          {job.destinationPlace}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {job.pickupLocation && (
                            <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <p className="text-xs text-gray-600 font-semibold mb-1">
                                จุดรับลูกค้า
                              </p>
                              <p className="text-sm text-gray-900">
                                {job.pickupLocation}
                              </p>
                            </div>
                          )}

                          {job.dropoffLocation && (
                            <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <p className="text-xs text-gray-600 font-semibold mb-1">
                                จุดส่งลูกค้า
                              </p>
                              <p className="text-sm text-gray-900">
                                {job.dropoffLocation}
                              </p>
                            </div>
                          )}

                          {job.specialRequests && (
                            <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <p className="text-xs text-gray-600 font-semibold mb-1">
                                คำขอพิเศษ
                              </p>
                              <p className="text-sm text-gray-900">
                                {job.specialRequests}
                              </p>
                            </div>
                          )}

                          {(job.originFlightNumber ||
                            job.destinationFlightNumber ||
                            job.originRoomNumber) && (
                            <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                              {job.originFlightNumber && (
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">
                                    เที่ยวบินต้นทาง:
                                  </span>
                                  <span>{job.originFlightNumber}</span>
                                </div>
                              )}
                              {job.destinationFlightNumber && (
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">
                                    เที่ยวบินปลายทาง:
                                  </span>
                                  <span>{job.destinationFlightNumber}</span>
                                </div>
                              )}
                              {job.originRoomNumber && (
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">
                                    🏨 เลขห้อง:
                                  </span>
                                  <span>{job.originRoomNumber}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Completed Jobs */}
              {jobData && jobData.completedJobs.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <CardTitle className="text-xl font-semibold text-gray-800">
                      งานที่เสร็จสิ้นแล้ว
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {jobData.completedJobs.map((job: any) => (
                        <div
                          key={job.id}
                          className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-gray-900">
                                {job.bookingNumber || job.bookingId}
                              </p>
                              <p className="text-sm text-gray-600">
                                {job.customerName} - {job.date}
                              </p>
                            </div>
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                              เสร็จสิ้น
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
