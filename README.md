# Senior
AutoFix is a car rental, car sales, insurance, and car service management system developed using React and modern web technologies.



add a car
const data = await response.json();
setCars(Array.isArray(data) ? data : []);


const data = await response.json();

const manualCar = {
  car_id: 9999,
  brand_id: 10,
  brand_name: "Honda",
  color_id: 2,
  color_name: "White",
  model: "Civic Presentation 2026",
  year: 2026,
  price: 32000,
  mileage: 1000,
  seats: 5,
  transmission: "Automatic",
  fuel_type: "Petrol",
  description: "Demo car added manually from buy page code.",
  availability_status: "available",
  image: "/images/car/Honda-Insight-2019-1280-1.jpg",
  images: ["/images/car/Honda-Insight-2019-1280-1.jpg"]
};

const carsList = Array.isArray(data) ? data : [];
setCars([manualCar, ...carsList]);




rental car 
const data = await response.json();
setCars(Array.isArray(data) ? data : []);
replace

const data = await response.json();

const manualRentalCar = {
  car_id: 9998,
  brand_id: 3,
  brand_name: "Tesla",
  color_id: 2,
  color_name: "White",
  model: "Model Y Rental Demo 2026",
  year: 2026,
  price: 60000,
  mileage: 1200,
  seats: 5,
  transmission: "Automatic",
  fuel_type: "Electric",
  description: "Manual rental demo car added from rent page code.",
  availability_status: "available",
  image: "/images/car/Tesla-Robotaxi_Concept-2024-1280-1.jpg",
  images: [
    "/images/car/Tesla-Robotaxi_Concept-2024-1280-1.jpg",
    "/images/car/Tesla-Robotaxi_Concept-2024-1280-34ee189d7046040c6c47159f5109ab8874.jpg"
  ]
};

const carsList = Array.isArray(data) ? data : [];
setCars([manualRentalCar, ...carsList]);





service
 {
  id: "wheel_alignment",
  name: "Wheel Alignment",
  price: 65,
  description: "Adjust wheel angles for better stability and tire life.",
  Icon: Cog,
}
