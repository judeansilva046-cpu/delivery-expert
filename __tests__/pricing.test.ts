import { PriceSimulationSchema, QuickPriceSchema } from '@/lib/validators/pricing'
import { calculateSuggestedPrice, calculateProfitMargin } from '@/lib/utils'

describe('Pricing Module', () => {
  describe('PriceSimulationSchema', () => {
    it('should validate correct pricing data', () => {
      const validData = {
        recipe_id: '123e4567-e89b-12d3-a456-426614174000',
        base_cost: 10.5,
        packaging_cost: 2.0,
        delivery_tax: 1.5,
        taxes: 0.8,
        desired_margin: 30,
      }

      const result = PriceSimulationSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject negative base cost', () => {
      const invalidData = {
        recipe_id: '123e4567-e89b-12d3-a456-426614174000',
        base_cost: -10,
        packaging_cost: 2.0,
        delivery_tax: 1.5,
        taxes: 0.8,
        desired_margin: 30,
      }

      const result = PriceSimulationSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject margin > 100%', () => {
      const invalidData = {
        recipe_id: '123e4567-e89b-12d3-a456-426614174000',
        base_cost: 10.5,
        packaging_cost: 2.0,
        delivery_tax: 1.5,
        taxes: 0.8,
        desired_margin: 150,
      }

      const result = PriceSimulationSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should allow optional costs to default to 0', () => {
      const data = {
        recipe_id: '123e4567-e89b-12d3-a456-426614174000',
        base_cost: 10,
        desired_margin: 30,
      }

      const result = PriceSimulationSchema.safeParse(data)
      expect(result.success).toBe(true)
    })
  })

  describe('QuickPriceSchema', () => {
    it('should validate quick pricing data', () => {
      const validData = {
        base_cost: 15,
        desired_margin: 25,
      }

      const result = QuickPriceSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })
  })

  describe('Price Calculations', () => {
    it('should calculate suggested price correctly', () => {
      const baseCost = 10
      const desiredMargin = 30
      const suggestedPrice = calculateSuggestedPrice(baseCost, desiredMargin)

      expect(suggestedPrice).toBeGreaterThan(baseCost)
      expect(suggestedPrice).toBeCloseTo(14.29, 2)
    })

    it('should calculate profit margin correctly', () => {
      const cost = 10
      const sellingPrice = 15
      const margin = calculateProfitMargin(cost, sellingPrice)

      expect(margin).toBeCloseTo(33.33, 2)
    })

    it('should handle edge cases in calculations', () => {
      // Cost of 0 should return 0
      const margin = calculateProfitMargin(0, 100)
      expect(margin).toBe(0)

      // Selling price of 0 should return 0
      const margin2 = calculateProfitMargin(10, 0)
      expect(margin2).toBe(0)
    })
  })
})
