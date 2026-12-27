import { describe, expect, it } from "vitest";
import { advanceEconomy, canAfford, chargeResources, moveToward, resolveFortification, type ResourceBag } from "./gameRules";

const stock: ResourceBag = { gold: 80, wood: 30, stone: 15, iron: 10, food: 50, leather: 4 };

describe("kingdom resource rules", () => {
  it("reports the first resource that is short", () => {
    expect(canAfford(stock, { wood: 12, stone: 10 })).toBeNull();
    expect(canAfford(stock, { iron: 11, gold: 90 })).toBe("iron");
  });
  it("charges a cost without mutating the original stock", () => {
    expect(chargeResources(stock, { gold: 20, wood: 8 })).toEqual({ ...stock, gold: 60, wood: 22 });
    expect(stock.gold).toBe(80);
  });
  it("applies production, tax and food consumption in one day", () => {
    const next = advanceEconomy({ resources: stock, population: 20, ration: 2, tax: 1, production: { food: 8, wood: 3, gold: 2 }, comfort: 1, morale: 70 });
    expect(next.resources.food).toBe(57);
    expect(next.resources.wood).toBe(33);
    expect(next.resources.gold).toBe(83.6);
    expect(next.morale).toBeGreaterThan(70);
  });
  it("reduces morale when the granary is empty", () => {
    const next = advanceEconomy({ resources: { ...stock, food: 0 }, population: 40, ration: 3, tax: 0, production: {}, comfort: 0, morale: 60 });
    expect(next.resources.food).toBe(0);
    expect(next.morale).toBeLessThan(60);
  });
  it("reduces fortification by abstract pressure and detects capture", () => {
    expect(resolveFortification(100, 3)).toEqual({ fortification: 98.65, captured: false });
    expect(resolveFortification(0.2, 1)).toEqual({ fortification: 0, captured: true });
  });
  it("moves a troop by a fixed step and never overshoots", () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 10, y: 0 }, 2)).toEqual({ x: 2, y: 0, arrived: false });
    expect(moveToward({ x: 9, y: 0 }, { x: 10, y: 0 }, 2)).toEqual({ x: 10, y: 0, arrived: true });
  });
});