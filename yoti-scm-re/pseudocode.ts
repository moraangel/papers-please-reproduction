const SCM_VERSION = "2.6.2";
const FORMAT_NAMES = {
  PNG: "png",
  JPEG: "jpeg",
};
const CENTER_AND_AREA_KEYS = {
  CENTER: "center",
  AREA: "area",
};

const statNames = Object.fromEntries(
  [
    "INIT_MODEL_DURATION",
    "INIT_DETECTION_DURATION",
    "AVERAGE_DETECTION_DURATION",
    "DETECTIONS_COUNT",
    "FACES_COUNT",
    "FACE_SCORE",
    "BOX_SIZE",
    "RELATIVE_BOX",
    "CENTERING",
    "IS_STABLE_INDEX",
    "BRIGHTNESS_DETECTION_DURATION",
    "BRIGHTNESS_VALUE",
    "BRIGHTNESS_BBOX",
    "TIME_TO_LOAD",
    "AREA_AROUND_FACE",
    "DOWNLOAD_DURATION",
    "CAMERA_LOADING_DURATION",
    "READY_DURATION",
    "INITIAL_VIDEO_FRAME_LOADED_DURATION",
    "TOKEN_REQUEST_DURATION",
    "INITIAL_GUIDANCE_DURATION",
    "READY_TO_CAPTURE_DURATION",
  ].map((n) => [n, n]),
);

interface ImageAndSecureFeatures {
  img: string;
  secure: {
    version: string;
    token: string;
    verification?: string;
    signature?: string;
  };
}

interface CaptureResultAndClientHints {
  captureResult: {
    originalImage: any;
    img: string;
    payload: {
      img: string;
    };
  };
  clientHints: Record<string, any>;
}

interface CaptureResultAndClientHintsAndPayloadImage {
  captureResult: {
    originalImage: any;
    img: string;
    payload: {
      img: string;
    };
  };
  clientHints: Record<string, any>;
  payloadImage: string;
}

interface StreamInfo {
  camerasMetadata: any;
  fps: { capabilities: any; settings: any };
  trackVideo: {
    width: number;
    height: number;
  };
}

interface CapturedImgAndSettings {
  img: any;
  format: string;
  quality: number;
  imageSmoothing?: boolean;
}

interface ImgSettings {
  isMirror?: boolean;
  dimensions?: { height: number; width: number };
  screenshotDimensions?: { height: number; width: number };
  imageSmoothing?: boolean | { new (): TextTrackCue; prototype: TextTrackCue };
  video?: HTMLVideoElement;
}

interface VidAndStream {
  stream: MediaStream;
  video: HTMLVideoElement;
}

class FpsMeter {
  constructor() {}
  start(_BQKrJc: any) {}
  getFpsAverage() {}
  getFpsVariance() {}
}

function snapshotScoreRetriever(scoreTypeName: string): number {
  return 0;
}

class CameraControl {
  constructor() {}
  getStatus() {}
  startCamera(opts = {}) {}
  stopCamera() {}
  processCapture(opts: any) {}
  frameUpdate() {}
  validationUpdate() {}
}

class CameraControlPlus extends CameraControl {
  private state: any;
  private sessionToken: string;
  private initTimestamp: number;
  private fpsMeter: FpsMeter;
  private encryptImage: boolean;

  constructor(sessionToken: string) {
    super();

    this.state = {};
    this.sessionToken = sessionToken;
    this.initTimestamp = new Date().getTime();
    this.fpsMeter = new FpsMeter();
    this.encryptImage = true;

    /* ... */
  }

  async startCamera(opts: any) {
    /* ... */
  }

  refreshSession(sessionToken: string) {
    /* ... */
  }

