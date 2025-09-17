import { el, qs, qsa, clear } from './dom.js';

export class Board {
    constructor(store) {
        this.store = store;
        this.template = document.getElementById('card-template');
        this.dialog = document.getElementById('card-dialog');
        this.form = document.getElementById('card-form');
        this.titleInput = document.getElementById('card-title');
        this.descInput = document.getElementById('card-desc');

        this.editingId = null;
        this._wireDialog();
    }

    /**
     * 
     * @param {lane-todo | lane-inprogress | lane-done} col 
     * @returns the complete list container (<ul>) with all card items
     */
    laneEl(col) {
        return document.getElementById(`lane-${col}`);
    }

    /**
     * 
     * @param {lane-todo | lane-inprogress | lane-done} col 
     * @returns next order number for new entry to specific column
     */

    nextOrder(col) {
        const items = this.store.itemsByCol(col);
        return items.length ? Math.max(...items.map(i => i.order)) + 1 : 0;
    }

    /**
        * Renders all tasks into their respective lanes (todo, inprogress, done).
        * 
        * Clears each column (<ul>) first, then re-populates it with the card
        * elements created from the store data using `_renderCard()`.
        *
        * @param {Object} [opts={}] - Optional rendering options.
        * @param {boolean} [opts.smooth] - If true, applies smooth transition effects when rendering cards.
        */
    render(opts = {}) {
        const cols = ['todo', 'inprogress', 'done'];
        cols.forEach(col => {
            const lane = this.laneEl(col);
            clear(lane);
            this.store.itemsByCol(col).forEach(item => lane.appendChild(this._renderCard(item, opts)));
        });
    }

    /**
  * Creates a draggable card list item (<li>) element from the given item data.
  *
  * @param {Object} item - The card data.
  * @param {string} item.id - Unique identifier for the card.
  * @param {string} item.title - Title text for the card.
  * @param {string} item.desc - Description text for the card.
  * @param {string} item.col - Column/lane where the card belongs.
  * @param {number} item.order - Position/order of the card in the list.
  * @returns {HTMLElement} The constructed <li> card element.
  */
    _renderCard(item, { smooth } = {}) {
        const node = this.template.content.firstElementChild.cloneNode(true);
        node.dataset.id = item.id;
        node.querySelector('.card-title').textContent = item.title;
        const descEl = node.querySelector('.card-desc');
        descEl.textContent = item.desc || '';
        descEl.style.display = item.desc ? 'block' : 'none';

        // Optional simple fade-in when reordering
        if (smooth) {
            node.style.transition = 'transform .12s ease, background .2s ease, opacity .15s ease';
        }
        return node;
    }

    _wireDialog() {
        this.form.addEventListener('close', (e) => e.preventDefault()); // prevent
        this.form.addEventListener('submit', (e) => e.preventDefault());

        // When the dialog closes, clear the editing state.
        this.dialog.addEventListener('close', () => {
            this.editingId = null;
        });

        // Let the form submit normally (method="dialog" will close it).
        // Decide what to do based on which button was pressed.
        this.form.addEventListener('submit', (e) => {
            const action = e.submitter?.value; // "save" or "cancel"

            if (action === 'save') {
                if (!this.editingId) return;

                const title = this.titleInput.value.trim();
                if (!title) {
                    // If title is empty, keep dialog open and show native validation.
                    e.preventDefault();
                    this.titleInput.reportValidity?.();
                    return;
                }

                this.store.update(this.editingId, {
                    title,
                    desc: this.descInput.value.trim()
                });
                this.render();
                this.dialog.close()
                // No preventDefault — dialog will close automatically after submit.
            } else {
                // action is "cancel" (or undefined). Do nothing; dialog will close.
                this.dialog.close()
            }
        });
    }


    openEdit(id) {
        const item = this.store.get(id);
        if (!item) return;
        this.editingId = id;
        this.titleInput.value = item.title;
        this.descInput.value = item.desc || '';
        this.dialog.showModal();
    }
}
