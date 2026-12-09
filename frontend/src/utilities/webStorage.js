export const STORAGE_PREFIX = "playground:storage:";

const getStorage = (type) => {
    switch (type) {
        case "local":
            return window.localStorage;

        case "session":
            return window.sessionStorage;

        default:
            throw new Error(`Invalid storage type: ${type}`);
    }
};

export const getStorageItems = (type) => {
    const storage = getStorage(type);
    const items = [];

    for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);

        if (key?.startsWith(STORAGE_PREFIX)) {
            items.push({
                key: key.slice(STORAGE_PREFIX.length),
                value: storage.getItem(key),
            });
        }
    }

    return items.sort((a, b) => a.key.localeCompare(b.key));
};

export const setStorageItem = (type, key, value) => {
    const storage = getStorage(type);

    storage.setItem(
        `${STORAGE_PREFIX}${key}`,
        String(value)
    );
};

export const getStorageItem = (type, key) => {
    const storage = getStorage(type);

    return storage.getItem(`${STORAGE_PREFIX}${key}`);
};

export const removeStorageItem = (type, key) => {
    const storage = getStorage(type);

    storage.removeItem(`${STORAGE_PREFIX}${key}`);
};

export const clearStorageItems = (type) => {
    const storage = getStorage(type);
    const items = getStorageItems(type);

    items.forEach(({ key }) => {
        storage.removeItem(`${STORAGE_PREFIX}${key}`);
    });
};

export const getStorageSize = (items) => {
    const encoder = new TextEncoder();

    return items.reduce((total, item) => {
        const keySize = encoder.encode(
            `${STORAGE_PREFIX}${item.key}`
        ).length;

        const valueSize = encoder.encode(
            item.value ?? ""
        ).length;

        return total + keySize + valueSize;
    }, 0);
};