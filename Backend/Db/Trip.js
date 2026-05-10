const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    startDate: {
      type: Date,
      required: true,
    },
    placeName: {
      type: String,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    numberOfPeople: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    packingChecklist: {
      type: [
        {
          item: {
            type: String,
            required: true,
            trim: true,
          },
          packed: {
            type: Boolean,
            default: false,
          },
        },
      ],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Trip", tripSchema);
