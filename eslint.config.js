export default [
  {
    files: ["**/*.js"], //All these .js files can be checked.
    //This tells ESLint which files to check.
    //** means any directory or nested directory.
    //*.js means JavaScript files.
    ignores: [
      "node_modules/**",
      "reports/**",
      "test-results/**",
      "playwright-report/**",
      "allure-report/**",
      "allure-results/**",
      "html-report/**",
      "json-report/**",
      "junit-report/**",
    ],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        //This tells ESLint that these names already exist in the runtime environment.
        console: "readonly",
        process: "readonly",
        require: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        module: "readonly",
        exports: "readonly",
        Buffer: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        global: "readonly",
        window: "readonly",
        document: "readonly",
      },
    },
    rules: {
      //Warns when variables are declared but never used.
      "no-unused-vars": "warn",
      "no-undef": "error", //Reports variables that are not declared or recognized as globals.
      "no-console": "off", //Allows console.log(), console.error(), and other console methods without ESLint warnings.
    },
  },
];

/*
ESLint is a static code analysis tool used to identify potential errors, undefined variables,
 unused variables, and coding-standard issues in JavaScript. In a Playwright automation framework,
  I use ESLint to maintain code quality across test scripts, page objects, fixtures, and utility files.
   It checks code without executing the tests. I configure rules such as no-unused-vars, no-undef, 
   and no-console, and execute ESLint using npm scripts locally or in the CI/CD pipeline.
   */

/*
ESLint (ECMAScript Lint) is a static code analysis tool used to identify potential errors, 
unused variables, undefined variables, and coding-standard issues in JavaScript code.

In your Playwright automation framework, ESLint helps maintain clean, readable, and consistent code.

diff b.w prettier and eslint
Prettier is a code formatter that focuses on consistent code style and formatting, while ESLint is a linter that focuses on identifying potential errors, enforcing coding standards, and maintaining code quality.

In your Playwright automation framework, you can use Prettier to automatically format your code according to predefined rules (e.g., indentation, line length, quotes), ensuring a consistent appearance across all files. ESLint, on the other hand, will analyze your code for potential issues such as unused variables, undefined variables, and adherence to coding standards.

While Prettier handles formatting concerns, ESLint addresses code quality and correctness. You can integrate both tools into your development workflow to ensure that your Playwright tests are not only well-formatted but also free from common coding errors and maintainable over time. 

eslint.config.js is a configuration file for ESLint, a static code analysis tool used to identify potential errors, coding-standard issues, and maintain code quality in JavaScript code. In your Playwright automation framework, this file defines the rules and settings for ESLint to analyze your test scripts, page objects, fixtures, and utility files.

*/
