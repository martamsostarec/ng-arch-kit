"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateNames = generateNames;
exports.pluralize = pluralize;
exports.getFeaturePath = getFeaturePath;
exports.findAppRoutesPath = findAppRoutesPath;
exports.addRouteToAppRoutes = addRouteToAppRoutes;
exports.createBarrelContent = createBarrelContent;
exports.ensureDir = ensureDir;
exports.parseTypeScript = parseTypeScript;
const core_1 = require("@angular-devkit/core");
const schematics_1 = require("@angular-devkit/schematics");
const ts = __importStar(require("typescript"));
/**
 * Generate all naming conventions for a given name
 */
function generateNames(name) {
    return {
        name,
        classify: core_1.strings.classify(name),
        dasherize: core_1.strings.dasherize(name),
        camelize: core_1.strings.camelize(name),
        underscore: name.replace(/-/g, '_').toLowerCase(),
        capitalize: core_1.strings.capitalize(name),
    };
}
/**
 * Convert singular to plural (simple implementation)
 */
function pluralize(word) {
    if (word.endsWith('y') && !['ay', 'ey', 'iy', 'oy', 'uy'].some(v => word.endsWith(v))) {
        return word.slice(0, -1) + 'ies';
    }
    if (word.endsWith('s') || word.endsWith('x') || word.endsWith('z') ||
        word.endsWith('ch') || word.endsWith('sh')) {
        return word + 'es';
    }
    return word + 's';
}
/**
 * Get the feature path from domain and feature name
 */
function getFeaturePath(domain, feature) {
    return `src/app/features/${core_1.strings.dasherize(domain)}/${core_1.strings.dasherize(feature)}`;
}
/**
 * Find the app.routes.ts file in the tree
 */
function findAppRoutesPath(tree) {
    const possiblePaths = [
        '/src/app/app.routes.ts',
        '/src/app/app-routing.module.ts',
    ];
    for (const path of possiblePaths) {
        if (tree.exists(path)) {
            return path;
        }
    }
    return null;
}
/**
 * Add a lazy-loaded route to app.routes.ts
 */
function addRouteToAppRoutes(tree, routePath, featurePath, routesExportName) {
    const appRoutesPath = findAppRoutesPath(tree);
    if (!appRoutesPath) {
        console.warn('Could not find app.routes.ts - please add the route manually');
        return;
    }
    const content = tree.read(appRoutesPath);
    if (!content) {
        throw new schematics_1.SchematicsException(`Could not read ${appRoutesPath}`);
    }
    const sourceText = content.toString('utf-8');
    // Create the new route entry
    const newRoute = `
  {
    path: '${routePath}',
    loadChildren: () =>
      import('./${featurePath.replace('src/app/', '')}/feature')
        .then(m => m.${routesExportName})
  },`;
    // Find the routes array and insert the new route
    const routesArrayMatch = sourceText.match(/export\s+const\s+routes\s*:\s*Routes\s*=\s*\[/);
    if (routesArrayMatch) {
        const insertPosition = routesArrayMatch.index + routesArrayMatch[0].length;
        const updatedContent = sourceText.slice(0, insertPosition) +
            newRoute +
            sourceText.slice(insertPosition);
        tree.overwrite(appRoutesPath, updatedContent);
    }
    else {
        console.warn('Could not find routes array in app.routes.ts - please add the route manually');
    }
}
/**
 * Create an index.ts barrel file content
 */
function createBarrelContent(exports) {
    return exports.map(e => `export * from '${e}';`).join('\n') + '\n';
}
/**
 * Ensure a directory exists in the tree
 */
function ensureDir(tree, path) {
    if (!tree.exists(path)) {
        // Directories are created implicitly when files are created
    }
}
/**
 * Parse a TypeScript file
 */
function parseTypeScript(content, filePath) {
    return ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true);
}
