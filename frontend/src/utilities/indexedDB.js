const DB_NAME = "BrowserPlaygroundDB";
const DB_VERSION = 1;
const STORE_NAME = "users";

let dbPromise = null;

export const openDatabase = () => {
    if (!("indexedDB" in window)) {
        return Promise.reject(
            new Error("IndexedDB is not supported.")
        );
    }

    if (dbPromise) {
        return dbPromise;
    }

    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(
            DB_NAME,
            DB_VERSION
        );

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(
                    STORE_NAME,
                    {
                        keyPath: "id",
                        autoIncrement: true,
                    }
                );

                store.createIndex("name", "name", {
                    unique: false,
                });

                store.createIndex("email", "email", {
                    unique: true,
                });
            }
        };

        request.onsuccess = () => {
            const db = request.result;

            db.onversionchange = () => {
                db.close();
                dbPromise = null;
            };

            db.onclose = () => {
                dbPromise = null;
            };

            resolve(db);
        };

        request.onerror = () => {
            reject(request.error);
        };

        request.onblocked = () => {
            console.warn(
                "Database upgrade blocked. Close other tabs."
            );
        };
    }).catch((error) => {
        dbPromise = null;
        throw error;
    });

    return dbPromise;
};

const executeTransaction = async (
    mode,
    operation
) => {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            STORE_NAME,
            mode
        );

        const store = transaction.objectStore(
            STORE_NAME
        );

        let result;

        transaction.oncomplete = () => {
            resolve(result);
        };

        transaction.onerror = () => {
            reject(
                transaction.error ||
                new Error("Transaction failed.")
            );
        };

        transaction.onabort = () => {
            reject(
                transaction.error ||
                new Error("Transaction aborted.")
            );
        };

        try {
            const request = operation(store);

            request.onsuccess = () => {
                result = request.result;
            };

            request.onerror = () => {
                reject(request.error);
            };
        } catch (error) {
            transaction.abort();
            reject(error);
        }
    });
};

export const addUser = (user) =>
    executeTransaction("readwrite", (store) =>
        store.add({
            ...user,
            createdAt: new Date().toISOString(),
        })
    );

export const getUsers = () =>
    executeTransaction("readonly", (store) =>
        store.getAll()
    );

export const getUser = (id) =>
    executeTransaction("readonly", (store) =>
        store.get(Number(id))
    );

export const getUserByEmail = (email) =>
    executeTransaction("readonly", (store) =>
        store.index("email").get(email)
    );

export const updateUser = (user) =>
    executeTransaction("readwrite", (store) =>
        store.put({
            ...user,
            updatedAt: new Date().toISOString(),
        })
    );

export const deleteUser = (id) =>
    executeTransaction("readwrite", (store) =>
        store.delete(Number(id))
    );

export const clearUsers = () =>
    executeTransaction("readwrite", (store) =>
        store.clear()
    );

export const countUsers = () =>
    executeTransaction("readonly", (store) =>
        store.count()
    );