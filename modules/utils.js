export const uid = () =>
    Math.random().toString(36).slice(2, 6) + Date.now().toString(36).slice(-6);

export const cloneDeep = (v) => JSON.parse(JSON.stringify(v));

export const sortBy = (arr, keys) => {
    return [...arr].sort((a, b) => {
        for (const k of keys) {
            const av = a[k], bv = b[k];
            if (av < bv) return -1;
            if (av > bv) return 1;
        }
        return 0;
    });
};
