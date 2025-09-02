#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class LLMTestGenerator {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.srcDir = path.join(process.cwd(), 'src');
    this.testDir = path.join(process.cwd(), 'src', '__tests__');
  }

  async generateTests() {
    console.log('🧪 Starting LLM-powered test generation...');
    
    try {
      // Analyze test coverage
      const coverageReport = this.getCoverageReport();
      
      // Find files with low coverage
      const lowCoverageFiles = this.findLowCoverageFiles(coverageReport);
      
      // Generate tests for each low coverage file
      for (const file of lowCoverageFiles) {
        await this.generateTestsForFile(file);
      }
      
      console.log(`✅ Generated tests for ${lowCoverageFiles.length} files`);
      
    } catch (error) {
      console.error('❌ Test generation failed:', error.message);
      process.exit(1);
    }
  }

  getCoverageReport() {
    try {
      // Run coverage analysis
      execSync('npm run test:coverage', { stdio: 'inherit' });
      
      // Read coverage report
      const coveragePath = path.join(process.cwd(), 'coverage', 'coverage-summary.json');
      if (fs.existsSync(coveragePath)) {
        return JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
      }
    } catch (error) {
      console.log('No existing coverage report found, analyzing all source files');
    }
    
    return null;
  }

  findLowCoverageFiles(coverageReport) {
    const lowCoverageFiles = [];
    const threshold = 70; // 70% coverage threshold
    
    if (coverageReport) {
      // Use coverage report to find low coverage files
      Object.entries(coverageReport).forEach(([filePath, coverage]) => {
        if (filePath !== 'total' && coverage.lines?.pct < threshold) {
          lowCoverageFiles.push({
            path: filePath,
            coverage: coverage.lines?.pct || 0
          });
        }
      });
    } else {
      // Fallback: analyze all source files
      this.findSourceFiles(this.srcDir).forEach(filePath => {
        const testPath = this.getTestPath(filePath);
        if (!fs.existsSync(testPath)) {
          lowCoverageFiles.push({
            path: filePath,
            coverage: 0
          });
        }
      });
    }
    
    return lowCoverageFiles.slice(0, 5); // Limit to 5 files per run
  }

  findSourceFiles(dir) {
    const sourceFiles = [];
    
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory() && !file.startsWith('.') && file !== '__tests__') {
        sourceFiles.push(...this.findSourceFiles(filePath));
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        sourceFiles.push(filePath);
      }
    });
    
    return sourceFiles;
  }

  getTestPath(sourceFile) {
    const relativePath = path.relative(this.srcDir, sourceFile);
    const testFileName = relativePath.replace(/\.(ts|tsx)$/, '.test.$1');
    return path.join(this.testDir, testFileName);
  }

  async generateTestsForFile(file) {
    console.log(`Generating tests for: ${file.path}`);
    
    const sourceCode = fs.readFileSync(file.path, 'utf8');
    const tests = await this.generateTestCode(sourceCode, file.path);
    
    const testPath = this.getTestPath(file.path);
    const testDir = path.dirname(testPath);
    
    // Ensure test directory exists
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }
    
    // Write test file
    fs.writeFileSync(testPath, tests);
    console.log(`✅ Generated: ${testPath}`);
  }

  async generateTestCode(sourceCode, filePath) {
    const prompt = this.buildTestPrompt(sourceCode, filePath);
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `You are an expert test engineer. Generate comprehensive unit tests for the provided code.

Requirements:
- Use Jest and React Testing Library for React components
- Use Jest for utility functions and services
- Cover happy path, edge cases, and error conditions
- Mock external dependencies appropriately
- Use descriptive test names and organize with describe blocks
- Aim for 90%+ code coverage
- Include setup and teardown as needed
- Use TypeScript if the source is TypeScript

Return only the test code, no explanations.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 3000
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  buildTestPrompt(sourceCode, filePath) {
    const isReactComponent = sourceCode.includes('export default') && 
                            (sourceCode.includes('React') || sourceCode.includes('jsx') || sourceCode.includes('tsx'));
    
    const isHook = filePath.includes('hook') || filePath.includes('use');
    
    return `
Generate comprehensive unit tests for this ${isReactComponent ? 'React component' : isHook ? 'React hook' : 'module'}:

File: ${filePath}

Source Code:
\`\`\`
${sourceCode}
\`\`\`

Test Requirements:
${isReactComponent ? `
- Test rendering and props
- Test user interactions and events
- Test conditional rendering
- Test accessibility
- Mock any external dependencies
` : isHook ? `
- Test hook behavior and return values
- Test hook with different parameters
- Test hook side effects
- Use @testing-library/react-hooks if needed
` : `
- Test all exported functions
- Test different input scenarios
- Test error handling
- Mock external dependencies
`}

Focus on:
1. Core functionality testing
2. Edge cases and boundary conditions
3. Error handling and validation
4. Integration with dependencies
5. Performance considerations if applicable
    `;
  }
}

// Export the class for use as a module
module.exports = LLMTestGenerator;

// Run the test generator if this script is run directly
if (require.main === module) {
  const generator = new LLMTestGenerator();
  generator.generateTests().catch(console.error);
}