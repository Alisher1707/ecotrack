class CarbonCalculator {
  // Emission factors (kg CO2 per unit)
  static EMISSION_FACTORS = {
    transport: {
      car: 0.21, // per km
      publicTransport: 0.089, // per km
      flight: 0.255, // per km
      bike: 0, // per km
      walk: 0, // per km
    },
    food: {
      meat: 6.61, // per serving
      dairy: 3.2, // per serving
      vegetables: 0.43, // per serving
      processed: 2.5, // per serving
    },
    energy: {
      electricity: 0.5, // per kWh
      gas: 2.04, // per cubic meter
      heating: 0.185, // per kWh
      cooling: 0.5, // per kWh
    },
  }

  static calculateTransportEmissions(transport) {
    const emissions = {
      car: {
        distance: transport.car?.distance || 0,
        emissions: (transport.car?.distance || 0) * this.EMISSION_FACTORS.transport.car,
      },
      publicTransport: {
        distance: transport.publicTransport?.distance || 0,
        emissions: (transport.publicTransport?.distance || 0) * this.EMISSION_FACTORS.transport.publicTransport,
      },
      flight: {
        distance: transport.flight?.distance || 0,
        emissions: (transport.flight?.distance || 0) * this.EMISSION_FACTORS.transport.flight,
      },
      bike: {
        distance: transport.bike?.distance || 0,
        emissions: 0,
      },
      walk: {
        distance: transport.walk?.distance || 0,
        emissions: 0,
      },
    }

    emissions.total = Object.values(emissions).reduce((sum, item) => sum + (item.emissions || 0), 0)

    return emissions
  }

  static calculateFoodEmissions(food) {
    const emissions = {
      meat: {
        servings: food.meat?.servings || 0,
        emissions: (food.meat?.servings || 0) * this.EMISSION_FACTORS.food.meat,
      },
      dairy: {
        servings: food.dairy?.servings || 0,
        emissions: (food.dairy?.servings || 0) * this.EMISSION_FACTORS.food.dairy,
      },
      vegetables: {
        servings: food.vegetables?.servings || 0,
        emissions: (food.vegetables?.servings || 0) * this.EMISSION_FACTORS.food.vegetables,
      },
      processed: {
        servings: food.processed?.servings || 0,
        emissions: (food.processed?.servings || 0) * this.EMISSION_FACTORS.food.processed,
      },
    }

    emissions.total = Object.values(emissions).reduce((sum, item) => sum + (item.emissions || 0), 0)

    return emissions
  }

  static calculateEnergyEmissions(energy) {
    const emissions = {
      electricity: {
        usage: energy.electricity?.usage || 0,
        emissions: (energy.electricity?.usage || 0) * this.EMISSION_FACTORS.energy.electricity,
      },
      gas: {
        usage: energy.gas?.usage || 0,
        emissions: (energy.gas?.usage || 0) * this.EMISSION_FACTORS.energy.gas,
      },
      heating: {
        usage: energy.heating?.usage || 0,
        emissions: (energy.heating?.usage || 0) * this.EMISSION_FACTORS.energy.heating,
      },
      cooling: {
        usage: energy.cooling?.usage || 0,
        emissions: (energy.cooling?.usage || 0) * this.EMISSION_FACTORS.energy.cooling,
      },
    }

    emissions.total = Object.values(emissions).reduce((sum, item) => sum + (item.emissions || 0), 0)

    return emissions
  }

  static generateRecommendations(carbonData) {
    const recommendations = []

    // Transport recommendations
    if (carbonData.transport.car.emissions > 50) {
      recommendations.push({
        category: "transport",
        suggestion: "Consider using public transport or carpooling to reduce car emissions",
        potentialSavings: carbonData.transport.car.emissions * 0.5,
      })
    }

    if (carbonData.transport.flight.emissions > 100) {
      recommendations.push({
        category: "transport",
        suggestion: "Try to reduce air travel or offset flight emissions",
        potentialSavings: carbonData.transport.flight.emissions * 0.3,
      })
    }

    // Food recommendations
    if (carbonData.food.meat.emissions > 30) {
      recommendations.push({
        category: "food",
        suggestion: "Reduce meat consumption and try plant-based alternatives",
        potentialSavings: carbonData.food.meat.emissions * 0.4,
      })
    }

    if (carbonData.food.processed.emissions > 15) {
      recommendations.push({
        category: "food",
        suggestion: "Choose fresh, local produce over processed foods",
        potentialSavings: carbonData.food.processed.emissions * 0.3,
      })
    }

    // Energy recommendations
    if (carbonData.energy.electricity.emissions > 40) {
      recommendations.push({
        category: "energy",
        suggestion: "Switch to renewable energy sources or reduce electricity usage",
        potentialSavings: carbonData.energy.electricity.emissions * 0.3,
      })
    }

    if (carbonData.energy.heating.emissions > 25) {
      recommendations.push({
        category: "energy",
        suggestion: "Improve home insulation and use efficient heating systems",
        potentialSavings: carbonData.energy.heating.emissions * 0.25,
      })
    }

    return recommendations
  }

  static async getComparisonData(totalEmissions) {
    // These would typically come from external APIs or databases
    const nationalAverage = 16000 // kg CO2 per year (example for US)
    const globalAverage = 4800 // kg CO2 per year (global average)

    // Convert daily emissions to yearly estimate
    const yearlyEstimate = totalEmissions * 365

    const percentile = this.calculatePercentile(yearlyEstimate, nationalAverage)

    return {
      nationalAverage,
      globalAverage,
      yearlyEstimate,
      percentile,
    }
  }

  static calculatePercentile(userEmissions, average) {
    // Simplified percentile calculation
    if (userEmissions <= average * 0.5) return 10
    if (userEmissions <= average * 0.75) return 25
    if (userEmissions <= average) return 50
    if (userEmissions <= average * 1.25) return 75
    if (userEmissions <= average * 1.5) return 90
    return 95
  }
}

module.exports = CarbonCalculator
