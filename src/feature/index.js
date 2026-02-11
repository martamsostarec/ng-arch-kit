"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.feature = feature;
const schematics_1 = require("@angular-devkit/schematics");
const core_1 = require("@angular-devkit/core");
const utils_1 = require("../utils");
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
 * Main feature schematic
 */
function feature(options) {
    return (tree, context) => {
        context.logger.info(`Generating feature: ${options.domain}/${options.name}`);
        // Normalize options
        const featureName = core_1.strings.dasherize(options.name);
        const domainName = core_1.strings.dasherize(options.domain);
        const entityName = options.entity || core_1.strings.classify(singularize(featureName));
        const routePath = options.route || featureName;
        const uiComponents = (options.withUi || 'list').split(',').map(c => c.trim()).filter(Boolean);
        // Generate naming variations
        const feature = (0, utils_1.generateNames)(featureName);
        const domain = (0, utils_1.generateNames)(domainName);
        const entity = (0, utils_1.generateNames)(entityName);
        const featurePlural = (0, utils_1.generateNames)((0, utils_1.pluralize)(singularize(featureName)));
        // Calculate paths
        const featureBasePath = (0, utils_1.getFeaturePath)(domainName, featureName);
        // Template context
        const templateContext = {
            ...core_1.strings,
            feature,
            domain,
            entity,
            featurePlural,
            featureName,
            domainName,
            entityName,
            routePath,
            withFacade: options.withFacade || false,
            withCrud: options.crud !== false,
            uiComponents,
            skipTests: options.skipTests || false,
            // Helper functions
            pluralize: utils_1.pluralize,
            singularize,
            // Computed values
            routesExportName: `${feature.classify.toUpperCase()}_ROUTES`,
            storeClassName: `${featurePlural.classify}Store`,
            facadeClassName: `${featurePlural.classify}Facade`,
            apiServiceName: `${featurePlural.classify}ApiService`,
            // Flat naming for file templates (used in __variable__ substitution)
            'feature.dasherize': feature.dasherize,
            'feature.classify': feature.classify,
            'feature.camelize': feature.camelize,
            'domain.dasherize': domain.dasherize,
            'domain.classify': domain.classify,
            'entity.dasherize': entity.dasherize,
            'entity.classify': entity.classify,
            'entity.camelize': entity.camelize,
            'featurePlural.dasherize': featurePlural.dasherize,
            'featurePlural.classify': featurePlural.classify,
            'featurePlural.camelize': featurePlural.camelize,
        };
        // Apply templates for all feature layers
        const templateSource = (0, schematics_1.apply)((0, schematics_1.url)('./files'), [
            (0, schematics_1.template)(templateContext),
            (0, schematics_1.renameTemplateFiles)(),
            (0, schematics_1.move)(featureBasePath),
        ]);
        // Add route to app.routes.ts
        const addRoute = (tree) => {
            (0, utils_1.addRouteToAppRoutes)(tree, routePath, featureBasePath, templateContext.routesExportName);
            return tree;
        };
        return (0, schematics_1.chain)([
            (0, schematics_1.mergeWith)(templateSource, schematics_1.MergeStrategy.Overwrite),
            addRoute,
        ]);
    };
}
