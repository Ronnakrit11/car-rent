"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RouteManagement } from "@/components/dashboard/route-management";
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
  AlertTriangle,
  Plane,
  MapPin,
  Search,
  CalendarIcon,
  UserPlus,
  CheckCircle,
  XCircle,
  Clock,
  MapPinned,
  ClipboardList,
  Phone,
  FileText,
  Info,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { TiptapEditor } from "@/components/tiptap-editor";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Booking {
  id: string;
  bookingNumber: string;
  customerName: string;
  customerSurname?: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  paymentStatus: string;
  totalPrice: number;
  price?: number;
  createdAt: string;
  pickupDate: string;
  pickupTime: string;
  date?: string;
  flightNumber: string | null;
  passengers: number;
  route: {
    name: string;
    price: number;
  };
  vehicle: {
    type: string;
  };
  car: {
    name: string;
  } | null;
  driverId?: string | null;
  driver?: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    cars?: Array<{
      id: string;
      carType: string;
      carModel: string;
      carYear: string;
    }>;
  } | null;
}

interface Route {
  id: string;
  name: string;
  price: number;
  duration: string;
  popular: boolean;
  active: boolean;
}

interface DriverApplication {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  lineId: string;
  idCardImageUrl: string;
  carImageUrl?: string;
  carModel?: string;
  carYear?: string;
  cars?: Array<{
    id: string;
    carImageUrl: string;
    carType: string;
    carModel: string;
    carYear: string;
  }>;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

function DashboardPageContent() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [driverApplications, setDriverApplications] = useState<
    DriverApplication[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [routesLoading, setRoutesLoading] = useState(false);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("การจอง");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Province states
  const [provinces, setProvinces] = useState<any[]>([]);
  const [provincesLoading, setProvincesLoading] = useState(false);
  const [provinceForm, setProvinceForm] = useState({
    id: "",
    name: "",
    imageUrl: "",
    description: "",
  });
  const [uploading, setUploading] = useState(false);
  const [editingProvince, setEditingProvince] = useState<string | null>(null);

  // Pricing config states
  const [pricingConfig, setPricingConfig] = useState<{ ratePerKm: number; commission: number }>({
    ratePerKm: 15,
    commission: 0,
  });
  const [pricingConfigLoading, setPricingConfigLoading] = useState(false);
  const [editingRatePerKm, setEditingRatePerKm] = useState<number>(15);
  const [editingCommission, setEditingCommission] = useState<number>(0);
  const [pricingConfigSaving, setPricingConfigSaving] = useState(false);

  // Article states
  const [articles, setArticles] = useState<any[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [articleForm, setArticleForm] = useState({
    id: "",
    title: "",
    description: "",
    slug: "",
    coverImage: "",
    content: "",
    published: false,
  });
  const [editingArticle, setEditingArticle] = useState<string | null>(null);
  const [showArticleDialog, setShowArticleDialog] = useState(false);

  // About page states
  const [aboutData, setAboutData] = useState<any>(null);
  const [aboutLoading, setAboutLoading] = useState(false);
  const [aboutForm, setAboutForm] = useState({
    id: "",
    title: "",
    subtitle: "",
    content: "",
    heroImage: "",
    mission: "",
    vision: "",
    phone: "",
    email: "",
    lineId: "",
    address: "",
  });
  const [aboutImageUploading, setAboutImageUploading] = useState(false);

  // Car model management states
  const [cars, setCars] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [carsLoading, setCarsLoading] = useState(false);
  const [carForm, setCarForm] = useState({
    id: "",
    name: "",
    year: "",
    features: [] as string[],
    image: "",
    rating: 4.5,
    vehicleId: "",
  });
  const [editingCar, setEditingCar] = useState<string | null>(null);
  const [carImageUploading, setCarImageUploading] = useState(false);
  const [showCarDialog, setShowCarDialog] = useState(false);
  const [featureInput, setFeatureInput] = useState("");

  // Pickup origin management states
  const [adminPickupOrigins, setAdminPickupOrigins] = useState<any[]>([]);
  const [pickupOriginsLoading, setPickupOriginsLoading] = useState(false);
  const [pickupOriginForm, setPickupOriginForm] = useState({
    id: "",
    name: "",
    value: "",
    order: 0,
  });
  const [editingPickupOrigin, setEditingPickupOrigin] = useState<string | null>(
    null,
  );

  // Available drivers for จ่ายงาน tab
  const [availableDriversForDate, setAvailableDriversForDate] = useState<any[]>(
    [],
  );
  const [availableDriversLoading, setAvailableDriversLoading] = useState(false);

  // Origin filter for จ่ายงาน tab
  const [assignOriginFilter, setAssignOriginFilter] = useState<string>("all");

  // Banner states
  const [banners, setBanners] = useState<any[]>([]);
  const [bannersLoading, setBannersLoading] = useState(false);
  const [bannerForm, setBannerForm] = useState({
    id: "",
    title: "",
    imageUrl: "",
    linkUrl: "",
    active: true,
    order: 0,
  });
  const [editingBanner, setEditingBanner] = useState<string | null>(null);
  const [bannerUploading, setBannerUploading] = useState(false);

  // Driver application states
  const [selectedApplication, setSelectedApplication] =
    useState<DriverApplication | null>(null);
  const [showApplicationDialog, setShowApplicationDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Job assignment states
  const [showDriverSelectionModal, setShowDriverSelectionModal] =
    useState(false);
  const [selectedBookingForAssignment, setSelectedBookingForAssignment] =
    useState<any | null>(null);
  const [availableDrivers, setAvailableDrivers] = useState<DriverApplication[]>(
    [],
  );
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [assigningDriver, setAssigningDriver] = useState(false);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);

  // Route management states
  const [showAddRouteDialog, setShowAddRouteDialog] = useState(false);
  const [showEditRouteDialog, setShowEditRouteDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [deletingRoute, setDeletingRoute] = useState<Route | null>(null);
  const [routeForm, setRouteForm] = useState({
    name: "",
    price: "",
    duration: "",
    popular: false,
  });

  // Origin and Destination states
  const [selectedOrigin, setSelectedOrigin] = useState("");
  const [selectedDestination, setSelectedDestination] = useState("");

  // Car selection states
  const [showCarModal, setShowCarModal] = useState(false);
  const [selectedCarType, setSelectedCarType] = useState("");

  // Price editing states
  const [isEditingPrices, setIsEditingPrices] = useState(false);
  const [editablePrices, setEditablePrices] = useState({
    sedan: 1000,
    innova: 1200,
    fortuner: 1400,
    van: 1900,
  });
  const [originalPrices, setOriginalPrices] = useState({
    sedan: 1000,
    innova: 1200,
    fortuner: 1400,
    van: 1900,
  });

  const router = useRouter();
  const searchParams = useSearchParams();

  // Read tab from URL and sync
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Fetch data when activeTab changes
  useEffect(() => {
    if (activeTab === "จ่ายงาน") {
      fetchAdminPickupOrigins();
      fetchAvailableDriversForTomorrow();
    }
    if (activeTab === "ต้นทางรับงาน") {
      fetchAdminPickupOrigins();
    }
  }, [activeTab]);

  useEffect(() => {
    // Check authentication
    const session = localStorage.getItem("adminSession");
    if (!session) {
      router.push("/login");
      return;
    }

    try {
      const sessionData = JSON.parse(session);
      const loginTime = sessionData.loginTime;
      const currentTime = Date.now();
      const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours

      if (currentTime - loginTime > sessionDuration) {
        localStorage.removeItem("adminSession");
        router.push("/login");
        return;
      }

      setIsAuthenticated(true);
      fetchBookings();
    } catch (err) {
      localStorage.removeItem("adminSession");
      router.push("/login");
    }
  }, [router]);

  // Show car modal when supported route combinations are selected
  useEffect(() => {
    if (
      (selectedOrigin === "suvarnabhumi" &&
        (selectedDestination === "pattaya" ||
          selectedDestination === "banphe-huahin")) ||
      (selectedOrigin === "donmueang" &&
        (selectedDestination ===
          "pattaya-jaengwattana-bangkhen-charoennakorn" ||
          selectedDestination === "pattaya")) ||
      (selectedOrigin === "samutprakarn-thonglor-sukhumvit" &&
        (selectedDestination === "pattaya" ||
          selectedDestination === "banphe-huahin")) ||
      (selectedOrigin === "donmueang-jaengwattana-bangkhen-charoennakorn" &&
        (selectedDestination === "pattaya" ||
          selectedDestination === "banphe-port")) ||
      (selectedOrigin === "suvarnabhumi-donmueang" &&
        selectedDestination === "in-city")
    ) {
      setShowCarModal(true);
      fetchPrices();
    } else {
      setShowCarModal(false);
      setSelectedCarType("");
    }
  }, [selectedOrigin, selectedDestination]);

  // Debug: Log booking structure to understand date fields
  useEffect(() => {
    if (bookings.length > 0) {
      console.log("Sample booking structure:", bookings[0]);
    }
  }, [bookings]);

  const fetchPrices = async () => {
    try {
      const response = await fetch(
        `/api/prices?origin=${selectedOrigin}&destination=${selectedDestination}`,
      );
      if (response.ok) {
        const data = await response.json();
        setEditablePrices(data.prices);
        setOriginalPrices(data.prices);
      }
    } catch (error) {
      console.error("Error fetching prices:", error);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/bookings");
      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }
      const data = await response.json();
      // Filter to show only paid bookings
      const paidBookings = data.filter(
        (booking: any) => booking.paymentStatus === "PAID",
      );
      setBookings(paidBookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const fetchRoutes = async () => {
    try {
      setRoutesLoading(true);
      const response = await fetch("/api/routes?includeInactive=true");
      if (!response.ok) {
        throw new Error("Failed to fetch routes");
      }
      const data = await response.json();
      setRoutes(data);
    } catch (err) {
      console.error("Error fetching routes:", err);
    } finally {
      setRoutesLoading(false);
    }
  };

  const fetchDriverApplications = async () => {
    try {
      setApplicationsLoading(true);
      const response = await fetch("/api/drivers");
      if (response.ok) {
        const data = await response.json();
        // Fetch all driver applications (no filter) so both PENDING and APPROVED are available
        setDriverApplications(data);
      }
    } catch (error) {
      console.error("Error fetching driver applications:", error);
    } finally {
      setApplicationsLoading(false);
    }
  };

  const fetchProvinces = async () => {
    try {
      setProvincesLoading(true);
      const response = await fetch("/api/provinces");
      if (response.ok) {
        const data = await response.json();
        setProvinces(data);
      }
    } catch (error) {
      console.error("Error fetching provinces:", error);
    } finally {
      setProvincesLoading(false);
    }
  };

  const fetchPricingConfig = async () => {
    try {
      setPricingConfigLoading(true);
      const response = await fetch("/api/pricing-config");
      if (response.ok) {
        const data = await response.json();
        setPricingConfig(data);
        setEditingRatePerKm(data.ratePerKm);
        setEditingCommission(data.commission ?? 0);
      }
    } catch (error) {
      console.error("Error fetching pricing config:", error);
    } finally {
      setPricingConfigLoading(false);
    }
  };

  const savePricingConfig = async () => {
    try {
      setPricingConfigSaving(true);
      const response = await fetch("/api/pricing-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ratePerKm: editingRatePerKm, commission: editingCommission }),
      });
      if (response.ok) {
        const data = await response.json();
        setPricingConfig(data.config);
        alert("บันทึกอัตราค่าบริการสำเร็จ!");
      }
    } catch (error) {
      console.error("Error saving pricing config:", error);
      alert("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setPricingConfigSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setProvinceForm({ ...provinceForm, imageUrl: data.url });
        alert("อัพโหลดรูปภาพสำเร็จ!");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProvince = async () => {
    if (
      !provinceForm.name ||
      !provinceForm.imageUrl ||
      !provinceForm.description
    ) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      const url = editingProvince ? "/api/provinces" : "/api/provinces";
      const method = editingProvince ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(provinceForm),
      });

      if (response.ok) {
        fetchProvinces();
        setProvinceForm({ id: "", name: "", imageUrl: "", description: "" });
        setEditingProvince(null);
        alert(editingProvince ? "แก้ไขจังหวัดสำเร็จ" : "เพิ่มจังหวัดสำเร็จ");
      }
    } catch (error) {
      console.error("Error saving province:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleEditProvince = (province: any) => {
    setProvinceForm({
      id: province.id,
      name: province.name,
      imageUrl: province.imageUrl,
      description: province.description,
    });
    setEditingProvince(province.id);
  };

  const handleDeleteProvince = async (id: string) => {
    if (!confirm("คุณต้องการลบจังหวัดนี้ใช่หรือไม่?")) return;

    try {
      const response = await fetch(`/api/provinces?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchProvinces();
        alert("ลบจังหวัดสำเร็จ");
      }
    } catch (error) {
      console.error("Error deleting province:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleCancelProvinceEdit = () => {
    setProvinceForm({ id: "", name: "", imageUrl: "", description: "" });
    setEditingProvince(null);
  };

  // Banner functions
  const fetchBanners = async () => {
    try {
      setBannersLoading(true);
      const response = await fetch("/api/banners?includeInactive=true");
      if (response.ok) {
        const data = await response.json();
        setBanners(data);
      }
    } catch (error) {
      console.error("Error fetching banners:", error);
    } finally {
      setBannersLoading(false);
    }
  };

  const handleBannerImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setBannerUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setBannerForm({ ...bannerForm, imageUrl: data.url });
        alert("อัพโหลดรูปแบนเนอร์สำเร็จ!");
      } else {
        const error = await response.json();
        alert("เกิดข้อผิดพลาด: " + (error.details || error.error));
      }
    } catch (error) {
      console.error("Error uploading banner image:", error);
      alert("เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ");
    } finally {
      setBannerUploading(false);
    }
  };

  const handleSaveBanner = async () => {
    if (!bannerForm.title || !bannerForm.imageUrl) {
      alert("กรุณากรอกชื่อและอัพโหลดรูปภาพ");
      return;
    }

    try {
      const url = "/api/banners";
      const method = editingBanner ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bannerForm),
      });

      if (response.ok) {
        fetchBanners();
        setBannerForm({
          id: "",
          title: "",
          imageUrl: "",
          linkUrl: "",
          active: true,
          order: 0,
        });
        setEditingBanner(null);
        alert(editingBanner ? "แก้ไขแบนเนอร์สำเร็จ" : "เพิ่มแบนเนอร์สำเร็จ");
      } else {
        const error = await response.json();
        alert(error.error || "เกิดข้อผิดพลาด");
      }
    } catch (error) {
      console.error("Error saving banner:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleEditBanner = (banner: any) => {
    setBannerForm({
      id: banner.id,
      title: banner.title,
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl || "",
      active: banner.active,
      order: banner.order,
    });
    setEditingBanner(banner.id);
  };

  const handleDeleteBanner = async (id: string) => {
    if (!confirm("คุณต้องการลบแบนเนอร์นี้ใช่หรือไม่?")) return;

    try {
      const response = await fetch(`/api/banners?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchBanners();
        alert("ลบแบนเนอร์สำเร็จ");
      }
    } catch (error) {
      console.error("Error deleting banner:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleCancelBannerEdit = () => {
    setBannerForm({
      id: "",
      title: "",
      imageUrl: "",
      linkUrl: "",
      active: true,
      order: 0,
    });
    setEditingBanner(null);
  };

  // About page functions
  const fetchAboutData = async () => {
    try {
      setAboutLoading(true);
      const response = await fetch("/api/about");
      if (response.ok) {
        const data = await response.json();
        setAboutData(data);
        setAboutForm({
          id: data.id,
          title: data.title || "",
          subtitle: data.subtitle || "",
          content: data.content || "",
          heroImage: data.heroImage || "",
          mission: data.mission || "",
          vision: data.vision || "",
          phone: data.phone || "",
          email: data.email || "",
          lineId: data.lineId || "",
          address: data.address || "",
        });
      }
    } catch (error) {
      console.error("Error fetching about data:", error);
    } finally {
      setAboutLoading(false);
    }
  };

  const handleAboutImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setAboutImageUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setAboutForm({ ...aboutForm, heroImage: data.url });
        alert("อัพโหลดรูปภาพสำเร็จ!");
      } else {
        const error = await response.json();
        alert("เกิดข้อผิดพลาด: " + (error.details || error.error));
      }
    } catch (error) {
      console.error("Error uploading about image:", error);
      alert("เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ");
    } finally {
      setAboutImageUploading(false);
    }
  };

  const handleSaveAbout = async () => {
    if (!aboutForm.content) {
      alert("กรุณากรอกเนื้อหาหลัก");
      return;
    }

    try {
      const response = await fetch("/api/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aboutForm),
      });

      if (response.ok) {
        const data = await response.json();
        setAboutData(data);
        alert("บันทึกข้อมูลเกี่ยวกับเราสำเร็จ!");
      } else {
        const error = await response.json();
        alert(error.error || "เกิดข้อผิดพลาด");
      }
    } catch (error) {
      console.error("Error saving about data:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const fetchArticles = async () => {
    try {
      setArticlesLoading(true);
      const response = await fetch("/api/articles?includeUnpublished=true");
      if (response.ok) {
        const data = await response.json();
        setArticles(data);
      }
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      setArticlesLoading(false);
    }
  };

  const handleCoverImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setArticleForm({ ...articleForm, coverImage: data.url });
        alert("อัพโหลดรูปปกสำเร็จ!");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveArticle = async () => {
    if (
      !articleForm.title ||
      !articleForm.description ||
      !articleForm.slug ||
      !articleForm.coverImage ||
      !articleForm.content
    ) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      const url = "/api/articles";
      const method = editingArticle ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(articleForm),
      });

      if (response.ok) {
        fetchArticles();
        setArticleForm({
          id: "",
          title: "",
          description: "",
          slug: "",
          coverImage: "",
          content: "",
          published: false,
        });
        setEditingArticle(null);
        setShowArticleDialog(false);
        alert(editingArticle ? "แก้ไขบทความสำเร็จ" : "เพิ่มบทความสำเร็จ");
      } else {
        const error = await response.json();
        alert(error.error || "เกิดข้อผิดพลาด");
      }
    } catch (error) {
      console.error("Error saving article:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleEditArticle = (article: any) => {
    setArticleForm({
      id: article.id,
      title: article.title,
      description: article.description,
      slug: article.slug,
      coverImage: article.coverImage,
      content: article.content,
      published: article.published,
    });
    setEditingArticle(article.id);
    setShowArticleDialog(true);
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm("คุณต้องการลบบทความนี้ใช่หรือไม่?")) return;

    try {
      const response = await fetch(`/api/articles?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchArticles();
        alert("ลบบทความสำเร็จ");
      }
    } catch (error) {
      console.error("Error deleting article:", error);
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleCancelArticleEdit = () => {
    setArticleForm({
      id: "",
      title: "",
      description: "",
      slug: "",
      coverImage: "",
      content: "",
      published: false,
    });
    setEditingArticle(null);
    setShowArticleDialog(false);
  };

  const handleApproveApplication = async (id: string) => {
    try {
      const response = await fetch("/api/drivers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "APPROVED" }),
      });

      if (response.ok) {
        fetchDriverApplications();
        setShowApplicationDialog(false);
      }
    } catch (error) {
      console.error("Error approving application:", error);
    }
  };

  const handleRejectApplication = async () => {
    if (!selectedApplication) return;

    try {
      const response = await fetch("/api/drivers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedApplication.id,
          status: "REJECTED",
          rejectionReason,
        }),
      });

      if (response.ok) {
        fetchDriverApplications();
        setShowRejectDialog(false);
        setShowApplicationDialog(false);
        setRejectionReason("");
      }
    } catch (error) {
      console.error("Error rejecting application:", error);
    }
  };

  const convertBookingDateToYYYYMMDD = (dateString: string) => {
    try {
      // Check if it's Thai date format like "30/9/2568" or "14/10/2025"
      if (dateString.includes("/")) {
        const parts = dateString.split("/");
        if (parts.length === 3) {
          const day = parts[0].padStart(2, "0");
          const month = parts[1].padStart(2, "0");
          let year = parts[2];
          // Convert Buddhist year to Christian year if needed
          if (parseInt(year) > 2500) {
            year = String(parseInt(year) - 543);
          }
          return `${year}-${month}-${day}`;
        }
      }
      // If already in YYYY-MM-DD format or ISO format
      if (dateString.includes("-")) {
        const datePart = dateString.split("T")[0]; // Handle ISO datetime
        return datePart;
      }
      return dateString;
    } catch (e) {
      console.error("Error converting date:", dateString, e);
      return dateString;
    }
  };

  const handleOpenDriverSelection = async (booking: any) => {
    setSelectedBookingForAssignment(booking);
    setShowDriverSelectionModal(true);

    // Convert booking date to YYYY-MM-DD format
    const bookingDate = booking.date || booking.pickupDate;
    const formattedDate = convertBookingDateToYYYYMMDD(bookingDate);

    console.log("Original booking date:", bookingDate);
    console.log("Formatted date for API:", formattedDate);

    // ดึงคนขับที่ว่างสำหรับวันนั้น
    setLoadingDrivers(true);
    try {
      const response = await fetch(
        `/api/available-drivers?date=${formattedDate}`,
      );
      if (response.ok) {
        const data = await response.json();
        console.log("Available drivers:", data);
        setAvailableDrivers(data.availableDrivers || []);
      } else {
        const errorData = await response.json();
        console.error("API error:", errorData);
        alert(
          "ไม่สามารถดึงข้อมูลคนขับได้: " + (errorData.error || "Unknown error"),
        );
      }
    } catch (error) {
      console.error("Error fetching available drivers:", error);
      alert("เกิดข้อผิดพลาดในการดึงข้อมูลคนขับ");
    } finally {
      setLoadingDrivers(false);
    }
  };

  const handleAssignDriver = async (driverId: string) => {
    if (!selectedBookingForAssignment) return;

    setAssigningDriver(true);
    try {
      // TODO: สร้าง API endpoint สำหรับจ่ายงาน
      const response = await fetch("/api/assign-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBookingForAssignment.id,
          driverId: driverId,
        }),
      });

      if (response.ok) {
        alert("จ่ายงานสำเร็จ!");
        setShowDriverSelectionModal(false);
        setSelectedBookingForAssignment(null);
        fetchBookings(); // Refresh bookings
      } else {
        alert("เกิดข้อผิดพลาดในการจ่ายงาน");
      }
    } catch (error) {
      console.error("Error assigning driver:", error);
      alert("เกิดข้อผิดพลาดในการจ่ายงาน");
    } finally {
      setAssigningDriver(false);
    }
  };

  const handleAddRoute = async () => {
    try {
      const response = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(routeForm),
      });

      if (response.ok) {
        setShowAddRouteDialog(false);
        setRouteForm({ name: "", price: "", duration: "", popular: false });
        fetchRoutes();
      }
    } catch (error) {
      console.error("Error adding route:", error);
    }
  };

  const handleEditRoute = async () => {
    if (!editingRoute) return;

    try {
      const response = await fetch("/api/routes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingRoute.id,
          ...routeForm,
        }),
      });

      if (response.ok) {
        setShowEditRouteDialog(false);
        setEditingRoute(null);
        setRouteForm({ name: "", price: "", duration: "", popular: false });
        fetchRoutes();
      }
    } catch (error) {
      console.error("Error editing route:", error);
    }
  };

  const handleDeleteRoute = async () => {
    if (!deletingRoute) return;

    try {
      const response = await fetch(`/api/routes?id=${deletingRoute.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setShowDeleteDialog(false);
        setDeletingRoute(null);
        fetchRoutes();
      }
    } catch (error) {
      console.error("Error deleting route:", error);
    }
  };

  const openEditDialog = (route: Route) => {
    setEditingRoute(route);
    setRouteForm({
      name: route.name,
      price: route.price.toString(),
      duration: route.duration,
      popular: route.popular,
    });
    setShowEditRouteDialog(true);
  };

  const openDeleteDialog = (route: Route) => {
    setDeletingRoute(route);
    setShowDeleteDialog(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminSession");
    router.push("/login");
  };

  const handleEditPrices = () => {
    setIsEditingPrices(true);
    setOriginalPrices({ ...editablePrices });
  };

  const handleSavePrices = async () => {
    try {
      const response = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: selectedOrigin,
          destination: selectedDestination,
          prices: editablePrices,
        }),
      });

      if (response.ok) {
        console.log("Prices saved successfully:", editablePrices);
        setIsEditingPrices(false);
        setOriginalPrices({ ...editablePrices });
      } else {
        console.error("Failed to save prices");
      }
    } catch (error) {
      console.error("Error saving prices:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditablePrices({ ...originalPrices });
    setIsEditingPrices(false);
  };

  const updatePrice = (carType: string, newPrice: number) => {
    setEditablePrices((prev) => ({
      ...prev,
      [carType]: newPrice,
    }));
  };

  // ---- Car management functions ----
  const fetchCars = async () => {
    try {
      setCarsLoading(true);
      const [carsRes, vehiclesRes] = await Promise.all([
        fetch("/api/cars?includeInactive=true"),
        fetch("/api/vehicles"),
      ]);
      if (carsRes.ok) setCars(await carsRes.json());
      if (vehiclesRes.ok) setVehicles(await vehiclesRes.json());
    } catch (error) {
      console.error("Error fetching cars:", error);
    } finally {
      setCarsLoading(false);
    }
  };

  const handleCarImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCarImageUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setCarForm((prev) => ({ ...prev, image: data.url }));
      } else {
        alert("เกิดข้อผิดพลาดในการอัพโหลดรูป");
      }
    } catch {
      alert("เกิดข้อผิดพลาด");
    } finally {
      setCarImageUploading(false);
    }
  };

  const handleSaveCar = async () => {
    if (!carForm.name || !carForm.year || !carForm.vehicleId) {
      alert("กรุณากรอกชื่อรุ่น ปี และประเภทรถ");
      return;
    }
    try {
      const method = editingCar ? "PUT" : "POST";
      const body = editingCar ? { ...carForm, id: editingCar } : carForm;
      const res = await fetch("/api/cars", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        fetchCars();
        setCarForm({
          id: "",
          name: "",
          year: "",
          features: [],
          image: "",
          rating: 4.5,
          vehicleId: "",
        });
        setEditingCar(null);
        setShowCarDialog(false);
        alert(editingCar ? "แก้ไขรุ่นรถสำเร็จ" : "เพิ่มรุ่นรถสำเร็จ");
      } else {
        const err = await res.json();
        alert(err.error || "เกิดข้อผิดพลาด");
      }
    } catch {
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleEditCar = (car: any) => {
    setCarForm({
      id: car.id,
      name: car.name,
      year: car.year,
      features: car.features || [],
      image: car.image || "",
      rating: car.rating || 4.5,
      vehicleId: car.vehicleId,
    });
    setEditingCar(car.id);
    setShowCarDialog(true);
  };

  const handleDeleteCar = async (id: string) => {
    if (!confirm("ยืนยันลบรุ่นนี้?")) return;
    const res = await fetch(`/api/cars?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchCars();
      alert("ลบรุ่นรถเรียบร้อย");
    }
  };

  // ---- Pickup origin management functions ----
  const fetchAdminPickupOrigins = async () => {
    try {
      setPickupOriginsLoading(true);
      const res = await fetch("/api/pickup-origins");
      if (res.ok) setAdminPickupOrigins(await res.json());
    } catch (error) {
      console.error("Error fetching pickup origins:", error);
    } finally {
      setPickupOriginsLoading(false);
    }
  };

  const handleSavePickupOrigin = async () => {
    if (!pickupOriginForm.name || !pickupOriginForm.value) {
      alert("กรุณากรอกชื่อและรหัสต้นทาง");
      return;
    }
    try {
      const method = editingPickupOrigin ? "PUT" : "POST";
      const body = editingPickupOrigin
        ? { ...pickupOriginForm, id: editingPickupOrigin }
        : pickupOriginForm;
      const res = await fetch("/api/pickup-origins", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        fetchAdminPickupOrigins();
        setPickupOriginForm({ id: "", name: "", value: "", order: 0 });
        setEditingPickupOrigin(null);
        alert(
          editingPickupOrigin ? "แก้ไขต้นทางเรียบร้อย" : "เพิ่มต้นทางเรียบร้อย",
        );
      } else {
        const err = await res.json();
        alert(err.error || "เกิดข้อผิดพลาด");
      }
    } catch {
      alert("เกิดข้อผิดพลาด");
    }
  };

  const handleDeletePickupOrigin = async (id: string) => {
    if (!confirm("ยืนยันลบต้นทางนี้?")) return;
    const res = await fetch(`/api/pickup-origins?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      fetchAdminPickupOrigins();
      alert("ลบต้นทางเรียบร้อย");
    }
  };

  const fetchAvailableDriversForTomorrow = async () => {
    try {
      setAvailableDriversLoading(true);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
      const res = await fetch(`/api/available-drivers?date=${dateStr}`);
      if (res.ok) {
        const data = await res.json();
        setAvailableDriversForDate(data.availableDrivers || []);
      }
    } catch (error) {
      console.error("Error fetching available drivers:", error);
    } finally {
      setAvailableDriversLoading(false);
    }
  };

  const menuItems = [
    { name: "แบนเนอร์", icon: Eye },
    { name: "เส้นทาง", icon: Route },
    { name: "ตั้งค่าราคา", icon: DollarSign },
    { name: "ประเภทรถ", icon: Car, link: "/dashboard/vehicles" },
    { name: "รุ่นรถ", icon: Car, link: "/dashboard/cars" },
    { name: "ต้นทางรับงาน", icon: MapPin },
    { name: "สถานที่ท่องเที่ยว", icon: MapPinned },
    { name: "การจอง", icon: Calendar },
    { name: "จ่ายงาน", icon: ClipboardList },
    { name: "ประวัติการจ่ายงาน", icon: CheckCircle },
    { name: "คนขับ", icon: Users },
    { name: "คำขอสมัคร", icon: UserPlus },
    { name: "บทความ", icon: FileText },
    { name: "เกี่ยวกับเรา", icon: Info },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };

  // Helper function to convert UTC date to Thai timezone (GMT+7) and format as YYYY-MM-DD
  const convertToThaiDateString = (dateInput: string | Date) => {
    try {
      const date = new Date(dateInput);
      // Add 7 hours to convert from UTC to Thai time
      const thaiDate = new Date(date.getTime() + 7 * 60 * 60 * 1000);

      const year = thaiDate.getUTCFullYear();
      const month = String(thaiDate.getUTCMonth() + 1).padStart(2, "0");
      const day = String(thaiDate.getUTCDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    } catch (e) {
      console.error("Error converting date to Thai timezone:", dateInput, e);
      return null;
    }
  };

  const getOriginDisplayName = (origin: string) => {
    switch (origin) {
      case "suvarnabhumi":
        return "สุวรรณภูมิ";
      case "donmueang":
        return "ดอนเมือง";
      case "samutprakarn-thonglor-sukhumvit":
        return "สมุทรปราการ ทองหล่อ สุขุมวิท";
      default:
        return origin;
    }
  };

  const getDestinationDisplayName = (destination: string) => {
    switch (destination) {
      case "pattaya":
        return "พัทยา";
      case "banphe-huahin":
        return "ท่าเรือบ้านเพ หัวหิน";
      case "pattaya-jaengwattana-bangkhen-charoennakorn":
        return "พัทยา แจ้งวัฒนะ บางเขน เจริญนคร";
      default:
        return destination;
    }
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

  const getPaymentMethodDisplayName = (method: string) => {
    switch (method) {
      case "promptpay":
        return "พร้อมเพย์";
      case "card":
        return "บัตรเครดิต/เดบิต";
      default:
        return method;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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

  // Filter bookings based on search and date
  const filteredBookings = bookings.filter((booking: any) => {
    // Search filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      booking.bookingId?.toLowerCase().includes(searchLower) ||
      booking.bookingNumber?.toLowerCase().includes(searchLower) ||
      booking.customerName?.toLowerCase().includes(searchLower) ||
      booking.customerSurname?.toLowerCase().includes(searchLower) ||
      booking.customerEmail?.toLowerCase().includes(searchLower) ||
      `${booking.customerName} ${booking.customerSurname || ""}`
        .toLowerCase()
        .includes(searchLower);

    // Date filter - check multiple date fields
    let matchesDate = !dateFilter;
    if (dateFilter && !matchesDate) {
      // Get filter date in local timezone (YYYY-MM-DD format)
      const filterYear = dateFilter.getFullYear();
      const filterMonth = String(dateFilter.getMonth() + 1).padStart(2, "0");
      const filterDay = String(dateFilter.getDate()).padStart(2, "0");
      const filterDateStr = `${filterYear}-${filterMonth}-${filterDay}`;

      console.log("Filter date:", filterDateStr, "Selected date:", dateFilter);

      // Check booking.date field (Thai date format like "30/9/2568")
      if (booking.date) {
        try {
          // Handle Thai date format or other formats
          let bookingDate;
          if (booking.date.includes("/")) {
            // Thai format: "30/9/2568" or "30/09/2025"
            const parts = booking.date.split("/");
            if (parts.length === 3) {
              const day = parts[0].padStart(2, "0");
              const month = parts[1].padStart(2, "0");
              let year = parts[2];
              // Convert Buddhist year to Christian year if needed
              if (parseInt(year) > 2500) {
                year = String(parseInt(year) - 543);
              }
              const bookingDateStr = `${year}-${month}-${day}`;
              console.log(
                "Booking date (Thai format):",
                booking.date,
                "-> converted:",
                bookingDateStr,
              );
              matchesDate = bookingDateStr === filterDateStr;
            }
          } else {
            // ISO format
            const bookingDateStr = new Date(booking.date)
              .toISOString()
              .split("T")[0];
            console.log(
              "Booking date (ISO format):",
              booking.date,
              "-> converted:",
              bookingDateStr,
            );
            matchesDate = bookingDateStr === filterDateStr;
          }
        } catch (e) {
          console.error("Error parsing booking.date:", booking.date, e);
        }
      }

      // Check booking.pickupDate field if date doesn't match
      if (!matchesDate && booking.pickupDate) {
        const pickupDateStr = convertToThaiDateString(booking.pickupDate);
        if (pickupDateStr) {
          console.log(
            "Pickup date:",
            booking.pickupDate,
            "-> Thai time:",
            pickupDateStr,
            "Filter:",
            filterDateStr,
          );
          matchesDate = pickupDateStr === filterDateStr;
        }
      }

      // Check booking.createdAt field if still no match
      if (!matchesDate && booking.createdAt) {
        try {
          // Convert to Thai timezone (GMT+7) before comparing
          const createdDate = new Date(booking.createdAt);

          // Add 7 hours to convert from UTC to Thai time
          const thaiDate = new Date(createdDate.getTime() + 7 * 60 * 60 * 1000);

          const year = thaiDate.getUTCFullYear();
          const month = String(thaiDate.getUTCMonth() + 1).padStart(2, "0");
          const day = String(thaiDate.getUTCDate()).padStart(2, "0");
          const createdDateStr = `${year}-${month}-${day}`;

          console.log(
            "Created date:",
            booking.createdAt,
            "-> Thai time:",
            createdDateStr,
            "Filter:",
            filterDateStr,
          );
          matchesDate = createdDateStr === filterDateStr;
        } catch (e) {
          console.error(
            "Error parsing booking.createdAt:",
            booking.createdAt,
            e,
          );
        }
      }

      console.log(
        "Date match result:",
        matchesDate,
        "for booking:",
        booking.bookingId,
      );
    }

    return matchesSearch && matchesDate;
  });

  // Filter bookings for job assignment (tomorrow's bookings only, and NOT yet assigned to driver)
  const tomorrowBookings = bookings.filter((booking: any) => {
    try {
      // ถ้าจ่ายงานให้คนขับแล้ว (มี driverId) ให้ซ่อนออกจากรายการ
      if (booking.driverId) {
        return false;
      }

      // Get tomorrow's date (GMT+7)
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const tomorrowYear = tomorrow.getFullYear();
      const tomorrowMonth = String(tomorrow.getMonth() + 1).padStart(2, "0");
      const tomorrowDay = String(tomorrow.getDate()).padStart(2, "0");
      const tomorrowDateStr = `${tomorrowYear}-${tomorrowMonth}-${tomorrowDay}`;

      // Check booking.date field (Thai date format like "30/9/2568" or "14/10/2025")
      if (booking.date) {
        if (booking.date.includes("/")) {
          const parts = booking.date.split("/");
          if (parts.length === 3) {
            const day = parts[0].padStart(2, "0");
            const month = parts[1].padStart(2, "0");
            let year = parts[2];
            // Convert Buddhist year to Christian year if needed
            if (parseInt(year) > 2500) {
              year = String(parseInt(year) - 543);
            }
            const bookingDateStr = `${year}-${month}-${day}`;
            return bookingDateStr === tomorrowDateStr;
          }
        } else {
          // ISO format
          const bookingDateStr = new Date(booking.date)
            .toISOString()
            .split("T")[0];
          return bookingDateStr === tomorrowDateStr;
        }
      }

      // Check booking.pickupDate field
      if (booking.pickupDate) {
        const pickupDateStr = convertToThaiDateString(booking.pickupDate);
        if (pickupDateStr) {
          return pickupDateStr === tomorrowDateStr;
        }
      }

      return false;
    } catch (e) {
      console.error("Error filtering tomorrow bookings:", e);
      return false;
    }
  });

  // Filter tomorrow bookings by origin for job assignment
  const filteredAssignBookings = assignOriginFilter === "all"
    ? tomorrowBookings
    : tomorrowBookings.filter((b: any) =>
        b.origin === assignOriginFilter || b.originPlace?.toLowerCase().includes(assignOriginFilter?.toLowerCase())
      );

  // Calculate statistics
  const totalBookings = filteredBookings.length;
  const totalRevenue = filteredBookings.reduce(
    (sum, booking: any) => sum + (booking.price || 0),
    0,
  );
  const confirmedBookings = filteredBookings.filter(
    (b: any) => b.status === "confirmed",
  ).length;
  const pendingBookings = filteredBookings.filter(
    (b: any) => b.status === "pending",
  ).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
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
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => {
                  if ((item as any).link) {
                    router.push((item as any).link);
                    setSidebarOpen(false);
                    return;
                  }
                  setActiveTab(item.name);
                  setSidebarOpen(false);
                  if (item.name === "เส้นทาง" && routes.length === 0) {
                    fetchRoutes();
                  }
                  if (
                    item.name === "สถานที่ท่องเที่ยว" &&
                    provinces.length === 0
                  ) {
                    fetchProvinces();
                  }
                  if (
                    item.name === "คำขอสมัคร" &&
                    driverApplications.length === 0
                  ) {
                    fetchDriverApplications();
                  }
                  if (
                    item.name === "คนขับ" &&
                    driverApplications.length === 0
                  ) {
                    fetchDriverApplications();
                  }
                  if (item.name === "บทความ" && articles.length === 0) {
                    fetchArticles();
                  }
                  if (item.name === "แบนเนอร์" && banners.length === 0) {
                    fetchBanners();
                  }
                  if (item.name === "เกี่ยวกับเรา" && !aboutData) {
                    fetchAboutData();
                  }
                  if (item.name === "ตั้งค่าราคา") {
                    fetchPricingConfig();
                  }
                  if (item.name === "รุ่นรถ") {
                    fetchCars();
                  }
                  if (item.name === "ต้นทางรับงาน") {
                    fetchAdminPickupOrigins();
                  }
                  if (item.name === "จ่ายงาน") {
                    fetchAvailableDriversForTomorrow();
                    fetchAdminPickupOrigins();
                  }
                }}
                className={`w-full flex items-center px-6 py-3 text-left hover:bg-gray-50 transition-colors ${
                  activeTab === item.name
                    ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                    : "text-gray-700"
                }`}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.name}
              </button>
            );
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
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {activeTab}
                  </h1>
                  <p className="text-gray-500 mt-1">
                    Car Rental Management System
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8">
          {activeTab === "การจอง" && (
            <div>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      Total Bookings
                    </CardTitle>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {totalBookings}
                    </div>
                    <p className="text-sm text-gray-600">All time bookings</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      Total Revenue
                    </CardTitle>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {formatCurrency(totalRevenue)}
                    </div>
                    <p className="text-sm text-gray-600">Total earnings</p>
                  </CardContent>
                </Card>
              </div>

              {/* Search and Filter */}
              <Card className="border-0 shadow-lg mb-6">
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Search Input */}
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="ค้นหาด้วย ชื่อ, นามสกุล, อีเมล หรือ Booking ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    {/* Date Filter */}
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full sm:w-[240px] justify-start text-left font-normal border-gray-200 hover:bg-gray-50 overflow-hidden",
                            !dateFilter && "text-gray-500",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                          <span className="truncate">
                            {dateFilter
                              ? format(dateFilter, "dd/MM/yyyy")
                              : "เลือกวันที่"}
                          </span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto p-0"
                        align="center"
                        side="bottom"
                        sideOffset={4}
                        avoidCollisions={true}
                        collisionPadding={16}
                      >
                        <CalendarComponent
                          mode="single"
                          selected={dateFilter}
                          onSelect={setDateFilter}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>

                    {/* Clear Filters */}
                    {(searchQuery || dateFilter) && (
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSearchQuery("");
                          setDateFilter(undefined);
                        }}
                        className="w-full sm:w-auto hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="h-4 w-4 mr-2" />
                        ล้างตัวกรอง
                      </Button>
                    )}
                  </div>

                  {/* Results count */}
                  <div className="mt-4 text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                    แสดง{" "}
                    <span className="font-semibold text-gray-700">
                      {filteredBookings.length}
                    </span>{" "}
                    จาก{" "}
                    <span className="font-semibold text-gray-700">
                      {bookings.length}
                    </span>{" "}
                    การจอง
                  </div>
                </CardContent>
              </Card>

              {/* Bookings Table */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-semibold text-gray-800">
                      รายการจอง
                    </CardTitle>
                    <Button
                      onClick={fetchBookings}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                    >
                      <RefreshCw className="h-4 w-4" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>Loading bookings...</p>
                    </div>
                  ) : error ? (
                    <div className="text-center py-8 text-red-600">
                      <p>Error: {error}</p>
                      <Button onClick={fetchBookings} className="mt-4">
                        Try Again
                      </Button>
                    </div>
                  ) : filteredBookings.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Car className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">
                        {bookings.length === 0
                          ? "ไม่พบการจอง"
                          : "ไม่พบผลลัพธ์ที่ตรงกับการค้นหา"}
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4">
                      {filteredBookings.map((booking: any) => (
                        <div
                          key={booking.bookingId}
                          className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-all duration-200 hover:border-blue-200"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-bold text-xl text-gray-800">
                                {booking.bookingId}
                              </h3>
                              <p className="text-sm text-gray-500 mt-1">
                                {formatDate(booking.createdAt)}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                                ชำระแล้ว
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                            <div className="space-y-2">
                              <p className="font-semibold text-gray-700 text-base">
                                ลูกค้า
                              </p>
                              <div className="space-y-1">
                                <p className="font-medium text-gray-900">
                                  {booking.customerName}{" "}
                                  {booking.customerSurname}
                                </p>
                                <p className="text-gray-600">
                                  {booking.customerEmail}
                                </p>
                                <p className="text-gray-600">
                                  {booking.customerPhone}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <p className="font-semibold text-gray-700 text-base">
                                รายละเอียดการเดินทาง
                              </p>
                              <div className="space-y-1">
                                <p className="font-medium text-gray-900">
                                  {getOriginDisplayName(booking.origin)} →{" "}
                                  {getDestinationDisplayName(
                                    booking.destination,
                                  )}
                                </p>
                                {booking.originPlace && (
                                  <p className="text-gray-600 text-sm">
                                    📍 ต้นทาง: {booking.originPlace}
                                  </p>
                                )}
                                {booking.destinationPlace && (
                                  <p className="text-gray-600 text-sm">
                                    📍 ปลายทาง: {booking.destinationPlace}
                                  </p>
                                )}
                                {booking.originFlightNumber && (
                                  <p className="text-gray-600 text-sm">
                                    ✈️ เลขไฟลท์ต้นทาง:{" "}
                                    {booking.originFlightNumber}
                                  </p>
                                )}
                                {booking.destinationFlightNumber && (
                                  <p className="text-gray-600 text-sm">
                                    ✈️ เลขไฟลท์ปลายทาง:{" "}
                                    {booking.destinationFlightNumber}
                                  </p>
                                )}
                                {booking.originRoomNumber && (
                                  <p className="text-gray-600 text-sm">
                                    🏨 เลขห้อง: {booking.originRoomNumber}
                                  </p>
                                )}
                                <p className="text-gray-600">
                                  รถ: {getCarTypeDisplayName(booking.carType)}
                                </p>
                                <p className="text-gray-600">
                                  {booking.date} เวลา {booking.time}
                                </p>
                                <p className="text-gray-600">
                                  ชำระด้วย:{" "}
                                  {getPaymentMethodDisplayName(
                                    booking.paymentMethod,
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <p className="font-semibold text-gray-700 text-base">
                                ราคา
                              </p>
                              <p className="text-2xl font-bold text-green-600">
                                {formatCurrency(booking.price)}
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

          {activeTab === "เส้นทาง" && <RouteManagement />}

          {activeTab === "ตั้งค่าราคา" && (
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    ตั้งค่าอัตราค่าบริการ (บาท/กม.)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {pricingConfigLoading ? (
                    <div className="text-center py-8 text-gray-500">
                      กำลังโหลด...
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Current rate display */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-6">
                          <div className="text-center">
                            <p className="text-sm text-green-600 mb-2">
                              อัตราค่าบริการ
                            </p>
                            <div className="text-4xl font-bold text-green-700">
                              {pricingConfig.ratePerKm}
                            </div>
                            <p className="text-sm text-green-600 mt-1">
                              บาท / กิโลเมตร
                            </p>
                          </div>
                        </div>
                        <div className="rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 p-6">
                          <div className="text-center">
                            <p className="text-sm text-purple-600 mb-2">
                              ค่า Commission
                            </p>
                            <div className="text-4xl font-bold text-purple-700">
                              {(pricingConfig.commission ?? 0).toLocaleString()}
                            </div>
                            <p className="text-sm text-purple-600 mt-1">
                              บาท
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* How it works */}
                      <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                        <h4 className="font-semibold text-blue-800 mb-2">
                          วิธีคำนวณราคา
                        </h4>
                        <p className="text-sm text-blue-700">
                          ราคา = (ระยะทาง × อัตรา/กม.) + ค่าบวกเพิ่มรุ่นรถ + ค่า com
                        </p>
                        <p className="text-xs text-blue-500 mt-2">
                          ระบบจะคำนวณระยะทางจาก Google Maps + ค่าบวกเพิ่มรุ่นรถ (ตั้งค่าได้ในจัดการประเภทรถ) + ค่า com
                        </p>
                      </div>

                      {/* Example calculation */}
                      <div className="rounded-xl bg-gray-50 border border-gray-200 p-4">
                        <h4 className="font-semibold text-gray-700 mb-3">
                          ตัวอย่างการคำนวณ
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              สุวรรณภูมิ → พัทยา (~120 กม.)
                            </span>
                            <span className="font-bold">
                              {Math.round(
                                120 * editingRatePerKm,
                              ).toLocaleString()}{" "}
                              ฿
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              ดอนเมือง → หัวหิน (~200 กม.)
                            </span>
                            <span className="font-bold">
                              {Math.round(
                                200 * editingRatePerKm,
                              ).toLocaleString()}{" "}
                              ฿
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              กรุงเทพ → เชียงใหม่ (~700 กม.)
                            </span>
                            <span className="font-bold">
                              {Math.round(
                                700 * editingRatePerKm,
                              ).toLocaleString()}{" "}
                              ฿
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Edit rate */}
                      <div className="border-t pt-6">
                        <h4 className="font-semibold text-gray-800 mb-4">
                          เปลี่ยนอัตราค่าบริการ
                        </h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <Label
                                htmlFor="rate-per-km"
                                className="text-sm font-medium mb-1 block"
                              >
                                อัตราค่าบริการ (บาท/กม.)
                              </Label>
                              <Input
                                id="rate-per-km"
                                type="number"
                                min="0"
                                step="0.5"
                                value={editingRatePerKm}
                                onChange={(e) =>
                                  setEditingRatePerKm(
                                    parseFloat(e.target.value) || 0,
                                  )
                                }
                                className="text-lg font-bold"
                              />
                            </div>
                            <div>
                              <Label
                                htmlFor="commission"
                                className="text-sm font-medium mb-1 block"
                              >
                                ค่า Commission (บาท)
                              </Label>
                              <Input
                                id="commission"
                                type="number"
                                min="0"
                                value={editingCommission}
                                onChange={(e) =>
                                  setEditingCommission(
                                    parseInt(e.target.value) || 0,
                                  )
                                }
                                className="text-lg font-bold"
                              />
                            </div>
                          </div>
                          <div>
                            <Button
                              onClick={savePricingConfig}
                              disabled={
                                pricingConfigSaving ||
                                (editingRatePerKm === pricingConfig.ratePerKm &&
                                  editingCommission === (pricingConfig.commission ?? 0))
                              }
                              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                            >
                              {pricingConfigSaving ? (
                                <div className="flex items-center gap-2">
                                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                                  กำลังบันทึก...
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Save className="h-4 w-4" />
                                  บันทึก
                                </div>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "แบนเนอร์" && (
            <div>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      จัดการแบนเนอร์หน้าแรก
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      เพิ่ม แก้ไข และจัดการแบนเนอร์ที่แสดงบนหน้าแรก
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Add/Edit Banner Form */}
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <h3 className="font-semibold mb-4">
                        {editingBanner ? "แก้ไขแบนเนอร์" : "เพิ่มแบนเนอร์ใหม่"}
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="banner-title">
                            ชื่อแบนเนอร์ (สำหรับ admin)
                          </Label>
                          <Input
                            id="banner-title"
                            placeholder="เช่น โปรโมชั่นปีใหม่"
                            value={bannerForm.title}
                            onChange={(e) =>
                              setBannerForm({
                                ...bannerForm,
                                title: e.target.value,
                              })
                            }
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="banner-image">
                            รูปแบนเนอร์ (แนะนำ 1200x400 px หรืออัตราส่วน 3:1)
                          </Label>
                          <div className="mt-2 space-y-2">
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={handleBannerImageUpload}
                              disabled={bannerUploading}
                              className="cursor-pointer"
                            />
                            {bannerUploading && (
                              <p className="text-sm text-blue-500">
                                กำลังอัพโหลด...
                              </p>
                            )}
                            {bannerForm.imageUrl && (
                              <div className="mt-2">
                                <img
                                  src={bannerForm.imageUrl}
                                  alt="Preview"
                                  className="w-full max-w-md h-32 object-cover rounded-lg border"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="banner-link">
                            ลิงก์เมื่อคลิก (ไม่บังคับ)
                          </Label>
                          <Input
                            id="banner-link"
                            placeholder="เช่น /promotions หรือ https://example.com"
                            value={bannerForm.linkUrl}
                            onChange={(e) =>
                              setBannerForm({
                                ...bannerForm,
                                linkUrl: e.target.value,
                              })
                            }
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="banner-order">ลำดับการแสดง</Label>
                          <Input
                            id="banner-order"
                            type="number"
                            placeholder="0"
                            value={bannerForm.order}
                            onChange={(e) =>
                              setBannerForm({
                                ...bannerForm,
                                order: parseInt(e.target.value) || 0,
                              })
                            }
                            className="mt-1 w-24"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="banner-active"
                            checked={bannerForm.active}
                            onCheckedChange={(checked) =>
                              setBannerForm({
                                ...bannerForm,
                                active: checked as boolean,
                              })
                            }
                          />
                          <Label htmlFor="banner-active">เปิดใช้งาน</Label>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={handleSaveBanner}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Save className="h-4 w-4 mr-2" />
                            {editingBanner ? "บันทึกการแก้ไข" : "เพิ่มแบนเนอร์"}
                          </Button>
                          {editingBanner && (
                            <Button
                              variant="outline"
                              onClick={handleCancelBannerEdit}
                            >
                              ยกเลิก
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Banner List */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold">รายการแบนเนอร์</h3>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={fetchBanners}
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          รีเฟรช
                        </Button>
                      </div>

                      {bannersLoading ? (
                        <div className="text-center py-8">
                          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                          <p className="text-gray-500">กำลังโหลด...</p>
                        </div>
                      ) : banners.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          ยังไม่มีแบนเนอร์ กรุณาเพิ่มแบนเนอร์ใหม่
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {banners.map((banner) => (
                            <div
                              key={banner.id}
                              className="border rounded-lg overflow-hidden bg-white shadow-sm"
                            >
                              <div className="aspect-[3/1] relative">
                                <img
                                  src={banner.imageUrl}
                                  alt={banner.title}
                                  className="w-full h-full object-cover"
                                />
                                {!banner.active && (
                                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <span className="text-white font-semibold">
                                      ปิดใช้งาน
                                    </span>
                                  </div>
                                )}
                              </div>
                              <div className="p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="font-medium">
                                    {banner.title}
                                  </h4>
                                  <Badge
                                    variant={
                                      banner.active ? "default" : "secondary"
                                    }
                                  >
                                    {banner.active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-500 mb-2">
                                  ลำดับ: {banner.order}
                                </p>
                                {banner.linkUrl && (
                                  <p className="text-sm text-blue-500 truncate mb-2">
                                    {banner.linkUrl}
                                  </p>
                                )}
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditBanner(banner)}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    แก้ไข
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() =>
                                      handleDeleteBanner(banner.id)
                                    }
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    ลบ
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "รุ่นรถ" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Car className="h-5 w-5" />
                        จัดการรุ่นรถยนต์
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        เพิ่ม แก้ไข และจัดการรุ่นรถที่แสดงให้ลูกค้าเลือก
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        setCarForm({
                          id: "",
                          name: "",
                          year: "",
                          features: [],
                          image: "",
                          rating: 4.5,
                          vehicleId: "",
                        });
                        setEditingCar(null);
                        setShowCarDialog(true);
                      }}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      เพิ่มรุ่นรถใหม่
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {carsLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                      <p className="text-gray-500 mt-2">กำลังโหลด...</p>
                    </div>
                  ) : cars.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Car className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">ยังไม่มีรุ่นรถ</p>
                      <p className="text-sm text-gray-400 mt-1">
                        กดปุ่มด้านบนเพื่อเพิ่มรุ่นรถแรก
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {cars.map((car: any) => (
                        <div
                          key={car.id}
                          className={`border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all ${!car.active ? "opacity-50" : ""}`}
                        >
                          {car.image ? (
                            <img
                              src={car.image}
                              alt={car.name}
                              className="w-full h-40 object-cover"
                            />
                          ) : (
                            <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
                              <Car className="h-16 w-16 text-gray-300" />
                            </div>
                          )}
                          <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h3 className="font-bold text-gray-900">
                                  {car.name}
                                </h3>
                                <p className="text-sm text-gray-500">
                                  ปี {car.year}
                                </p>
                                {car.vehicle && (
                                  <Badge
                                    variant="outline"
                                    className="mt-1 text-xs"
                                  >
                                    {car.vehicle.type?.toUpperCase()}
                                  </Badge>
                                )}
                              </div>
                              {!car.active && (
                                <Badge className="bg-red-100 text-red-700 hover:bg-red-100 text-xs">
                                  ปิดใช้งาน
                                </Badge>
                              )}
                            </div>
                            {car.features && car.features.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {car.features
                                  .slice(0, 3)
                                  .map((f: string, i: number) => (
                                    <span
                                      key={i}
                                      className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full"
                                    >
                                      {f}
                                    </span>
                                  ))}
                                {car.features.length > 3 && (
                                  <span className="text-xs text-gray-400">
                                    +{car.features.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditCar(car)}
                                className="flex-1"
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                แก้ไข
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteCar(car.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Car Add/Edit Dialog */}
              <Dialog open={showCarDialog} onOpenChange={setShowCarDialog}>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>
                      {editingCar ? "แก้ไขรุ่นรถ" : "เพิ่มรุ่นรถใหม่"}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>ประเภทรถ</Label>
                      <Select
                        value={carForm.vehicleId}
                        onValueChange={(v) =>
                          setCarForm({ ...carForm, vehicleId: v })
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="เลือกประเภทรถ" />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicles.map((v: any) => (
                            <SelectItem key={v.id} value={v.id}>
                              {v.type?.toUpperCase()} - {v.name || v.type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>ชื่อรุ่น</Label>
                      <Input
                        value={carForm.name}
                        onChange={(e) =>
                          setCarForm({ ...carForm, name: e.target.value })
                        }
                        placeholder="เช่น Toyota Camry 2.5"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>ปีรถ</Label>
                      <Input
                        value={carForm.year}
                        onChange={(e) =>
                          setCarForm({ ...carForm, year: e.target.value })
                        }
                        placeholder="เช่น 2023"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>คะแนน (Rating)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        value={carForm.rating}
                        onChange={(e) =>
                          setCarForm({
                            ...carForm,
                            rating: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>คุณสมบัติ (Features)</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          value={featureInput}
                          onChange={(e) => setFeatureInput(e.target.value)}
                          placeholder="เช่น 4 ที่นั่ง"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && featureInput.trim()) {
                              setCarForm({
                                ...carForm,
                                features: [
                                  ...carForm.features,
                                  featureInput.trim(),
                                ],
                              });
                              setFeatureInput("");
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            if (featureInput.trim()) {
                              setCarForm({
                                ...carForm,
                                features: [
                                  ...carForm.features,
                                  featureInput.trim(),
                                ],
                              });
                              setFeatureInput("");
                            }
                          }}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      {carForm.features.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {carForm.features.map((f, i) => (
                            <span
                              key={i}
                              className="flex items-center gap-1 text-sm bg-blue-50 text-blue-700 px-2 py-1 rounded-full"
                            >
                              {f}
                              <button
                                onClick={() =>
                                  setCarForm({
                                    ...carForm,
                                    features: carForm.features.filter(
                                      (_, idx) => idx !== i,
                                    ),
                                  })
                                }
                                className="text-blue-400 hover:text-red-500"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <Label>รูปภาพรถ</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleCarImageUpload}
                        disabled={carImageUploading}
                        className="mt-1 cursor-pointer"
                      />
                      {carImageUploading && (
                        <p className="text-sm text-blue-500 mt-1">
                          กำลังอัพโหลด...
                        </p>
                      )}
                      {carForm.image && (
                        <img
                          src={carForm.image}
                          alt="Preview"
                          className="mt-2 w-full h-40 object-cover rounded-lg border"
                        />
                      )}
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <Button
                        variant="outline"
                        onClick={() => setShowCarDialog(false)}
                      >
                        ยกเลิก
                      </Button>
                      <Button
                        onClick={handleSaveCar}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {editingCar ? "บันทึกการแก้ไข" : "เพิ่มรุ่นรถ"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}

          {activeTab === "ต้นทางรับงาน" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      จัดการต้นทางรับงาน
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      เพิ่มหรือลบสถานที่ต้นทางที่คนขับสามารถเลือกได้เมื่อยืนยันความพร้อม
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Add/Edit Form */}
                  <div className="border rounded-lg p-4 bg-gray-50 mb-6">
                    <h3 className="font-semibold mb-4">
                      {editingPickupOrigin ? "แก้ไขต้นทาง" : "เพิ่มต้นทางใหม่"}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>ชื่อแสดง (ภาษาไทย)</Label>
                        <Input
                          value={pickupOriginForm.name}
                          onChange={(e) =>
                            setPickupOriginForm({
                              ...pickupOriginForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="เช่น กรุงเทพ, พัทยา"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>รหัส (Value)</Label>
                        <Input
                          value={pickupOriginForm.value}
                          onChange={(e) =>
                            setPickupOriginForm({
                              ...pickupOriginForm,
                              value: e.target.value
                                .toLowerCase()
                                .replace(/\s+/g, "-"),
                            })
                          }
                          placeholder="เช่น bangkok, pattaya"
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-400 mt-1">
                          ใช้ภาษาอังกฤษตัวเล็ก ไม่มีช่องว่าง
                        </p>
                      </div>
                      <div>
                        <Label>ลำดับ</Label>
                        <Input
                          type="number"
                          value={pickupOriginForm.order}
                          onChange={(e) =>
                            setPickupOriginForm({
                              ...pickupOriginForm,
                              order: parseInt(e.target.value) || 0,
                            })
                          }
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button
                        onClick={handleSavePickupOrigin}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {editingPickupOrigin ? "บันทึกการแก้ไข" : "เพิ่มต้นทาง"}
                      </Button>
                      {editingPickupOrigin && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setPickupOriginForm({
                              id: "",
                              name: "",
                              value: "",
                              order: 0,
                            });
                            setEditingPickupOrigin(null);
                          }}
                        >
                          ยกเลิก
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* List */}
                  {pickupOriginsLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                    </div>
                  ) : adminPickupOrigins.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <MapPin className="h-12 w-12 mx-auto mb-2 opacity-30" />
                      <p>ยังไม่มีต้นทางรับงาน</p>
                      <p className="text-sm text-gray-400 mt-1">
                        เพิ่มต้นทางด้านบน เช่น กรุงเทพ และ พัทยา
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {adminPickupOrigins.map((origin: any) => (
                        <div
                          key={origin.id}
                          className="flex items-center justify-between p-4 border rounded-xl bg-white hover:shadow-sm transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold">
                              {origin.order}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {origin.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                รหัส:{" "}
                                <span className="font-mono text-blue-600">
                                  {origin.value}
                                </span>
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setPickupOriginForm({
                                  id: origin.id,
                                  name: origin.name,
                                  value: origin.value,
                                  order: origin.order,
                                });
                                setEditingPickupOrigin(origin.id);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                handleDeletePickupOrigin(origin.id)
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Available Drivers by Origin Preview */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Users className="h-5 w-5" />
                      คนขับว่างวันพรุ่งนี้ (แยกตามต้นทาง)
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={fetchAvailableDriversForTomorrow}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {availableDriversLoading ? (
                    <div className="text-center py-6">
                      <RefreshCw className="h-6 w-6 animate-spin mx-auto text-gray-400" />
                    </div>
                  ) : availableDriversForDate.length === 0 ? (
                    <p className="text-center text-gray-500 py-6">
                      ยังไม่มีคนขับยืนยันว่างสำหรับวันพรุ่งนี้
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {adminPickupOrigins.map((origin: any) => {
                        const driversHere = availableDriversForDate.filter(
                          (d: any) => d.pickupOrigin === origin.value,
                        );
                        return (
                          <div
                            key={origin.id}
                            className="border rounded-lg overflow-hidden"
                          >
                            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-blue-600" />
                                <span className="font-semibold text-blue-900">
                                  {origin.name}
                                </span>
                              </div>
                              <Badge className="bg-blue-600">
                                {driversHere.length} คน
                              </Badge>
                            </div>
                            {driversHere.length === 0 ? (
                              <p className="text-sm text-gray-400 text-center py-3">
                                ไม่มีคนขับ
                              </p>
                            ) : (
                              <div className="divide-y">
                                {driversHere.map((d: any) => (
                                  <div
                                    key={d.id}
                                    className="flex items-center gap-3 px-4 py-2"
                                  >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-sm font-bold">
                                      {d.firstName?.charAt(0)}
                                      {d.lastName?.charAt(0)}
                                    </div>
                                    <span className="text-sm font-medium text-gray-900">
                                      {d.firstName} {d.lastName}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {d.phone}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {/* Drivers without pickup origin */}
                      {(() => {
                        const noOrigin = availableDriversForDate.filter(
                          (d: any) => !d.pickupOrigin,
                        );
                        if (noOrigin.length === 0) return null;
                        return (
                          <div className="border rounded-lg overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b">
                              <span className="font-semibold text-gray-600">
                                ไม่ระบุต้นทาง
                              </span>
                              <Badge variant="outline">
                                {noOrigin.length} คน
                              </Badge>
                            </div>
                            <div className="divide-y">
                              {noOrigin.map((d: any) => (
                                <div
                                  key={d.id}
                                  className="flex items-center gap-3 px-4 py-2"
                                >
                                  <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center text-white text-sm font-bold">
                                    {d.firstName?.charAt(0)}
                                    {d.lastName?.charAt(0)}
                                  </div>
                                  <span className="text-sm font-medium text-gray-900">
                                    {d.firstName} {d.lastName}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {d.phone}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "สถานที่ท่องเที่ยว" && (
            <div>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MapPinned className="h-5 w-5" />
                      จัดการจังหวัดและสถานที่ท่องเที่ยว
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      เพิ่ม แก้ไข
                      และจัดการจังหวัดพร้อมรายละเอียดสถานที่ท่องเที่ยว
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Add/Edit Province Form */}
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <h3 className="font-semibold mb-4">
                        {editingProvince ? "แก้ไขจังหวัด" : "เพิ่มจังหวัดใหม่"}
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="province-name">ชื่อจังหวัด</Label>
                          <Input
                            id="province-name"
                            placeholder="เช่น กรุงเทพ"
                            value={provinceForm.name}
                            onChange={(e) =>
                              setProvinceForm({
                                ...provinceForm,
                                name: e.target.value,
                              })
                            }
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="province-image">
                            รูปโฆษณาจังหวัด
                          </Label>
                          <div className="mt-2 space-y-2">
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              disabled={uploading}
                              className="cursor-pointer"
                            />
                            {uploading && (
                              <p className="text-sm text-gray-500">
                                กำลังอัพโหลด...
                              </p>
                            )}
                            {provinceForm.imageUrl && (
                              <div className="mt-2">
                                <img
                                  src={provinceForm.imageUrl}
                                  alt="Preview"
                                  className="w-full max-w-md h-48 object-cover rounded-lg"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="province-description">
                            รายละเอียดสถานที่ท่องเที่ยว
                          </Label>
                          <textarea
                            id="province-description"
                            placeholder="ระบุรายละเอียดสถานที่ท่องเที่ยวที่น่าสนใจในจังหวัดนี้..."
                            value={provinceForm.description}
                            onChange={(e) =>
                              setProvinceForm({
                                ...provinceForm,
                                description: e.target.value,
                              })
                            }
                            className="mt-1 w-full min-h-[100px] px-3 py-2 border rounded-md resize-vertical"
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Button
                          onClick={handleSaveProvince}
                          disabled={uploading}
                          className="gap-2"
                        >
                          <Save className="h-4 w-4" />
                          {editingProvince ? "บันทึกการแก้ไข" : "เพิ่มจังหวัด"}
                        </Button>
                        {editingProvince && (
                          <Button
                            variant="outline"
                            onClick={handleCancelProvinceEdit}
                          >
                            ยกเลิก
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Provinces List */}
                    <div className="space-y-3">
                      <h3 className="font-semibold">
                        รายการจังหวัด ({provinces.length})
                      </h3>

                      {provincesLoading ? (
                        <p className="text-sm text-gray-500">กำลังโหลด...</p>
                      ) : provinces.length === 0 ? (
                        <Card className="border-dashed">
                          <CardContent className="p-8 text-center">
                            <MapPinned className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                            <p className="text-muted-foreground">
                              ยังไม่มีจังหวัด
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                              เพิ่มจังหวัดเพื่อแสดงในหน้าแรก tab "1 วัน (8ชม.)"
                            </p>
                          </CardContent>
                        </Card>
                      ) : (
                        provinces.map((province) => (
                          <Card
                            key={province.id}
                            className="hover:shadow-md transition-shadow"
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex gap-4 flex-1">
                                  <div className="w-32 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                    {province.imageUrl ? (
                                      <img
                                        src={province.imageUrl}
                                        alt={province.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center">
                                        <MapPinned className="h-8 w-8 text-gray-400" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-lg">
                                      {province.name}
                                    </h4>
                                    <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
                                      {province.description}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-2 ml-4">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEditProvince(province)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() =>
                                      handleDeleteProvince(province.id)
                                    }
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "รถ" && (
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>จัดการรถ</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    ฟีเจอร์จัดการรถจะพัฒนาในอนาคต
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "จ่ายงาน" && (
            <div>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      งานวันพรุ่งนี้
                    </CardTitle>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <ClipboardList className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {tomorrowBookings.length}
                    </div>
                    <p className="text-sm text-gray-600">
                      รายการจองวันพรุ่งนี้
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-amber-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      รอจ่ายงาน
                    </CardTitle>
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {tomorrowBookings.length}
                    </div>
                    <p className="text-sm text-gray-600">งานที่ยังไม่ได้จ่าย</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      จ่ายงานแล้ว (วันพรุ่งนี้)
                    </CardTitle>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        bookings.filter((b) => {
                          // นับงานวันพรุ่งนี้ที่จ่ายแล้ว
                          if (!b.driverId) return false;

                          try {
                            const today = new Date();
                            const tomorrow = new Date(today);
                            tomorrow.setDate(tomorrow.getDate() + 1);
                            const tomorrowDateStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

                            if (b.date) {
                              if (b.date.includes("/")) {
                                const parts = b.date.split("/");
                                if (parts.length === 3) {
                                  const day = parts[0].padStart(2, "0");
                                  const month = parts[1].padStart(2, "0");
                                  let year = parts[2];
                                  if (parseInt(year) > 2500) {
                                    year = String(parseInt(year) - 543);
                                  }
                                  return (
                                    `${year}-${month}-${day}` ===
                                    tomorrowDateStr
                                  );
                                }
                              } else {
                                return (
                                  new Date(b.date)
                                    .toISOString()
                                    .split("T")[0] === tomorrowDateStr
                                );
                              }
                            }
                            return false;
                          } catch (e) {
                            return false;
                          }
                        }).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">
                      งานที่จ่ายให้คนขับแล้ว
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Origin Filter */}
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-600 mb-2">กรองตามต้นทาง:</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={assignOriginFilter === "all" ? "default" : "outline"}
                    onClick={() => setAssignOriginFilter("all")}
                    className={assignOriginFilter === "all" ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    ทั้งหมด ({tomorrowBookings.length})
                  </Button>
                  {pickupOriginsLoading ? (
                    <span className="text-sm text-gray-400 flex items-center">กำลังโหลดต้นทาง...</span>
                  ) : adminPickupOrigins.length === 0 ? (
                    <span className="text-sm text-gray-400 flex items-center">ยังไม่มีต้นทางรับงาน</span>
                  ) : (
                    adminPickupOrigins.map((origin: any) => {
                      const count = tomorrowBookings.filter(
                        (b: any) => b.origin === origin.value || b.originPlace?.toLowerCase().includes(origin.value?.toLowerCase())
                      ).length;
                      return (
                        <Button
                          key={origin.id}
                          size="sm"
                          variant={assignOriginFilter === origin.value ? "default" : "outline"}
                          onClick={() => setAssignOriginFilter(origin.value)}
                          className={assignOriginFilter === origin.value ? "bg-blue-600 hover:bg-blue-700" : ""}
                        >
                          {origin.name} ({count})
                        </Button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Job Assignment List */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-semibold text-gray-800">
                      รายการจ่ายงาน - วันพรุ่งนี้
                      {assignOriginFilter !== "all" && (
                        <span className="text-sm font-normal text-blue-600 ml-2">
                          ({adminPickupOrigins.find((o: any) => o.value === assignOriginFilter)?.name || assignOriginFilter})
                        </span>
                      )}
                    </CardTitle>
                    <Button
                      onClick={fetchBookings}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                    >
                      <RefreshCw className="h-4 w-4" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>Loading jobs...</p>
                    </div>
                  ) : filteredAssignBookings.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <ClipboardList className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">
                        {assignOriginFilter === "all" ? "ไม่มีงานวันพรุ่งนี้" : "ไม่มีงานจากต้นทางนี้"}
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
                        {assignOriginFilter === "all"
                          ? "งานจะปรากฏที่นี่เมื่อมีการจองสำหรับวันพรุ่งนี้"
                          : "ลองเลือกต้นทางอื่นหรือดูทั้งหมด"}
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4">
                      {filteredAssignBookings.map((booking: any) => (
                        <div
                          key={booking.id}
                          className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-all duration-200 hover:border-blue-200"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-bold text-xl text-gray-800">
                                {booking.bookingNumber || booking.bookingId}
                              </h3>
                              <p className="text-sm text-gray-500 mt-1">
                                {booking.customerName}{" "}
                                {booking.customerSurname || ""}
                              </p>
                            </div>
                            <Badge
                              className={
                                booking.status === "assigned"
                                  ? "bg-green-100 text-green-700 hover:bg-green-100"
                                  : "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
                              }
                            >
                              {booking.status === "assigned"
                                ? "จ่ายงานแล้ว"
                                : "รอจ่ายงาน"}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                                <Car className="h-4 w-4 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">
                                  ประเภทรถ
                                </p>
                                <p className="font-medium text-gray-900">
                                  {getCarTypeDisplayName(booking.carType || "")}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                                <CalendarIcon className="h-4 w-4 text-purple-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">
                                  วันที่รับ
                                </p>
                                <p className="font-medium text-gray-900">
                                  {booking.date || booking.pickupDate}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                                <DollarSign className="h-4 w-4 text-orange-600" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">ราคา</p>
                                <p className="font-medium text-gray-900">
                                  {formatCurrency(booking.price || 0)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                // View booking details
                                alert(
                                  `Booking ID: ${booking.bookingNumber || booking.bookingId}`,
                                );
                              }}
                              className="flex items-center gap-2"
                            >
                              <Eye className="h-4 w-4" />
                              ดูรายละเอียด
                            </Button>
                            {booking.status !== "assigned" && (
                              <Button
                                size="sm"
                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                                onClick={() =>
                                  handleOpenDriverSelection(booking)
                                }
                              >
                                <UserPlus className="h-4 w-4" />
                                จ่ายงานให้คนขับ
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Available Drivers by Origin */}
              <Card className="border-0 shadow-lg mt-6">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2 text-xl font-semibold text-gray-800">
                      <Users className="h-5 w-5 text-indigo-600" />
                      คนขับว่างวันพรุ่งนี้ (แยกตามต้นทาง)
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={fetchAvailableDriversForTomorrow}
                      className="flex items-center gap-2"
                    >
                      <RefreshCw className="h-4 w-4" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  {availableDriversLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                    </div>
                  ) : availableDriversForDate.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="h-12 w-12 mx-auto mb-2 opacity-30" />
                      <p>ยังไม่มีคนขับยืนยันว่างสำหรับวันพรุ่งนี้</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {adminPickupOrigins.map((origin: any) => {
                        const driversHere = availableDriversForDate.filter(
                          (d: any) => d.pickupOrigin === origin.value,
                        );
                        return (
                          <div
                            key={origin.id}
                            className="border rounded-xl overflow-hidden"
                          >
                            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-blue-600" />
                                <span className="font-bold text-blue-900">
                                  {origin.name}
                                </span>
                              </div>
                              <Badge className="bg-indigo-600">
                                {driversHere.length} คน
                              </Badge>
                            </div>
                            {driversHere.length === 0 ? (
                              <p className="text-sm text-gray-400 text-center py-4">
                                ไม่มีคนขับ
                              </p>
                            ) : (
                              <div className="divide-y">
                                {driversHere.map((d: any) => (
                                  <div
                                    key={d.id}
                                    className="flex items-center gap-3 px-4 py-3"
                                  >
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                      {d.firstName?.charAt(0)}
                                      {d.lastName?.charAt(0)}
                                    </div>
                                    <div>
                                      <p className="text-sm font-semibold text-gray-900">
                                        {d.firstName} {d.lastName}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {d.phone}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {(() => {
                        const noOrigin = availableDriversForDate.filter(
                          (d: any) => !d.pickupOrigin,
                        );
                        if (noOrigin.length === 0) return null;
                        return (
                          <div className="border rounded-xl overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b">
                              <span className="font-bold text-gray-600">
                                ไม่ระบุต้นทาง
                              </span>
                              <Badge variant="outline">
                                {noOrigin.length} คน
                              </Badge>
                            </div>
                            <div className="divide-y">
                              {noOrigin.map((d: any) => (
                                <div
                                  key={d.id}
                                  className="flex items-center gap-3 px-4 py-3"
                                >
                                  <div className="w-9 h-9 rounded-full bg-gray-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                    {d.firstName?.charAt(0)}
                                    {d.lastName?.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-900">
                                      {d.firstName} {d.lastName}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {d.phone}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "ประวัติการจ่ายงาน" && (
            <div>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      งานที่จ่ายแล้วทั้งหมด
                    </CardTitle>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {bookings.filter((b) => b.driverId !== null).length}
                    </div>
                    <p className="text-sm text-gray-600">งานที่มอบหมายแล้ว</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      งานวันนี้
                    </CardTitle>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        bookings.filter(
                          (b) =>
                            b.driverId !== null &&
                            b.date === convertToThaiDateString(new Date()),
                        ).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">งานที่จ่ายวันนี้</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      คนขับทั้งหมด
                    </CardTitle>
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        new Set(
                          bookings
                            .filter((b) => b.driverId !== null)
                            .map((b) => b.driverId),
                        ).size
                      }
                    </div>
                    <p className="text-sm text-gray-600">คนขับที่ได้รับงาน</p>
                  </CardContent>
                </Card>
              </div>

              {/* Job History List */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-semibold text-gray-800">
                      ประวัติการจ่ายงาน
                    </CardTitle>
                    <Button
                      onClick={fetchBookings}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                    >
                      <RefreshCw className="h-4 w-4" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>Loading...</p>
                    </div>
                  ) : bookings.filter((b) => b.driverId !== null).length ===
                    0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <ClipboardList className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">
                        ยังไม่มีประวัติการจ่ายงาน
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
                        เมื่อคุณจ่ายงานให้คนขับ ประวัติจะแสดงที่นี่
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4">
                      {bookings
                        .filter((b: any) => b.driverId !== null)
                        .map((booking: any) => (
                          <div
                            key={booking.id}
                            className="p-6 border border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all"
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h3 className="text-lg font-bold text-gray-900">
                                  {booking.bookingNumber || booking.bookingId}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                  ลูกค้า: {booking.customerName}{" "}
                                  {booking.customerSurname}
                                </p>
                              </div>
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                                จ่ายงานแล้ว
                              </Badge>
                            </div>

                            {/* เส้นทาง */}
                            {(booking.origin || booking.destination) && (
                              <div className="mb-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                                <p className="text-xs text-gray-600 font-semibold mb-3">
                                  📍 เส้นทาง
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {booking.origin && (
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
                                        <p className="font-semibold text-gray-900 text-sm">
                                          {getLocationDisplayName(
                                            booking.origin,
                                          )}
                                        </p>
                                        {booking.originPlace && (
                                          <p className="text-xs text-gray-600 mt-0.5">
                                            {booking.originPlace}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {booking.destination && (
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
                                        <p className="font-semibold text-gray-900 text-sm">
                                          {getLocationDisplayName(
                                            booking.destination,
                                          )}
                                        </p>
                                        {booking.destinationPlace && (
                                          <p className="text-xs text-gray-600 mt-0.5">
                                            {booking.destinationPlace}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 bg-blue-50 rounded-lg">
                              <div>
                                <p className="text-xs text-gray-600 font-semibold mb-2">
                                  ข้อมูลงาน
                                </p>
                                <div className="space-y-1 text-sm">
                                  <p>
                                    <span className="font-semibold">
                                      วันที่:
                                    </span>{" "}
                                    {booking.date}
                                  </p>
                                  <p>
                                    <span className="font-semibold">เวลา:</span>{" "}
                                    {booking.time}
                                  </p>
                                  <p>
                                    <span className="font-semibold">รถ:</span>{" "}
                                    {getCarTypeDisplayName(booking.carType)}
                                  </p>
                                  <p>
                                    <span className="font-semibold">ราคา:</span>{" "}
                                    {formatCurrency(booking.price)}
                                  </p>
                                </div>
                              </div>

                              {booking.driver && (
                                <div>
                                  <p className="text-xs text-gray-600 font-semibold mb-2">
                                    คนขับที่ได้รับมอบหมาย
                                  </p>
                                  <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-lg font-bold">
                                      {booking.driver.firstName.charAt(0)}
                                      {booking.driver.lastName.charAt(0)}
                                    </div>
                                    <div>
                                      <p className="font-semibold text-gray-900">
                                        {booking.driver.firstName}{" "}
                                        {booking.driver.lastName}
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        {booking.driver.phone}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {booking.pickupLocation && (
                              <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg mb-3">
                                <span className="font-semibold">
                                  จุดรับลูกค้า:
                                </span>{" "}
                                {booking.pickupLocation}
                              </div>
                            )}

                            {booking.dropoffLocation && (
                              <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                                <span className="font-semibold">
                                  จุดส่งลูกค้า:
                                </span>{" "}
                                {booking.dropoffLocation}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "คนขับ" && (
            <div>
              {/* Statistics Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      คนขับที่อนุมัติแล้ว
                    </CardTitle>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Users className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        driverApplications.filter(
                          (app) => app.status === "APPROVED",
                        ).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">
                      คนขับที่พร้อมให้บริการ
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      คนขับใหม่วันนี้
                    </CardTitle>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <UserPlus className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        driverApplications.filter((app) => {
                          const today = new Date();
                          const createdDate = new Date(app.createdAt);
                          return (
                            app.status === "APPROVED" &&
                            createdDate.toDateString() === today.toDateString()
                          );
                        }).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">อนุมัติในวันนี้</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      รอการอนุมัติ
                    </CardTitle>
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Clock className="h-5 w-5 text-purple-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        driverApplications.filter(
                          (app) => app.status === "PENDING",
                        ).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">คำขอที่รอพิจารณา</p>
                  </CardContent>
                </Card>
              </div>

              {/* Approved Drivers List */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-semibold text-gray-800">
                      รายชื่อคนขับ
                    </CardTitle>
                    <Button
                      onClick={fetchDriverApplications}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                    >
                      <RefreshCw className="h-4 w-4" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {applicationsLoading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>Loading drivers...</p>
                    </div>
                  ) : driverApplications.filter(
                      (app) => app.status === "APPROVED",
                    ).length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Users className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">
                        ยังไม่มีคนขับที่อนุมัติ
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
                        คนขับจะปรากฏที่นี่หลังจากได้รับการอนุมัติ
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4">
                      {driverApplications
                        .filter((app) => app.status === "APPROVED")
                        .map((driver) => (
                          <div
                            key={driver.id}
                            className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-all duration-200 hover:border-green-200"
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                  {driver.firstName.charAt(0)}
                                  {driver.lastName.charAt(0)}
                                </div>
                                <div>
                                  <h3 className="font-bold text-xl text-gray-800">
                                    {driver.firstName} {driver.lastName}
                                  </h3>
                                  <p className="text-sm text-gray-500 mt-1">
                                    อนุมัติเมื่อ {formatDate(driver.updatedAt)}
                                  </p>
                                </div>
                              </div>
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                อนุมัติแล้ว
                              </Badge>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                                  <span className="text-blue-600">📱</span>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">
                                    เบอร์โทร
                                  </p>
                                  <p className="font-medium text-gray-900">
                                    {driver.phone}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
                                  <span className="text-purple-600">📅</span>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">
                                    สมัครเมื่อ
                                  </p>
                                  <p className="font-medium text-gray-900">
                                    {formatDate(driver.createdAt)}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedApplication(driver);
                                  setShowApplicationDialog(true);
                                }}
                                className="flex items-center gap-2"
                              >
                                <Eye className="h-4 w-4" />
                                ดูรายละเอียด
                              </Button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "คำขอสมัคร" && (
            <div>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-orange-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      รอดำเนินการ
                    </CardTitle>
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        driverApplications.filter(
                          (app) => app.status === "PENDING",
                        ).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">คำขอที่รอตรวจสอบ</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      อนุมัติแล้ว
                    </CardTitle>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        driverApplications.filter(
                          (app) => app.status === "APPROVED",
                        ).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">คำขอที่อนุมัติ</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-pink-50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-base font-semibold text-gray-700">
                      ปฏิเสธ
                    </CardTitle>
                    <div className="p-2 bg-red-100 rounded-lg">
                      <XCircle className="h-5 w-5 text-red-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {
                        driverApplications.filter(
                          (app) => app.status === "REJECTED",
                        ).length
                      }
                    </div>
                    <p className="text-sm text-gray-600">คำขอที่ปฏิเสธ</p>
                  </CardContent>
                </Card>
              </div>

              {/* Applications Table */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-semibold text-gray-800">
                      คำขอสมัครคนขับรถ
                    </CardTitle>
                    <Button
                      onClick={fetchDriverApplications}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                    >
                      <RefreshCw className="h-4 w-4" />
                      รีเฟรช
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {applicationsLoading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p>Loading applications...</p>
                    </div>
                  ) : driverApplications.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <UserPlus className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">ไม่พบคำขอสมัคร</p>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4">
                      {driverApplications.map((application) => (
                        <div
                          key={application.id}
                          className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-all duration-200 hover:border-blue-200"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-bold text-xl text-gray-800">
                                {application.firstName} {application.lastName}
                              </h3>
                              <p className="text-sm text-gray-500 mt-1">
                                {formatDate(application.createdAt)}
                              </p>
                            </div>
                            <Badge
                              className={
                                application.status === "PENDING"
                                  ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
                                  : application.status === "APPROVED"
                                    ? "bg-green-100 text-green-700 hover:bg-green-100"
                                    : "bg-red-100 text-red-700 hover:bg-red-100"
                              }
                            >
                              {application.status === "PENDING" &&
                                "รอดำเนินการ"}
                              {application.status === "APPROVED" &&
                                "อนุมัติแล้ว"}
                              {application.status === "REJECTED" && "ปฏิเสธ"}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                            <div>
                              <p className="text-gray-600">
                                เบอร์โทร:{" "}
                                <span className="font-medium text-gray-900">
                                  {application.phone}
                                </span>
                              </p>
                            </div>
                            {application.status === "REJECTED" &&
                              application.rejectionReason && (
                                <div className="md:col-span-2">
                                  <p className="text-red-600">
                                    เหตุผลที่ปฏิเสธ:{" "}
                                    <span className="font-medium">
                                      {application.rejectionReason}
                                    </span>
                                  </p>
                                </div>
                              )}
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedApplication(application);
                                setShowApplicationDialog(true);
                              }}
                              className="flex items-center gap-2"
                            >
                              <Eye className="h-4 w-4" />
                              ดูรายละเอียด
                            </Button>
                            {application.status === "PENDING" && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleApproveApplication(application.id)
                                  }
                                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                  อนุมัติ
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    setSelectedApplication(application);
                                    setShowRejectDialog(true);
                                  }}
                                  className="flex items-center gap-2"
                                >
                                  <XCircle className="h-4 w-4" />
                                  ปฏิเสธ
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "บทความ" && (
            <div>
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>จัดการบทความ</CardTitle>
                    <Button
                      onClick={() => {
                        setArticleForm({
                          id: "",
                          title: "",
                          description: "",
                          slug: "",
                          coverImage: "",
                          content: "",
                          published: false,
                        });
                        setEditingArticle(null);
                        setShowArticleDialog(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      เพิ่มบทความ
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {articlesLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                      <p className="text-gray-500 mt-2">กำลังโหลดข้อมูล...</p>
                    </div>
                  ) : articles.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      ยังไม่มีบทความ
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {articles.map((article: any) => (
                        <div
                          key={article.id}
                          className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex gap-4">
                            <img
                              src={article.coverImage}
                              alt={article.title}
                              className="w-32 h-32 object-cover rounded-lg"
                            />
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h3 className="font-semibold text-lg">
                                    {article.title}
                                  </h3>
                                  <p className="text-sm text-gray-500">
                                    {article.slug}
                                  </p>
                                </div>
                                <Badge
                                  variant={
                                    article.published ? "default" : "secondary"
                                  }
                                >
                                  {article.published
                                    ? "เผยแพร่แล้ว"
                                    : "แบบร่าง"}
                                </Badge>
                              </div>
                              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                {article.description}
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditArticle(article)}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  แก้ไข
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() =>
                                    handleDeleteArticle(article.id)
                                  }
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  ลบ
                                </Button>
                              </div>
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

          {activeTab === "เกี่ยวกับเรา" && (
            <div>
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>จัดการหน้าเกี่ยวกับเรา</CardTitle>
                    <Button onClick={handleSaveAbout}>
                      <Save className="h-4 w-4 mr-2" />
                      บันทึก
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {aboutLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
                      <p className="text-gray-500 mt-2">กำลังโหลดข้อมูล...</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Title & Subtitle */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-semibold">
                            หัวข้อหลัก
                          </Label>
                          <Input
                            value={aboutForm.title}
                            onChange={(e) =>
                              setAboutForm({
                                ...aboutForm,
                                title: e.target.value,
                              })
                            }
                            placeholder="เกี่ยวกับเรา"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold">
                            หัวข้อรอง
                          </Label>
                          <Input
                            value={aboutForm.subtitle}
                            onChange={(e) =>
                              setAboutForm({
                                ...aboutForm,
                                subtitle: e.target.value,
                              })
                            }
                            placeholder="GoodTrip Taxi Service"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      {/* Hero Image */}
                      <div>
                        <Label className="text-sm font-semibold">
                          รูปภาพหลัก (Hero Image)
                        </Label>
                        <div className="flex gap-2 items-start mt-1">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={handleAboutImageUpload}
                            disabled={aboutImageUploading}
                          />
                          {aboutImageUploading && (
                            <RefreshCw className="h-5 w-5 animate-spin text-gray-400" />
                          )}
                        </div>
                        {aboutForm.heroImage && (
                          <div className="mt-2 relative">
                            <img
                              src={aboutForm.heroImage}
                              alt="Hero preview"
                              className="w-full h-48 object-cover rounded-lg"
                            />
                            <Button
                              size="sm"
                              variant="destructive"
                              className="absolute top-2 right-2"
                              onClick={() =>
                                setAboutForm({ ...aboutForm, heroImage: "" })
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Main Content */}
                      <div>
                        <Label className="text-sm font-semibold">
                          เนื้อหาหลัก
                        </Label>
                        <div className="mt-1">
                          <TiptapEditor
                            content={aboutForm.content}
                            onChange={(content) =>
                              setAboutForm({ ...aboutForm, content })
                            }
                          />
                        </div>
                      </div>

                      {/* Mission & Vision */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-semibold">
                            พันธกิจ (Mission)
                          </Label>
                          <Textarea
                            value={aboutForm.mission}
                            onChange={(e) =>
                              setAboutForm({
                                ...aboutForm,
                                mission: e.target.value,
                              })
                            }
                            placeholder="พันธกิจขององค์กร..."
                            rows={4}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold">
                            วิสัยทัศน์ (Vision)
                          </Label>
                          <Textarea
                            value={aboutForm.vision}
                            onChange={(e) =>
                              setAboutForm({
                                ...aboutForm,
                                vision: e.target.value,
                              })
                            }
                            placeholder="วิสัยทัศน์ขององค์กร..."
                            rows={4}
                            className="mt-1"
                          />
                        </div>
                      </div>

                      {/* Contact Information */}
                      <div>
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <Phone className="h-5 w-5" />
                          ข้อมูลติดต่อ
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-sm font-semibold">
                              เบอร์โทรศัพท์
                            </Label>
                            <Input
                              value={aboutForm.phone}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  phone: e.target.value,
                                })
                              }
                              placeholder="098-281-2537"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">
                              อีเมล
                            </Label>
                            <Input
                              value={aboutForm.email}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  email: e.target.value,
                                })
                              }
                              placeholder="goodtriptaxiservice@gmail.com"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">
                              LINE ID
                            </Label>
                            <Input
                              value={aboutForm.lineId}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  lineId: e.target.value,
                                })
                              }
                              placeholder="@goodtrip"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">
                              ที่อยู่
                            </Label>
                            <Textarea
                              value={aboutForm.address}
                              onChange={(e) =>
                                setAboutForm({
                                  ...aboutForm,
                                  address: e.target.value,
                                })
                              }
                              placeholder="ที่อยู่บริษัท..."
                              rows={3}
                              className="mt-1"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Preview Link */}
                      <div className="pt-4 border-t flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          ดูตัวอย่างหน้าเกี่ยวกับเราที่{" "}
                          <a
                            href="/about"
                            target="_blank"
                            className="text-blue-600 hover:underline"
                          >
                            /about
                          </a>
                        </p>
                        <Button onClick={handleSaveAbout}>
                          <Save className="h-4 w-4 mr-2" />
                          บันทึกข้อมูล
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Application Details Dialog */}
      <Dialog
        open={showApplicationDialog}
        onOpenChange={setShowApplicationDialog}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>รายละเอียดคำขอสมัคร</DialogTitle>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-600">
                    ชื่อ
                  </Label>
                  <p className="text-lg font-medium">
                    {selectedApplication.firstName}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-600">
                    นามสกุล
                  </Label>
                  <p className="text-lg font-medium">
                    {selectedApplication.lastName}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-600">
                    เบอร์โทร
                  </Label>
                  <p className="text-lg font-medium">
                    {selectedApplication.phone}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-600">
                    LINE ID
                  </Label>
                  <p className="text-lg font-medium">
                    {selectedApplication.lineId}
                  </p>
                </div>
                <div className="col-span-2">
                  <Label className="text-sm font-semibold text-gray-600">
                    สถานะ
                  </Label>
                  <div className="mt-1">
                    <Badge
                      className={
                        selectedApplication.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-700"
                          : selectedApplication.status === "APPROVED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                      }
                    >
                      {selectedApplication.status === "PENDING" &&
                        "รอดำเนินการ"}
                      {selectedApplication.status === "APPROVED" &&
                        "อนุมัติแล้ว"}
                      {selectedApplication.status === "REJECTED" && "ปฏิเสธ"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-semibold text-gray-600 mb-2 block">
                  รูปถ่ายคู่กับบัตรประชาชน
                </Label>
                <div className="border rounded-lg p-4 bg-gray-50">
                  <img
                    src={selectedApplication.idCardImageUrl}
                    alt="ID Card"
                    className="w-full h-auto rounded-lg"
                  />
                </div>
              </div>

              {/* Cars Section */}
              <div>
                <Label className="text-sm font-semibold text-gray-600 mb-3 block">
                  ข้อมูลรถ ({selectedApplication.cars?.length || 0} คัน)
                </Label>
                <div className="space-y-4">
                  {selectedApplication.cars &&
                  selectedApplication.cars.length > 0 ? (
                    selectedApplication.cars.map((car: any, index: number) => (
                      <div
                        key={car.id}
                        className="border rounded-lg p-4 bg-gray-50"
                      >
                        <h4 className="font-semibold text-gray-700 mb-3">
                          รถคันที่ {index + 1}
                        </h4>
                        <div className="grid grid-cols-3 gap-3 mb-3">
                          <div>
                            <Label className="text-xs font-semibold text-gray-500">
                              ประเภทรถ
                            </Label>
                            <p className="text-sm font-medium capitalize">
                              {car.carType}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs font-semibold text-gray-500">
                              รุ่นรถ
                            </Label>
                            <p className="text-sm font-medium">
                              {car.carModel}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs font-semibold text-gray-500">
                              ปีรถ
                            </Label>
                            <p className="text-sm font-medium">{car.carYear}</p>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs font-semibold text-gray-500 mb-2 block">
                            รูปรถ
                          </Label>
                          <img
                            src={car.carImageUrl}
                            alt={`Car ${index + 1}`}
                            className="w-full h-auto rounded-lg"
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">ไม่มีข้อมูลรถ</p>
                  )}
                </div>
              </div>

              {selectedApplication.status === "REJECTED" &&
                selectedApplication.rejectionReason && (
                  <div>
                    <Label className="text-sm font-semibold text-red-600">
                      เหตุผลที่ปฏิเสธ
                    </Label>
                    <p className="text-red-700 bg-red-50 p-3 rounded-lg mt-2">
                      {selectedApplication.rejectionReason}
                    </p>
                  </div>
                )}

              {selectedApplication.status === "PENDING" && (
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() =>
                      handleApproveApplication(selectedApplication.id)
                    }
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    อนุมัติคำขอสมัคร
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setShowApplicationDialog(false);
                      setShowRejectDialog(true);
                    }}
                    className="flex-1"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    ปฏิเสธคำขอสมัคร
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Application Dialog */}
      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ปฏิเสธคำขอสมัคร</AlertDialogTitle>
            <AlertDialogDescription>
              กรุณาระบุเหตุผลที่ปฏิเสธคำขอสมัครของ{" "}
              {selectedApplication?.firstName} {selectedApplication?.lastName}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Label htmlFor="rejectionReason" className="text-sm font-semibold">
              เหตุผลที่ปฏิเสธ
            </Label>
            <Input
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="เช่น เอกสารไม่ครบถ้วน, รูปภาพไม่ชัดเจน"
              className="mt-2"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setRejectionReason("")}>
              ยกเลิก
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRejectApplication}
              disabled={!rejectionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              ยืนยันการปฏิเสธ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Driver Selection Modal */}
      <Dialog
        open={showDriverSelectionModal}
        onOpenChange={setShowDriverSelectionModal}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">
              เลือกคนขับสำหรับงาน
            </DialogTitle>
            {selectedBookingForAssignment && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">ข้อมูลการจอง</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-semibold">Booking ID:</span>{" "}
                    {selectedBookingForAssignment.bookingNumber ||
                      selectedBookingForAssignment.bookingId}
                  </div>
                  <div>
                    <span className="font-semibold">ลูกค้า:</span>{" "}
                    {selectedBookingForAssignment.customerName}
                  </div>
                  <div>
                    <span className="font-semibold">วันที่รับ:</span>{" "}
                    {selectedBookingForAssignment.date ||
                      selectedBookingForAssignment.pickupDate}
                  </div>
                  <div>
                    <span className="font-semibold">รถ:</span>{" "}
                    {getCarTypeDisplayName(
                      selectedBookingForAssignment.carType || "",
                    )}
                  </div>
                </div>
              </div>
            )}
          </DialogHeader>

          <div className="mt-6">
            {loadingDrivers ? (
              <div className="text-center py-12">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-600">กำลังโหลดรายชื่อคนขับ...</p>
              </div>
            ) : availableDrivers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ไม่มีคนขับว่างในวันนี้
                </h3>
                <p className="text-gray-600">
                  ไม่มีคนขับที่ยืนยันสถานะว่างสำหรับวันที่เลือก
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-4">
                  คนขับที่ว่าง ({availableDrivers.length} คน)
                </p>
                {availableDrivers.map((driver) => (
                  <div
                    key={driver.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-lg font-bold">
                          {driver.firstName.charAt(0)}
                          {driver.lastName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900">
                            {driver.firstName} {driver.lastName}
                          </h4>
                          <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                            <Phone className="h-3 w-3" />
                            {driver.phone}
                          </p>
                          {(driver as any).pickupOrigin && (
                            <div className="mt-1">
                              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs">
                                <MapPin className="h-3 w-3 mr-1" />
                                ต้นทาง:{" "}
                                {adminPickupOrigins.find(
                                  (o: any) =>
                                    o.value === (driver as any).pickupOrigin,
                                )?.name || (driver as any).pickupOrigin}
                              </Badge>
                            </div>
                          )}
                          {driver.cars && driver.cars.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {driver.cars.map((car: any) => (
                                <Badge
                                  key={car.id}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  <Car className="h-3 w-3 mr-1" />
                                  {car.carType.toUpperCase()} - {car.carModel} (
                                  {car.carYear})
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAssignDriver(driver.id)}
                        disabled={assigningDriver}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {assigningDriver ? "กำลังจ่ายงาน..." : "เลือก"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Car Selection Modal */}
      <Dialog open={showCarModal} onOpenChange={setShowCarModal}>
        <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-center text-blue-600 font-bold text-base sm:text-lg">
              {selectedOrigin === "suvarnabhumi" && "สุวรรณภูมิ"}
              {selectedOrigin === "donmueang" && "ดอนเมือง"}
              {selectedOrigin === "samutprakarn-thonglor-sukhumvit" &&
                "สมุทรปราการ ทองหล่อ สุขุมวิท"}{" "}
              {">>"}
              {selectedDestination === "pattaya" && "พัทยา"}
              {selectedDestination === "banphe-huahin" &&
                "ท่าเรือบ้านเพ หัวหิน"}
              {selectedDestination ===
                "pattaya-jaengwattana-bangkhen-charoennakorn" &&
                "พัทยา แจ้งวัฒนะ บางเขน เจริญนคร"}
            </DialogTitle>
            <div className="flex justify-center gap-2 mt-2">
              {!isEditingPrices ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleEditPrices}
                  className="flex items-center gap-1"
                >
                  <Edit className="h-3 w-3" />
                  แก้ไขราคา
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSavePrices}
                    className="flex items-center gap-1"
                  >
                    <Save className="h-3 w-3" />
                    บันทึก
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelEdit}
                  >
                    ยกเลิก
                  </Button>
                </div>
              )}
            </div>
          </DialogHeader>

          <div className="space-y-4">
            {/* Show different cars based on specific route */}
            {selectedOrigin ===
              "donmueang-jaengwattana-bangkhen-charoennakorn" &&
            selectedDestination === "pattaya" ? (
              // Only Fortuner for donmueang-jaengwattana-bangkhen-charoennakorn-pattaya
              <div
                className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedCarType === "fortuner"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200"
                }`}
                onClick={() => setSelectedCarType("fortuner")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 sm:gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedCarType === "fortuner"}
                      onChange={() => setSelectedCarType("fortuner")}
                      className="w-4 h-4 sm:w-5 sm:h-5"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-base sm:text-lg">
                        FORTUNER
                      </h3>
                      <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>7 คน</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>🧳</span>
                          <span>5 ใบ</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <img
                      src="/fortune.png"
                      alt="Fortuner"
                      className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                    />
                    <div className="text-right">
                      {isEditingPrices ? (
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            value={editablePrices.fortuner}
                            onChange={(e) =>
                              updatePrice(
                                "fortuner",
                                parseInt(e.target.value) || 0,
                              )
                            }
                            className="w-20 h-8 text-sm text-center"
                            min="0"
                          />
                          <span className="text-sm text-blue-600 font-bold">
                            BTH
                          </span>
                        </div>
                      ) : (
                        <div className="text-base sm:text-lg font-bold text-blue-600">
                          {editablePrices.fortuner.toLocaleString()} BTH
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : selectedOrigin ===
                "donmueang-jaengwattana-bangkhen-charoennakorn" &&
              selectedDestination === "banphe-port" ? (
              // Sedan, Fortuner, and Van for donmueang-jaengwattana-bangkhen-charoennakorn-banphe-port
              <>
                {/* Sedan Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "sedan"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("sedan")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "sedan"}
                        onChange={() => setSelectedCarType("sedan")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          SEDAN
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>3 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>2 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/rcamry.png"
                        alt="Sedan"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.sedan}
                              onChange={(e) =>
                                updatePrice(
                                  "sedan",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.sedan.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fortuner Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "fortuner"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("fortuner")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "fortuner"}
                        onChange={() => setSelectedCarType("fortuner")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          FORTUNER
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>7 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>5 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/fortune.png"
                        alt="Fortuner"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.fortuner}
                              onChange={(e) =>
                                updatePrice(
                                  "fortuner",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.fortuner.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Van Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "van"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("van")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "van"}
                        onChange={() => setSelectedCarType("van")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">VAN</h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>9 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>6 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/van.png"
                        alt="Van"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.van}
                              onChange={(e) =>
                                updatePrice(
                                  "van",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.van.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : selectedOrigin === "donmueang" &&
              selectedDestination === "pattaya" ? (
              // Only Van for donmueang-pattaya
              <div
                className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedCarType === "van"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200"
                }`}
                onClick={() => setSelectedCarType("van")}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 sm:gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedCarType === "van"}
                      onChange={() => setSelectedCarType("van")}
                      className="w-4 h-4 sm:w-5 sm:h-5"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-base sm:text-lg">VAN</h3>
                      <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>9 คน</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>🧳</span>
                          <span>6 ใบ</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <img
                      src="/van.png"
                      alt="Van"
                      className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                    />
                    <div className="text-right">
                      {isEditingPrices ? (
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            value={editablePrices.van}
                            onChange={(e) =>
                              updatePrice("van", parseInt(e.target.value) || 0)
                            }
                            className="w-20 h-8 text-sm text-center"
                            min="0"
                          />
                          <span className="text-sm text-blue-600 font-bold">
                            BTH
                          </span>
                        </div>
                      ) : (
                        <div className="text-base sm:text-lg font-bold text-blue-600">
                          {editablePrices.van.toLocaleString()} BTH
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : selectedOrigin === "donmueang" &&
              selectedDestination ===
                "pattaya-jaengwattana-bangkhen-charoennakorn" ? (
              // Sedan and Innova for donmueang-pattaya-jaengwattana-bangkhen-charoennakorn
              <>
                {/* Sedan Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "sedan"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("sedan")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "sedan"}
                        onChange={() => setSelectedCarType("sedan")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          SEDAN
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>3 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>2 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/rcamry.png"
                        alt="Sedan"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.sedan}
                              onChange={(e) =>
                                updatePrice(
                                  "sedan",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.sedan.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Innova Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "innova"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("innova")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "innova"}
                        onChange={() => setSelectedCarType("innova")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          INNOVA
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>7 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>4 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/innova.png"
                        alt="Innova"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.innova}
                              onChange={(e) =>
                                updatePrice(
                                  "innova",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.innova.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              // Sedan and Innova for suvarnabhumi and samutprakarn-thonglor-sukhumvit routes (Fortuner and Van shown below)
              <>
                {/* Sedan Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "sedan"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("sedan")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "sedan"}
                        onChange={() => setSelectedCarType("sedan")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          SEDAN
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>3 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>2 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/rcamry.png"
                        alt="Sedan"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.sedan}
                              onChange={(e) =>
                                updatePrice(
                                  "sedan",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.sedan.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Innova Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "innova"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("innova")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "innova"}
                        onChange={() => setSelectedCarType("innova")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          INNOVA
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>7 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>4 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/innova.png"
                        alt="Innova"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.innova}
                              onChange={(e) =>
                                updatePrice(
                                  "innova",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.innova.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Show Fortuner and Van for suvarnabhumi, samutprakarn-thonglor-sukhumvit, and suvarnabhumi-donmueang routes */}
            {(selectedOrigin === "suvarnabhumi" ||
              selectedOrigin === "samutprakarn-thonglor-sukhumvit" ||
              selectedOrigin === "suvarnabhumi-donmueang") && (
              <>
                {/* Fortuner Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "fortuner"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("fortuner")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "fortuner"}
                        onChange={() => setSelectedCarType("fortuner")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">
                          FORTUNER
                        </h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>7 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>5 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/fortune.png"
                        alt="Fortuner"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.fortuner}
                              onChange={(e) =>
                                updatePrice(
                                  "fortuner",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.fortuner.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Van Option */}
                <div
                  className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedCarType === "van"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedCarType("van")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCarType === "van"}
                        onChange={() => setSelectedCarType("van")}
                        className="w-4 h-4 sm:w-5 sm:h-5"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold text-base sm:text-lg">VAN</h3>
                        <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>9 คน</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>🧳</span>
                            <span>6 ใบ</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        src="/van.png"
                        alt="Van"
                        className="w-20 h-15 sm:w-24 sm:h-18 object-contain"
                      />
                      <div className="text-right">
                        {isEditingPrices ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editablePrices.van}
                              onChange={(e) =>
                                updatePrice(
                                  "van",
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 h-8 text-sm text-center"
                              min="0"
                            />
                            <span className="text-sm text-blue-600 font-bold">
                              BTH
                            </span>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg font-bold text-blue-600">
                            {editablePrices.van.toLocaleString()} BTH
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Close Button */}
            <div className="pt-4 sm:pt-6">
              <Button
                className="w-full py-2 sm:py-3 text-base sm:text-lg font-semibold"
                onClick={() => {
                  setShowCarModal(false);
                  console.log("Selected car:", selectedCarType);
                }}
              >
                ปิด
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Article Create/Edit Dialog */}
      <Dialog open={showArticleDialog} onOpenChange={setShowArticleDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingArticle ? "แก้ไขบทความ" : "เพิ่มบทความใหม่"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>ชื่อบทความ</Label>
              <Input
                value={articleForm.title}
                onChange={(e) =>
                  setArticleForm({ ...articleForm, title: e.target.value })
                }
                placeholder="กรอกชื่อบทความ"
              />
            </div>

            <div>
              <Label>คำอธิบาย</Label>
              <Textarea
                value={articleForm.description}
                onChange={(e) =>
                  setArticleForm({
                    ...articleForm,
                    description: e.target.value,
                  })
                }
                placeholder="คำอธิบายสั้นๆ ของบทความ"
                rows={3}
              />
            </div>

            <div>
              <Label>Slug (URL)</Label>
              <Input
                value={articleForm.slug}
                onChange={(e) =>
                  setArticleForm({
                    ...articleForm,
                    slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                  })
                }
                placeholder="my-article-url"
              />
              <p className="text-xs text-gray-500 mt-1">
                จะถูกใช้เป็น URL: /articles/{articleForm.slug || "slug"}
              </p>
            </div>

            <div>
              <Label>รูบปกบทความ</Label>
              <div className="flex gap-2 items-start">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverImageUpload}
                  disabled={uploading}
                />
                {uploading && (
                  <RefreshCw className="h-5 w-5 animate-spin text-gray-400" />
                )}
              </div>
              {articleForm.coverImage && (
                <img
                  src={articleForm.coverImage}
                  alt="Cover preview"
                  className="mt-2 w-full h-48 object-cover rounded-lg"
                />
              )}
            </div>

            <div>
              <Label>เนื้อหาบทความ</Label>
              <TiptapEditor
                content={articleForm.content}
                onChange={(content) =>
                  setArticleForm({ ...articleForm, content })
                }
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="published"
                checked={articleForm.published}
                onCheckedChange={(checked) =>
                  setArticleForm({
                    ...articleForm,
                    published: checked as boolean,
                  })
                }
              />
              <Label htmlFor="published" className="cursor-pointer">
                เผยแพร่บทความทันที
              </Label>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={handleCancelArticleEdit}>
                ยกเลิก
              </Button>
              <Button onClick={handleSaveArticle}>
                <Save className="h-4 w-4 mr-2" />
                {editingArticle ? "บันทึก" : "เพิ่มบทความ"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
      <DashboardPageContent />
    </Suspense>
  );
}
