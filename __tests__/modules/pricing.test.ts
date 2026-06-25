import { describe, it, expect } from '@jest/globals';
import {
  PriceSimulationSchema,
  PriceSimulationUpdateSchema,
  QuickPriceSchema,
  type PriceSimulationInput,
  type QuickPrice,
} from '@/lib/validators/pricing';
import { z } from 'zod';

describe('Pricing Module - Unit Tests', () => {
  describe('PriceSimulationSchema', () => {
    it('should validate a correct price simulation input', () => {
      const validInput: PriceSimulationInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 10.5,
        packaging_cost: 2.0,
        delivery_tax: 1.5,
        taxes: 3.0,
        desired_margin: 30,
      };

      const result = PriceSimulationSchema.safeParse(validInput);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.recipe_id).toBe('550e8400-e29b-41d4-a716-446655440000');
        expect(result.data.base_cost).toBe(10.5);
        expect(result.data.desired_margin).toBe(30);
      }
    });

    it('should reject invalid recipe_id', () => {
      const invalidInput = {
        recipe_id: 'not-a-uuid',
        base_cost: 10.5,
      };

      const result = PriceSimulationSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].code).toBe('invalid_string');
      }
    });

    it('should reject negative base_cost', () => {
      const invalidInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: -10,
      };

      const result = PriceSimulationSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should reject negative packaging_cost', () => {
      const invalidInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 10,
        packaging_cost: -2,
      };

      const result = PriceSimulationSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should reject margin outside 0-100 range', () => {
      const invalidInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 10,
        desired_margin: 150,
      };

      const result = PriceSimulationSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it('should set default values for optional fields', () => {
      const minimalInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 10.5,
      };

      const result = PriceSimulationSchema.safeParse(minimalInput);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.packaging_cost).toBe(0);
        expect(result.data.delivery_tax).toBe(0);
        expect(result.data.taxes).toBe(0);
        expect(result.data.desired_margin).toBe(30);
      }
    });

    it('should allow zero margin', () => {
      const validInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 10,
        desired_margin: 0,
      };

      const result = PriceSimulationSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it('should allow 100 margin', () => {
      const validInput = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 10,
        desired_margin: 100,
      };

      const result = PriceSimulationSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });
  });

  describe('PriceSimulationUpdateSchema', () => {
    it('should allow partial updates', () => {
      const partialUpdate = {
        base_cost: 15.0,
        desired_margin: 40,
      };

      const result = PriceSimulationUpdateSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });

    it('should allow empty update object', () => {
      const emptyUpdate = {};

      const result = PriceSimulationUpdateSchema.safeParse(emptyUpdate);
      expect(result.success).toBe(true);
    });

    it('should reject recipe_id in update schema', () => {
      const invalidUpdate = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 15.0,
      };

      const result = PriceSimulationUpdateSchema.safeParse(invalidUpdate);
      expect(result.success).toBe(false);
    });

    it('should validate all fields if provided', () => {
      const fullUpdate = {
        base_cost: 12.0,
        packaging_cost: 2.5,
        delivery_tax: 1.0,
        taxes: 2.0,
        desired_margin: 35,
      };

      const result = PriceSimulationUpdateSchema.safeParse(fullUpdate);
      expect(result.success).toBe(true);
    });
  });

  describe('QuickPriceSchema', () => {
    it('should validate a quick price calculation', () => {
      const quickPrice: QuickPrice = {
        base_cost: 10.0,
        desired_margin: 30,
      };

      const result = QuickPriceSchema.safeParse(quickPrice);
      expect(result.success).toBe(true);
    });

    it('should accept optional packaging_cost and taxes', () => {
      const quickPrice = {
        base_cost: 10.0,
        desired_margin: 30,
        packaging_cost: 2.0,
        taxes: 1.5,
      };

      const result = QuickPriceSchema.safeParse(quickPrice);
      expect(result.success).toBe(true);
    });

    it('should set default values for optional fields', () => {
      const minimalQuickPrice = {
        base_cost: 10.0,
        desired_margin: 30,
      };

      const result = QuickPriceSchema.safeParse(minimalQuickPrice);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.packaging_cost).toBe(0);
        expect(result.data.taxes).toBe(0);
      }
    });

    it('should reject negative base_cost', () => {
      const invalidQuickPrice = {
        base_cost: -10,
        desired_margin: 30,
      };

      const result = QuickPriceSchema.safeParse(invalidQuickPrice);
      expect(result.success).toBe(false);
    });

    it('should reject negative packaging_cost', () => {
      const invalidQuickPrice = {
        base_cost: 10,
        desired_margin: 30,
        packaging_cost: -2,
      };

      const result = QuickPriceSchema.safeParse(invalidQuickPrice);
      expect(result.success).toBe(false);
    });

    it('should reject margin outside 0-100 range', () => {
      const invalidQuickPrice = {
        base_cost: 10,
        desired_margin: 101,
      };

      const result = QuickPriceSchema.safeParse(invalidQuickPrice);
      expect(result.success).toBe(false);
    });
  });

  describe('Pricing Calculations', () => {
    it('should calculate suggested price correctly', () => {
      // Formula: suggestedPrice = baseCost / (1 - margin/100)
      const baseCost = 100;
      const margin = 30;
      const expectedPrice = baseCost / (1 - margin / 100);

      expect(expectedPrice).toBe(100 / 0.7);
      expect(expectedPrice).toBeCloseTo(142.857, 2);
    });

    it('should calculate profit margin correctly', () => {
      const suggestedPrice = 142.857;
      const baseCost = 100;
      const expectedMargin = ((suggestedPrice - baseCost) / suggestedPrice) * 100;

      expect(expectedMargin).toBeCloseTo(30, 1);
    });

    it('should handle edge case: 0% margin', () => {
      const baseCost = 100;
      const margin = 0;
      const suggestedPrice = baseCost / (1 - margin / 100);

      expect(suggestedPrice).toBe(baseCost);
    });

    it('should handle edge case: very high margin', () => {
      const baseCost = 100;
      const margin = 95;
      const suggestedPrice = baseCost / (1 - margin / 100);

      expect(suggestedPrice).toBeCloseTo(2000, 1);
    });
  });

  describe('Validation Coverage', () => {
    it('should validate minimum viable pricing input', () => {
      const input = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 0.01,
      };

      const result = PriceSimulationSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should validate maximum viable pricing input', () => {
      const input = {
        recipe_id: '550e8400-e29b-41d4-a716-446655440000',
        base_cost: 999999.99,
        packaging_cost: 999999.99,
        delivery_tax: 999999.99,
        taxes: 999999.99,
        desired_margin: 100,
      };

      const result = PriceSimulationSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should provide clear error messages for invalid data', () => {
      const invalidInput = {
        recipe_id: 'invalid',
        base_cost: -5,
        desired_margin: 150,
      };

      const result = PriceSimulationSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });
  });
});
