export const qs = (sel, el = document) => el.querySelector(sel);
export const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
export const el = (tag, props = {}, ...children) => {
    const n = Object.assign(document.createElement(tag), props);
    children.flat().forEach(c => n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
};
export const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };

export function on(target, type, handler, options) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el.addEventListener(type, handler, options);
    return () => el.removeEventListener(type, handler, options);
}

// Event delegation utility
export function delegate(root, selector, type, fn) {
    root.addEventListener(type, (e) => {
        const candidate = e.target.closest(selector);
        if (candidate && root.contains(candidate)) fn(candidate, e);
    });
}