  processCapture(captureMetricsAndProps: any) {
    const theJsonWebTokenBeingSent = this.sessionToken;
    const shouldEncryptImage = captureMetricsAndProps.fcmProps.encryptImage;

    return getCaptureFromVidElem(this.state, captureMetricsAndProps)
      .then((state) => {
        return getClientHints().then((clientHints) => {
          return {
            captureResult: state,
            clientHints: clientHints,
          };
        });
      })
      .then((capResultAndClientHints: CaptureResultAndClientHints) => {
        const captureResult = capResultAndClientHints.captureResult;
        const clientHints = capResultAndClientHints.clientHints;

        return shouldEncryptImage
          ? fnThatDoesStuffWithImgAndJwt(
              captureResult.payload.img,
              theJsonWebTokenBeingSent,
            ).then((thePayloadImage) => {
              return {
                captureResult: captureResult,
                clientHints: clientHints,
                payloadImage: thePayloadImage,
              };
            })
          : {
              captureResult: captureResult,
              clientHints: clientHints,
              payloadImage: captureResult.payload.img,
            };
      })
      .then(
        (
          resultHintsAndPayloadImage: CaptureResultAndClientHintsAndPayloadImage,
        ) => {
          const captResult = resultHintsAndPayloadImage["captureResult"];
          const clientHints = resultHintsAndPayloadImage["clientHints"];
          const payloadImage = resultHintsAndPayloadImage["payloadImage"];
          const imgAndSecure: ImageAndSecureFeatures = {
            img: payloadImage,
            secure: {
              version: SCM_VERSION,
              token: theJsonWebTokenBeingSent,
            },
          };
          const secureModuleConfiguration = {
            autoSessionReload:
              captureMetricsAndProps.fcmProps["autoSessionReload"],
            captureMethod: captureMetricsAndProps.fcmProps["captureMethod"],
            clientSdkId: captureMetricsAndProps.fcmProps["clientSdkId"],
            faceCaptureAssetsRootUrl:
              captureMetricsAndProps.fcmProps["faceCaptureAssetsRootUrl"],
            format: captureMetricsAndProps.fcmProps["format"],
            imageType: captureMetricsAndProps.fcmProps["imageType"],
            isDebug: captureMetricsAndProps.fcmProps["isDebug"],
            language: captureMetricsAndProps.fcmProps["langauge"],
            loadTimeout: captureMetricsAndProps.fcmProps["loadTimeout"],
            manualCaptureFallback:
              captureMetricsAndProps.fcmProps["manualCaptureFallback"],
            qualityType: captureMetricsAndProps.fcmProps["qualityType"],
            resolutionType: captureMetricsAndProps.fcmProps["resolutionType"],
            returnPreviewImage:
              captureMetricsAndProps.fcmProps["returnPreviewImage"],
            showGetHelpButton:
              captureMetricsAndProps.fcmProps["showGetHelpButton"],
            showInitialGuidance:
              captureMetricsAndProps.fcmProps["showInitialGuidance"],
            showOverlay: captureMetricsAndProps.fcmProps["showOverlay"],
            userRetryError: captureMetricsAndProps.fcmProps["userRetryError"],
            allowBackgroundFaces:
              captureMetricsAndProps.fcmProps["allowBackgroundFaces"],
            faceSelectionMethod:
              captureMetricsAndProps.fcmProps["faceSelectionMethod"],
            encryptImage: shouldEncryptImage,
            numStableFrames: captureMetricsAndProps.fcmProps["numStableFrames"],
            isScoPortraitCamera:
              captureMetricsAndProps.fcmProps["isScoPortraitCamera"],
            luminosityCheckLevel:
              captureMetricsAndProps.fcmProps["luminosityCheckLevel"],
          };

          return streamToStreamInfo(this.state.stream).then(
            async (streamLoaded) => {
              const cameraSupportedResolutions_ = await vPozpG(
                this,
                JlHSyR,
                bPHAvV,
              ).call(this);

              const metadata = {
                userAgent: window.navigator.userAgent,
                camerasMetadata: streamLoaded["camerasMetadata"],
                stackOfBbox: checkTimestampAndStuff(FORAHz, 2),
                clientHints: clientHints,
                config: secureModuleConfiguration,
                cameraSupportedResolutions: cameraSupportedResolutions_,
                fps: {
                  average: this.fpsMeter.getFpsAverage(),
                  variance: this.fpsMeter.getFpsVariance(),
                  metadataSetting: streamLoaded["fps"]["settings"],
                  metadataCapability: streamLoaded["fps"]["capabilities"],
                },
                fcmState: {
                  captureMethod: captureMetricsAndProps["actualCaptureMethod"],
                  originalImgWidth: captResult["originalImage"]["width"],
                  originalImgHeight: captResult["originalImage"]["height"],
                  trackVideoWidth: streamLoaded["trackVideo"]["width"],
                  trackVideoHeight: streamLoaded["trackVideo"]["height"],
                },
                captureInsights: {
                  brightness: checkTimestampAndStuff(
                    snapshotScoreRetriever,
                    3,
                    statNames["BRIGHTNESS_VALUE"],
                  ),
                  brightnessBbox: checkTimestampAndStuff(
                    snapshotScoreRetriever,
                    3,
                    statNames["BRIGHTNESS_BBOX"],
                  ),
                  faceScore: checkTimestampAndStuff(
                    snapshotScoreRetriever,
                    3,
                    statNames["FACE_SCORE"],
                  ),
                },
                fcmMetrics: {
                  downloadDuration:
                    captureMetricsAndProps.metrics["downloadDuration"],
                  modelLoadingDuration:
                    captureMetricsAndProps.metrics["modelLoadingDuration"],
                  cameraLoadingDuration:
                    captureMetricsAndProps.metrics["cameraLoadingDuration"],
                  readyDuration:
                    captureMetricsAndProps.metrics["readyDuration"],
                  modelInitDetectionDuration:
                    captureMetricsAndProps.metrics[
                      "modelInitDetectionDuration"
                    ],
                  initialVideoFrameLoadedDuration:
                    captureMetricsAndProps.metrics[
                      "initialVideoFrameLoadedDuration"
                    ],
                  tokenRequestDuration:
                    captureMetricsAndProps.metrics["tokenRequestDuration"],
                  initialGuidanceDuration:
                    captureMetricsAndProps.metrics["initialGuidanceDuration"],
                  readyToCaptureDuration:
                    captureMetricsAndProps.metrics["readyToCaptureDuration"],
                },
              };

              checkTimestampAndStuff(KWgMQr, 4, undefined);

              const metadataBytes = new TextEncoder().encode(
                JSON.stringify(metadata),
              );

              return encryptAPayload(metadataBytes, theJsonWebTokenBeingSent)
                .then((verification) => {
                  imgAndSecure.secure.verification = verification;

                  const signingPayload = {
                    img: payloadImage,
                    version: SCM_VERSION,
                    token: theJsonWebTokenBeingSent,
                    verification: imgAndSecure.secure.verification,
                  };

                  return hmacSign(
                    JSON.stringify(signingPayload),
                    theJsonWebTokenBeingSent,
                  );
                })
                .then((signature) => {
                  imgAndSecure.secure.signature = signature;

                  return {
                    payload: imgAndSecure,
                    img: captResult.img,
                  };
                });
            },
          );
        },
      );
  }

