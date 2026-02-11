/**
 * Route Schema Interface
 */
export interface RouteSchema {
    /** The domain/module name (e.g., 'library') */
    domain: string;
    /** The feature name (e.g., 'books') */
    feature: string;
    /** The route path (e.g., ':id', 'new', 'edit/:id') */
    path: string;
    /** The component name for this route */
    component?: string;
    /** Lazy load the route component */
    lazy?: boolean;
    /** Generate as a smart/container component */
    container?: boolean;
    /** The project name */
    project?: string;
    /** Skip test files */
    skipTests?: boolean;
}
