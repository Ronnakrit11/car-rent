import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - ดึงรายการงานที่จ่ายให้ driver
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const driverId = searchParams.get('driverId');

    if (!driverId) {
      return NextResponse.json(
        { error: 'Driver ID is required' },
        { status: 400 }
      );
    }

    // ดึงงานทั้งหมดที่จ่ายให้ driver นี้
    const jobs = await prisma.booking.findMany({
      where: {
        driverId: driverId
        // ไม่กรอง paymentStatus เพื่อให้แสดงงานทั้งหมดที่จ่ายให้ driver
      } as any,
      orderBy: {
        createdAt: 'desc' // เรียงตามวันที่สร้าง
      }
    });

    console.log(`Found ${jobs.length} jobs for driver ${driverId}`);
    
    // แยกงานตามสถานะ
    const upcomingJobs = jobs.filter(job => {
      try {
        // Handle date format: might be "YYYY-MM-DD" or "DD/MM/YYYY"
        let jobDate;
        if (job.date.includes('/')) {
          // Format: DD/MM/YYYY
          const [day, month, year] = job.date.split('/');
          jobDate = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
        } else if (job.date.includes('-')) {
          // Format: YYYY-MM-DD
          jobDate = new Date(job.date);
        } else {
          console.warn('Unknown date format:', job.date);
          return false;
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        jobDate.setHours(0, 0, 0, 0);
        
        const isUpcoming = jobDate >= today && job.status !== 'COMPLETED' && job.status !== 'CANCELLED';
        console.log(`Job ${job.bookingId}: date=${job.date}, jobDate=${jobDate.toISOString()}, today=${today.toISOString()}, isUpcoming=${isUpcoming}, status=${job.status}`);
        
        return isUpcoming;
      } catch (error) {
        console.error('Error parsing job date:', job.date, error);
        return false;
      }
    });

    const completedJobs = jobs.filter(job => job.status === 'COMPLETED');
    
    const cancelledJobs = jobs.filter(job => job.status === 'CANCELLED');

    console.log(`Upcoming: ${upcomingJobs.length}, Completed: ${completedJobs.length}, Cancelled: ${cancelledJobs.length}`);

    return NextResponse.json({
      totalJobs: jobs.length,
      upcomingJobs,
      completedJobs,
      cancelledJobs,
      upcomingCount: upcomingJobs.length,
      completedCount: completedJobs.length,
      cancelledCount: cancelledJobs.length
    });
  } catch (error) {
    console.error('Fetch driver jobs error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch driver jobs' },
      { status: 500 }
    );
  }
}
