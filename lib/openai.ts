/**
 * OpenAI API Integration Module
 * Handles AI-powered features: menu recommendations, inventory forecasting, cost optimization
 * Task #18: OpenAI API Integration
 */

import OpenAI from 'openai'
import { logger } from '@/lib/logger'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * Menu Recommendation System
 * Analyzes recipes and sales data to recommend menu items
 */
export async function generateMenuRecommendations(data: {
  topRecipes: Array<{ id: string; name: string; cost: number; margin: number; sales: number }>
  totalSales: number
  avgOrderValue: number
}) {
  try {
    logger.info('Generating menu recommendations', { recipesCount: data.topRecipes.length })

    const prompt = `
Analyze the following recipe and sales data to provide strategic menu recommendations:

Top Recipes:
${data.topRecipes.map((r) => `- ${r.name}: Cost $${r.cost}, Margin ${r.margin}%, Sales: ${r.sales}`).join('\n')}

Total Sales: $${data.totalSales}
Average Order Value: $${data.avgOrderValue}

Provide recommendations for:
1. High-margin items to promote
2. Loss-leaders to remove or reprice
3. Bundling opportunities
4. Price optimization suggestions

Format as JSON with: promotedItems, removedItems, bundles, priceOptimizations
    `

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a restaurant business analyst expert. Provide strategic recommendations based on recipe and sales data. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0].message.content
    if (!content) {
      throw new Error('Empty response from OpenAI')
    }

    logger.info('Menu recommendations generated successfully')
    return JSON.parse(content)
  } catch (error) {
    logger.error('Menu recommendations generation failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    })
    throw error
  }
}

/**
 * Inventory Forecasting
 * Predicts inventory needs based on historical data
 */
export async function forecastInventory(data: {
  ingredients: Array<{ name: string; usage: number[]; currentStock: number }>
  daysAhead: number
  historicalTrend: 'increasing' | 'decreasing' | 'stable'
}) {
  try {
    logger.info('Forecasting inventory', { ingredientsCount: data.ingredients.length, daysAhead: data.daysAhead })

    const prompt = `
Forecast inventory needs for a restaurant based on usage patterns:

Ingredients:
${data.ingredients
  .map(
    (i) =>
      `- ${i.name}: Usage last 30 days: [${i.usage.join(', ')}], Current Stock: ${i.currentStock} units`
  )
  .join('\n')}

Historical Trend: ${data.historicalTrend}
Forecast Period: Next ${data.daysAhead} days

For each ingredient, provide:
1. Recommended stock level
2. Optimal reorder point
3. Estimated lead time
4. Risk level (low/medium/high)

Format as JSON array with: name, recommendedStock, reorderPoint, leadTime, riskLevel
    `

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are an inventory management expert. Forecast inventory needs accurately based on historical usage. Always respond with valid JSON array.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.5,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0].message.content
    if (!content) {
      throw new Error('Empty response from OpenAI')
    }

    logger.info('Inventory forecast generated successfully')
    return JSON.parse(content)
  } catch (error) {
    logger.error('Inventory forecasting failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    })
    throw error
  }
}

/**
 * Cost Optimization Analysis
 * Identifies cost-saving opportunities
 */
export async function analyzeCostOptimization(data: {
  expenses: Array<{ category: string; amount: number; items?: string[] }>
  revenue: number
  targetMargin: number
  currentMargin: number
}) {
  try {
    logger.info('Analyzing cost optimization', { expenseCount: data.expenses.length })

    const prompt = `
Analyze the restaurant's expenses and provide cost optimization recommendations:

Expenses by Category:
${data.expenses.map((e) => `- ${e.category}: $${e.amount}${e.items ? ` (${e.items.join(', ')})` : ''}`).join('\n')}

Financial Metrics:
- Revenue: $${data.revenue}
- Current Margin: ${data.currentMargin}%
- Target Margin: ${data.targetMargin}%

Provide:
1. Top 3 cost-saving opportunities with estimated impact
2. Supplier negotiation strategies
3. Waste reduction recommendations
4. Operational efficiency improvements
5. Prioritized action items

Format as JSON with: opportunities, supplierStrategies, wasteReduction, operations, actionItems
    `

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a restaurant financial consultant. Provide practical, actionable cost-saving recommendations. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0].message.content
    if (!content) {
      throw new Error('Empty response from OpenAI')
    }

    logger.info('Cost optimization analysis completed')
    return JSON.parse(content)
  } catch (error) {
    logger.error('Cost optimization analysis failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    })
    throw error
  }
}

/**
 * Price Optimization
 * Suggests optimal pricing based on costs and market demand
 */
export async function optimizePricing(data: {
  recipes: Array<{ name: string; cost: number; currentPrice: number; demand: 'high' | 'medium' | 'low' }>
  competitorPrices?: Array<{ name: string; price: number }>
  targetMargin: number
}) {
  try {
    logger.info('Optimizing pricing', { recipesCount: data.recipes.length })

    const prompt = `
Recommend optimal pricing for restaurant menu items:

Current Menu Items:
${data.recipes
  .map((r) => `- ${r.name}: Cost $${r.cost}, Current Price $${r.currentPrice}, Demand: ${r.demand}`)
  .join('\n')}

${data.competitorPrices ? `Competitor Prices: ${data.competitorPrices.map((c) => `${c.name}: $${c.price}`).join(', ')}` : ''}

Target Margin: ${data.targetMargin}%

For each item, provide:
1. Recommended price
2. Justification based on demand and competition
3. Expected impact on sales
4. Implementation timing

Format as JSON array with: name, recommendedPrice, justification, expectedImpact, timing
    `

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a pricing strategist for restaurants. Recommend prices that balance profitability with competitiveness. Always respond with valid JSON array.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.6,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0].message.content
    if (!content) {
      throw new Error('Empty response from OpenAI')
    }

    logger.info('Pricing optimization completed')
    return JSON.parse(content)
  } catch (error) {
    logger.error('Pricing optimization failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    })
    throw error
  }
}

/**
 * Recipe Analysis
 * Analyzes recipes for cost efficiency and health metrics
 */
export async function analyzeRecipe(data: {
  name: string
  ingredients: Array<{ name: string; quantity: number; unit: string; cost: number }>
  servings: number
  currentPrice: number
}) {
  try {
    logger.info('Analyzing recipe', { recipeName: data.name })

    const prompt = `
Analyze the following recipe for cost efficiency and recommendations:

Recipe: ${data.name}
Ingredients:
${data.ingredients.map((i) => `- ${i.name}: ${i.quantity} ${i.unit} @ $${i.cost}`).join('\n')}

Servings: ${data.servings}
Current Selling Price: $${data.currentPrice}

Provide:
1. Total ingredient cost per serving
2. Current margin analysis
3. Cost-reduction opportunities
4. Health/nutrition considerations
5. Portion optimization suggestions
6. Recommended selling price range

Format as JSON with: costPerServing, marginAnalysis, costReductions, nutrition, portionOptimization, priceRange
    `

    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a culinary consultant and food cost analyst. Provide detailed recipe analysis. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.5,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0].message.content
    if (!content) {
      throw new Error('Empty response from OpenAI')
    }

    logger.info('Recipe analysis completed')
    return JSON.parse(content)
  } catch (error) {
    logger.error('Recipe analysis failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    })
    throw error
  }
}

export { openai }
