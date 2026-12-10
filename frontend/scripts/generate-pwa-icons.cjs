const sharp = require("sharp");
const path = require("node:path");
const fs = require("node:fs/promises");

const outputDirectory = path.resolve(
    __dirname,
    "../public/icons"
);

const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     width="512"
     height="512"
     viewBox="0 0 512 512">

    <rect width="512" height="512" fill="#0f172a"/>

    <rect x="96" y="116"
          width="320" height="280"
          rx="24"
          fill="#1e293b"
          stroke="#38bdf8"
          stroke-width="12"/>

    <path d="M96 180 H416"
          stroke="#38bdf8"
          stroke-width="10"/>

    <circle cx="125" cy="148" r="7" fill="#ef4444"/>
    <circle cx="150" cy="148" r="7" fill="#f59e0b"/>
    <circle cx="175" cy="148" r="7" fill="#22c55e"/>

    <path d="M200 225 L150 270 L200 315"
          stroke="#38bdf8"
          stroke-width="14"
          stroke-linecap="round"
          stroke-linejoin="round"
          fill="none"/>

    <path d="M312 225 L362 270 L312 315"
          stroke="#38bdf8"
          stroke-width="14"
          stroke-linecap="round"
          stroke-linejoin="round"
          fill="none"/>

    <path d="M280 215 L232 325"
          stroke="#ffffff"
          stroke-width="12"
          stroke-linecap="round"/>
</svg>
`;

const generateIcons = async () => {
    await fs.mkdir(outputDirectory, {
        recursive: true
    });

    for (const size of [192, 512]) {
        const outputPath = path.join(
            outputDirectory,
            `icon-${size}.png`
        );

        await sharp(Buffer.from(svg))
            .resize(size, size)
            .png()
            .toFile(outputPath);

        console.log(`Generated: ${outputPath}`);
    }
};

generateIcons().catch((error) => {
    console.error("Icon generation failed:", error);
    process.exitCode = 1;
});