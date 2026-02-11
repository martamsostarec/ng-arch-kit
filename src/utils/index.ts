import { strings } from '@angular-devkit/core';
import { SchematicsException, Tree } from '@angular-devkit/schematics';
import * as ts from 'typescript';

/**
 * Utility functions for ng-arch-kit schematics
 */

export interface Names {
  name: string;
  classify: string;
  dasherize: string;
  camelize: string;
  underscore: string;
  capitalize: string;
}

/**
 * Generate all naming conventions for a given name
 */
export function generateNames(name: string): Names {
  return {
    name,
    classify: strings.classify(name),
    dasherize: strings.dasherize(name),
    camelize: strings.camelize(name),
    underscore: name.replace(/-/g, '_').toLowerCase(),
    capitalize: strings.capitalize(name),
  };
}

/**
 * Convert singular to plural (simple implementation)
 */
export function pluralize(word: string): string {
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
export function getFeaturePath(domain: string, feature: string): string {
  return `src/app/features/${strings.dasherize(domain)}/${strings.dasherize(feature)}`;
}

/**
 * Find the app.routes.ts file in the tree
 */
export function findAppRoutesPath(tree: Tree): string | null {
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
export function addRouteToAppRoutes(
  tree: Tree,
  routePath: string,
  featurePath: string,
  routesExportName: string
): void {
  const appRoutesPath = findAppRoutesPath(tree);
  
  if (!appRoutesPath) {
    console.warn('Could not find app.routes.ts - please add the route manually');
    return;
  }
  
  const content = tree.read(appRoutesPath);
  if (!content) {
    throw new SchematicsException(`Could not read ${appRoutesPath}`);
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
    const insertPosition = routesArrayMatch.index! + routesArrayMatch[0].length;
    const updatedContent = 
      sourceText.slice(0, insertPosition) + 
      newRoute + 
      sourceText.slice(insertPosition);
    
    tree.overwrite(appRoutesPath, updatedContent);
  } else {
    console.warn('Could not find routes array in app.routes.ts - please add the route manually');
  }
}

/**
 * Create an index.ts barrel file content
 */
export function createBarrelContent(exports: string[]): string {
  return exports.map(e => `export * from '${e}';`).join('\n') + '\n';
}

/**
 * Ensure a directory exists in the tree
 */
export function ensureDir(tree: Tree, path: string): void {
  if (!tree.exists(path)) {
    // Directories are created implicitly when files are created
  }
}

/**
 * Parse a TypeScript file
 */
export function parseTypeScript(content: string, filePath: string): ts.SourceFile {
  return ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true
  );
}