  frameUpdate(opts = undefined) {
    /* ... */
  }

  validationUpdate(opts = undefined) {
    /* ... */
  }
}

function returnsFunctionThatReturnsObjectWithScriptUrl() {
  var srcAlternative = "undefined";
  var docu = document;
  if (docu && docu.currentScript) {
    var currentScriptSrcAttr: string | undefined = (
      docu.currentScript as HTMLScriptElement
    ).src;
    if (currentScriptSrcAttr && currentScriptSrcAttr !== "") {
      srcAlternative = currentScriptSrcAttr;
    } else {
      srcAlternative = "undefined";
    }
  }
  return function (val: any, idx: any) {
    var result: any = {};
    result["url"] = srcAlternative;
    result["index"] = idx;
    if (val) result["value"] = val;
    return result;
  };
}

function checkTimestampAndStuff<A, R>(
  someFn: (a: A) => R,
  timestampIndex: number,
  fnArg: A,
  moreOpts?: any,
): R {
  return someFn(fnArg);
}

function encryptAPayload(
  imageBytes: Uint8Array<ArrayBuffer> | ArrayBuffer,
  theJwt: string,
  finalTransformPostEncryption = convertBytesToHexPls,
): Promise<string> {
  const jwtPayload = theJwt.split(".")[1];
  const _jwtPayloadObject = JSON.parse(atob(jwtPayload));
  const weirdHexStringPossiblySus =
    "1e679274d1a18dc973aa13c52c917dd8625f9bb677afbed3de9613fd020a".slice(0, 32);
  const _keyData = hexToUint8Array(
    checkTimestampAndStuff(
      byteStringToHex,
      1, // timestamp index
      mixHexStringWithIatAndExp(
        weirdHexStringPossiblySus,
        _jwtPayloadObject["iat"] % 1000,
        _jwtPayloadObject["exp"] % 1000,
      ),
    ),
  );

  crypto.subtle
    .importKey("raw", _keyData, { name: "AES-GCM" }, false, ["encrypt"])
    .then((importedEncKey) => {
      return crypto.subtle
        .digest(
          "SHA-256",
          new TextEncoder().encode(
            "" + _jwtPayloadObject["iat"] + ":" + _jwtPayloadObject["id"] + "",
          ),
        )
        .then((hashOfJwtInfo) => {
          const jwtInfoHashHex = convertBytesToHexPls(hashOfJwtInfo);
          let encryptInitVectorAsString = "";
          for (let jCounter = 0; jCounter < 8 + 4; jCounter++)
            encryptInitVectorAsString +=
              jwtInfoHashHex[
                ((_jwtPayloadObject["iat"] % 100) + jCounter) %
                  jwtInfoHashHex["length"]
              ];

          return crypto.subtle.encrypt(
            {
              name: "AES-GCM",
              iv: thingToInitVector(encryptInitVectorAsString),
            },
            importedEncKey,
            imageBytes,
          );
        });
    });

  const yetAnotherSusHexString =
    "e30a417da1ffaf25b693ba0d1b1b1a9c5f5cfc86e6872f2aec682ed8a60d".slice(0, 32);
  const secondEncryptionKeyPrepMaterial = hexToUint8Array(
    checkTimestampAndStuff(
      byteStringToHex,
      1, // timestamp index
      mixHexStringWithIatAndExp(
        yetAnotherSusHexString,
        _jwtPayloadObject.iat % 1000,
        _jwtPayloadObject.exp % 1000,
      ),
    ),
  );

  return computeInIframe((anIframeMaybe: HTMLIFrameElement) => {
    return aesEncryptionKeyFromMaterial(secondEncryptionKeyPrepMaterial)
      .then((secondEncryptAesKey) => {
        return anIframeMaybe.contentWindow?.crypto.subtle
          .digest(
            "SHA-256",
            new TextEncoder().encode(
              "" + _jwtPayloadObject.iat + ":" + _jwtPayloadObject.id + "",
            ),
          )
          .then((NsWgMQ) => {
            const YozpGb = convertBytesToHexPls(NsWgMQ);
            let yetAnotherInitVectorString = "";
            for (let j = 0; j < 12; j++)
              yetAnotherInitVectorString +=
                YozpGb[((_jwtPayloadObject.iat % 100) + j) % YozpGb.length];
            return anIframeMaybe.contentWindow?.crypto.subtle.encrypt(
              {
                name: "AES-GCM",
                iv: thingToInitVector(yetAnotherInitVectorString),
              },
              secondEncryptAesKey,
              imageBytes,
            );
          });
      })
      .then((encryptedStuff) => {
        return finalTransformPostEncryption(encryptedStuff);
      });
  });
}

