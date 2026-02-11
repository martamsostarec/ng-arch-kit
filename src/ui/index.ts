import {
  apply,
  chain,
  MergeStrategy,
  mergeWith,
  move,
  renameTemplateFiles,
  Rule,
  SchematicContext,
  SchematicsException,
  template,
  Tree,
  url,
} from '@angular-devkit/schematics';
import { strings } from '@angular-devkit/core';
import { UiSchema } from './schema';
import { generateNames, getFeaturePath } from '../utils';

/**
 * Parse input/output specifications
 * Format: "name:type,name2:type2"
 */
function parseProperties(spec: string | undefined): Array<{ name: string; type: string }> {
  if (!spec) return [];
  
  return spec.split(',')
    .map(p => p.trim())
    .filter(Boolean)
    .map(prop => {
      const [name, type = 'any'] = prop.split(':').map(s => s.trim());
      return { name, type };
    });
}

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
 * UI Component Schematic
 * Generates a dumb/presentational component in the ui layer
 */
export function ui(options: UiSchema): Rule {
  return (tree: Tree, context: SchematicContext) => {
    context.logger.info(`Generating UI component: ${options.domain}/${options.feature}/${options.name}`);

    // Normalize options
    const domainName = strings.dasherize(options.domain);
    const featureName = strings.dasherize(options.feature);
    const componentName = strings.dasherize(options.name);
    const entityName = options.entity || strings.classify(singularize(featureName));
    
    // Generate naming variations
    const domain = generateNames(domainName);
    const feature = generateNames(featureName);
    const component = generateNames(componentName);
    const entity = generateNames(entityName);
    
    // Parse inputs and outputs
    const inputs = parseProperties(options.inputs);
    const outputs = parseProperties(options.outputs);
    
    // Calculate paths
    const featureBasePath = getFeaturePath(domainName, featureName);
    const uiPath = `${featureBasePath}/ui`;
    
    // Check if feature exists
    if (!tree.exists(`${featureBasePath}/data-access/index.ts`)) {
      throw new SchematicsException(
        `Feature "${featureName}" does not exist in domain "${domainName}". ` +
        `Run "ng g ng-arch-kit:feature ${domainName} ${featureName}" first.`
      );
    }
    
    // Template context
    const templateContext = {
      ...strings,
      domain,
      feature,
      component,
      entity,
      entityName,
      inputs,
      outputs,
      hasInputs: inputs.length > 0,
      hasOutputs: outputs.length > 0,
      skipTests: options.skipTests || false,
      // Flat naming for file templates (used in __variable__ substitution)
      'feature.dasherize': feature.dasherize,
      'feature.classify': feature.classify,
      'feature.camelize': feature.camelize,
      'component.dasherize': component.dasherize,
      'component.classify': component.classify,
      'entity.dasherize': entity.dasherize,
      'entity.classify': entity.classify,
    };

    // Apply templates
    const templateSource = apply(url('./files'), [
      template(templateContext),
      renameTemplateFiles(),
      move(uiPath),
    ]);

    // Update barrel file
    const updateBarrel = (tree: Tree): Tree => {
      const barrelPath = `${uiPath}/index.ts`;
      if (tree.exists(barrelPath)) {
        const content = tree.read(barrelPath)!.toString('utf-8');
        const exportStatement = `export { ${feature.classify}${component.classify}Component } from './${feature.dasherize}-${component.dasherize}.component';`;
        
        if (!content.includes(exportStatement)) {
          tree.overwrite(barrelPath, content + '\n' + exportStatement + '\n');
        }
      }
      return tree;
    };

    return chain([
      mergeWith(templateSource, MergeStrategy.Overwrite),
      updateBarrel,
    ]);
  };
}
