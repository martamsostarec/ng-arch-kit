import { Tree } from '@angular-devkit/schematics';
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
export declare function generateNames(name: string): Names;
/**
 * Convert singular to plural (simple implementation)
 */
export declare function pluralize(word: string): string;
/**
 * Get the feature path from domain and feature name
 */
export declare function getFeaturePath(domain: string, feature: string): string;
/**
 * Find the app.routes.ts file in the tree
 */
export declare function findAppRoutesPath(tree: Tree): string | null;
/**
 * Add a lazy-loaded route to app.routes.ts
 */
export declare function addRouteToAppRoutes(tree: Tree, routePath: string, featurePath: string, routesExportName: string): void;
/**
 * Create an index.ts barrel file content
 */
export declare function createBarrelContent(exports: string[]): string;
/**
 * Ensure a directory exists in the tree
 */
export declare function ensureDir(tree: Tree, path: string): void;
/**
 * Parse a TypeScript file
 */
export declare function parseTypeScript(content: string, filePath: string): ts.SourceFile;