function aesEncryptionKeyFromMaterial(
  keyData: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> {
  return computeInIframe((iframe) => {
    if (iframe.contentWindow === null) throw new Error("iframe broken");
    return iframe.contentWindow.crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "AES-GCM" },
      false,
      ["encrypt"],
    );
  });
}

function hmacSign(
  signingPayload: string,
  theJwtFullString: string,
): Promise<string> {
  {
    const jwtPayload = theJwtFullString.split(".")[1];
    const yeahJwtPayloadObject = JSON.parse(atob(jwtPayload));
    const e30StringMixed = hexToUint8Array(
      mixHexStringWithIatAndExp(
        "e30a417da1ffaf25b693ba0d1b1b1a9c5f5cfc86e6872f2aec682ed8a60d",
        yeahJwtPayloadObject["iat"] % 1000,
        yeahJwtPayloadObject["exp"] % 1000,
      ),
    );
    const _1e6StringMixed = hexToUint8Array(
      mixHexStringWithIatAndExp(
        "1e679274d1a18dc973aa13c52c917dd8625f9bb677afbed3de9613fd020a",
        yeahJwtPayloadObject["iat"] % 1000,
        yeahJwtPayloadObject["exp"] % 1000,
      ),
    );
    const signingAlgoInfo = { name: "HMAC", hash: "SHA-512" };
    const encodedSigningPayload = new TextEncoder().encode(signingPayload);

    return (
      crypto.subtle
        .importKey("raw", _1e6StringMixed, signingAlgoInfo, true, ["sign"])
        .then((signingKey) => {
          return crypto.subtle.sign(
            signingAlgoInfo["name"],
            signingKey,
            encodedSigningPayload,
          );
        }),
      computeInIframe((iframe) => {
        if (iframe.contentWindow === null) throw new Error("iframe broken");

        return iframe.contentWindow.crypto.subtle
          .importKey("raw", e30StringMixed, signingAlgoInfo, true, ["sign"])
          .then((importedKey) => {
            if (iframe.contentWindow === null) throw new Error("iframe broken");

            return iframe.contentWindow.crypto.subtle.sign(
              signingAlgoInfo["name"],
              importedKey,
              encodedSigningPayload,
            );
          })
          .then(convertBytesToHexPls);
      })
    );
  }
}

