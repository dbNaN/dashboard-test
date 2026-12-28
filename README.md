# Design pattern della dashboard

## Facade

[`DashboardFacade`](src/app/dashboard/dashboard.facade.ts) coordina il caricamento del negozio e dei prodotti. Lista e grafico leggono gli stessi dati dalla Facade, quindi al cambio di pagina basta una sola richiesta. Dopo la creazione o l'eliminazione di un prodotto, la Facade ricarica la prima pagina.

## Adapter

[`StoreService`](src/app/products/store.service.ts) implementa il contratto [`ProductsDataSource`](src/app/products/products-data-source.ts) e delega le conversioni a [`ProductAdapter`](src/app/products/product.adapter.ts).

In lettura, l'Adapter estrae i campi da `{ id, data }` così i componenti possono usare `product.title` anziché `product.data.title`. Converte inoltre la risposta paginata da `{ list, length }` a `{ items, total }`.

In creazione, trasforma la singola recensione inserita nel modulo nell'array `reviews` richiesto dall'API.
