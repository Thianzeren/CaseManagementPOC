import {
  STAGE_DEFINITIONS,
  getNextStages,
  canAdvanceFromParallel,
  getParallelGroup,
  isStageParallel,
} from "../services/workflow-engine";

describe("WorkflowEngine", () => {
  describe("STAGE_DEFINITIONS", () => {
    it("should define exactly 11 stages", () => {
      expect(STAGE_DEFINITIONS).toHaveLength(11);
    });

    it("should have sequential stage numbers 1-11", () => {
      const numbers = STAGE_DEFINITIONS.map((s) => s.stageNumber);
      expect(numbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    });
  });

  describe("getParallelGroup", () => {
    it("should return stages 2,3,4 as a parallel group", () => {
      expect(getParallelGroup(2)).toEqual([2, 3, 4]);
      expect(getParallelGroup(3)).toEqual([2, 3, 4]);
      expect(getParallelGroup(4)).toEqual([2, 3, 4]);
    });

    it("should return null for non-parallel stages", () => {
      expect(getParallelGroup(1)).toBeNull();
      expect(getParallelGroup(5)).toBeNull();
    });
  });

  describe("isStageParallel", () => {
    it("should return true for stages 2, 3, 4", () => {
      expect(isStageParallel(2)).toBe(true);
      expect(isStageParallel(3)).toBe(true);
      expect(isStageParallel(4)).toBe(true);
    });

    it("should return false for other stages", () => {
      expect(isStageParallel(1)).toBe(false);
      expect(isStageParallel(5)).toBe(false);
    });
  });

  describe("getNextStages", () => {
    it("should return stages 2,3,4 after stage 1 completes", () => {
      expect(getNextStages(1)).toEqual([2, 3, 4]);
    });

    it("should return stage 5 only when all parallel stages complete", () => {
      expect(getNextStages(2, { completedParallel: [2] })).toBeNull();
      expect(getNextStages(3, { completedParallel: [2, 3] })).toBeNull();
      expect(getNextStages(4, { completedParallel: [2, 3, 4] })).toEqual([5]);
    });

    it("should return next sequential stage for non-parallel stages", () => {
      expect(getNextStages(5)).toEqual([6]);
      expect(getNextStages(6)).toEqual([7]);
      expect(getNextStages(10)).toEqual([11]);
    });

    it("should return null after stage 11 (case closes)", () => {
      expect(getNextStages(11)).toBeNull();
    });
  });

  describe("canAdvanceFromParallel", () => {
    it("should return false when not all parallel siblings are done", () => {
      expect(canAdvanceFromParallel([2])).toBe(false);
      expect(canAdvanceFromParallel([2, 3])).toBe(false);
    });

    it("should return true when all parallel siblings are done", () => {
      expect(canAdvanceFromParallel([2, 3, 4])).toBe(true);
      expect(canAdvanceFromParallel([4, 2, 3])).toBe(true);
    });
  });
});
