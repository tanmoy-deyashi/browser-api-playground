import StoragePlayground from "../../components/StoragePlayground.jsx";

export default function LocalStoragePage() {
    return (
        <StoragePlayground
            type="local"
            title="Local Storage Playground"
            description="Explore persistent, origin-based browser key-value storage."
        />
    );
}