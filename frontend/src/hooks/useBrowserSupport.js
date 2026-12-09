import { useState } from "react";
import { getBrowserSupport } from "../utilities/browserSupport";

export default function useBrowserSupport() {
    const [browserSupport] = useState(getBrowserSupport);

    return browserSupport;
}