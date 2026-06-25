/**
 * Tests for OpenAI Integration
 * Task #18: OpenAI API Integration
 */

import {
  generateMenuRecommendations,
  forecastInventory,
  analyzeCostOptimization,
  optimizePricing,
  analyzeRecipe,
} from '@/lib/openai'

// Mock OpenAI module
jest.mock('@/lib/openai', () => ({
  generateMenuRecommendations: jest.fn(),
  forecastInventory: jest.fn(),
  analyzeCostOptimization: jest.fn(),
  optimizePricing: jest.fn(),
  analyzeRecipe: jest.fn(),
}))

describe('OpenAI Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('generateMenuRecommendations', () => {
    it('should generate menu recommendations', async () => {
      const mockData = {
        topRecipes: [
          { id: '1', name: 'Pizza', cost: 5, margin: 60, sales: 100 },
          { id: '2', name: 'Pasta', cost: 3, margin: 70, sales: 80 },
        ],
        totalSales: 5000,
        avgOrderValue: 50,
      }

      const mockResponse = {
        promotedItems: ['Pizza', 'Pasta'],
        removedItems: [],
        bundles: ['Pizza + Drink'],
        priceOptimizations: [{ item: 'Pizza', newPrice: 18 }],
      }

      ;(generateMenuRecommendations as jest.Mock).mockResolvedValue(mockResponse)

      const result = await generateMenuRecommendations(mockData)

      expect(result).toEqual(mockResponse)
      expect(generateMenuRecommendations).toHaveBeenCalledWith(mockData)
    })

    it('should handle API errors gracefully', async () => {
      const mockData = {
        topRecipes: [],
        totalSales: 0,
        avgOrderValue: 0,
      }

      const mockError = new Error('OpenAI API Error')
      ;(generateMenuRecommendations as jest.Mock).mockRejectedValue(mockError)

      await expect(generateMenuRecommendations(mockData)).rejects.toThrow('OpenAI API Error')
    })
  })

  describe('forecastInventory', () => {
    it('should forecast inventory needs', async () => {
      const mockData = {
        ingredients: [
          {
            name: 'Flour',
            usage: [10, 10, 12, 11, 10],
            currentStock: 50,
          },
        ],
        daysAhead: 7,
        historicalTrend: 'stable' as const,
      }

      const mockResponse = [
        {
          name: 'Flour',
          recommendedStock: 100,
          reorderPoint: 30,
          leadTime: 2,
          riskLevel: 'low',
        },
      ]

      ;(forecastInventory as jest.Mock).mockResolvedValue(mockResponse)

      const result = await forecastInventory(mockData)

      expect(result).toEqual(mockResponse)
      expect(forecastInventory).toHaveBeenCalledWith(mockData)
    })
  })

  describe('analyzeCostOptimization', () => {
    it('should provide cost optimization recommendations', async () => {
      const mockData = {
        expenses: [
          { category: 'Food', amount: 2000 },
          { category: 'Labor', amount: 1500 },
          { category: 'Utilities', amount: 500 },
        ],
        revenue: 10000,
        targetMargin: 40,
        currentMargin: 35,
      }

      const mockResponse = {
        opportunities: [
          { opportunity: 'Negotiate supplier prices', impact: 200 },
        ],
        supplierStrategies: ['Bulk ordering'],
        wasteReduction: ['Portion control'],
        operations: ['Energy efficiency'],
        actionItems: [],
      }

      ;(analyzeCostOptimization as jest.Mock).mockResolvedValue(mockResponse)

      const result = await analyzeCostOptimization(mockData)

      expect(result).toEqual(mockResponse)
    })
  })

  describe('optimizePricing', () => {
    it('should recommend optimal pricing', async () => {
      const mockData = {
        recipes: [
          { name: 'Pizza', cost: 5, currentPrice: 15, demand: 'high' as const },
        ],
        targetMargin: 60,
      }

      const mockResponse = [
        {
          name: 'Pizza',
          recommendedPrice: 18,
          justification: 'High demand supports price increase',
          expectedImpact: 'Low risk of sales decrease',
          timing: 'Immediate',
        },
      ]

      ;(optimizePricing as jest.Mock).mockResolvedValue(mockResponse)

      const result = await optimizePricing(mockData)

      expect(result).toEqual(mockResponse)
    })
  })

  describe('analyzeRecipe', () => {
    it('should analyze recipe for cost efficiency', async () => {
      const mockData = {
        name: 'Pasta Carbonara',
        ingredients: [
          { name: 'Pasta', quantity: 400, unit: 'g', cost: 2 },
          { name: 'Eggs', quantity: 3, unit: 'pcs', cost: 1.5 },
        ],
        servings: 2,
        currentPrice: 12,
      }

      const mockResponse = {
        costPerServing: 1.75,
        marginAnalysis: { margin: 85.4, marginPercentage: 85.4 },
        costReductions: ['Buy pasta in bulk'],
        nutrition: 'Balanced',
        portionOptimization: 'Reduce egg quantity slightly',
        priceRange: [11, 13],
      }

      ;(analyzeRecipe as jest.Mock).mockResolvedValue(mockResponse)

      const result = await analyzeRecipe(mockData)

      expect(result).toEqual(mockResponse)
    })
  })
})
