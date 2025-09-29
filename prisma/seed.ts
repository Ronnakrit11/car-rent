import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create routes
  const routes = await Promise.all([
    prisma.route.upsert({
      where: { id: 'suvarnabhumi-pattaya' },
      update: {},
      create: {
        id: 'suvarnabhumi-pattaya',
        name: 'สุวรรณภูมิ ⇄ พัทยา',
        price: 1200,
        duration: '1.5 ชม.',
        popular: true,
      },
    }),
    prisma.route.upsert({
      where: { id: 'donmueang-pattaya' },
      update: {},
      create: {
        id: 'donmueang-pattaya',
        name: 'ดอนเมือง ⇄ พัทยา',
        price: 1400,
        duration: '2 ชม.',
        popular: true,
      },
    }),
    prisma.route.upsert({
      where: { id: 'bangkok-daily' },
      update: {},
      create: {
        id: 'bangkok-daily',
        name: 'เหมาวัน กรุงเทพฯ',
        price: 2500,
        duration: '8 ชม.',
        popular: false,
      },
    }),
    prisma.route.upsert({
      where: { id: 'bangkok-hourly' },
      update: {},
      create: {
        id: 'bangkok-hourly',
        name: 'เหมาชั่วโมง กรุงเทพฯ',
        price: 400,
        duration: '1 ชม.',
        popular: false,
      },
    }),
  ])

  // Create vehicle types
  const vehicles = await Promise.all([
    prisma.vehicle.upsert({
      where: { id: 'sedan' },
      update: {},
      create: {
        id: 'sedan',
        type: 'Sedan',
        passengers: 3,
        luggage: 2,
        pricePerDay: 300,
      },
    }),
    prisma.vehicle.upsert({
      where: { id: 'suv' },
      update: {},
      create: {
        id: 'suv',
        type: 'SUV',
        passengers: 6,
        luggage: 4,
        pricePerDay: 500,
      },
    }),
    prisma.vehicle.upsert({
      where: { id: 'van' },
      update: {},
      create: {
        id: 'van',
        type: 'Van',
        passengers: 9,
        luggage: 6,
        pricePerDay: 700,
      },
    }),
  ])

  // Create cars
  const cars = await Promise.all([
    // Sedan cars
    prisma.car.upsert({
      where: { id: 'toyota-camry' },
      update: {},
      create: {
        id: 'toyota-camry',
        name: 'Toyota Camry',
        year: '2022',
        features: ['เครื่องปรับอากาศ', 'เบาะหนัง', 'GPS', 'WiFi'],
        image: '/camry2.png',
        rating: 4.8,
        vehicleId: 'sedan',
      },
    }),
    prisma.car.upsert({
      where: { id: 'honda-accord' },
      update: {},
      create: {
        id: 'honda-accord',
        name: 'Honda Accord',
        year: '2023',
        features: ['เครื่องปรับอากาศ', 'เบาะผ้า', 'GPS', 'USB Charger'],
        image: '/accord.png',
        rating: 4.7,
        vehicleId: 'sedan',
      },
    }),
    prisma.car.upsert({
      where: { id: 'nissan-altima' },
      update: {},
      create: {
        id: 'nissan-altima',
        name: 'Nissan Altima',
        year: '2022',
        features: ['เครื่องปรับอากาศ', 'เบาะหนัง', 'Bluetooth', 'GPS'],
        image: '/nissanat.jpg',
        rating: 4.6,
        vehicleId: 'sedan',
      },
    }),
    // SUV cars
    prisma.car.upsert({
      where: { id: 'toyota-fortuner' },
      update: {},
      create: {
        id: 'toyota-fortuner',
        name: 'Toyota Fortuner',
        year: '2023',
        features: ['เครื่องปรับอากาศ', '4WD', 'เบาะหนัง', 'GPS', 'กล้องถอยหลัง'],
        image: '/fortuner.png',
        rating: 4.9,
        vehicleId: 'suv',
      },
    }),
    prisma.car.upsert({
      where: { id: 'honda-crv' },
      update: {},
      create: {
        id: 'honda-crv',
        name: 'Honda CR-V',
        year: '2022',
        features: ['เครื่องปรับอากาศ', 'AWD', 'เบาะผ้า', 'Honda Sensing'],
        image: '/crv.png',
        rating: 4.7,
        vehicleId: 'suv',
      },
    }),
    // Van cars
    prisma.car.upsert({
      where: { id: 'toyota-hiace' },
      update: {},
      create: {
        id: 'toyota-hiace',
        name: 'Toyota Hiace',
        year: '2023',
        features: ['เครื่องปรับอากาศ', 'เบาะผ้า', 'GPS', 'USB Charger'],
        image: '/hiace.png',
        rating: 4.8,
        vehicleId: 'van',
      },
    }),
    prisma.car.upsert({
      where: { id: 'nissan-urvan' },
      update: {},
      create: {
        id: 'nissan-urvan',
        name: 'Nissan Urvan',
        year: '2022',
        features: ['เครื่องปรับอากาศ', 'เบาะผ้า', 'GPS', 'USB Charger'],
        image: '/NissanUrvan.png',
        rating: 4.6,
        vehicleId: 'van',
      },
    }),
  ])

  console.log('Database seeded successfully!')
  console.log({ routes: routes.length, vehicles: vehicles.length, cars: cars.length })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
