const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const root = path.join(__dirname, '..');
const specPath = path.join(root, 'src', 'docs', 'openapi.yaml');
const spec = YAML.parse(fs.readFileSync(specPath, 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const problems = [];
if (!/^3\./.test(String(spec.openapi))) problems.push('openapi must use version 3.x');
if (!spec.info?.title) problems.push('info.title is required');
if (spec.info?.version !== pkg.version) problems.push(`spec version ${spec.info?.version} must match package version ${pkg.version}`);
if (!spec.paths || Object.keys(spec.paths).length === 0) problems.push('at least one path is required');

let operations = 0;
for (const [route, pathItem] of Object.entries(spec.paths || {})) {
  for (const [method, operation] of Object.entries(pathItem || {})) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
    operations += 1;
    if (!operation.summary) problems.push(`${method.toUpperCase()} ${route} needs a summary`);
    if (!operation.responses || Object.keys(operation.responses).length === 0) {
      problems.push(`${method.toUpperCase()} ${route} needs response documentation`);
    }
  }
}

if (operations < 15) problems.push(`at least 15 operations are required; found ${operations}`);
if (problems.length) {
  console.error(`OpenAPI check failed:\n- ${problems.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`OpenAPI ${spec.info.version}: ${operations} documented operations.`);
}
