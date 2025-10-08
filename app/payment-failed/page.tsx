'use client'

import React, { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'

export default function PaymentFailedPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { t } = useLanguage()
  const [reason, setReason] = useState('')

  useEffect(() => {
    const failureReason = searchParams.get('reason') || 'unknown'
    setReason(failureReason)
  }, [searchParams])

  const getErrorMessage = (reason: string) => {
    switch (reason) {
      case 'cancelled':
        return 'การชำระเงินถูกยกเลิกโดยผู้ใช้'
      case 'timeout':
        return 'การชำระเงินหมดเวลา กรุณาลองใหม่อีกครั้ง'
      case 'failed':
        return 'การชำระเงินล้มเหลว กรุณาตรวจสอบข้อมูลและลองใหม่อีกครั้ง'
      default:
        return 'เกิดข้อผิดพลาดในการชำระเงิน'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-red-50/30 flex items-center justify-center p-4">
      <Card className="max-w-md w-full rounded-2xl border-0 shadow-2xl">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-red-100 flex items-center justify-center">
            <XCircle className="h-12 w-12 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            การชำระเงินไม่สำเร็จ
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-gray-600 mb-2">
              {getErrorMessage(reason)}
            </p>
            <p className="text-sm text-gray-500">
              หากมีข้อสงสัยกรุณาติดต่อเรา
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => router.push('/')}
              className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <RefreshCw className="mr-2 h-5 w-5" />
              จองใหม่อีกครั้ง
            </Button>

            <Button
              onClick={() => router.push('/')}
              variant="outline"
              className="w-full py-6 text-lg font-semibold"
            >
              <ArrowLeft className="mr-2 h-5 w-5" />
              กลับสู่หน้าหลัก
            </Button>
          </div>

          <div className="text-center pt-4 border-t">
            <p className="text-sm text-gray-500 mb-2">ติดต่อเรา</p>
            <p className="text-sm font-medium text-gray-700">
              โทร: 02-821-6163<br />
              Email: support@carrental.com
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
