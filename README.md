# MyApp

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Design pattern della dashboard

- [Facade](https://refactoring.guru/design-patterns/facade): `src/app/dashboard/dashboard.facade.ts` espone alla UI i dati del catalogo tramite Signals e gestisce letture, scritture, aggiornamento della pagina, caricamento ed errori. I componenti non conoscono la sorgente dati.
- [Adapter](https://refactoring.guru/design-patterns/adapter): `StoreService` implementa `ProductsDataSource` usando il client generico `ApiService`. Delega le conversioni a `src/app/products/product.adapter.ts`, così la Facade e i componenti non dipendono dai DTO del backend.
  - **Lettura:** `ProductAdapter.toPage` trasforma `{ list, length }` in `{ items, total }`. Per ogni `ProductDto`, `toProduct` porta i campi di `data` al livello di `id` e normalizza dipendente, descrizione e recensioni mancanti rispettivamente in `null`, `''` e `[]`.
  - **Creazione:** il form produce un `NewProduct` con una sola `review`. `toCreatePayload` costruisce il corpo della POST senza `id` né contenitore `data` e converte la recensione in `reviews: [review]`.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
