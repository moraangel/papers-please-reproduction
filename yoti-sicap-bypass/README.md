# Yoti Secure Image Capture (SICAP) Bypass

This is a proof-of-concept browser extension that replaces the image captured during selfie-based age estimation through Yoti's Secure Capture Module (SCM).

It injects a user script on URLs of the form `https://age.yoti.com/*` that wraps the `toDataURL` method on the `HTMLCanvasElement` class.
This is the method that Yoti's SCM uses to render the image captured on the user's device before further processing it.
By wrapping this method to return a base64-encoded PNG image of our choice, the extension replaces the image received by Yoti's server without affecting the validity of the checksums and HMACs included with it.

Tested with Chromium and SICAP 2.8.0.

```sh
npm install
npm run dev
```

> [!IMPORTANT]
> On `chrome://extensions` under the `yotea`'s Details, you must enable "Site access" and "Allow User Scripts".
