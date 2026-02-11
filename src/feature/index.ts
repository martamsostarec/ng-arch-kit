import {
  apply,
  chain,
  MergeStrategy,
  mergeWith,
  move,
  renameTemplateFiles,
  Rule,
  SchematicContext,
  template,
  Tree,
  url,
} from '@angular-devkit/schematics';
import { strings } from '@angular-devkit/core';
import { FeatureSchema } from './schema';
import { 
  generateNames, 
  pluralize, 
  getFeaturePath, 
  addRouteToAppRoutes 
} from '../utils';

/**
 * Singularize a word (simple implementation)
 */
function singularize(word: string): string {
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
export function feature(options: FeatureSchema): Rule {
  return (tree: Tree, context: SchematicContext) => {
    context.logger.info(`Generating feature: ${options.domain}/${options.name}`);

    // Normalize options
    const featureName = strings.dasherize(options.name);
    const domainName = strings.dasherize(options.domain);
    const entityName = options.entity || strings.classify(singularize(featureName));
    const routePath = options.route || featureName;
    const uiComponents = (options.withUi || 'list').split(',').map(c => c.trim()).filter(Boolean);
    
    // Generate naming variations
    const feature = generateNames(featureName);
    const domain = generateNames(domainName);
    const entity = generateNames(entityName);
    const featurePlural = generateNames(pluralize(singularize(featureName)));
    
    // Calculate paths
    const featureBasePath = getFeaturePath(domainName, featureName);
    
    // Template context
    const templateContext = {
      ...strings,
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
      pluralize,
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
    const templateSource = apply(url('./files'), [
      template(templateContext),
      renameTemplateFiles(),
      move(featureBasePath),
    ]);

    // Add route to app.routes.ts
    const addRoute = (tree: Tree): Tree => {
      addRouteToAppRoutes(
        tree,
        routePath,
        featureBasePath,
        templateContext.routesExportName
      );
      return tree;
    };

    return chain([
      mergeWith(templateSource, MergeStrategy.Overwrite),
      addRoute,
    ]);
  };
}
