● # Enterprise Multi-Agent Code Review Orchestrator

  A production-ready multi-agent system that automates comprehensive code reviews using the Claude Agent SDK, GitHub MCP, and specialized AI agents.

  ## Overview

  This system uses multiple specialized AI agents working together to provide deep code analysis across three dimensions:

  - **Code Quality Analyzer** - Identifies code smells, security vulnerabilities, anti-patterns, and best practice violations
  - **Test Coverage Analyzer** - Evaluates test completeness and suggests missing test cases
  - **Refactoring Suggester** - Recommends architectural improvements and refactoring opportunities
  - **Main Orchestrator** - Coordinates the review process and aggregates results into actionable reports

  ## Key Features

  ✅ **Automated PR Reviews** - Analyze pull requests across multiple dimensions simultaneously
  ✅ **Parallel Analysis** - All three agents work in parallel for fast results
  ✅ **Comprehensive Reports** - Generates reports in Markdown, HTML, and JSON formats
  ✅ **GitHub Integration** - Fetches PR data directly from GitHub using MCP
  ✅ **TypeScript** - Full type safety and modern development experience
  ✅ **Production Ready** - Error handling, retry logic, and timeout management
  ✅ **Structured Validation** - Zod schemas ensure data consistency
  ✅ **Detailed Logging** - Winston-based structured logging for debugging

  ## What's Been Implemented

  ### ✨ Latest Improvements

  This project includes a fully functional PR fetching and analysis pipeline:

  1. **PR File Fetching** - `fetchPRFiles()` method fetches changed files from GitHub MCP
  2. **Parallel Analysis** - Files are analyzed in parallel using all three subagents
  3. **Smart Response Parsing** - Handles Claude Agent SDK response format correctly
  4. **Score Calculation** - Aggregates results from all agents into an overall score
  5. **Report Generation** - Creates detailed reports in multiple formats

  ### Core Components

  - **Orchestrator** (`src/orchestrator.ts`) - Main coordination logic with PR fetching and file analysis
  - **Agents** (`src/agents/`) - Three specialized analysis agents with specific prompts
  - **MCP Config** (`src/config/mcp.config.ts`) - GitHub and ESLint MCP server configuration
  - **Report Generator** (`src/utils/report-generator.ts`) - Creates MD/HTML/JSON reports
  - **Error Handler** (`src/utils/error-handler.ts`) - Custom error class and retry logic
  - **Logger** (`src/utils/logger.ts`) - Structured logging with Winston

  ## Prerequisites

  - **Node.js** 18 or higher
  - **Anthropic API Key** (get from [console.anthropic.com](https://console.anthropic.com))
  - **GitHub Personal Access Token** (optional but recommended)
    - Create at [github.com/settings/tokens](https://github.com/settings/tokens)
    - Required scopes: `repo`, `read:org`

  ## Installation

  ### 1. Clone the Repository

  ```bash
  git clone https://github.com/yourusername/cd14715-claude-code-classroom.git
  cd cd14715-claude-code-classroom/project/starter

  2. Install Dependencies

  npm install

  3. Configure Environment

  cp .env.example .env

  Edit .env with your settings:

  # REQUIRED: Your Anthropic API key (or use Vocareum environment)
  ANTHROPIC_API_KEY=sk-ant-...

  # REQUIRED: Claude model to use
  ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

  # REQUIRED: Absolute path to project directory
  PROJECT_ROOT=/absolute/path/to/project/starter

  # RECOMMENDED: GitHub token for higher rate limits
  GITHUB_TOKEN=ghp_...

  # OPTIONAL: Logging level (error, warn, info, debug)
  LOG_LEVEL=info

  4. Build TypeScript

  npm run build

  Usage

  Basic Command

  npm run dev -- <owner> <repo> <pr-number>

  Examples

  # Review a React PR
  npm run dev -- facebook react 25000

  # Review a TypeScript PR
  npm run dev -- microsoft TypeScript 55000

  # Review any public GitHub PR
  npm run dev -- username repo-name 123

  Output

  The system generates three report files in the reports/ directory:

  reports/
  ├── owner-repo-pr-2026-11-30T09-08-36.md    # Markdown report
  ├── owner-repo-pr-2026-11-30T09-08-36.html  # HTML report
  └── owner-repo-pr-2026-11-30T09-08-36.json  # JSON report

  Each report includes:
  - Overall Score (0-100)
  - Files Reviewed - Number of files analyzed
  - Critical Issues - High-severity findings
  - Missing Tests - Test coverage gaps
  - Refactoring Opportunities - Suggested improvements
  - Detailed Recommendations - Prioritized action items

  Project Structure

  starter/
  ├── src/
  │   ├── main.ts                          # Entry point
  │   ├── orchestrator.ts                  # Core orchestration logic
  │   ├── agents/                          # Specialized agent definitions
  │   │   ├── code-quality-analyzer.ts
  │   │   ├── test-coverage-analyzer.ts
  │   │   ├── refactoring-suggester.ts
  │   │   └── index.ts
  │   ├── prompts/                         # Agent-specific prompts
  │   │   ├── orchestrator.prompt.ts
  │   │   ├── code-quality-analyzer.prompt.ts
  │   │   ├── test-coverage-analyzer.prompt.ts
  │   │   ├── refactoring-suggester.prompt.ts
  │   │   └── index.ts
  │   ├── config/
  │   │   └── mcp.config.ts               # GitHub & ESLint MCP configuration
  │   ├── types/                           # Zod schemas and type definitions
  │   │   ├── report-types.ts
  │   │   ├── analysis-results.ts
  │   │   └── index.ts
  │   └── utils/                           # Utilities
  │       ├── report-generator.ts          # MD/HTML/JSON report generation
  │       ├── logger.ts                    # Structured logging
  │       ├── error-handler.ts             # Error handling and retry logic
  │       ├── rate-limiter.ts              # Token bucket rate limiting
  │       └── index.ts
  ├── tests/
  │   └── orchestrator.test.ts             # Test skeletons
  ├── reports/                             # Generated reports
  ├── dist/                                # Compiled JavaScript
  ├── .env.example                         # Environment template
  ├── package.json
  ├── tsconfig.json
  └── README.md

  How It Works

  1. PR Fetching

  The orchestrator connects to GitHub via MCP to:
  - Retrieve PR metadata
  - Fetch all changed files
  - Extract file contents from the PR

  2. Parallel Analysis

  Each file is analyzed in parallel by three agents:
  - Code Quality Agent - Checks for bugs, security issues, code smells
  - Test Coverage Agent - Identifies untested paths and coverage gaps
  - Refactoring Agent - Suggests improvements and architectural changes

  3. Result Aggregation

  Results from all agents are combined to:
  - Calculate overall score (weighted average)
  - Identify critical issues
  - Prioritize recommendations
  - Generate comprehensive report

  4. Report Generation

  Three report formats are created:
  - Markdown - Human-readable format for GitHub/documentation
  - HTML - Styled visual report for sharing
  - JSON - Machine-readable format for integration

  Configuration

  Model Selection

  Choose the model that fits your needs:

  # Recommended: Balanced quality and speed
  ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

  # Faster and cheaper
  ANTHROPIC_MODEL=claude-haiku-4-5-20251001

  # Most capable
  ANTHROPIC_MODEL=claude-opus-4-5-20251101

  Logging Levels

  # Minimal output
  LOG_LEVEL=error

  # Important messages only
  LOG_LEVEL=warn

  # Standard operation
  LOG_LEVEL=info

  # Detailed debugging
  LOG_LEVEL=debug

  Development

  Run Tests

  # Run all tests
  npm test

  # Run specific test
  npm test -- orchestrator.test.ts

  # Watch mode
  npm test -- --watch

  Build for Production

  npm run build
  npm start -- owner repo pr-number

  Type Checking

  npx tsc --noEmit

  Scoring System

  Overall Score Calculation

  The overall score (0-100) is calculated as:

  Score = Average of all file quality scores
  Adjusted by:
  - Critical issues: -10 points each
  - Missing tests: -5 points each
  - Refactoring opportunities: -2 points each

  Score Breakdown

  - 80-100: Excellent - Ready to merge
  - 60-79: Good - Minor improvements suggested
  - 40-59: Fair - Significant issues to address
  - 0-39: Poor - Major refactoring needed

  Troubleshooting

  No Files Found in PR

  Issue: Review completes but shows 0 files reviewed

  Solutions:
  1. Verify the PR exists and is accessible
  2. Check GitHub token has repo scope
  3. Confirm you have permission to access the repository
  4. Try a different public PR to test connectivity

  Authentication Errors

  Issue: "No authentication configured"

  Solutions:
  1. Set ANTHROPIC_API_KEY environment variable
  2. Or configure AWS credentials if using AWS Bedrock
  3. Verify .env file is loaded correctly

  Model Not Found

  Issue: "ANTHROPIC_MODEL environment variable is required"

  Solutions:
  1. Add model to .env: ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
  2. Verify model name is spelled correctly
  3. Check model is available in your Anthropic account

  Timeout Errors

  Issue: "Operation timed out"

  Solutions:
  1. Increase timeout: Edit src/orchestrator.ts line 45
  2. Use a faster model (Haiku instead of Sonnet)
  3. Try with a smaller PR (fewer files)

  Performance Tips

  1. Use Haiku model for faster reviews
  ANTHROPIC_MODEL=claude-haiku-4-5-20251001
  2. Review smaller PRs first - Easier to analyze and faster feedback
  3. Batch reviews - Process multiple PRs efficiently with parallel execution
  4. Enable debug logging - Understand what's happening under the hood
  LOG_LEVEL=debug npm run dev -- owner repo pr

  MCP Servers

  This project uses two Model Context Protocol servers:

  GitHub MCP

  - Purpose: Fetch PR data, files, and repository information
  - Configuration: src/config/mcp.config.ts
  - Docs: https://github.com/github/github-mcp-server

  ESLint MCP

  - Purpose: Analyze code quality and style issues
  - Configuration: src/config/mcp.config.ts
  - Docs: https://eslint.org/docs/latest/use/mcp

  Technologies Used

  - Claude Agent SDK - Multi-agent orchestration framework
  - Model Context Protocol (MCP) - External service integration
  - Zod - Runtime type validation
  - TypeScript - Type-safe development
  - Vitest - Testing framework
  - Winston - Structured logging
  - Marked - Markdown generation
  - jsdom - HTML report generation

  Architecture Decisions

  Why Multiple Agents?

  Specialized agents provide better analysis than a single generalist. Each agent:
  - Focuses on specific review dimensions
  - Uses tailored prompts and reasoning
  - Runs independently for parallelization
  - Produces structured, validated output

  Why MCP?

  The Model Context Protocol enables:
  - Safe tool access without custom integrations
  - Standardized GitHub API interaction
  - Future extensibility (ESLint, etc.)
  - Security through abstraction

  Why Zod Schemas?

  Schema validation ensures:
  - Type safety at runtime
  - Clear data contracts
  - Early error detection
  - Better debugging

  Limitations & Future Work

  Current Limitations

  - Requires GitHub token for private repositories
  - Large PRs (100+ files) may take longer
  - Language-specific analysis depends on agent knowledge
  - Rate limited by Anthropic API

  Planned Features

  - 🔜 Webhook support for automatic PR reviews
  - 🔜 Custom rule configuration
  - 🔜 Database storage for historical reports
  - 🔜 Web UI dashboard
  - 🔜 Slack/Discord notifications
  - 🔜 Custom language support

  Contributing

  Contributions are welcome! Please:

  1. Fork the repository
  2. Create a feature branch (git checkout -b feature/amazing-feature)
  3. Commit changes (git commit -m 'Add amazing feature')
  4. Push to branch (git push origin feature/amazing-feature)
  5. Open a Pull Request

  Support

  For issues and questions:
  - 📝 Check existing issues on GitHub
  - 🐛 Report bugs with detailed reproduction steps
  - 💬 Discuss features in GitHub Discussions
  - 📚 Review the troubleshooting section above

  License

  This project is licensed under the MIT License - see LICENSE file for details.

  Acknowledgments

  - Built with https://github.com/anthropics/claude-agent-sdk
  - Powered by https://claude.ai
  - Uses https://modelcontextprotocol.io
  - Community feedback and contributions

  ---