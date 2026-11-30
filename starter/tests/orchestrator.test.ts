import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CodeReviewOrchestrator } from '../src/orchestrator';
import {
  CodeQualityResultSchema,
  TestCoverageResultSchema,
  RefactoringSuggestionSchema
} from '../src/types/analysis-results';
import { withRetry, withTimeout, ReviewError, ErrorCodes } from '../src/utils/error-handler';
import { RateLimiter, DEFAULT_RATE_LIMITS } from '../src/utils/rate-limiter';

/**
 * Tests for Schema Validation
 */
describe('Schema Validation', () => {
  describe('CodeQualityResultSchema', () => {
    it('should accept valid code quality results', () => {
      const validResult = {
        file: 'src/app.ts',
        issues: [
          {
            line: 10,
            severity: 'high' as const,
            category: 'security' as const,
            description: 'SQL injection vulnerability',
            suggestion: 'Use parameterized queries'
          }
        ],
        overallScore: 75,
        summary: 'Good code with security concerns'
      };

      const result = CodeQualityResultSchema.safeParse(validResult);
      expect(result.success).toBe(true);
      expect(result.data?.file).toBe('src/app.ts');
      expect(result.data?.overallScore).toBe(75);
    });

    it('should reject invalid severity levels', () => {
      const invalidResult = {
        file: 'src/app.ts',
        issues: [
          {
            line: 10,
            severity: 'extreme', // invalid
            category: 'security',
            description: 'Test',
            suggestion: 'Fix it'
          }
        ],
        overallScore: 75,
        summary: 'Test'
      };

      const result = CodeQualityResultSchema.safeParse(invalidResult);
      expect(result.success).toBe(false);
    });

    it('should reject scores outside 0-100 range', () => {
      const invalidResult = {
        file: 'src/app.ts',
        issues: [],
        overallScore: 150, // outside range
        summary: 'Test'
      };

      const result = CodeQualityResultSchema.safeParse(invalidResult);
      expect(result.success).toBe(false);
    });

    it('should require all mandatory fields', () => {
      const incompleteResult = {
        file: 'src/app.ts'
        // missing issues, overallScore, summary
      };

      const result = CodeQualityResultSchema.safeParse(incompleteResult);
      expect(result.success).toBe(false);
    });
  });

  describe('TestCoverageResultSchema', () => {
    it('should accept valid test coverage results', () => {
      const validResult = {
        file: 'src/util.ts',
        hasTests: true,
        testFiles: ['src/util.test.ts'],
        untestedPaths: [
          {
            type: 'branch' as const,
            location: 'calculateTotal line 42',
            priority: 'high' as const,
            reasoning: 'Error path not tested',
            suggestedTest: 'Test error handling in calculateTotal'
          }
        ],
        coverageEstimate: 85,
        summary: 'Good test coverage overall'
      };

      const result = TestCoverageResultSchema.safeParse(validResult);
      expect(result.success).toBe(true);
      expect(result.data?.hasTests).toBe(true);
      expect(result.data?.coverageEstimate).toBe(85);
    });

    it('should reject invalid path types', () => {
      const invalidResult = {
        file: 'src/util.ts',
        hasTests: true,
        testFiles: [],
        untestedPaths: [
          {
            type: 'invalid', // not in enum
            location: 'test',
            priority: 'high',
            reasoning: 'test',
            suggestedTest: 'test'
          }
        ],
        coverageEstimate: 85,
        summary: 'Test'
      };

      const result = TestCoverageResultSchema.safeParse(invalidResult);
      expect(result.success).toBe(false);
    });

    it('should reject coverage outside 0-100 range', () => {
      const invalidResult = {
        file: 'src/util.ts',
        hasTests: false,
        testFiles: [],
        untestedPaths: [],
        coverageEstimate: 110, // outside range
        summary: 'Test'
      };

      const result = TestCoverageResultSchema.safeParse(invalidResult);
      expect(result.success).toBe(false);
    });
  });

  describe('RefactoringSuggestionSchema', () => {
    it('should accept valid refactoring suggestions', () => {
      const validResult = {
        file: 'src/component.tsx',
        suggestions: [
          {
            type: 'extract-function' as const,
            location: 'renderList method',
            impact: 'high' as const,
            description: 'Extract list rendering logic',
            before: 'inline list rendering',
            after: 'separate component',
            benefits: 'Better reusability and testing'
          }
        ],
        summary: 'Several refactoring opportunities identified'
      };

      const result = RefactoringSuggestionSchema.safeParse(validResult);
      expect(result.success).toBe(true);
      expect(result.data?.suggestions).toHaveLength(1);
    });

    it('should reject invalid suggestion types', () => {
      const invalidResult = {
        file: 'src/component.tsx',
        suggestions: [
          {
            type: 'invalid-type',
            location: 'test',
            impact: 'high',
            description: 'test',
            before: 'test',
            after: 'test',
            benefits: 'test'
          }
        ],
        summary: 'Test'
      };

      const result = RefactoringSuggestionSchema.safeParse(invalidResult);
      expect(result.success).toBe(false);
    });
  });
});

/**
 * Tests for Error Handler Utilities
 */
