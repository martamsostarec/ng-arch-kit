"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ui = ui;
const schematics_1 = require("@angular-devkit/schematics");
const core_1 = require("@angular-devkit/core");
const utils_1 = require("../utils");
/**
 * Parse input/output specifications
 * Format: "name:type,name2:type2"
 */
function parseProperties(spec) {
    if (!spec)
        return [];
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
 * UI Component Schematic
 * Generates a dumb/presentational component in the ui layer
 */
function ui(options) {
    return (tree, context) => {
        context.logger.info(`Generating UI component: ${options.domain}/${options.feature}/${options.name}`);
        // Normalize options
        const domainName = core_1.strings.dasherize(options.domain);
        const featureName = core_1.strings.dasherize(options.feature);
        const componentName = core_1.strings.dasherize(options.name);
        const entityName = options.entity || core_1.strings.classify(singularize(featureName));
        // Generate naming variations
        const domain = (0, utils_1.generateNames)(domainName);
        const feature = (0, utils_1.generateNames)(featureName);
        const component = (0, utils_1.generateNames)(componentName);
        const entity = (0, utils_1.generateNames)(entityName);
        // Parse inputs and outputs
        const inputs = parseProperties(options.inputs);
        const outputs = parseProperties(options.outputs);
        // Calculate paths
        const featureBasePath = (0, utils_1.getFeaturePath)(domainName, featureName);
        const uiPath = `${featureBasePath}/ui`;
        // Check if feature exists
        if (!tree.exists(`${featureBasePath}/data-access/index.ts`)) {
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
        const templateSource = (0, schematics_1.apply)((0, schematics_1.url)('./files'), [
            (0, schematics_1.template)(templateContext),
            (0, schematics_1.renameTemplateFiles)(),
            (0, schematics_1.move)(uiPath),
        ]);
        // Update barrel file
        const updateBarrel = (tree) => {
            const barrelPath = `${uiPath}/index.ts`;
            if (tree.exists(barrelPath)) {
                const content = tree.read(barrelPath).toString('utf-8');
                const exportStatement = `export { ${feature.classify}${component.classify}Component } from './${feature.dasherize}-${component.dasherize}.component';`;
                if (!content.includes(exportStatement)) {
                    tree.overwrite(barrelPath, content + '\n' + exportStatement + '\n');
                }
            }
            return tree;
        };
        return (0, schematics_1.chain)([
            (0, schematics_1.mergeWith)(templateSource, schematics_1.MergeStrategy.Overwrite),
            updateBarrel,
        ]);
    };
}
