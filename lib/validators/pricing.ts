import { z } from 'zod'

export const PriceSimulationSchema = z.object({
  recipe_id: z.string().uuid('Recipe ID inválido'),
  base_cost: z.number().positive('Custo deve ser positivo'),
  packaging_cost: z.number().nonnegative('Custo de embalagem não pode ser negativo').default(0),
  delivery_tax: z.number().nonnegative('Taxa de entrega não pode ser negativa').default(0),
  taxes: z.number().nonnegative('Impostos não podem ser negativos').default(0),
  desired_margin: z.number().min(0).max(100, 'Margem deve estar entre 0 e 100%').default(30),
})

export type PriceSimulationInput = z.infer<typeof PriceSimulationSchema>

export const PriceSimulationUpdateSchema = PriceSimulationSchema.omit({ recipe_id: true }).partial()

export type PriceSimulationUpdate = z.infer<typeof PriceSimulationUpdateSchema>

// Validation for quick pricing calculations
export const QuickPriceSchema = z.object({
  base_cost: z.number().positive('Custo deve ser positivo'),
  desired_margin: z.number().min(0).max(100),
  packaging_cost: z.number().nonnegative().optional().default(0),
  taxes: z.number().nonnegative().optional().default(0),
})

export type QuickPrice = z.infer<typeof QuickPriceSchema>