describe('Error Handler Utilities', () => {
  describe('withRetry', () => {
    it('should succeed on first attempt', async () => {
      const fn = vi.fn().mockResolvedValue('success');
      const result = await withRetry(fn, 3, 10);

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledOnce();
    });

    it('should retry on failure then succeed', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('Attempt 1 failed'))
        .mockRejectedValueOnce(new Error('Attempt 2 failed'))
        .mockResolvedValueOnce('success on attempt 3');

      const result = await withRetry(fn, 3, 10);

      expect(result).toBe('success on attempt 3');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should throw ReviewError when all retries exhausted', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('Always fails'));

      await expect(withRetry(fn, 2, 10)).rejects.toThrow(ReviewError);
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should include retry exhaustion error code', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('Test error'));

      try {
        await withRetry(fn, 1, 10);
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(ReviewError);
        expect((error as ReviewError).code).toBe(ErrorCodes.RETRY_EXHAUSTED);
      }
    });
  });

  describe('withTimeout', () => {
    it('should complete successfully before timeout', async () => {
      const fn = vi.fn().mockResolvedValue('completed');
      const result = await withTimeout(fn, 1000);

      expect(result).toBe('completed');
      expect(fn).toHaveBeenCalledOnce();
    });

    it('should throw ReviewError on timeout', async () => {
      const fn = vi.fn().mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve('slow'), 1000))
      );

      await expect(withTimeout(fn, 50)).rejects.toThrow(ReviewError);
    });

    it('should include timeout error code', async () => {
      const fn = vi.fn().mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve('slow'), 1000))
      );

      try {
        await withTimeout(fn, 50);
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(ReviewError);
        expect((error as ReviewError).code).toBe(ErrorCodes.AGENT_TIMEOUT);
      }
    });
  });
});

/**
 * Tests for Rate Limiter
 */
describe('RateLimiter', () => {
  let limiter: RateLimiter;

  beforeEach(() => {
    limiter = new RateLimiter(DEFAULT_RATE_LIMITS);
  });

  it('should initialize with default config', () => {
    const status = limiter.getStatus();
    expect(status.activeRequests).toBe(0);
    expect(status.requestsInWindow).toBe(0);
    expect(status.tokensInWindow).toBe(0);
  });

  it('should track concurrent requests', async () => {
    await limiter.acquire(1000);
    expect(limiter.getStatus().activeRequests).toBe(1);

    limiter.release();
    expect(limiter.getStatus().activeRequests).toBe(0);
  });

  it('should track token usage', async () => {
    await limiter.acquire(5000);
    const status = limiter.getStatus();

    expect(status.tokensInWindow).toBe(5000);
    expect(status.availableTokens).toBe(DEFAULT_RATE_LIMITS.maxTokensPerMinute - 5000);
  });

  it('should enforce concurrent request limit', async () => {
    // Acquire multiple slots up to the limit
    const acquirePromises = [];
    for (let i = 0; i < DEFAULT_RATE_LIMITS.maxConcurrent; i++) {
      acquirePromises.push(limiter.acquire(1000));
    }
    await Promise.all(acquirePromises);

    expect(limiter.getStatus().activeRequests).toBe(DEFAULT_RATE_LIMITS.maxConcurrent);

    // The next acquire should wait
    let nextAcquired = false;
    const nextPromise = limiter.acquire(1000).then(() => {
      nextAcquired = true;
    });

    // Check that it hasn't acquired yet (should be waiting)
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(nextAcquired).toBe(false);

    // Release a slot
    limiter.release();

    // Now it should acquire
    await nextPromise;
    expect(nextAcquired).toBe(true);
  });

  it('should determine if request can proceed', () => {
    expect(limiter.canProceed(1000)).toBe(true);

    limiter.getStatus(); // Triggers pruning
  });

  it('should update token counts on release', async () => {
    await limiter.acquire(5000);
    limiter.release(4800); // Actual usage was less

    const status = limiter.getStatus();
    expect(status.tokensInWindow).toBe(4800); // Updated to actual
  });
});

/**
 * Tests for CodeReviewOrchestrator
 */
describe('CodeReviewOrchestrator', () => {
  describe('Configuration', () => {
    it('should initialize with default options', () => {
      const orchestrator = new CodeReviewOrchestrator();
      expect(orchestrator).toBeInstanceOf(CodeReviewOrchestrator);
    });

    it('should accept custom configuration', () => {
      const orchestrator = new CodeReviewOrchestrator({
        model: 'claude-opus-4-5-20250929',
        timeout: 60000
      });
      expect(orchestrator).toBeInstanceOf(CodeReviewOrchestrator);
    });
  });

  describe('Integration', () => {
    // These tests require actual API keys and should be skipped in CI
    it.skip('should review a real small PR', async () => {
      if (!process.env.ANTHROPIC_API_KEY) {
        return; // Skip if no API key
      }

      const orchestrator = new CodeReviewOrchestrator();
      // Test with a real public PR (octocat/Hello-World #1)
      // const report = await orchestrator.reviewPullRequest('octocat', 'Hello-World', 1);
      // expect(report).toBeDefined();
      // expect(report.pullRequest.number).toBe(1);
    });
  });
});
