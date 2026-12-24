import type { Product } from '../../src/app/core/models/product';
import { environment } from '../../src/environments/environments';

const apiPath = new URL(environment.apiUrl).pathname.replace(/\/$/, '');
const storePath = `${apiPath}/stores/${environment.storeId}`;
const productsPath = `${storePath}/products`;

function product(id: number, title: string): Product {
  return {
    id: String(id),
    data: { title, price: 10, category: 'Dolci', description: 'Torta dolce' },
  };
}

describe('Dashboard', () => {
  let rejectNextPage: boolean;

  beforeEach(() => {
    let catalog = [
      product(1, 'Torta'),
      ...Array.from({ length: 10 }, (_, i) => product(i + 2, `Prodotto ${i + 2}`)),
    ];
    rejectNextPage = false;

    cy.intercept(
      { method: 'GET', pathname: storePath },
      {
        name: 'Dolci petra',
        category: 'Dolceria',
        employees: ['Aldo'],
      },
    ).as('store');
    cy.intercept({ method: 'GET', pathname: productsPath }, (request) => {
      if (rejectNextPage) {
        rejectNextPage = false;
        request.reply({ statusCode: 500, body: {} });
        return;
      }
      const page = Number(request.query['page']);
      const size = Number(request.query['elements']);
      const start = (page - 1) * size;
      request.reply({ list: catalog.slice(start, start + size), length: catalog.length });
    }).as('products');
    cy.intercept({ method: 'POST', pathname: productsPath }, (request) => {
      catalog = [{ id: 'new', data: request.body }, ...catalog];
      request.reply({ statusCode: 201, headers: { 'content-type': 'text/plain' }, body: 'new' });
    }).as('create');
    cy.intercept({ method: 'DELETE', pathname: `${productsPath}/*` }, (request) => {
      const id = new URL(request.url).pathname.split('/').pop();
      catalog = catalog.filter((item) => item.id !== id);
      request.reply({ statusCode: 204 });
    }).as('delete');

    cy.visit('/');
    cy.wait('@store');
    cy.wait('@products');
  });

  it('naviga dalla dashboard al dettaglio di un prodotto e pagina successiva', () => {
    cy.location('pathname').should('eq', '/dashboard');
    cy.contains('h1', 'Catalogo prodotti · Dolci petra');
    cy.contains('.product-title', 'Torta').click();
    cy.get('dialog[open]').should('contain.text', 'Torta dolce');
    cy.get('dialog[open] button[aria-label="Chiudi"]').click();
    cy.get('dialog[open]').should('not.exist');

    cy.contains('button', 'Avanti').click();
    cy.wait('@products').its('request.query').should('include', { page: '2', elements: '10' });
    cy.contains('nav', 'Pagina 2 di 2');
    cy.contains('.product-title', 'Prodotto 11').should('be.visible');
    cy.contains('button', 'Avanti').should('be.disabled');
  });

  it('tiene la pagina precedente visibile quando una richiesta fallisce', () => {
    rejectNextPage = true;
    cy.contains('button', 'Avanti').click();
    cy.wait('@products').its('response.statusCode').should('eq', 500);

    cy.contains('Si è verificato un errore').should('be.visible');
    cy.contains('nav', 'Pagina 1 di 2');
    cy.contains('.product-title', 'Torta').should('be.visible');
    cy.contains('button', 'Avanti').should('be.enabled');
  });

  it('valida il form e ricarica la lista dopo aver creato il prodotto', () => {
    cy.contains('button', 'Aggiungi prodotto').click();
    cy.get('dialog[open]').within(() => {
      cy.get('.field-error').should('not.exist');
      cy.contains('label', 'Titolo').find('input').focus().blur();
      cy.contains('.field-error', 'Inserisci il titolo').should('be.visible');
      cy.get('.field-error').should('have.length', 1);

      cy.contains('button', 'Salva prodotto').click();
      cy.get('.field-error').should('have.length', 6);
      cy.focused().should('have.attr', 'aria-describedby', 'add-product-title-error');
      cy.contains('label', 'Titolo').find('input').type('Polenta');
      cy.contains('label', 'Descrizione').find('textarea').type('polenta di patate');
      cy.contains('label', 'Prezzo').find('input').type('2.5');
      cy.contains('label', 'Categoria').find('input').type('Polente');
      cy.contains('label', 'Dipendente').find('select').select('Aldo');
      cy.contains('label', 'Recensione').find('textarea').type('Buona ma non ottima');
      cy.contains('button', 'Salva prodotto').click();
    });
    cy.wait('@create')
      .its('request.body')
      .should('deep.include', {
        title: 'Polenta',
        price: 2.5,
        reviews: ['Buona ma non ottima'],
      });
    cy.wait('@products');
    cy.get('dialog[open]').should('not.exist');
    cy.contains('.product-title', 'Polenta').should('be.visible');
  });

  it('rimuove solo dopo la conferma e fa il refresh della lista dei prodotti', () => {
    cy.get('button[aria-label="Elimina Torta"]').click();
    cy.get('dialog[open]').contains('button', 'Annulla').click();
    cy.contains('.product-title', 'Torta').should('be.visible');

    cy.get('button[aria-label="Elimina Torta"]').click();
    cy.get('dialog[open]').contains('button', 'Elimina prodotto').click();
    cy.wait('@delete').its('request.url').should('include', `${productsPath}/1`);
    cy.wait('@products');
    cy.get('dialog[open]').should('not.exist');
    cy.contains('.product-title', 'Torta').should('not.exist');
    cy.contains('nav', 'Pagina 1 di 1');
  });

  it('mostra lo stato vuoto quando non ci sono prodotti', () => {
    cy.intercept({ method: 'GET', pathname: productsPath }, { body: { list: [], length: 0 } }).as(
      'emptyProducts',
    );

    cy.visit('/');
    cy.wait('@emptyProducts');

    cy.contains('Il catalogo è vuoto.').should('be.visible');
    cy.get('.product-title').should('not.exist');
    cy.contains('button', 'Indietro').should('be.disabled');
    cy.contains('button', 'Avanti').should('be.disabled');
  });
});
