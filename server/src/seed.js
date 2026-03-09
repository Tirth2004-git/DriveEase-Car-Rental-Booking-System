import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Car from './models/Car.js';
import { ROLES } from './constants/roles.js';

dotenv.config();

const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@carrental.local';
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123';

const sampleCars = [
  {
    brand: 'Toyota',
    model: 'Innova Crysta',
    category: 'SUV',
    pricePerDay: 4500,
    seats: 7,
    fuelType: 'Diesel',
    transmission: 'Manual',
    location: 'Ahmedabad',
    image: '/dummy-cars/Toyota_Innova_Crysta.avif',
    isAvailable: true,
    description: 'Spacious MPV suitable for families and long drives.',
  },
  {
    brand: 'Hyundai',
    model: 'Creta',
    category: 'SUV',
    pricePerDay: 3500,
    seats: 5,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    location: 'Surat',
    image: '/dummy-cars/Hyundai_Creta_SUV.avif',
    isAvailable: true,
    description: 'Comfortable city and highway SUV with premium interiors.',
  },
  {
    brand: 'Maruti',
    model: 'Swift',
    category: 'Hatchback',
    pricePerDay: 2000,
    seats: 5,
    fuelType: 'Petrol',
    transmission: 'Manual',
    location: 'Vadodara',
    image: '/dummy-cars/Maruti_Swift.avif',
    isAvailable: true,
    description: 'Budget-friendly hatchback for daily commutes.',
  },
];

const seed = async () => {
  try {
    await connectDB();

    let admin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!admin) {
      admin = await User.create({
        name: 'System Admin',
        email: adminEmail.toLowerCase(),
        password: adminPassword,
        role: ROLES.ADMIN,
      });
      console.log(`Admin created: ${adminEmail}`);
    } else {
      console.log(`Admin already exists: ${adminEmail}`);
    }

    await Car.deleteMany({});
    await Car.insertMany(sampleCars);

    console.log('Sample cars seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed', error);
    process.exit(1);
  }
};

seed();
