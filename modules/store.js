/**
 * @file modules/store.js
 * @description Provides a lightweight client-side data store for the Kanban board.
 * 
 * The Store class manages task items across columns (todo, inprogress, done),
 * handling CRUD operations (create, read, update, delete) and automatically
 * persisting state to localStorage. Data is cloned for immutability and
 * consistently sorted within each column by order and title.
 *
 * Exports:
 * - Store: Class for managing Kanban board state.
 *
 * Dependencies:
 * - cloneDeep (utils.js): Ensures deep copies of objects when updating/adding state.
 * - sortBy (utils.js): Orders tasks within a column by order index and title.
 *
 * Usage:
 * ```js
 * const store = new Store('kanban-state', { items: [] });
 * store.add({ id: '1', title: 'Sample', desc: '...', col: 'todo', order: 0 });
 * const tasks = store.itemsByCol('todo');
 * ```
 */


import { cloneDeep, sortBy } from './utils.js';

export class Store {
    constructor(key, defaultState) {
        this.key = key;
        const saved = localStorage.getItem(key);
        this.state = saved ? JSON.parse(saved) : defaultState;
        this.persist();
    }

    persist() { localStorage.setItem(this.key, JSON.stringify(this.state)); }

    itemsByCol(col) {
        return sortBy(this.state.items.filter(i => i.col === col), ['order', 'title']);
    }

    add(item) {
        this.state.items.push(cloneDeep(item));
        this.persist();
    }

    remove(id) {
        this.state.items = this.state.items.filter(i => i.id !== id);
        this.persist();
    }

    update(id, patch) {
        const i = this.state.items.findIndex(x => x.id === id);
        if (i >= 0) {
            this.state.items[i] = { ...this.state.items[i], ...cloneDeep(patch) };
            this.persist();
        }
    }

    get(id) { return this.state.items.find(i => i.id === id); }
}