function computeInIframe<G>(
  callback: (a: HTMLIFrameElement) => Promise<G>,
): Promise<G> {
  return new Promise((resolve, reject) => {
    const newInvisibleIframe = Object.assign(document.createElement("iframe"), {
      style: { display: "none" },
      sandbox: "allow-same-origin",
    });
    ((newInvisibleIframe.onload = () => {
      callback(newInvisibleIframe)
        .then((KbWgMQ) => {
          (newInvisibleIframe.remove(), resolve(KbWgMQ));
        })
        .catch((err) => {
          (newInvisibleIframe.remove(), reject(err));
        });
    }),
      document.body.appendChild(newInvisibleIframe));
  });
}

function mixHexStringWithIatAndExp(
  susHexString: string,
  iatMod1k: number,
  expiryMod1k: number,
): string {
  let suxStringMixedWithIatAndExp = "";

  iatMod1k % 2 === 0 && (iatMod1k += 1); // it wants iatMod1k to be odd for some reason

  for (let cnt = 0; cnt < susHexString.length; cnt++) {
    // 32 iterations
    const susHexStringChar = susHexString[cnt].toLowerCase();
    if (susHexStringChar.match(new RegExp("[0-9a-f]"))) {
      const susHexDigit = parseInt(susHexStringChar, 16);
      const susHexDigitMixedWithIatAndExp =
        (iatMod1k * susHexDigit + expiryMod1k) % 16;

      suxStringMixedWithIatAndExp += susHexDigitMixedWithIatAndExp
        .toString(16)
        .toLowerCase();
    } else {
      suxStringMixedWithIatAndExp += susHexStringChar;
    }
  }
  return suxStringMixedWithIatAndExp;
}

function hexToUint8Array(hex: string): Uint8Array<ArrayBuffer> {
  const hexStringLengthUpon2Float = hex["length"] / 2;
  if (
    hexStringLengthUpon2Float !== parseInt(hexStringLengthUpon2Float + "", 10)
  )
    throw new Error("Invalid hex length: " + hex["length"] + "");

  return new Uint8Array(hexStringLengthUpon2Float)["map"]((_, index) => {
    return parseInt(hex[index * 2] + hex[index * 2 + 1], 16);
  });
}

function thingToInitVector(initVectorPrepArg: string): Uint8Array<ArrayBuffer> {
  const utf8Bytes: number[] = [];
  for (
    let initVectorPrepCtr = 0;
    initVectorPrepCtr < initVectorPrepArg.length;
    initVectorPrepCtr++
  ) {
    let charcode = initVectorPrepArg.charCodeAt(initVectorPrepCtr);
    switch (true) {
      case charcode < 128:
        utf8Bytes.push(charcode);
        break;
      case charcode < 2048:
        (utf8Bytes.push(192 | (charcode >> 6)),
          utf8Bytes.push(128 | (charcode & 63)));
        break;
      case charcode < 4096:
        (utf8Bytes.push(224 | (charcode >> 12)),
          utf8Bytes.push(128 | ((charcode >> someNumbers[10]) & 63)),
          utf8Bytes.push(128 | (charcode & 63)));
        break;
      default:
        ((charcode -= 16),
          utf8Bytes.push(240 | ((charcode >> 18) & 7)),
          utf8Bytes.push(someNumbers[11] | ((charcode >> 12) & 63)),
          utf8Bytes.push(128 | ((charcode >> 6) & 63)),
          utf8Bytes.push(128 | (charcode & 63)));
        break;
    }
  }
  return new Uint8Array(utf8Bytes);
}

function convertBytesToHexPls(someData: ArrayBuffer | undefined): string {
  if (someData === undefined) {
    someData = new ArrayBuffer();
  }

  return new Uint8Array(someData).reduce((acc, curr) => {
    const currHexString = curr.toString(16);
    return (
      "" +
      acc +
      "" +
      (currHexString.length === 1 ? "0" + currHexString + "" : currHexString) +
      ""
    );
  }, "");
}

function byteStringToHex(bytes: string): string {
  return [...bytes]
    .map((c) => {
      return c.charCodeAt(0).toString(16);
    })
    .join("");
}

function fnThatDoesStuffWithImgAndJwt(
  payloadImgIThink: string,
  jsonWebTokenIThink: string,
): Promise<string> {
  const imageBytesArrayBuffer = base64ToArrayBuffer(payloadImgIThink);
  return encryptAPayload(
    imageBytesArrayBuffer,
    jsonWebTokenIThink,
    bytesToBase64,
  );
}

function base64ToArrayBuffer(b64Data: string): ArrayBuffer {
  return Uint8Array.from(atob(b64Data), (b) => {
    return b.charCodeAt(0);
  }).buffer;
}

