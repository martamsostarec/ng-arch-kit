/**
 * UI Component Schema Interface
 */
export interface UiSchema {
    /** The domain/module name (e.g., 'library') */
    domain: string;
    /** The feature name (e.g., 'books') */
    feature: string;
    /** The component name (e.g., 'book-card') */
    name: string;
    /** The entity type the component works with */
    entity?: string;
    /** Comma-separated list of input properties */
    inputs?: string;
    /** Comma-separated list of output events */
    outputs?: string;
    /** The project name */
    project?: string;
    /** Skip test files */
    skipTests?: boolean;
}
