const mongoose = require("mongoose")

const carbonFootprintSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    transport: {
      car: { distance: Number, emissions: Number },
      publicTransport: { distance: Number, emissions: Number },
      flight: { distance: Number, emissions: Number },
      bike: { distance: Number, emissions: Number },
      walk: { distance: Number, emissions: Number },
      total: { type: Number, default: 0 },
    },
    food: {
      meat: { servings: Number, emissions: Number },
      dairy: { servings: Number, emissions: Number },
      vegetables: { servings: Number, emissions: Number },
      processed: { servings: Number, emissions: Number },
      total: { type: Number, default: 0 },
    },
    energy: {
      electricity: { usage: Number, emissions: Number },
      gas: { usage: Number, emissions: Number },
      heating: { usage: Number, emissions: Number },
      cooling: { usage: Number, emissions: Number },
      total: { type: Number, default: 0 },
    },
    totalEmissions: {
      type: Number,
      required: true,
    },
    comparisonData: {
      nationalAverage: Number,
      globalAverage: Number,
      percentile: Number,
    },
    recommendations: [
      {
        category: String,
        suggestion: String,
        potentialSavings: Number,
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Index for efficient querying
carbonFootprintSchema.index({ userId: 1, date: -1 })

module.exports = mongoose.model("CarbonFootprint", carbonFootprintSchema)