function bytesToBase64(dat: ArrayBuffer | number[] | undefined): string {
  if (dat === undefined) {
    dat = [];
  }

  return btoa(
    new Uint8Array(dat)
      .reduce<string[]>((acc, curr) => {
        return (acc.push(String.fromCharCode(curr)), acc);
      }, [])
      .join(""),
  );
}

function streamToStreamInfo(media: MediaStream): Promise<StreamInfo> {
  var frameRate = null;
  const tracks = media.getTracks(),
    track = tracks.length > 0 ? tracks[0] : null,
    capabilities =
      track !== null && track.getCapabilities ? track.getCapabilities() : null,
    constraints =
      track !== null && track.getConstraints ? track.getConstraints() : null,
    settings = track !== null && track.getSettings ? track.getSettings() : null,
    DozpG2 = (track === null ? null : track.label) || "",
    RozpG0 =
      (frameRate = capabilities === null ? null : capabilities.frameRate) ===
      null
        ? null
        : frameRate.max,
    VwMQiK = settings == null ? null : settings.frameRate,
    FoSxKt = capabilities === null ? null : capabilities.facingMode,
    tscKsO = constraints === null ? null : constraints.facingMode,
    DxscKs = settings === null ? null : settings.facingMode;

  return navigator.mediaDevices.enumerateDevices().then((devs) => {
    var width, height;
    const BcQKrJ = devs
      .filter((dev) => {
        return dev.kind === "videoinput" && dev.deviceId !== settings?.deviceId;
      })
      .map((dev) => {
        const capabilities =
          dev !== null && dev.getCapabilities
            ? dev.getCapabilities()
            : undefined;
        return {
          label: (dev === null ? undefined : dev.label) || "",
          cameraInUse: false,
          capabilitiesFacingMode:
            capabilities === null ? undefined : capabilities.facingMode,
        };
      });
    return {
      camerasMetadata: [
        {
          label: DozpG2,
          capabilitiesFacingMode: FoSxKt,
          constraintsFacingMode: tscKsO,
          settingsFacingMode: DxscKs,
          cameraInUse: true,
        },
        ...BcQKrJ,
      ],
      fps: { capabilities: RozpG0, settings: VwMQiK },
      trackVideo: {
        width: (width = constraints?.width) === null ? undefined : width?.ideal,
        height:
          (height = constraints?.height) === null ? undefined : height?.ideal,
      },
    };
  });
}

function getCaptureFromVidElem(
  vidAndStream: VidAndStream,
  formatQualityBboxAndOtherMetadata: any,
): Promise<PayloadAndImg> {
  return new Promise((resolve) => {
    const theFormat = formatQualityBboxAndOtherMetadata["format"],
      theQuality = formatQualityBboxAndOtherMetadata["quality"],
      boundingBoxes = formatQualityBboxAndOtherMetadata["bbox"],
      relativeMarginCropping =
        formatQualityBboxAndOtherMetadata["relativeMarginCropping"],
      isTheCameraIsInPortraitMode =
        formatQualityBboxAndOtherMetadata["isPortraitCamera"],
      isCropppingSetting = formatQualityBboxAndOtherMetadata["isCropping"],
      theFaceSelectionMode =
        formatQualityBboxAndOtherMetadata["faceSelectionMethod"];
    let imageWip: any = getImageFromVidElemViaCanvas(vidAndStream);
    const theOriginalImage = imageWip;

    switch (true) {
      case isCropppingSetting:
        imageWip = tweakImage(imageWip, {
          bbox: boundingBoxes,
          relativeMarginCropping: relativeMarginCropping,
          isPortraitCamera: isTheCameraIsInPortraitMode,
        });
        break;
      case theFaceSelectionMode === CENTER_AND_AREA_KEYS["AREA"]:
        break;
      case !isTheCameraIsInPortraitMode:
        imageWip = checkTimestampAndStuff(
          handleLandscapeModeCamera,
          0,
          imageWip,
          { relativeEdgeCropping: YWgMQC },
        );
        break;
    }
    const imgDataBase64Encoded = imgDataUrlFromCapturedImgAndSettings({
        img: imageWip,
        format: theFormat,
        quality: theQuality,
      }),
      imgDataBase64EncodedNoPrefix = imgDataBase64Encoded.split(",")[1];

    resolve({
      payload: { img: imgDataBase64EncodedNoPrefix },
      img: imgDataBase64Encoded,
      originalImage: theOriginalImage,
    });
  });
}

interface PayloadAndImg {
  payload: {
    img: string;
  };
  img: string;
  originalImage: HTMLCanvasElement;
}

