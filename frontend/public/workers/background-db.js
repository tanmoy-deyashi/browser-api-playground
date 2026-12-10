(function (global) {
    const DB_NAME = "BackgroundServicesDB";
    const DB_VERSION = 1;

    let dbPromise;

    const open = () => {
        if (dbPromise) return dbPromise;

        dbPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(
                DB_NAME,
                DB_VERSION
            );

            request.onupgradeneeded = () => {
                const db = request.result;

                for (const name of [
                    "queue",
                    "downloads",
                    "logs"
                ]) {
                    if (!db.objectStoreNames.contains(name)) {
                        db.createObjectStore(name, {
                            keyPath: "id"
                        });
                    }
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
                    "Background database upgrade blocked."
                );
            };
        }).catch((error) => {
            dbPromise = null;
            throw error;
        });

        return dbPromise;
    };

    const execute = async (storeName, mode, operation) => {
        const db = await open();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(
                storeName,
                mode
            );

            const store = transaction.objectStore(
                storeName
            );

            let request;

            transaction.oncomplete = () => {
                resolve(request.result);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ||
                    new Error("Transaction aborted.")
                );
            };

            try {
                request = operation(store);
            } catch (error) {
                transaction.abort();
                reject(error);
            }
        });
    };

    global.BackgroundDB = {
        put: (store, data) => execute(
            store,
            "readwrite",
            (objectStore) => objectStore.put(data)
        ),

        get: (store, id) => execute(
            store,
            "readonly",
            (objectStore) => objectStore.get(id)
        ),

        getAll: (store) => execute(
            store,
            "readonly",
            (objectStore) => objectStore.getAll()
        ),

        remove: (store, id) => execute(
            store,
            "readwrite",
            (objectStore) => objectStore.delete(id)
        ),

        clear: (store) => execute(
            store,
            "readwrite",
            (objectStore) => objectStore.clear()
        )
    };
})(globalThis);