import { delegate } from './dom.js';

export function setupDnD({ lanes, onReorder }) {
    let srcEl = null;
    let placeholder = document.createElement('div');
    placeholder.className = 'placeholder';

    // Drag start
    delegate(document, '.card', 'dragstart', (card, e) => {
        srcEl = card;
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', card.dataset.id);
    });

    // Drag end
    delegate(document, '.card', 'dragend', (card) => {
        card.classList.remove('dragging');
        placeholder.remove();
        srcEl = null;
    });

    // Lane enter/over
    const laneEls = Object.values(lanes());
    laneEls.forEach(lane => {
        lane.addEventListener('dragover', (e) => {
            e.preventDefault();
            const afterEl = getDragAfterElement(lane, e.clientY);
            if (!lane.contains(placeholder)) lane.appendChild(placeholder);
            if (afterEl == null) {
                lane.appendChild(placeholder);
            } else {
                lane.insertBefore(placeholder, afterEl);
            }
        });

        lane.addEventListener('drop', (e) => {
            e.preventDefault();
            if (!srcEl) return;
            lane.insertBefore(srcEl, placeholder);
            const col = lane.id.replace('lane-', '');
            const orderedIds = [...lane.querySelectorAll('.card')].map(li => li.dataset.id);
            onReorder(col, orderedIds);
            placeholder.remove();
        });
    });

    // Highlight column on dragenter/leave
    document.querySelectorAll('.column').forEach(col => {
        col.addEventListener('dragenter', () => col.classList.add('drop-target'));
        col.addEventListener('dragleave', (e) => {
            if (!col.contains(e.relatedTarget)) col.classList.remove('drop-target');
        });
        col.addEventListener('drop', () => col.classList.remove('drop-target'));
    });

    function getDragAfterElement(container, y) {
        const elements = [...container.querySelectorAll('.card:not(.dragging)')];
        return elements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
}