function tweakImage(imageWip: any, opts: any) {
  const newCanvasElement = document.createElement("canvas");
  const cropResults = cropImage(
    opts["relativeMarginCropping"],
    opts["bbox"] || qKlHSy(imageWip, opts["isPortraitCamera"]),
    {
      imageHeight: imageWip["height"],
      imageWidth: imageWip["width"],
    },
  );
  return (
    (newCanvasElement["width"] = cropResults["width"]),
    (newCanvasElement["height"] = cropResults["height"]),
    newCanvasElement
      ?.getContext("2d")
      ?.drawImage(
        imageWip,
        cropResults["topLeftXCoord"],
        cropResults["topLeftYCoord"],
        cropResults["width"],
        cropResults["height"],
        0,
        0,
        cropResults["width"],
        cropResults["height"],
      ),
    newCanvasElement
  );
}

function cropImage(
  relativeMarginCropping: number,
  bbox: { x: number; y: number; width: number; height: number },
  // somethingAboutOrientation,
  dimsIThink: { imageWidth: number; imageHeight: number },
) {
  const GsHAvV = 2 * relativeMarginCropping,
    theTopLeftXCoord =
      bbox["x"] - relativeMarginCropping * bbox["width"] < 0
        ? 0
        : bbox["x"] - relativeMarginCropping * bbox["width"],
    theTopLeftYCoord =
      bbox["y"] - GsHAvV * bbox["height"] < 0
        ? 0
        : bbox["y"] - GsHAvV * bbox["height"];
  let theWidth =
      theTopLeftXCoord !== 0
        ? bbox["width"] + bbox["width"] * (2 * relativeMarginCropping)
        : bbox["width"] + bbox["x"] + bbox["width"] * relativeMarginCropping,
    theHeight =
      theTopLeftYCoord !== 0
        ? bbox["height"] + bbox["height"] * (relativeMarginCropping + GsHAvV)
        : bbox["height"] + bbox["y"] + bbox["height"] * relativeMarginCropping;

  return (
    (theHeight =
      theHeight + theTopLeftYCoord > dimsIThink["imageHeight"]
        ? dimsIThink["imageHeight"] - theTopLeftYCoord
        : theHeight),
    (theWidth =
      theWidth + theTopLeftXCoord > dimsIThink["imageWidth"]
        ? dimsIThink["imageWidth"] - theTopLeftXCoord
        : theWidth),
    {
      topLeftXCoord: theTopLeftXCoord,
      topLeftYCoord: theTopLeftYCoord,
      width: theWidth,
      height: theHeight,
    }
  );
}

function getImageFromVidElemViaCanvas(
  vidAndStream: VidAndStream,
  canvasSomething: ImgSettings = {},
): HTMLCanvasElement | Promise<HTMLCanvasElement> | null {
  const dims = canvasSomething["dimensions"],
    imageSmoothingStuff =
      canvasSomething["imageSmoothing"] !== null
        ? canvasSomething["imageSmoothing"]
        : TextTrackCue;
  return vidAndStream["stream"]
    ? drawCapturedImageOnCanvas(vidAndStream, {
        dimensions: dims,
        imageSmoothing: imageSmoothingStuff,
      })
    : Promise.reject(new Error("Stream not available"));
}

function drawCapturedImageOnCanvas(
  xlHSyO: VidAndStream,
  imgSettings: ImgSettings,
): HTMLCanvasElement | null {
  const mirr = !!imgSettings.isMirror,
    scDims = imgSettings.screenshotDimensions,
    smooth = imgSettings.imageSmoothing;
  if (!xlHSyO.video) return null;

  const theVideoWidth = xlHSyO.video.videoWidth,
    theVideoHeight = xlHSyO.video.videoHeight,
    yetAnotherNewCanvas = document.createElement("canvas");
  ((yetAnotherNewCanvas.width =
    (scDims === null ? undefined : scDims?.width) || theVideoWidth),
    (yetAnotherNewCanvas.height =
      (scDims === null ? undefined : scDims?.height) || theVideoHeight));
  const yetAnotherCanvas2dContext = yetAnotherNewCanvas.getContext("2d");

  return (
    mirr &&
      (yetAnotherCanvas2dContext?.translate(yetAnotherNewCanvas.width, 0),
      yetAnotherCanvas2dContext?.scale(-1, 1)),
    yetAnotherCanvas2dContext &&
      (yetAnotherCanvas2dContext.imageSmoothingEnabled = smooth as boolean),
    yetAnotherCanvas2dContext?.drawImage(
      xlHSyO.video,
      0,
      0,
      (scDims == null ? undefined : scDims.width) || yetAnotherNewCanvas.width,
      (scDims == null ? undefined : scDims.height) ||
        yetAnotherNewCanvas.height,
    ),
    mirr &&
      (yetAnotherCanvas2dContext?.scale(-1, 1),
      yetAnotherCanvas2dContext?.translate(~yetAnotherNewCanvas.width, 0)),
    yetAnotherNewCanvas
  );
}

