const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Building = require("../models/Building");
const Apartment = require("../models/Apartment");
const Bill = require("../models/Bill");
const MaintenanceRequest = require("../models/MaintenanceRequest");
const VisitAppointment = require("../models/VisitAppointment");

dotenv.config();

const seedDemoData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    await User.deleteMany();
    await Building.deleteMany();
    await Apartment.deleteMany();
    await Bill.deleteMany();
    await MaintenanceRequest.deleteMany();
    await VisitAppointment.deleteMany();

    const password = await bcrypt.hash("123456", 10);

    const companyManager = await User.create({
      name: "Company Manager",
      email: "manager@swastik.com",
      password,
      role: "companyManager",
      phone: "514-111-1111",
    });

    const owner = await User.create({
      name: "Building Owner",
      email: "owner@swastik.com",
      password,
      role: "owner",
      phone: "514-222-2222",
    });

    const buildingManager = await User.create({
      name: "Raj Patel",
      email: "buildingmanager@swastik.com",
      password,
      role: "buildingManager",
      phone: "514-333-3333",
    });

    const tenant = await User.create({
      name: "Amit Shah",
      email: "tenant@swastik.com",
      password,
      role: "tenant",
      phone: "514-444-4444",
    });

    const maintenanceStaff = await User.create({
      name: "Ravi Kumar",
      email: "maintenance@swastik.com",
      password,
      role: "maintenanceStaff",
      phone: "514-555-5555",
    });

    const building = await Building.create({
      name: "Swastik Residency",
      address: "1200 Sherbrooke Street",
      city: "Montreal",
      owner: owner._id,
      manager: buildingManager._id,
      status: "active",
    });

    buildingManager.assignedBuilding = building._id;
    await buildingManager.save();

    const apt1 = await Apartment.create({
      building: building._id,
      unitNumber: "A-101",
      title: "Luxury 2BHK Apartment",
      description: "Modern apartment with spacious rooms and city view.",
      rent: 1800,
      rooms: 2,
      bathrooms: 1,
      imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2",
      status: "available",
    });

    const apt2 = await Apartment.create({
      building: building._id,
      unitNumber: "A-202",
      title: "Premium Family Apartment",
      description: "Large family apartment with balcony and parking.",
      rent: 2200,
      rooms: 3,
      bathrooms: 2,
      imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
      status: "occupied",
      tenant: tenant._id,
    });

    const apt3 = await Apartment.create({
      building: building._id,
      unitNumber: "A-303",
      title: "Modern Studio Apartment",
      description: "Compact studio apartment ideal for students and professionals.",
      rent: 1350,
      rooms: 1,
      bathrooms: 1,
      imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
      status: "available",
    });

    await Bill.create([
      {
        tenant: tenant._id,
        apartment: apt2._id,
        building: building._id,
        billType: "rent",
        amount: 2200,
        dueDate: new Date("2026-05-15"),
        status: "unpaid",
      },
      {
        tenant: tenant._id,
        apartment: apt2._id,
        building: building._id,
        billType: "electricity",
        amount: 120,
        dueDate: new Date("2026-05-20"),
        status: "paid",
        paidAt: new Date(),
        paymentMethod: "online",
      },
    ]);

    await MaintenanceRequest.create([
      {
        tenant: tenant._id,
        apartment: apt2._id,
        building: building._id,
        title: "Kitchen sink leakage",
        description: "Water leakage under the kitchen sink.",
        priority: "high",
        status: "inProgress",
        assignedTo: maintenanceStaff._id,
      },
      {
        tenant: tenant._id,
        apartment: apt2._id,
        building: building._id,
        title: "Heating issue",
        description: "Heating is not working properly in bedroom.",
        priority: "medium",
        status: "open",
      },
    ]);

    await VisitAppointment.create([
      {
        visitorName: "Neha Sharma",
        visitorEmail: "neha@example.com",
        visitorPhone: "514-888-1111",
        apartment: apt1._id,
        building: building._id,
        preferredDate: new Date("2026-05-10T15:00:00"),
        message: "I want to visit this apartment this week.",
        status: "pending",
      },
      {
        visitorName: "Karan Mehta",
        visitorEmail: "karan@example.com",
        visitorPhone: "514-888-2222",
        apartment: apt3._id,
        building: building._id,
        preferredDate: new Date("2026-05-12T12:00:00"),
        message: "Please confirm appointment availability.",
        status: "approved",
        respondedBy: buildingManager._id,
      },
    ]);

    console.log("Demo data seeded successfully");
    console.log("Login accounts:");
    console.log("Company Manager: manager@swastik.com / 123456");
    console.log("Owner: owner@swastik.com / 123456");
    console.log("Building Manager: buildingmanager@swastik.com / 123456");
    console.log("Tenant: tenant@swastik.com / 123456");
    console.log("Maintenance Staff: maintenance@swastik.com / 123456");

    process.exit();
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seedDemoData();