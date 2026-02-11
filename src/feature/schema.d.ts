/**
 * Feature Schema Interface
 */
export interface FeatureSchema {
    /** The domain/module name (e.g., 'library') */
    domain: string;
    /** The feature name (e.g., 'books') */
    name: string;
    /** The entity name (e.g., 'Book') */
    entity?: string;
    /** The route path */
    route?: string;
    /** Generate a facade layer */
    withFacade?: boolean;
    /** Comma-separated list of UI components */
    withUi?: string;
    /** Generate CRUD operations */
    crud?: boolean;
    /** The project name */
    project?: string;
    /** Skip test files */
    skipTests?: boolean;
}
