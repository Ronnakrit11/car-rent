'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export type Language = 'th' | 'en' | 'ko' | 'zh' | 'hi'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Translation data
const translations = {
  th: {
    // Header
    'nav.rent': 'เช่า',
    'nav.manage': 'จัดการ',
    
    // Hero section
    'hero.title': 'บริการรถแท็กซี่',
    'hero.subtitle': 'จองรถรับส่งสะดวก ปลอดภัย ตรงเวลา',
    
    // Common
    'common.loading': 'กำลังโหลด...',
    'common.submit': 'ส่ง',
    'common.cancel': 'ยกเลิก',
    'common.next': 'ถัดไป',
    'common.back': 'กลับ',
    'common.select': 'เลือก',
    'common.confirm': 'ยืนยัน',
    'common.price': 'ราคา',
    'common.duration': 'ระยะเวลา',
    'common.popular': 'ยอดนิยม',
    'common.baht': 'บาท',
    'common.hour': 'ชม.',
    'common.hours': 'ชั่วโมง',
    
    // Booking steps

    
    // Route Selection
    'routes.title': 'เลือกเส้นทางของคุณ',
    'routes.subtitle': 'เลือกแพ็กเกจที่เหมาะกับการเดินทางของคุณ',
    'routes.vehicle.title': 'เลือกประเภทรถ',
    'routes.suvarnabhumi-pattaya': 'สุวรรณภูมิ ⇄ พัทยา',
    'routes.donmueang-pattaya': 'ดอนเมือง ⇄ พัทยา',
    'routes.bangkok-daily': 'เหมาวัน กรุงเทพฯ',
    'routes.bangkok-hourly': 'เหมาชั่วโมง กรุงเทพฯ',
    'routes.custom': 'กำหนดเส้นทางเอง',
    'routes.features.comfort': 'นั่งสบาย',
    'routes.features.safety': 'ปลอดภัย',
    'routes.features.punctual': 'ตรงเวลา',
    'routes.features.professional': 'คนขับมืออาชีพ',
    'routes.origin': 'ต้นทาง',
    'routes.destination': 'ปลายทาง',
    'routes.select.origin': 'เลือกจุดต้นทาง',
    'routes.select.destination': 'เลือกจุดปลายทาง',
    'routes.select.origin.first': 'กรุณาเลือกต้นทางก่อน',
    'routes.no.destinations': 'ไม่มีปลายทางสำหรับต้นทางนี้',
    'routes.select.date': 'เลือกวันที่',
    'routes.select.time': 'เลือกเวลา',
    'routes.check.price': 'เช็คราคา',
    'routes.proceed': 'ดำเนินการต่อ',
    'routes.location.airport': 'สนามบิน',
    'routes.location.hotel': 'โรงแรม',
    'routes.location.other': 'อื่นๆ',
    // Location names
    'location.suvarnabhumi': 'สุวรรณภูมิ',
    'location.donmueang': 'ดอนเมือง',
    'location.samutprakarn': 'สมุทรปราการ ทองหล่อ สุขุมวิท',
    'location.pattaya': 'พัทยา',
    'location.banphe-huahin': 'ท่าเรือบ้านเพ หัวหิน',
    'location.pattaya-jaengwattana': 'พัทยา แจ้งวัฒนะ บางเขน เจริญนคร',
    'location.donmueang-jaengwattana': 'ดอนเมือง แจ้งวัฒนะ บางเขน เจริญนคร',
    'location.suvarnabhumi-donmueang': 'สุวรรณภูมิ ดอนเมือง',
    'location.banphe-port': 'ท่าเรือบ้านเพ',
    'location.in-city': 'ในเมือง',
    
    // Date Time Section
    'datetime.title': 'วันที่และเวลารับ',
    'datetime.subtitle': 'เลือกวันที่และเวลาที่ต้องการใช้บริการ',
    'datetime.travel.info': 'ข้อมูลการเดินทาง',
    'datetime.flight': 'เที่ยวบิน (ถ้ามี)',
    'datetime.pickup.date': 'วันที่รับ',
    'datetime.pickup.time': 'เวลารับ',
    'datetime.return.date': 'วันที่ส่ง',
    'datetime.return.time': 'เวลาส่ง',
    'datetime.oneway': 'เที่ยวเดียว',
    'datetime.roundtrip': 'ไป-กลับ',
    
    // Location Section
    'location.title': 'สถานที่รับและส่ง',
    'location.subtitle': 'ระบุที่อยู่สำหรับรับและส่ง',
    'location.pickup': 'จุดรับ',
    'location.dropoff': 'จุดส่ง',
    'location.search': 'ค้นหาสถานที่',
    'location.search.placeholder': 'พิมพ์ชื่อสถานที่ หรือที่อยู่',
    'location.pickup.notes': 'หมายเหตุจุดรับ',
    'location.dropoff.notes': 'หมายเหตุจุดส่ง',
    'location.pickup.notes.placeholder': 'เช่น รอหน้าประตู 3, ใกล้ร้านกาแฟ',
    'location.dropoff.notes.placeholder': 'เช่น ส่งหน้าโรงแรม, ใกล้ลิฟต์',
    'location.maps.support': 'รองรับ Google Maps • สามารถปักหมุดได้',
    
    // Customer Info
    'customer.title': 'ข้อมูลลูกค้า',
    'customer.subtitle': 'กรอกข้อมูลสำหรับการติดต่อ',
    'customer.firstname': 'ชื่อ',
    'customer.lastname': 'นามสกุล',
    'customer.phone': 'เบอร์โทรศัพท์',
    'customer.email': 'อีเมล',
    'customer.language': 'ภาษาที่ใช้สื่อสار',
    'customer.language.thai': 'ไทย',
    'customer.language.english': 'อังกฤษ',
    'customer.language.select': 'เลือกภาษา',
    'customer.note': 'หมายเหตุ: ข้อมูลของท่านจะถูกเก็บเป็นความลับ และใช้เพื่อการติดต่อเกี่ยวกับการจองเท่านั้น',
    'customer.special.requests': 'ความต้องการพิเศษ',
    'customer.special.placeholder': 'เช่น เด็กเล็ก, ผู้สูงอายุ, สัมภาระมาก',
    
    // Booking Summary
    'summary.title': 'สรุปการจอง',
    'summary.subtitle': 'ตรวจสอบรายละเอียดก่อนชำระเงิน',
    'summary.details': 'รายละเอียดการจอง',
    'summary.route': 'เส้นทาง',
    'summary.vehicle.type': 'ประเภทรถ',
    'summary.datetime': 'วันที่และเวลา',
    'summary.pickup': 'รับ',
    'summary.dropoff': 'ส่ง',
    'summary.customer': 'ข้อมูลลูกค้า',
    'summary.passengers': 'จำนวนผู้โดยสาร',
    'summary.pricing': 'สรุปราคา',
    'summary.base.price': 'ค่าเดินทางพื้นฐาน',
    'summary.vehicle.upgrade': 'อัพเกรด ประเภทรถ',
    'summary.expressway': 'ค่าทางด่วน',
    'summary.total': 'รวมทั้งสิน',
    'summary.vat.included': 'รวม VAT แล้ว',
    'summary.proceed': 'ไปต่อขั้นตอนชำระเงิน',
    'summary.select.route': 'กรุณาเลือกเส้นทาง',
    'summary.select.vehicle': 'กรุณาเลือกประเภทรถ',
    'summary.select.date': 'กรุณาเลือกวันที่',
    'summary.select.time': 'กรุณาเลือกเวลา',
    
    // Payment Section
    'payment.title': 'ชำระเงิน',
    'payment.subtitle': 'เลือกวิธีการชำระเงิน',
    'payment.method.promptpay': 'พร้อมเพย์',
    'payment.method.credit': 'บัตรเครดิต',
    'payment.method.cash': 'เงินสด (จ่ายหน้างาน)',
    'payment.card.number': 'หมายเลขบัตร',
    'payment.card.expiry': 'วันหมดอายุ',
    'payment.card.cvv': 'รหัส CVV',
    'payment.card.name': 'ชื่อบนบัตร',
    'payment.total': 'ยอดรวม',
    'payment.process': 'ดำเนินการชำระเงิน',
    'payment.processing': 'กำลังดำเนินการ...',
    'payment.secure': 'การชำระเงินปลอดภัย',
    'payment.back': 'ย้อนกลับ',
    'payment.booking.summary': 'สรุปการจอง',
    'payment.payment.method': 'วิธีการชำระเงิน',
    'payment.customer.info': 'ข้อมูลลูกค้า',
    'payment.route': 'เส้นทาง',
    'payment.date': 'วันที่',
    'payment.time': 'เวลา',
    'payment.vehicle': 'รถ',
    'payment.name': 'ชื่อ-นามสกุล',
    'payment.phone': 'เบอร์โทร',
    'payment.email': 'อีเมล',
    'payment.terms': 'การกดชำระเงินแสดงว่าคุณยอมรับเงื่อนไขการใช้งาน',
    
    // Thank You Section
    'thankyou.title': 'ขอบคุณสำหรับการจอง!',
    'thankyou.subtitle': 'การจองของคุณได้รับการยืนยันแล้ว',
    'thankyou.booking.id': 'หมายเลขการจอง',
    'thankyou.confirmation': 'อีเมลยืนยันได้ถูกส่งไปยัง',
    'thankyou.contact': 'หากมีคำถาม กรุณาติดต่อ',
    'thankyou.new.booking': 'จองใหม่อีกครั้ง',
    
    // Footer
    'footer.company': 'บริษัท',
    'footer.about': 'เกี่ยวกับเรา',
    'footer.services': 'บริการ',
    'footer.contact': 'ติดต่อเรา',
    'footer.support': 'ช่วยเหลือ',
    'footer.terms': 'เงื่อนไขการใช้งาน',
    'footer.privacy': 'นโยบายความเป็นส่วนตัว',
    'footer.rights': 'สงวนลิขสิทธิ์',
  },
  en: {
    // Header
    'nav.rent': 'Rent',
    'nav.manage': 'Manage',
    
    // Hero section
    'hero.title': 'Taxi Service',
    'hero.subtitle': 'Book convenient, safe, and punctual transportation',
    
    // Common
    'common.loading': 'Loading...',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.next': 'Next',
    'common.back': 'Back',
    'common.select': 'Select',
    'common.confirm': 'Confirm',
    'common.price': 'Price',
    'common.duration': 'Duration',
    'common.popular': 'Popular',
    'common.baht': 'Baht',
    'common.hour': 'hr.',
    'common.hours': 'hours',

    // Route Selection
    'routes.title': 'Choose Your Route',
    'routes.subtitle': 'Select the package that suits your travel needs',
    'routes.vehicle.title': 'Select Vehicle Type',
    'routes.suvarnabhumi-pattaya': 'Suvarnabhumi ⇄ Pattaya',
    'routes.donmueang-pattaya': 'Don Mueang ⇄ Pattaya',
    'routes.bangkok-daily': 'Bangkok Daily Charter',
    'routes.bangkok-hourly': 'Bangkok Hourly Charter',
    'routes.custom': 'Custom Route',
    'routes.features.comfort': 'Comfortable',
    'routes.features.safety': 'Safe',
    'routes.features.punctual': 'Punctual',
    'routes.features.professional': 'Professional Driver',
    'routes.origin': 'Origin',
    'routes.destination': 'Destination',
    'routes.select.origin': 'Select Origin',
    'routes.select.destination': 'Select Destination',
    'routes.select.origin.first': 'Please select origin first',
    'routes.no.destinations': 'No destinations available for this origin',
    'routes.select.date': 'Select Date',
    'routes.select.time': 'Select Time',
    'routes.check.price': 'Check Price',
    'routes.proceed': 'Proceed',
    'routes.location.airport': 'Airport',
    'routes.location.hotel': 'Hotel',
    'routes.location.other': 'Other',
    // Location names
    'location.suvarnabhumi': 'Suvarnabhumi',
    'location.donmueang': 'Don Mueang',
    'location.samutprakarn': 'Samut Prakan Thonglor Sukhumvit',
    'location.pattaya': 'Pattaya',
    'location.banphe-huahin': 'Ban Phe Port Hua Hin',
    'location.pattaya-jaengwattana': 'Pattaya Chaeng Watthana Bang Khen Charoen Nakhon',
    'location.donmueang-jaengwattana': 'Don Mueang Chaeng Watthana Bang Khen Charoen Nakhon',
    'location.suvarnabhumi-donmueang': 'Suvarnabhumi Don Mueang',
    'location.banphe-port': 'Ban Phe Port',
    'location.in-city': 'In City',
    
    // Date Time Section
    'datetime.title': 'Pickup Date & Time',
    'datetime.subtitle': 'Select your preferred date and time for service',
    'datetime.travel.info': 'Travel Information',
    'datetime.flight': 'Flight Number (if any)',
    'datetime.pickup.date': 'Pickup Date',
    'datetime.pickup.time': 'Pickup Time',
    'datetime.return.date': 'Return Date',
    'datetime.return.time': 'Return Time',
    'datetime.oneway': 'One Way',
    'datetime.roundtrip': 'Round Trip',
    
    // Location Section
    'location.title': 'Pickup & Drop-off Locations',
    'location.subtitle': 'Specify addresses for pickup and drop-off',
    'location.pickup': 'Pickup Point',
    'location.dropoff': 'Drop-off Point',
    'location.search': 'Search Location',
    'location.search.placeholder': 'Type place name or address',
    'location.pickup.notes': 'Pickup Notes',
    'location.dropoff.notes': 'Drop-off Notes',
    'location.pickup.notes.placeholder': 'e.g., Wait at Gate 3, near coffee shop',
    'location.dropoff.notes.placeholder': 'e.g., Drop at hotel entrance, near elevator',
    'location.maps.support': 'Google Maps supported • Pin location available',
    
    // Customer Info
    'customer.title': 'Customer Information',
    'customer.subtitle': 'Fill in your contact information',
    'customer.firstname': 'First Name',
    'customer.lastname': 'Last Name',
    'customer.phone': 'Phone Number',
    'customer.email': 'Email',
    'customer.language': 'Preferred Language',
    'customer.language.thai': 'Thai',
    'customer.language.english': 'English',
    'customer.language.select': 'Select Language',
    'customer.note': 'Note: Your information will be kept confidential and used only for booking-related communication.',
    'customer.special.requests': 'Special Requests',
    'customer.special.placeholder': 'e.g., child seat, elderly passenger, extra luggage',
    
    // Booking Summary
    'summary.title': 'Booking Summary',
    'summary.subtitle': 'Review details before payment',
    'summary.details': 'Booking Details',
    'summary.route': 'Route',
    'summary.vehicle.type': 'Vehicle Type',
    'summary.datetime': 'Date & Time',
    'summary.pickup': 'Pickup',
    'summary.dropoff': 'Drop-off',
    'summary.customer': 'Customer Info',
    'summary.passengers': 'Passengers',
    'summary.pricing': 'Price Summary',
    'summary.base.price': 'Base Travel Cost',
    'summary.vehicle.upgrade': 'Vehicle Upgrade',
    'summary.expressway': 'Expressway Fee',
    'summary.total': 'Total Amount',
    'summary.vat.included': 'VAT Included',
    'summary.proceed': 'Proceed to Payment',
    'summary.select.route': 'Please select route',
    'summary.select.vehicle': 'Please select vehicle type',
    'summary.select.date': 'Please select date',
    'summary.select.time': 'Please select time',
    
    // Payment Section
    'payment.title': 'Payment',
    'payment.subtitle': 'Choose your payment method',
    'payment.method.promptpay': 'PromptPay',
    'payment.method.credit': 'Credit Card',
    'payment.method.cash': 'Cash (Pay on arrival)',
    'payment.card.number': 'Card Number',
    'payment.card.expiry': 'Expiry Date',
    'payment.card.cvv': 'CVV Code',
    'payment.card.name': 'Name on Card',
    'payment.total': 'Total Amount',
    'payment.process': 'Process Payment',
    'payment.processing': 'Processing...',
    'payment.secure': 'Secure Payment',
    'payment.back': 'Back',
    'payment.booking.summary': 'Booking Summary',
    'payment.payment.method': 'Payment Method',
    'payment.customer.info': 'Customer Information',
    'payment.route': 'Route',
    'payment.date': 'Date',
    'payment.time': 'Time',
    'payment.vehicle': 'Vehicle',
    'payment.name': 'Name',
    'payment.phone': 'Phone',
    'payment.email': 'Email',
    'payment.terms': 'By proceeding with payment, you agree to our terms and conditions',
    
    // Thank You Section
    'thankyou.title': 'Thank You for Your Booking!',
    'thankyou.subtitle': 'Your booking has been confirmed',
    'thankyou.booking.id': 'Booking ID',
    'thankyou.confirmation': 'Confirmation email sent to',
    'thankyou.contact': 'For questions, please contact',
    'thankyou.new.booking': 'Make New Booking',
    
    // Footer
    'footer.company': 'Company',
    'footer.about': 'About Us',
    'footer.services': 'Services',
    'footer.contact': 'Contact',
    'footer.support': 'Support',
    'footer.terms': 'Terms of Service',
    'footer.privacy': 'Privacy Policy',
    'footer.rights': 'All Rights Reserved',
  },
  ko: {
    // Header
    'nav.rent': '렌트',
    'nav.manage': '관리',
    
    // Hero section
    'hero.title': '택시 서비스',
    'hero.subtitle': '편리하고 안전하며 정시에 도착하는 교통편을 예약하세요',
    
    // Common
    'common.loading': '로딩 중...',
    'common.submit': '제출',
    'common.cancel': '취소',
    'common.next': '다음',
    'common.back': '뒤로',
    'common.select': '선택',
    'common.confirm': '확인',
    'common.price': '가격',
    'common.duration': '소요시간',
    'common.popular': '인기',
    'common.baht': '바트',
    'common.hour': '시간',
    'common.hours': '시간',
    
    // Booking steps
    'booking.step1': '1. 경로 선택',
    'booking.step2': '2. 날짜 및 시간',
    'booking.step3': '3. 픽업 및 드롭오프',
    'booking.step4': '4. 고객 정보',
    'booking.step5': '5. 예약 요약',
    'booking.step6': '6. 결제',
    
    // Route Selection
    'routes.title': '경로를 선택하세요',
    'routes.subtitle': '여행에 맞는 패키지를 선택하세요',
    'routes.vehicle.title': '차량 유형 선택',
    'routes.suvarnabhumi-pattaya': '수완나품 ⇄ 파타야',
    'routes.donmueang-pattaya': '돈므앙 ⇄ 파타야',
    'routes.bangkok-daily': '방콕 일일 전세',
    'routes.bangkok-hourly': '방콕 시간당 전세',
    'routes.custom': '맞춤 경로',
    'routes.features.comfort': '편안함',
    'routes.features.safety': '안전',
    'routes.features.punctual': '정시',
    'routes.features.professional': '전문 운전기사',
    'routes.origin': '출발지',
    'routes.destination': '도착지',
    'routes.select.origin': '출발지 선택',
    'routes.select.destination': '도착지 선택',
    'routes.select.origin.first': '먼저 출발지를 선택해주세요',
    'routes.no.destinations': '이 출발지에 대한 도착지가 없습니다',
    'routes.select.date': '날짜 선택',
    'routes.select.time': '시간 선택',
    'routes.check.price': '가격 확인',
    'routes.proceed': '진행',
    'routes.location.airport': '공항',
    'routes.location.hotel': '호텔',
    'routes.location.other': '기타',
    // Location names
    'location.suvarnabhumi': '수완나품',
    'location.donmueang': '돈므앙',
    'location.samutprakarn': '사뭇프라깐 통로 수쿰빗',
    'location.pattaya': '파타야',
    'location.banphe-huahin': '반페항 후아힌',
    'location.pattaya-jaengwattana': '파타야 챙와타나 방켄 차른나콘',
    'location.donmueang-jaengwattana': '돈므앙 챙와타나 방켄 차른나콘',
    'location.suvarnabhumi-donmueang': '수완나품 돈므앙',
    'location.banphe-port': '반페항',
    'location.in-city': '시내',
    
    // Date Time Section
    'datetime.title': '픽업 날짜 및 시간',
    'datetime.subtitle': '서비스를 원하는 날짜와 시간을 선택하세요',
    'datetime.travel.info': '여행 정보',
    'datetime.flight': '항공편 번호 (있는 경우)',
    'datetime.pickup.date': '픽업 날짜',
    'datetime.pickup.time': '픽업 시간',
    'datetime.return.date': '반납 날짜',
    'datetime.return.time': '반납 시간',
    'datetime.oneway': '편도',
    'datetime.roundtrip': '왕복',
    
    // Location Section
    'location.title': '픽업 및 드롭오프 위치',
    'location.subtitle': '픽업 및 드롭오프 주소를 지정하세요',
    'location.pickup': '픽업 지점',
    'location.dropoff': '드롭오프 지점',
    'location.search': '위치 검색',
    'location.search.placeholder': '장소명이나 주소를 입력하세요',
    'location.pickup.notes': '픽업 메모',
    'location.dropoff.notes': '드롭오프 메모',
    'location.pickup.notes.placeholder': '예: 3번 게이트에서 대기, 커피숍 근처',
    'location.dropoff.notes.placeholder': '예: 호텔 입구에서 하차, 엘리베이터 근처',
    'location.maps.support': 'Google Maps 지원 • 위치 핀 사용 가능',

    // Customer Info
    'customer.title': '고객 정보',
    'customer.subtitle': '연락처 정보를 입력하세요',
    'customer.firstname': '이름',
    'customer.lastname': '성',
    'customer.phone': '전화번호',
    'customer.email': '이메일',
    'customer.language': '선호 언어',
    'customer.language.thai': '태국어',
    'customer.language.english': '영어',
    'customer.language.select': '언어 선택',
    'customer.note': '참고: 귀하의 정보는 기밀로 유지되며 예약 관련 연락에만 사용됩니다.',
    'customer.special.requests': '특별 요청사항',
    'customer.special.placeholder': '예: 유아용 시트, 고령 승객, 추가 수하물',
    
    // Booking Summary
    'summary.title': '예약 요약',
    'summary.subtitle': '결제 전 세부사항을 검토하세요',
    'summary.details': '예약 세부사항',
    'summary.route': '경로',
    'summary.vehicle.type': '차량 유형',
    'summary.datetime': '날짜 및 시간',
    'summary.pickup': '픽업',
    'summary.dropoff': '드롭오프',
    'summary.customer': '고객 정보',
    'summary.passengers': '승객 수',
    'summary.pricing': '가격 요약',
    'summary.base.price': '기본 여행 비용',
    'summary.vehicle.upgrade': '차량 업그레이드',
    'summary.expressway': '고속도로 요금',
    'summary.total': '총 금액',
    'summary.vat.included': 'VAT 포함',
    'summary.proceed': '결제 진행',
    'summary.select.route': '경로를 선택해주세요',
    'summary.select.vehicle': '차량 유형을 선택해주세요',
    'summary.select.date': '날짜를 선택해주세요',
    'summary.select.time': '시간을 선택해주세요',
    
    // Payment Section
    'payment.title': '결제',
    'payment.subtitle': '결제 방법을 선택하세요',
    'payment.method.promptpay': '프롬프트페이',
    'payment.method.credit': '신용카드',
    'payment.method.cash': '현금 (현장 결제)',
    'payment.total': '총 금액',
    'payment.process': '결제 진행',
    'payment.processing': '처리 중...',
    'payment.secure': '안전한 결제',
    'payment.back': '뒤로',
    'payment.booking.summary': '예약 요약',
    'payment.payment.method': '결제 방법',
    'payment.customer.info': '고객 정보',
    'payment.route': '경로',
    'payment.date': '날짜',
    'payment.time': '시간',
    'payment.vehicle': '차량',
    'payment.name': '이름',
    'payment.phone': '전화번호',
    'payment.email': '이메일',
    'payment.terms': '결제를 진행하시면 이용약관에 동의하는 것으로 간주됩니다',
    
    // Thank You Section
    'thankyou.title': '예약해 주셔서 감사합니다!',
    'thankyou.subtitle': '예약이 확인되었습니다',
    'thankyou.booking.id': '예약 ID',
    'thankyou.confirmation': '확인 이메일이 발송되었습니다',
    'thankyou.contact': '문의사항이 있으시면 연락주세요',
    'thankyou.new.booking': '새 예약하기',
    
    // Footer
    'footer.company': '회사',
    'footer.about': '회사 소개',
    'footer.services': '서비스',
    'footer.contact': '연락처',
    'footer.support': '지원',
    'footer.terms': '이용약관',
    'footer.privacy': '개인정보처리방침',
    'footer.rights': '모든 권리 보유',
  },
  zh: {
    // Header
    'nav.rent': '租车',
    'nav.manage': '管理',
    
    // Hero section
    'hero.title': '出租车服务',
    'hero.subtitle': '预订便捷、安全、准时的交通服务',
    
    // Common
    'common.loading': '加载中...',
    'common.submit': '提交',
    'common.cancel': '取消',
    'common.next': '下一步',
    'common.back': '返回',
    'common.select': '选择',
    'common.confirm': '确认',
    'common.price': '价格',
    'common.duration': '时长',
    'common.popular': '热门',
    'common.baht': '泰铢',
    'common.hour': '小时',
    'common.hours': '小时',
    
    // Booking steps
    'booking.step1': '1. 路线选择',
    'booking.step2': '2. 日期和时间',
    'booking.step3': '3. 接送地点',
    'booking.step4': '4. 客户信息',
    'booking.step5': '5. 预订摘要',
    'booking.step6': '6. 付款',
    
    // Route Selection
    'routes.title': '选择您的路线',
    'routes.subtitle': '选择适合您出行需求的套餐',
    'routes.vehicle.title': '选择车辆类型',
    'routes.suvarnabhumi-pattaya': '素万那普 ⇄ 芭提雅',
    'routes.donmueang-pattaya': '廊曼 ⇄ 芭提雅',
    'routes.bangkok-daily': '曼谷日租包车',
    'routes.bangkok-hourly': '曼谷小时包车',
    'routes.custom': '自定义路线',
    
    // Date Time Section
    'datetime.title': '接送日期和时间',
    'datetime.subtitle': '选择您需要服务的日期和时间',
    'datetime.travel.info': '出行信息',
    'datetime.flight': '航班号（如有）',
    'datetime.pickup.date': '接送日期',
    'datetime.pickup.time': '接送时间',
    'datetime.return.date': '返程日期',
    'datetime.return.time': '返程时间',
    'datetime.oneway': '单程',
    'datetime.roundtrip': '往返',
    
    // Location Section
    'location.title': '接送地点',
    'location.subtitle': '指定接送地址',
    'location.pickup': '接送点',
    'location.dropoff': '目的地',
    'location.search': '搜索地点',
    'location.search.placeholder': '输入地点名称或地址',
    'location.pickup.notes': '接送备注',
    'location.dropoff.notes': '目的地备注',
    'location.pickup.notes.placeholder': '例：在3号门等候，咖啡店附近',
    'location.dropoff.notes.placeholder': '例：酒店门口下车，电梯附近',
    'location.maps.support': '支持谷歌地图 • 可标记位置',

    // Customer Info
    'customer.title': '客户信息',
    'customer.subtitle': '填写您的联系信息',
    'customer.firstname': '名字',
    'customer.lastname': '姓氏',
    'customer.phone': '电话号码',
    'customer.email': '邮箱',
    'customer.language': '首选语言',
    'customer.language.thai': '泰语',
    'customer.language.english': '英语',
    'customer.language.select': '选择语言',
    'customer.note': '注意：您的信息将保密，仅用于预订相关沟通。',
    
    // Booking Summary
    'summary.title': '预订摘要',
    'summary.subtitle': '付款前请检查详细信息',
    'summary.details': '预订详情',
    'summary.route': '路线',
    'summary.vehicle.type': '车辆类型',
    'summary.datetime': '日期和时间',
    'summary.pickup': '接送',
    'summary.dropoff': '目的地',
    'summary.customer': '客户信息',
    'summary.passengers': '乘客人数',
    'summary.pricing': '价格摘要',
    'summary.base.price': '基础出行费用',
    'summary.vehicle.upgrade': '车辆升级',
    'summary.expressway': '高速费',
    'summary.total': '总金额',
    'summary.vat.included': '含增值税',
    'summary.proceed': '进行付款',
    'summary.select.route': '请选择路线',
    'summary.select.vehicle': '请选择车辆类型',
    'summary.select.date': '请选择日期',
    'summary.select.time': '请选择时间',
    
    // Payment Section
    'payment.title': '付款',
    'payment.subtitle': '选择付款方式',
    'payment.method.promptpay': 'PromptPay',
    'payment.method.credit': '信用卡',
    'payment.method.cash': '现金（到付）',
    'payment.total': '总金额',
    'payment.process': '处理付款',
    'payment.processing': '处理中...',
  },
  hi: {
    // Header
    'nav.rent': 'किराया',
    'nav.manage': 'प्रबंधन',
    
    // Hero section
    'hero.title': 'टैक्सी सेवा',
    'hero.subtitle': 'सुविधाजनक, सुरक्षित और समय पर परिवहन बुक करें',
    
    // Common
    'common.loading': 'लोड हो रहा है...',
    'common.submit': 'जमा करें',
    'common.cancel': 'रद्द करें',
    'common.next': 'अगला',
    'common.back': 'वापस',
    'common.select': 'चुनें',
    'common.confirm': 'पुष्टि करें',
    'common.price': 'मूल्य',
    'common.duration': 'अवधि',
    'common.popular': 'लोकप्रिय',
    'common.baht': 'बाहत',
    'common.hour': 'घंटा',
    'common.hours': 'घंटे',
    
    // Booking steps
    'booking.step1': '1. मार्ग चयन',
    'booking.step2': '2. दिनांक और समय',
    'booking.step3': '3. पिकअप और ड्रॉप-ऑफ',
    'booking.step4': '4. ग्राहक जानकारी',
    'booking.step5': '5. बुकिंग सारांश',
    'booking.step6': '6. भुगतान',
    
    // Route Selection
    'routes.title': 'अपना मार्ग चुनें',
    'routes.subtitle': 'अपनी यात्रा आवश्यकताओं के अनुकूल पैकेज चुनें',
    'routes.vehicle.title': 'वाहन प्रकार चुनें',
    'routes.suvarnabhumi-pattaya': 'सुवर्णभूमि ⇄ पत्तया',
    'routes.donmueang-pattaya': 'डॉन मुआंग ⇄ पत्तया',
    'routes.bangkok-daily': 'बैंकॉक दैनिक चार्टर',
    'routes.bangkok-hourly': 'बैंकॉक घंटे के हिसाब से चार्टर',
    'routes.custom': 'कस्टम मार्ग',
    
    // Date Time Section
    'datetime.title': 'पिकअप दिनांक और समय',
    'datetime.subtitle': 'सेवा के लिए अपनी पसंदीदा तारीख और समय चुनें',
    'datetime.travel.info': 'यात्रा जानकारी',
    'datetime.flight': 'फ्लाइट नंबर (यदि कोई हो)',
    'datetime.pickup.date': 'पिकअप दिनांक',
    'datetime.pickup.time': 'पिकअप समय',
    'datetime.return.date': 'वापसी दिनांक',
    'datetime.return.time': 'वापसी समय',
    'datetime.oneway': 'एकतरफा',
    'datetime.roundtrip': 'राउंड ट्रिप',
    
    // Location Section
    'location.title': 'पिकअप और ड्रॉप-ऑफ स्थान',
    'location.subtitle': 'पिकअप और ड्रॉप-ऑफ पते निर्दिष्ट करें',
    'location.pickup': 'पिकअप पॉइंट',
    'location.dropoff': 'ड्रॉप-ऑफ पॉइंट',
    'location.search': 'स्थान खोजें',
    'location.search.placeholder': 'स्थान का नाम या पता टाइप करें',
    'location.pickup.notes': 'पिकअप नोट्स',
    'location.dropoff.notes': 'ड्रॉप-ऑफ नोट्स',
    'location.pickup.notes.placeholder': 'जैसे: गेट 3 पर प्रतीक्षा करें, कॉफी शॉप के पास',
    'location.dropoff.notes.placeholder': 'जैसे: होटल के प्रवेश द्वार पर, लिफ्ट के पास',
    'location.maps.support': 'Google Maps समर्थित • पिन स्थान उपलब्ध',

    // Customer Info
    'customer.title': 'ग्राहक जानकारी',
    'customer.subtitle': 'अपनी संपर्क जानकारी भरें',
    'customer.firstname': 'पहला नाम',
    'customer.lastname': 'अंतिम नाम',
    'customer.phone': 'फोन नंबर',
    'customer.email': 'ईमेल',
    'customer.language': 'पसंदीदा भाषा',
    'customer.language.thai': 'थाई',
    'customer.language.english': 'अंग्रेजी',
    'customer.language.select': 'भाषा चुनें',
    'customer.note': 'नोट: आपकी जानकारी गोपनीय रखी जाएगी और केवल बुकिंग संबंधी संचार के लिए उपयोग की जाएगी।',
    
    // Booking Summary
    'summary.title': 'बुकिंग सारांश',
    'summary.subtitle': 'भुगतान से पहले विवरण की समीक्षा करें',
    'summary.details': 'बुकिंग विवरण',
    'summary.route': 'मार्ग',
    'summary.vehicle.type': 'वाहन प्रकार',
    'summary.datetime': 'दिनांक और समय',
    'summary.pickup': 'पिकअप',
    'summary.dropoff': 'ड्रॉप-ऑफ',
    'summary.customer': 'ग्राहक जानकारी',
    'summary.passengers': 'यात्री संख्या',
    'summary.pricing': 'मूल्य सारांश',
    'summary.base.price': 'मूल यात्रा लागत',
    'summary.vehicle.upgrade': 'वाहन अपग्रेड',
    'summary.expressway': 'एक्सप्रेसवे शुल्क',
    'summary.total': 'कुल राशि',
    'summary.vat.included': 'VAT शामिल',
    'summary.proceed': 'भुगतान के लिए आगे बढ़ें',
    'summary.select.route': 'कृपया मार्ग चुनें',
    'summary.select.vehicle': 'कृपया वाहन प्रकार चुनें',
    'summary.select.date': 'कृपया दिनांक चुनें',
    'summary.select.time': 'कृपया समय चुनें',
    
    // Payment Section
    'payment.title': 'भुगतान',
    'payment.subtitle': 'भुगतान विधि चुनें',
    'payment.method.promptpay': 'प्रॉम्प्टपे',
    'payment.method.credit': 'क्रेडिट कार्ड',
    'payment.method.cash': 'नकद (पहुंचने पर भुगतान)',
    'payment.total': 'कुल राशि',
    'payment.process': 'भुगतान प्रक्रिया',
    'payment.processing': 'प्रसंस्करण...',
  },
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('th')

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language
    if (savedLanguage && Object.keys(translations).includes(savedLanguage)) {
      setLanguage(savedLanguage)
    }
  }, [])

  // Save language to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('language', language)
  }, [language])

  // Translation function
  const t = (key: string): string => {
    return (translations[language] as Record<string, string>)[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
