const ItinerarySection = require("../Db/ItinerarySection");
const Trip = require("../Db/Trip");
const mongoose = require("mongoose");

const coerceChecklist = (value) => {
  if (!Array.isArray(value)) return undefined;
  return value
    .map((entry) => {
      const item = String(entry?.item ?? entry?.text ?? "").trim();
      const packed = Boolean(entry?.packed ?? entry?.checked ?? false);
      return { item, packed };
    })
    .filter((x) => x.item.length > 0)
    .slice(0, 200);
};

exports.createSections = async (req, res) => {
  try {
    const { tripId } = req.params;
    const sections = req.body;
    if (!tripId || !Array.isArray(sections) || sections.length === 0) {
      return res.status(400).json({
        message: "tripId param and sections array in body are required.",
      });
    }
    let tripObjectId;
    try {
      tripObjectId = new mongoose.Types.ObjectId(tripId);
    } catch (err) {
      return res.status(400).json({ message: "Invalid trip id format." });
    }

    // Delete existing sections for this trip first
    await ItinerarySection.deleteMany({ tripId: tripObjectId });

    const docs = sections.map((s) => ({
      tripId: tripObjectId,
      section: s.section,
      startDate: s.startDate,
      endDate: s.endDate,
      place: s.place,
      activities: s.activities,
      budget: s.budget || 0,
      info: s.info || "",
    }));
    const inserted = await ItinerarySection.insertMany(docs);
    res
      .status(201)
      .json({ message: "Sections created successfully.", sections: inserted });
  } catch (err) {
    console.error("Error creating itinerary sections:", err);
    res.status(500).json({ message: "Server error." });
  }
};

exports.getSectionsByTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    let tripObjectId;
    try {
      tripObjectId = new mongoose.Types.ObjectId(tripId);
    } catch (err) {
      return res.status(400).json({ message: "Invalid trip id format." });
    }
    const trip = await Trip.findById(tripObjectId).select(
      "notes packingChecklist",
    );
    const sections = await ItinerarySection.find({ tripId: tripObjectId });
    // Calculate totals
    const totalBudget = sections.reduce((sum, s) => sum + (s.budget || 0), 0);
    const uniquePlaces = new Set(sections.map((s) => s.place));
    const allActivities = sections.flatMap((s) =>
      Array.isArray(s.activities) ? s.activities : [],
    );
    const uniqueActivities = new Set(allActivities);
    let minDate = null,
      maxDate = null;
    sections.forEach((s) => {
      const start = new Date(s.startDate);
      const end = new Date(s.endDate);
      if (!minDate || start < minDate) minDate = start;
      if (!maxDate || end > maxDate) maxDate = end;
    });
    let daysCovered = 0;
    if (minDate && maxDate) {
      daysCovered = Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1;
    }
    res.status(200).json({
      sections,
      totalBudget,
      totalPlaces: uniquePlaces.size,
      totalActivities: uniqueActivities.size,
      daysCovered,
      notes: trip?.notes ?? "",
      packingChecklist: trip?.packingChecklist ?? [],
    });
  } catch (err) {
    console.error("Error fetching itinerary sections:", err);
    res.status(500).json({ message: "Server error." });
  }
};

exports.updateTripExtras = async (req, res) => {
  try {
    const { tripId } = req.params;
    let tripObjectId;
    try {
      tripObjectId = new mongoose.Types.ObjectId(tripId);
    } catch (err) {
      return res.status(400).json({ message: "Invalid trip id format." });
    }

    const updates = {};
    if (typeof req.body?.notes === "string") {
      updates.notes = req.body.notes.slice(0, 5000);
    }
    const checklist = coerceChecklist(req.body?.packingChecklist);
    if (checklist !== undefined) {
      updates.packingChecklist = checklist;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message:
          "Provide at least one of: notes (string), packingChecklist (array).",
      });
    }

    const trip = await Trip.findByIdAndUpdate(tripObjectId, updates, {
      new: true,
      runValidators: true,
      select: "notes packingChecklist",
    });

    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    res.status(200).json({
      message: "Trip extras updated.",
      notes: trip.notes ?? "",
      packingChecklist: trip.packingChecklist ?? [],
    });
  } catch (err) {
    console.error("Error updating trip extras:", err);
    res.status(500).json({ message: "Server error." });
  }
};