function imgDataUrlFromCapturedImgAndSettings(
  capturedImgAndSettings: CapturedImgAndSettings,
): string {
  const theImg = capturedImgAndSettings.img;
  const imageFormat =
    capturedImgAndSettings.format !== undefined
      ? capturedImgAndSettings.format
      : FORMAT_NAMES.JPEG;
  const imageQuality =
    capturedImgAndSettings.quality !== undefined
      ? capturedImgAndSettings.quality
      : 1;
  const GBvDwc =
    capturedImgAndSettings.imageSmoothing !== undefined
      ? capturedImgAndSettings.imageSmoothing
      : true;
  const aThirdCanvas = document.createElement("canvas");

  aThirdCanvas.width = theImg.width;
  aThirdCanvas.height = theImg.height;
  const theCanvas2dContext = aThirdCanvas.getContext("2d");
  return (
    theCanvas2dContext && (theCanvas2dContext.imageSmoothingEnabled = GBvDwc),
    theCanvas2dContext?.drawImage(theImg, 0, 0),
    aThirdCanvas &&
      aThirdCanvas.toDataURL("image/" + imageFormat + "", imageQuality)
  );
}

function saveDataStatus(): string | undefined {
  var connection;
  switch (
    (connection = (window.navigator as any).connection) === null
      ? undefined
      : connection["saveData"]
  ) {
    case true:
      return "on";
    case false:
      return "off";
    default:
      return;
  }
}

function getClientHints(): Promise<Record<string, any>> {
  const connectionInfo = (window.navigator as any).connection;
  const regularEntropyValues = {
    "Device-Memory": (window.navigator as any).deviceMemory,
    "Save-Data": saveDataStatus(),
    Downlink: connectionInfo === null ? undefined : connectionInfo["downlink"],
    ECT: connectionInfo === null ? undefined : connectionInfo["effectiveType"],
    RTT: connectionInfo == null ? undefined : connectionInfo["rtt"],
  };
  return !(window.navigator as any).userAgentData ||
    !(window.navigator as any).userAgentData.getHighEntropyValues
    ? Promise["resolve"](regularEntropyValues)
    : (window.navigator as any).userAgentData
        .getHighEntropyValues([
          "architecture",
          "bitness",
          "mobile",
          "model",
          "platform",
          "platformVersion",
          "fullVersionList",
        ])
        .then((resolvedUserAgentData: Record<string, any>) => {
          var uas, vs;
          return {
            ...regularEntropyValues,
            "Sec-CH-UA":
              (uas =
                resolvedUserAgentData === null
                  ? undefined
                  : resolvedUserAgentData["brands"]) === null
                ? undefined
                : uas
                    ?.map((v: { brand: string; version: string }) => {
                      return '"' + v["brand"] + '";v="' + v["version"] + '"';
                    })
                    .join(", "),
            "Sec-CH-UA-Arch":
              resolvedUserAgentData === null
                ? undefined
                : resolvedUserAgentData["architecture"],
            "Sec-CH-UA-Bitness":
              resolvedUserAgentData === null
                ? undefined
                : resolvedUserAgentData["bitness"],
            "Sec-CH-UA-Full-Version-List":
              (vs =
                resolvedUserAgentData === null
                  ? undefined
                  : resolvedUserAgentData["fullVersionList"]) === null
                ? undefined
                : vs
                    ?.map((v: { brand: string; version: string }) => {
                      return '"' + v["brand"] + '";v="' + v["version"] + '"';
                    })
                    .join(", "),
            "Sec-CH-UA-Mobile":
              resolvedUserAgentData === null
                ? undefined
                : resolvedUserAgentData["mobile"],
            "Sec-CH-UA-Model":
              resolvedUserAgentData === null
                ? undefined
                : resolvedUserAgentData["model"],
            "Sec-CH-UA-Platform":
              resolvedUserAgentData === null
                ? undefined
                : resolvedUserAgentData["platform"],
            "Sec-CH-UA-Platform-Version":
              resolvedUserAgentData == null
                ? undefined
                : resolvedUserAgentData["platformVersion"],
          };
        });
}

export default function (sessionToken: string): CameraControlPlus {
  return new CameraControlPlus(sessionToken);
}
