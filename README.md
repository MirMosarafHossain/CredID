# CredID — VS Code Project

A lightweight, browser-based Smart Digital Career ID card builder.

## Run in VS Code (Windows)

1. Extract `CredID_VSCode.zip`.
2. Open the extracted `CredID_VSCode` folder in VS Code.
3. Install the **Live Server** extension (Ritwick Dey), if you do not already have it.
4. Right-click `index.html` → **Open with Live Server**.
5. Your browser will open the app. You can also open `index.html` directly, but Live Server is recommended.

No Node.js, Python, npm install, or build command is required.

## Project structure

```text
CredID_VSCode/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── assets/
└── README.md
```

## Features

- Live editable profile and 3D flip ID card.
- QR code generation from the profile URL.
- Connected account management.
- Certificate add/remove management.
- Public scan-preview page.
- Downloadable vCard contact file.
- Browser-local saving of profile, accounts, certificates, and uploaded photo.

## Important notes

- Data is saved in the current browser using `localStorage`; it is not uploaded to a server and will not automatically appear on another device/browser.
- The QR code points to the URL entered in **QR Profile URL**. A QR code does not publish this local preview to the internet. For recruiters to scan it from another device, deploy the site to a public HTTPS host and use that deployed profile URL.
- Tailwind CSS, Google Fonts, and QRCode.js are loaded from CDNs, so an internet connection is needed for those external libraries/styles.
- This is a front-end prototype. The “Verified” label is visual only; certificates and profile details are not independently verified.
- Do not enter private information if you plan to publish the profile publicly.
