import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import AccessTimeOutlined from "@mui/icons-material/AccessTimeOutlined";
import CookieOutlined from "@mui/icons-material/CookieOutlined";
import DnsOutlined from "@mui/icons-material/DnsOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import InstallDesktopOutlined from "@mui/icons-material/InstallDesktopOutlined";
import MemoryOutlined from "@mui/icons-material/MemoryOutlined";
import LayersOutlined from "@mui/icons-material/LayersOutlined";
import SyncOutlined from "@mui/icons-material/SyncOutlined";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import UpdateOutlined from "@mui/icons-material/UpdateOutlined";
import NotificationsOutlined from "@mui/icons-material/NotificationsOutlined";
import SendOutlined from "@mui/icons-material/SendOutlined";
import SmartToyOutlined from "@mui/icons-material/SmartToyOutlined";
import WebOutlined from "@mui/icons-material/WebOutlined";
import SpeedOutlined from "@mui/icons-material/SpeedOutlined";
import PaymentOutlined from "@mui/icons-material/PaymentOutlined";
import AssessmentOutlined from "@mui/icons-material/AssessmentOutlined";
import SecurityOutlined from "@mui/icons-material/SecurityOutlined";
import ExtensionOutlined from "@mui/icons-material/ExtensionOutlined";
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import LoginOutlined from "@mui/icons-material/LoginOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SettingsApplicationsOutlinedIcon from "@mui/icons-material/SettingsApplicationsOutlined";
import SyncOutlinedIcon from "@mui/icons-material/SyncOutlined";
import CloudDownloadOutlinedIcon from "@mui/icons-material/CloudDownloadOutlined";
import UpdateOutlinedIcon from "@mui/icons-material/UpdateOutlined";

export const navigation = [
    {
        title: "Overview",
        items: [
            {
                name: "Dashboard",
                path: "/",
                icon: DashboardOutlined,
                description: "Browser capabilities and application overview.",
            },
        ],
    },
    {
        title: "Storage",
        items: [
            {
                name: "Local Storage",
                path: "/local-storage",
                icon: StorageOutlined,
                description: "Persistent browser key-value storage.",
            },
            {
                name: "Session Storage",
                path: "/session-storage",
                icon: AccessTimeOutlined,
                description: "Temporary tab-specific browser storage.",
            },
            {
                name: "Cookies",
                path: "/cookies",
                icon: CookieOutlined,
                description: "Cookies, sessions and authentication.",
            },
            {
                name: "IndexedDB",
                path: "/indexed-db",
                icon: DnsOutlined,
                description: "Structured client-side database.",
            },
            {
                name: "Storage Monitor",
                path: "/storage-monitor",
                icon: AssessmentOutlined,
                description: "Browser storage usage and quota.",
            },
            {
                name: "Storage Buckets",
                path: "/storage-buckets",
                icon: FolderOutlined,
                description: "Independently managed storage buckets.",
            },
            {
                name: "Extension Storage",
                path: "/extension-storage",
                icon: ExtensionOutlined,
                description: "Storage APIs for browser extensions.",
            },
        ],
    },
    {
        title: "Authentication & Sessions",
        items: [
            {
                name: "HttpOnly Cookies",
                path: "/http-only-cookies",
                icon: LockOutlined,
                description:
                    "Server-side cookies and JavaScript access restrictions.",
            },
            {
                name: "Cookie Authentication",
                path: "/authentication",
                icon: LoginOutlined,
                description:
                    "Login, logout and server-side session authentication.",
            },
        ],
    },
    {
        title: "PWA & Caching",
        items: [
            {
                name: "Manifest",
                path: "/manifest",
                icon: DescriptionOutlinedIcon,
                description: "Progressive Web App configuration.",
            },
            {
                name: "Service Workers",
                path: "/service-workers",
                icon: SettingsApplicationsOutlinedIcon,
                description: "Background scripts and offline support.",
            },
            {
                name: "Cache Storage",
                path: "/cache-storage",
                icon: LayersOutlined,
                description: "Cache network requests and responses.",
            },
            {
                name: "Background Sync",
                path: "/background-sync",
                icon: SyncOutlinedIcon,
                description: "Queue offline requests and synchronize data."
            },
            {
                name: "Background Fetch",
                path: "/background-fetch",
                icon: CloudDownloadOutlinedIcon,
                description: "Manage browser-controlled background downloads."
            },
            {
                name: "Periodic Sync",
                path: "/periodic-sync",
                icon: UpdateOutlinedIcon,
                description: "Refresh application data periodically."
            }
        ],
    },
    {
        title: "Communication",
        items: [
            {
                name: "Notifications",
                path: "/notifications",
                icon: NotificationsOutlined,
                description: "Native browser notifications.",
            },
            {
                name: "Push Messaging",
                path: "/push-messaging",
                icon: SendOutlined,
                description: "Server-generated push messages.",
            },
            {
                name: "WebMCP",
                path: "/web-mcp",
                icon: SmartToyOutlined,
                description: "Expose website tools to compatible AI agents.",
            },
            {
                name: "Frames",
                path: "/frames",
                icon: WebOutlined,
                description: "Iframe communication and isolation.",
            },
        ],
    },
    {
        title: "Performance",
        items: [
            {
                name: "Back/Forward Cache",
                path: "/back-forward-cache",
                icon: SpeedOutlined,
                description: "Page restoration and navigation performance.",
            },
            {
                name: "Speculative Loads",
                path: "/speculative-loads",
                icon: SpeedOutlined,
                description: "Prefetching and prerendering pages.",
            },
        ],
    },
    {
        title: "Advanced & Security",
        items: [
            {
                name: "Payment Handler",
                path: "/payment-handler",
                icon: PaymentOutlined,
                description: "Browser-based payment handling.",
            },
            {
                name: "Reporting API",
                path: "/reporting",
                icon: AssessmentOutlined,
                description: "Browser-generated diagnostic reports.",
            },
            {
                name: "Private State Tokens",
                path: "/private-state-tokens",
                icon: SecurityOutlined,
                description: "Privacy-preserving trust verification.",
            },
            {
                name: "Bounce Tracking",
                path: "/bounce-tracking",
                icon: SecurityOutlined,
                description: "Browser tracking mitigation.",
            },
            {
                name: "Device Bound Sessions",
                path: "/device-bound-sessions",
                icon: SecurityOutlined,
                description: "Device-bound session protection.",
            },
            {
                name: "Ads",
                path: "/ads",
                icon: CampaignOutlined,
                description: "Browser advertising diagnostics.",
            },
        ],
    },
];

export const navigationItems = navigation.flatMap(
    (group) => group.items
);