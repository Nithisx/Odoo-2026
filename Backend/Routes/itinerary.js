const express = require("express");
const router = express.Router();
const ItineraryController = require("../Controllers/ItineraryController");

// Create itinerary sections for a trip (accepts array)
router.post("/create/:tripId", ItineraryController.createSections);
// Get all sections for a trip
router.get("/trip/:tripId", ItineraryController.getSectionsByTrip);
// Update trip-level itinerary extras (notes, packing checklist)
router.patch("/trip/:tripId/extras", ItineraryController.updateTripExtras);

module.exports = router;
