"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  Star,
  Car,
  Loader2,
} from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

const emptyForm = {
  name: "",
  year: "",
  features: [] as string[],
  image: "",
  rating: 4.5,
  vehicleId: "",
};

export default function CarsPage() {
  const router = useRouter();

  const [cars, setCars] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [featureInput, setFeatureInput] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [carsRes, vehiclesRes] = await Promise.all([
        fetch("/api/cars?includeInactive=true"),
        fetch("/api/vehicles"),
      ]);
      if (carsRes.ok) setCars(await carsRes.json());
      if (vehiclesRes.ok) setVehicles(await vehiclesRes.json());
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setFeatureInput("");
    setShowDialog(true);
  };

  const openEdit = (car: any) => {
    setForm({
      name: car.name,
      year: car.year,
      features: car.features || [],
      image: car.image || "",
      rating: car.rating || 4.5,
      vehicleId: car.vehicleId,
    });
    setEditingId(car.id);
    setFeatureInput("");
    setShowDialog(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setForm((prev) => ({ ...prev, image: data.url }));
      } else {
        alert("อัพโหลดรูปไม่สำเร็จ");
      }
    } catch {
      alert("เกิดข้อผิดพลาด");
    } finally {
      setImageUploading(false);
    }
  };

  const addFeature = () => {
    const val = featureInput.trim();
    if (!val || form.features.includes(val)) return;
    setForm((prev) => ({ ...prev, features: [...prev.features, val] }));
    setFeatureInput("");
  };

  const removeFeature = (f: string) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((x) => x !== f),
    }));
  };

  const handleSave = async () => {
    if (!form.name || !form.year || !form.vehicleId) {
      alert("กรุณากรอกชื่อรุ่น ปี และประเภทรถ");
      return;
    }
    setSaving(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const body = editingId ? { ...form, id: editingId } : form;
      const res = await fetch("/api/cars", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setShowDialog(false);
        fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "เกิดข้อผิดพลาด");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/cars?id=${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteId(null);
      fetchAll();
    }
  };

  const filtered = cars.filter((c) =>
    `${c.name} ${c.year} ${c.vehicle?.type}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DashboardSidebar />
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="bg-white border-b sticky top-0 z-10">
          <div className="px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3 pl-12 lg:pl-0">
              <div className="flex items-center gap-2">
                <Car className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">
                  จัดการรุ่นรถ
                </h1>
              </div>
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                {cars.filter((c) => c.active).length} รุ่น
              </Badge>
            </div>
            <Button
              onClick={openAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              เพิ่มรุ่นรถ
            </Button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Search */}
          <div className="mb-6">
            <Input
              placeholder="ค้นหาชื่อรุ่น, ปี, ประเภท..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm bg-white"
            />
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Car className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg">ยังไม่มีรุ่นรถ</p>
              <Button onClick={openAdd} variant="outline" className="mt-4">
                <Plus className="h-4 w-4 mr-2" /> เพิ่มรุ่นรถแรก
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((car) => (
                <Card
                  key={car.id}
                  className={`border-0 shadow-md hover:shadow-lg transition-all overflow-hidden ${!car.active ? "opacity-50" : ""}`}
                >
                  <div className="relative bg-gray-100 h-44 flex items-center justify-center overflow-hidden">
                    {car.image ? (
                      <img
                        src={car.image}
                        alt={car.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Car className="h-16 w-16 text-gray-300" />
                    )}
                    {!car.active && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Badge variant="destructive">ปิดใช้งาน</Badge>
                      </div>
                    )}
                    <Badge className="absolute top-2 left-2 bg-white/90 text-gray-700 hover:bg-white/90 text-xs font-medium">
                      {car.vehicle?.type}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-bold text-gray-900 leading-tight">
                        {car.name}
                      </h3>
                      <div className="flex items-center gap-1 text-amber-500 text-xs ml-2 flex-shrink-0">
                        <Star className="h-3 w-3 fill-amber-400" />
                        <span>{car.rating}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">ปี {car.year}</p>
                    {car.features?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {car.features.slice(0, 3).map((f: string) => (
                          <Badge
                            key={f}
                            variant="secondary"
                            className="text-xs px-2 py-0"
                          >
                            {f}
                          </Badge>
                        ))}
                        {car.features.length > 3 && (
                          <Badge
                            variant="secondary"
                            className="text-xs px-2 py-0"
                          >
                            +{car.features.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => openEdit(car)}
                      >
                        <Pencil className="h-3 w-3 mr-1" /> แก้ไข
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200"
                        onClick={() => setDeleteId(car.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5 text-blue-600" />
              {editingId ? "แก้ไขรุ่นรถ" : "เพิ่มรุ่นรถใหม่"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Image Upload */}
            <div>
              <Label>รูปรถ</Label>
              <div className="mt-2 flex items-center gap-3">
                <div className="w-24 h-20 rounded-lg border bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {form.image ? (
                    <img
                      src={form.image}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Car className="h-8 w-8 text-gray-300" />
                  )}
                </div>
                <label className="flex-1">
                  <div className="flex items-center gap-2 border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-lg px-4 py-3 cursor-pointer transition-colors">
                    {imageUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    ) : (
                      <Upload className="h-4 w-4 text-gray-400" />
                    )}
                    <span className="text-sm text-gray-500">
                      {imageUploading ? "กำลังอัพโหลด..." : "เลือกรูปภาพ"}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={imageUploading}
                  />
                </label>
              </div>
            </div>

            {/* Vehicle Type */}
            <div>
              <Label>
                ประเภทรถ <span className="text-red-500">*</span>
              </Label>
              <Select
                value={form.vehicleId}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, vehicleId: v }))
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="เลือกประเภทรถ" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.type} ({v.passengers} ที่นั่ง)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Name */}
            <div>
              <Label>
                ชื่อรุ่น <span className="text-red-500">*</span>
              </Label>
              <Input
                className="mt-1"
                placeholder="เช่น Toyota Camry"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>

            {/* Year */}
            <div>
              <Label>
                ปี <span className="text-red-500">*</span>
              </Label>
              <Input
                className="mt-1"
                placeholder="เช่น 2024"
                value={form.year}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, year: e.target.value }))
                }
              />
            </div>

            {/* Rating */}
            <div>
              <Label>คะแนน (1-5)</Label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={form.rating}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    rating: parseFloat(e.target.value) || 4.5,
                  }))
                }
              />
            </div>

            {/* Features */}
            <div>
              <Label>ฟีเจอร์</Label>
              <div className="mt-1 flex gap-2">
                <Input
                  placeholder="เช่น GPS, WiFi, เบาะหนัง"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addFeature())
                  }
                />
                <Button type="button" variant="outline" onClick={addFeature}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {form.features.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.features.map((f) => (
                    <Badge
                      key={f}
                      variant="secondary"
                      className="flex items-center gap-1 pr-1"
                    >
                      {f}
                      <button
                        onClick={() => removeFeature(f)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowDialog(false)}
              disabled={saving}
            >
              ยกเลิก
            </Button>
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={handleSave}
              disabled={saving || imageUploading}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {editingId ? "บันทึก" : "เพิ่มรุ่นรถ"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ยืนยันลบรุ่นรถ?</AlertDialogTitle>
            <AlertDialogDescription>
              รุ่นรถนี้จะถูกปิดใช้งาน (soft delete) สามารถเปิดใช้งานได้ภายหลัง
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
            >
              ลบ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
