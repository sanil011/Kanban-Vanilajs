import { Store } from './modules/store.js';
import { Board } from './modules/board.js';
import { setupDnD } from './modules/dnd.js';
import { el, on, delegate } from './modules/dom.js';
import { uid } from './modules/utils.js';

const store = new Store('kanban.v1', {
    columns: ['todo', 'inprogress', 'done'],
    items: [] // {id, title, desc, col, order}
});

const board = new Board(store);

function addTask(title, col = 'todo') {
    const id = uid();
    const order = board.nextOrder(col);
    store.add({ id, title: title.trim(), desc: '', col, order });
    board.render();
}

// Header form
on('#new-task-form', 'submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('new-task-input');
    if (input.value.trim()) addTask(input.value);
    input.value = '';
    input.focus();
});

// “+ Add” in each column
delegate(document, '.add-in-col', 'click', (btn) => {
    const col = btn.dataset.target;
    const title = prompt('Task title:');
    if (title && title.trim()) addTask(title, col);
});

// Edit / Delete handlers
delegate(document, '.card .edit', 'click', (btn) => {
    const li = btn.closest('.card');
    board.openEdit(li.dataset.id);
});

delegate(document, '.card .delete', 'click', (btn) => {
    console.log("sanil",btn)
    const li = btn.closest('.card');
    if (confirm('Delete this card?')) {
        store.remove(li.dataset.id);
        board.render();
    }
});

// Keyboard “Enter” to edit
delegate(document, '.card .card-main', 'keydown', (elMain, e) => {
    if (e.key === 'Enter') {
        const li = elMain.closest('.card');
        board.openEdit(li.dataset.id);
    }
});

// DnD
setupDnD({
    getCardEl: (id) => document.querySelector(`.card[data-id="${id}"]`),
    lanes: () => ({
        todo: document.getElementById('lane-todo'),
        inprogress: document.getElementById('lane-inprogress'),
        done: document.getElementById('lane-done')
    }),
    onReorder: (col, orderedIds) => {
        orderedIds.forEach((id, idx) => store.update(id, { order: idx, col }));
        board.render({ smooth: true });
    }
});

// Initial render (with seed if empty)
if (store.state.items.length === 0) {
    addTask('Set up project');
    addTask('Design card component', 'inprogress');
    addTask('Ship v1', 'done');
    console.log("sanil")
} else {
    board.render();
}

