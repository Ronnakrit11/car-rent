"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
  Plus,
  Pencil,
  Trash2,
  Car,
  Users,
  Briefcase,
  Loader2,
  ToggleLeft,
  ToggleRight,
  DollarSign,
} from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

const emptyForm = {
  type: "",
  passengers: 0,
  luggage: 0,
  pricePerDay: 0,
  surcharge: 0,
  commission: 0,
};

export default function VehiclesPage() {
  const router = useRouter();

  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vehicles?includeInactive=true");
      if (res.ok) setVehicles(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowDialog(true);
  };

  const openEdit = (v: any) => {
    setForm({
      type: v.type,
      passengers: v.passengers,
      luggage: v.luggage,
      pricePerDay: v.pricePerDay,
      surcharge: v.surcharge ?? 0,
      commission: v.commission ?? 0,
    });
    setEditingId(v.id);
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!form.type.trim()) {
      alert("กรุณากรอกประเภทรถ");
      return;
    }
    setSaving(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const body = editingId ? { ...form, id: editingId } : form;
      const res = await fetch("/api/vehicles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setShowDialog(false);
        fetchVehicles();
      } else {
        const err = await res.json();
        alert(err.error || "เกิดข้อผิดพลาด");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (v: any) => {
    await fetch("/api/vehicles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: v.id, active: !v.active }),
    });
    fetchVehicles();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/vehicles?id=${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    fetchVehicles();
  };

  const num = (val: string) => parseInt(val) || 0;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DashboardSidebar />
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="bg-white border-b sticky top-0 z-10">
          <div className="px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3 pl-12 lg:pl-0">
              <div className="flex items-center gap-2">
                <Car className="h-6 w-6 text-indigo-600" />
                <h1 className="text-xl font-bold text-gray-900">
                  จัดการประเภทรถ
                </h1>
              </div>
              <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100">
                {vehicles.filter((v) => v.active).length} ประเภท
              </Badge>
            </div>
            <Button
              onClick={openAdd}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              เพิ่มประเภทรถ
            </Button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-6 w-full">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Car className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg">ยังไม่มีประเภทรถ</p>
              <Button onClick={openAdd} variant="outline" className="mt-4">
                <Plus className="h-4 w-4 mr-2" /> เพิ่มประเภทรถแรก
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicles.map((v) => (
                <Card
                  key={v.id}
                  className={`border-0 shadow-md hover:shadow-lg transition-all ${!v.active ? "opacity-50" : ""}`}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                          <Car className="h-6 w-6 text-indigo-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg">
                            {v.type}
                          </h3>
                          <Badge
                            className={
                              v.active
                                ? "bg-green-100 text-green-700 hover:bg-green-100 text-xs"
                                : "bg-gray-100 text-gray-500 hover:bg-gray-100 text-xs"
                            }
                          >
                            {v.active ? "ใช้งาน" : "ปิดใช้งาน"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-500">
                          <Users className="h-4 w-4" />
                          <span>ที่นั่ง</span>
                        </div>
                        <span className="font-semibold text-gray-800">
                          {v.passengers} คน
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-500">
                          <Briefcase className="h-4 w-4" />
                          <span>กระเป๋า</span>
                        </div>
                        <span className="font-semibold text-gray-800">
                          {v.luggage} ใบ
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-500">
                          <DollarSign className="h-4 w-4" />
                          <span>ค่าบวกเพิ่มรุ่นรถ</span>
                        </div>
                        <span className="font-semibold text-indigo-600">
                          {(v.surcharge ?? 0).toLocaleString()} ฿
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-500">
                          <DollarSign className="h-4 w-4" />
                          <span>ค่า Commission</span>
                        </div>
                        <span className="font-semibold text-purple-600">
                          {(v.commission ?? 0).toLocaleString()} ฿
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm border-t pt-2 mt-2">
                        <span className="text-gray-500">รุ่นรถในประเภทนี้</span>
                        <Badge variant="secondary">
                          {v.cars?.length ?? 0} รุ่น
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => openEdit(v)}
                      >
                        <Pencil className="h-3 w-3 mr-1" /> แก้ไข
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className={
                          v.active
                            ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200"
                            : "text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                        }
                        onClick={() => handleToggleActive(v)}
                        title={v.active ? "ปิดใช้งาน" : "เปิดใช้งาน"}
                      >
                        {v.active ? (
                          <ToggleRight className="h-4 w-4" />
                        ) : (
                          <ToggleLeft className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200"
                        onClick={() => setDeleteId(v.id)}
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
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5 text-indigo-600" />
              {editingId ? "แก้ไขประเภทรถ" : "เพิ่มประเภทรถใหม่"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label>
                ชื่อประเภทรถ <span className="text-red-500">*</span>
              </Label>
              <Input
                className="mt-1"
                placeholder="เช่น Sedan, SUV, Van"
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>จำนวนที่นั่ง</Label>
                <Input
                  className="mt-1"
                  type="number"
                  min={0}
                  value={form.passengers}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, passengers: num(e.target.value) }))
                  }
                />
              </div>
              <div>
                <Label>จำนวนกระเป๋า</Label>
                <Input
                  className="mt-1"
                  type="number"
                  min={0}
                  value={form.luggage}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, luggage: num(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div>
              <Label>ราคาต่อวัน (฿)</Label>
              <Input
                className="mt-1"
                type="number"
                min={0}
                value={form.pricePerDay}
                onChange={(e) =>
                  setForm((p) => ({ ...p, pricePerDay: num(e.target.value) }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>ค่าบวกเพิ่มรุ่นรถ (฿)</Label>
                <Input
                  className="mt-1"
                  type="number"
                  min={0}
                  value={form.surcharge}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, surcharge: num(e.target.value) }))
                  }
                />
              </div>
              <div>
                <Label>ค่า Commission (฿)</Label>
                <Input
                  className="mt-1"
                  type="number"
                  min={0}
                  value={form.commission}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, commission: num(e.target.value) }))
                  }
                />
              </div>
            </div>
            <p className="text-xs text-gray-500">ราคารวม = ค่าระยะทาง + ค่าบวกเพิ่มรุ่นรถ + ค่า commission</p>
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
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              onClick={handleSave}
              disabled={saving}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingId ? "บันทึก" : "เพิ่ม"}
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
            <AlertDialogTitle>ยืนยันลบประเภทรถ?</AlertDialogTitle>
            <AlertDialogDescription>
              ประเภทรถนี้จะถูกปิดใช้งาน รุ่นรถที่อยู่ในประเภทนี้จะไม่แสดงผล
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
