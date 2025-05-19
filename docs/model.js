// Turns a photo into a feature vector using MobileNet, loaded from a CDN in the browser.
// This is the only part that needs the network and a real model; knn.js does the learning.
//
// Tests replace the embedder by setting window.__binwiseEmbed, so the rest of the app can
// be exercised without downloading MobileNet.

let mobilenet = null;
let loading = null;

const CDN = {
  tfjs: "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js",
  mobilenet: "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js",
};

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`couldn't load ${src}`));
    document.head.append(s);
  });
}

/** Load MobileNet once. No-op when a test embedder is installed. */
export async function loadModel(onStatus = () => {}) {
  if (window.__binwiseEmbed) return;
  if (mobilenet) return;
  if (loading) return loading;
  loading = (async () => {
    onStatus("Loading TensorFlow…");
    if (!window.tf) await loadScript(CDN.tfjs);
    onStatus("Loading the vision model…");
    if (!window.mobilenet) await loadScript(CDN.mobilenet);
    // version 2 is a good accuracy/size balance; alpha 0.5 keeps the download small
    mobilenet = await window.mobilenet.load({ version: 2, alpha: 0.5 });
    onStatus("");
  })();
  return loading;
}

/** Return a feature vector for an <img>, <video> or <canvas>. */
export async function embed(source) {
  if (window.__binwiseEmbed) return window.__binwiseEmbed(source);
  if (!mobilenet) throw new Error("model not loaded");
  // infer(x, true) returns the embedding (penultimate layer), not class logits
  const activation = mobilenet.infer(source, true);
  const data = await activation.data();
  activation.dispose();
  return Float32Array.from(data);
}

export function isReady() {
  return Boolean(window.__binwiseEmbed || mobilenet);
}
