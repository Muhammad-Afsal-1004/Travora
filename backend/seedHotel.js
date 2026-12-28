require('dotenv').config()
const mongoose = require('mongoose')
const Hotel = require('./models/Hotel')
const connectDB = require('./config/db')

const hotels = [
  {
    name: 'Travora Demo Munnar Stay',
    description: 'Demo stay surrounded by Munnar hill scenery.',
    country: 'India',
    city: 'Munnar',
    address: 'Munnar, Kerala',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Parking'],
    roomTypes: [
      { name: 'Standard AC Room', pricePerNight: 4000, capacity: 2, totalRooms: 3 },
      { name: 'Standard Non-AC Room', pricePerNight: 3500, capacity: 2, totalRooms: 2 },
      { name: 'Family AC Room', pricePerNight: 8000, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Travora Demo Munnar Valley Lodge',
    description: 'Demo lodge for testing a second Munnar hotel listing.',
    country: 'India',
    city: 'Munnar',
    address: 'Munnar, Kerala',
    images: [
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Deluxe Room', pricePerNight: 5000, capacity: 2, totalRooms: 3 },
      { name: 'Suite', pricePerNight: 9000, capacity: 3, totalRooms: 1 },
    ],
    isActive: true,
  },
  {
    name: 'Travora Demo Alleppey Backwater Stay',
    description: 'Demo stay for testing Alleppey hotel cards and booking requests.',
    country: 'India',
    city: 'Alleppey',
    address: 'Alleppey, Kerala',
   images: [
  'https://images.unsplash.com/photo-1694783079572-eaeff4bee78b?auto=format&fit=crop&w=1200&q=85',
],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Standard AC Room', pricePerNight: 4000, capacity: 2, totalRooms: 3 },
      { name: 'Family AC Room', pricePerNight: 7500, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Travora Demo Alleppey Lake View Stay',
    description: 'Demo lakeside stay for testing a second Alleppey listing.',
    country: 'India',
    city: 'Alleppey',
    address: 'Alleppey, Kerala',
   images: [
  'https://images.unsplash.com/photo-1654514528442-0c0f7cb15ca5?auto=format&fit=crop&w=1200&q=85',
],
    amenities: ['Wi-Fi', 'Pool', 'Parking'],
    roomTypes: [
      { name: 'Standard Non-AC Room', pricePerNight: 3200, capacity: 2, totalRooms: 4 },
      { name: 'Lake View AC Suite', pricePerNight: 8000, capacity: 3, totalRooms: 2 },
    ],
    isActive: true,
  },
    {
    name: 'Wayanad Forest View Cottage',
    description:
      'A raised cottage surrounded by tropical greenery, with a private balcony facing the forest.',
    country: 'India',
    city: 'Wayanad',
    address: 'Wayanad, Kerala',
    images: [
      'https://r2imghtlak.ibcdn.com/r2-mmt-htl-image/htl-imgs/201412111949026995-358e51de18a411ee91620a58a9feac02.jpg',
    ],
    amenities: ['Wi-Fi', 'Parking'],
    roomTypes: [
      { name: 'Standard Non-AC Room', pricePerNight: 3500, capacity: 2, totalRooms: 3 },
      { name: 'Deluxe AC Room', pricePerNight: 5500, capacity: 2, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Wayanad Hillside Balcony Retreat',
    description:
      'Stay in a timber cottage tucked among green hills and trees, with a balcony overlooking the surrounding landscape.',
    country: 'India',
    city: 'Wayanad',
    address: 'Wayanad, Kerala',
    images: [
      'https://gos3.ibcdn.com/eb441408-3ce4-4af9-b65d-cd841595b522.jpg',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Garden AC Room', pricePerNight: 4500, capacity: 2, totalRooms: 3 },
      { name: 'Family AC Room', pricePerNight: 7500, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Athirappilly Rainforest Retreat',
    description: 'A quiet forest-side retreat with leafy verandas and easy access to the Athirappilly waterfall viewpoints.',
    country: 'India',
    city: 'Athirappilly',
    address: 'Athirappilly, Kerala',
    images: [
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Forest AC Room', pricePerNight: 4800, capacity: 2, totalRooms: 4 },
      { name: 'Forest View Cottage', pricePerNight: 7800, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Chalakudy Riverbank Lodge',
    description: 'A relaxed lodge among tropical gardens, with open-air seating and views toward the Chalakudy River.',
    country: 'India',
    city: 'Athirappilly',
    address: 'Athirappilly Road, Kerala',
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Restaurant', 'Parking'],
    roomTypes: [
      { name: 'River Garden Room', pricePerNight: 4200, capacity: 2, totalRooms: 3 },
      { name: 'Family River Cottage', pricePerNight: 7200, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Kumarakom Lakefront Cottages',
    description: 'Private cottages set beside the backwaters, with palm-lined lake views and a peaceful waterside deck.',
    country: 'India',
    city: 'Kumarakom',
    address: 'Kumarakom, Kottayam, Kerala',
    images: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Lake access'],
    roomTypes: [
      { name: 'Lake View AC Room', pricePerNight: 6200, capacity: 2, totalRooms: 4 },
      { name: 'Backwater Family Cottage', pricePerNight: 9800, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Vembanad Palm Grove Stay',
    description: 'A garden stay near Vembanad Lake, with shaded outdoor seating and views across the surrounding palms.',
    country: 'India',
    city: 'Kumarakom',
    address: 'Kumarakom, Kottayam, Kerala',
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Restaurant', 'Parking'],
    roomTypes: [
      { name: 'Garden AC Room', pricePerNight: 5100, capacity: 2, totalRooms: 4 },
      { name: 'Palm View Suite', pricePerNight: 8500, capacity: 3, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Vagamon Meadow View Resort',
    description: 'A hillside resort with broad views over Vagamon’s rolling meadows and cool highland scenery.',
    country: 'India',
    city: 'Vagamon',
    address: 'Vagamon, Idukki, Kerala',
    images: [
      'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Meadow View AC Room', pricePerNight: 4600, capacity: 2, totalRooms: 4 },
      { name: 'Hill View Family Suite', pricePerNight: 7900, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Vagamon Pine Valley Cottage',
    description: 'A timber cottage tucked beside the pine woods, with a private sit-out looking toward the green hills.',
    country: 'India',
    city: 'Vagamon',
    address: 'Vagamon, Idukki, Kerala',
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Campfire area', 'Parking'],
    roomTypes: [
      { name: 'Pine View AC Room', pricePerNight: 3900, capacity: 2, totalRooms: 3 },
      { name: 'Pinewood Family Cottage', pricePerNight: 6800, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Peermade Tea Garden Retreat',
    description: 'A plantation-side retreat with verandas overlooking tea-covered slopes and the misty Idukki hills.',
    country: 'India',
    city: 'Peermade',
    address: 'Peermade, Idukki, Kerala',
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Plantation AC Room', pricePerNight: 4300, capacity: 2, totalRooms: 4 },
      { name: 'Tea Estate Cottage', pricePerNight: 7300, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Kuttikkanam Misty Hills Lodge',
    description: 'A small hill lodge surrounded by spice gardens, with a balcony facing Peermade’s misty ridgelines.',
    country: 'India',
    city: 'Peermade',
    address: 'Kuttikkanam, Peermade, Kerala',
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Restaurant', 'Parking'],
    roomTypes: [
      { name: 'Balcony AC Room', pricePerNight: 3900, capacity: 2, totalRooms: 3 },
      { name: 'Hill View Suite', pricePerNight: 6900, capacity: 3, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Dhoni Forest Edge Stay',
    description: 'A nature stay on the forested edge of Dhoni, with a garden courtyard and nearby trekking trails.',
    country: 'India',
    city: 'Dhoni',
    address: 'Dhoni, Palakkad, Kerala',
    images: [
      'https://mangovillagekerala.com/images/gallery_11.jpg',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Garden AC Room', pricePerNight: 3600, capacity: 2, totalRooms: 3 },
      { name: 'Forest Family Room', pricePerNight: 5900, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Palakkad Green Valley Cottage',
    description: 'A simple cottage among tropical trees, with a quiet veranda and views toward the Palakkad foothills.',
    country: 'India',
    city: 'Dhoni',
    address: 'Dhoni, Palakkad, Kerala',
    images: [
      'https://mangovillagekerala.com/images/mango-1.webp',
    ],
    amenities: ['Wi-Fi', 'Parking'],
    roomTypes: [
      { name: 'Valley AC Room', pricePerNight: 3200, capacity: 2, totalRooms: 3 },
      { name: 'Family Garden Cottage', pricePerNight: 5600, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Palaruvi Forest View Retreat',
    description: 'A forest-side retreat near Palaruvi, with leafy surroundings and a veranda facing the Western Ghats.',
    country: 'India',
    city: 'Palaruvi',
    address: 'Palaruvi, Kollam, Kerala',
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Breakfast', 'Parking'],
    roomTypes: [
      { name: 'Forest AC Room', pricePerNight: 3800, capacity: 2, totalRooms: 3 },
      { name: 'Family Forest Cottage', pricePerNight: 6200, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
  {
    name: 'Thenmala Riverside Lodge',
    description: 'A relaxed lodge near the Thenmala landscape, with tropical gardens and a riverside outdoor deck.',
    country: 'India',
    city: 'Palaruvi',
    address: 'Palaruvi, Kollam, Kerala',
    images: [
      'https://images.unsplash.com/photo-1519449556851-5720b33024e7?auto=format&fit=crop&w=1200&q=85',
    ],
    amenities: ['Wi-Fi', 'Restaurant', 'Parking'],
    roomTypes: [
      { name: 'Riverside AC Room', pricePerNight: 4100, capacity: 2, totalRooms: 3 },
      { name: 'Garden Family Suite', pricePerNight: 6700, capacity: 4, totalRooms: 2 },
    ],
    isActive: true,
  },
]

async function seedHotels() {
  try {
    await connectDB()

    for (const hotelData of hotels) {
      await Hotel.findOneAndUpdate(
        { name: hotelData.name, city: hotelData.city },
        { $set: hotelData },
        { upsert: true, returnDocument: 'after', runValidators: true },
      )

      console.log(`Added or updated: ${hotelData.name}`)
    }
  } catch (error) {
    console.error('Could not add demo hotels:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedHotels()
