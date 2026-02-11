# Example Angular App with ng-arch-kit

This directory contains example files showing how a generated feature looks
after running `ng g ng-arch-kit:feature library books --withFacade --withUi list,filters`.

## Directory Structure

```
src/app/
  app.config.ts
  app.routes.ts
  app.component.ts
  features/
    library/
      books/
        feature/
          books.routes.ts
          books-page.container.ts
          books-detail.container.ts
          books-shell.component.ts
          index.ts
        data-access/
          +state/
            books.store.ts
            books.facade.ts
          books.api.ts
          books.models.ts
          index.ts
        ui/
          books-list.component.ts
          books-filters.component.ts
          index.ts
        util/
          books.query.ts
          index.ts
```

## Usage

To use this example:

1. Create a new Angular CLI application
2. Install dependencies: `npm install @ngrx/signals`
3. Install ng-arch-kit: `npm install ng-arch-kit --save-dev`
4. Generate the feature: `ng g ng-arch-kit:feature library books --withFacade --withUi list,filters`
5. Navigate to `/books` to see the feature in action

## Architectural Boundaries

The architecture enforces the following import rules:

| Layer       | Can Import From              |
|-------------|------------------------------|
| feature     | data-access, ui, util        |
| data-access | util                         |
| ui          | util                         |
| util        | (external libs only)         |

No cross-feature imports are allowed. Features communicate through shared services or events.
