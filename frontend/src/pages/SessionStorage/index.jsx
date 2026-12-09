import StoragePlayground from "../../components/StoragePlayground.jsx";

export default function SessionStoragePage() {
    return (
        <StoragePlayground
            type="session"
            title="Session Storage Playground"
            description="Explore temporary, tab-specific browser key-value storage."
        />
    );
}