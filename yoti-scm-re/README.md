# Yoti Secure Image Capture (SICAP)

At a high level, Yoti's Secure Image Capture system relies on the Secure Capture Module (SCM), which encapsulates the process of accessing the user's camera, capturing a still image and telemetry, post-processing the image, and returning an HTTP API-ready request payload.

The SCM JS module exports a function that accepts a "session token" as a parameter and returns an instance of a class we call `CameraControlPlus`.
The class handles, among other things, starting the camera, tracking metrics of the camera's frames rate and other performance metrics.
The most important method in the class is `processCapture`, which captures a still photo from the camera feed, gets user agent metadata from the user, packages these together with the performance metrics, encrypts this data, and computes an HMAC over these fields.
Eventually, it returns a JS object which is then sent as the request body in a POST request to Yoti's API.
This JS object is of the form:

```ts
interface ImageAndSecureFeatures {
  img: string; // (encrypted) image
  secure: {
    version: string; // SCM version
    token: string; // the session token (a JWT)
    verification?: string; // encrypted metadata
    signature?: string; // HMAC over (img, version, token, verification)
  };
}
```

---

Despite our reverse-engineering work, `module.js` is still too large and convoluted to be comfortably read from top to bottom.
We loosely reconstruct the noteworthy features of SICAP in [`pseudocode.ts`](./pseudocode.ts).
