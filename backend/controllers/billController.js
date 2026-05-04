const Bill = require("../models/Bill");

exports.createBill = async (req, res) => {
  try {
    const bill = await Bill.create(req.body);

    res.status(201).json({
      message: "Bill created successfully",
      bill,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBills = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "tenant") {
      filter.tenant = req.user._id;
    }

    if (req.user.role === "buildingManager") {
      filter.building = req.user.assignedBuilding;
    }

    const bills = await Bill.find(filter)
      .populate("tenant", "name email role")
      .populate("apartment", "title unitNumber")
      .populate("building", "name city")
      .sort({ createdAt: -1 });

    res.status(200).json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.payBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (req.user.role === "tenant" && bill.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (bill.status === "paid") {
      return res.status(400).json({ message: "Bill already paid" });
    }

    bill.status = "paid";
    bill.paidAt = new Date();
    bill.paymentMethod = req.body.paymentMethod || "online";

    await bill.save();

    res.status(200).json({
      message: "Bill paid successfully",
      bill,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBill = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    res.status(200).json({
      message: "Bill updated successfully",
      bill,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    await bill.deleteOne();

    res.status(200).json({ message: "Bill deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};