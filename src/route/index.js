"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.route = route;
const schematics_1 = require("@angular-devkit/schematics");
const core_1 = require("@angular-devkit/core");
const utils_1 = require("../utils");
/**
 * Generate component name from route path
 */
function componentNameFromPath(path, featureName) {
    // Remove leading slashes and parameter markers
    const cleanPath = path
        .replace(/^\/+/, '')
        .replace(/:\w+/g, '')
        .replace(/\//g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
    // Use path as component name, or default to 'detail' if it's just a param
    const suffix = cleanPath || 'detail';
    return `${featureName}-${suffix}`;
}
/**
 * Singularize a word (simple implementation)
 */
function singularize(word) {
    if (word.endsWith('ies')) {
        return word.slice(0, -3) + 'y';
    }
    if (word.endsWith('es') && (word.endsWith('xes') || word.endsWith('ches') || word.endsWith('shes') || word.endsWith('sses') || word.endsWith('zes'))) {
        return word.slice(0, -2);
    }
    if (word.endsWith('s') && !word.endsWith('ss')) {
        return word.slice(0, -1);
    }
    return word;
}
/**
 * Route Schematic
 * Adds a child route to an existing feature
 */
function route(options) {
    return (tree, context) => {
        context.logger.info(`Adding route: ${options.path} to ${options.domain}/${options.feature}`);
        // Normalize options
        const domainName = core_1.strings.dasherize(options.domain);
        const featureName = core_1.strings.dasherize(options.feature);
        const routePath = options.path;
        const componentBaseName = options.component || componentNameFromPath(routePath, featureName);
        const componentName = core_1.strings.dasherize(componentBaseName);
        const entityName = core_1.strings.classify(singularize(featureName));
        const isLazy = options.lazy !== false;
        const isContainer = options.container !== false;
        // Generate naming variations
        const domain = (0, utils_1.generateNames)(domainName);
        const feature = (0, utils_1.generateNames)(featureName);
        const component = (0, utils_1.generateNames)(componentName);
        const entity = (0, utils_1.generateNames)(entityName);
        // Calculate paths
        const featureBasePath = (0, utils_1.getFeaturePath)(domainName, featureName);
        const featureLayerPath = `${featureBasePath}/feature`;
        const routesFilePath = `${featureLayerPath}/${feature.dasherize}.routes.ts`;
        // Check if feature exists
        if (!tree.exists(routesFilePath)) {
            throw new schematics_1.SchematicsException(`Feature "${featureName}" does not exist in domain "${domainName}". ` +
                `Run "ng g ng-arch-kit:feature ${domainName} ${featureName}" first.`);
        }
        // Template context
        const templateContext = {
            ...core_1.strings,
            domain,
            feature,
            component,
            entity,
            entityName,
            routePath,
            isLazy,
            isContainer,
            skipTests: options.skipTests || false,
            componentType: isContainer ? 'container' : 'component',
            // Flat naming for file templates (used in __variable__ substitution)
            'feature.dasherize': feature.dasherize,
            'feature.classify': feature.classify,
            'component.dasherize': component.dasherize,
            'component.classify': component.classify,
            'entity.dasherize': entity.dasherize,
            'entity.classify': entity.classify,
        };
        // Apply templates for the new component
        const templateSource = (0, schematics_1.apply)((0, schematics_1.url)('./files'), [
            (0, schematics_1.template)(templateContext),
            (0, schematics_1.renameTemplateFiles)(),
            (0, schematics_1.move)(featureLayerPath),
        ]);
        // Update routes file to include new route
        const updateRoutes = (tree) => {
            const content = tree.read(routesFilePath);
            if (!content) {
                throw new schematics_1.SchematicsException(`Could not read ${routesFilePath}`);
            }
            const sourceText = content.toString('utf-8');
            const componentClassName = `${core_1.strings.classify(componentName)}Component`;
            // Check if route already exists
            if (sourceText.includes(`path: '${routePath}'`)) {
                context.logger.warn(`Route '${routePath}' already exists in ${routesFilePath}`);
                return tree;
            }
            // Create route entry
            let routeEntry;
            if (isLazy) {
                routeEntry = `
  {
    path: '${routePath}',
    loadComponent: () =>
      import('./${componentName}.${isContainer ? 'container' : 'component'}')
        .then(m => m.${componentClassName}),
  },`;
            }
            else {
                // Add import at the top
                const importStatement = `import { ${componentClassName} } from './${componentName}.${isContainer ? 'container' : 'component'}';`;
                if (!sourceText.includes(importStatement)) {
                    const lastImportMatch = sourceText.match(/^import .+;$/gm);
                    if (lastImportMatch) {
                        const lastImport = lastImportMatch[lastImportMatch.length - 1];
                        const updatedSource = sourceText.replace(lastImport, `${lastImport}\n${importStatement}`);
                        tree.overwrite(routesFilePath, updatedSource);
                    }
                }
                routeEntry = `
  {
    path: '${routePath}',
    component: ${componentClassName},
  },`;
            }
            // Find routes array and add new route
            const currentContent = tree.read(routesFilePath).toString('utf-8');
            const routesArrayMatch = currentContent.match(/Routes\s*=\s*\[/);
            if (routesArrayMatch) {
                const insertPosition = routesArrayMatch.index + routesArrayMatch[0].length;
                const updatedContent = currentContent.slice(0, insertPosition) +
                    routeEntry +
                    currentContent.slice(insertPosition);
                tree.overwrite(routesFilePath, updatedContent);
            }
            else {
                context.logger.warn(`Could not find routes array in ${routesFilePath}`);
            }
            return tree;
        };
        // Update barrel file
        const updateBarrel = (tree) => {
            const barrelPath = `${featureLayerPath}/index.ts`;
            if (tree.exists(barrelPath)) {
                const content = tree.read(barrelPath).toString('utf-8');
                const componentClassName = `${core_1.strings.classify(componentName)}Component`;
                const exportStatement = `export { ${componentClassName} } from './${componentName}.${isContainer ? 'container' : 'component'}';`;
                if (!content.includes(exportStatement)) {
                    tree.overwrite(barrelPath, content + '\n' + exportStatement + '\n');
                }
            }
            return tree;
        };
        return (0, schematics_1.chain)([
            (0, schematics_1.mergeWith)(templateSource, schematics_1.MergeStrategy.Overwrite),
            updateRoutes,
            updateBarrel,
        ]);
    };
}
