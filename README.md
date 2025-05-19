# binwise

Teach your phone what your rubbish looks like with a few photos, then let it tell you which
bin each thing goes in. The model **trains and runs entirely in your browser** — no server,
no uploads, no account. Disposal advice is written for Kazakhstan.

**Live page:** https://zetatg.github.io/binwise/

![binwise identifying an item as Metal at 94% confidence with disposal advice](docs/screenshot.png)

## How it works

It's in-browser transfer learning:

1. **MobileNet** (a small image model, loaded once from a CDN) turns each photo into a
   1024-number feature vector — a compact description of what's in the picture.
2. A **k-nearest-neighbours** classifier learns your categories from those vectors. When you
   add photos of, say, plastic bottles, it remembers their vectors under "Plastic".
3. To identify something new, it embeds the photo and finds the closest examples you taught it.

Because *you* train it on *your* items, it's far more accurate than a generic classifier
guessing from a fixed label list — and it works for whatever you point it at.

Your trained model is saved in your browser (localStorage), so it's still there next time.
Nothing ever leaves the device.

## Using it

- **Teach:** pick a category, add 3+ photos of that kind of item (camera or upload), repeat for at least two categories.
- **Identify:** take or upload a photo, tap Identify. You get the category, a confidence score, which bin it belongs in, and a disposal note.
- **Reset** forgets everything.

The seven categories — plastic, paper & card, glass, metal, food & organic, e-waste &
batteries, and general waste — each carry guidance aimed at Kazakhstan, where separate
collection exists in the bigger cities but is still limited. The advice leans on *where to
take things* (collection points, scrap yards, supermarket drop-offs) rather than assuming a
sorted bin on every street, and e-waste and batteries are always steered to a collection
point, never the normal bin.

## Code

```
docs/knn.js    the k-nearest-neighbours classifier (the "learning"; pure, fully tested)
docs/bins.js   the waste categories and Kazakhstan disposal guidance (pure, tested)
docs/model.js  the MobileNet wrapper (the only part that needs the network)
docs/app.js    the page: camera/upload, teaching, identifying, saving
tests/         node:test tests for the classifier and the bin data
```

`knn.js` and `bins.js` — the actual logic — are covered by tests. `model.js` exposes a hook
(`window.__binwiseEmbed`) so the whole app can be driven in a browser test with the vision
model mocked, which is how the teach → identify → persist flow is verified.

```
npm test        # needs Node 18+
```

MobileNet is downloaded once on first use (a few MB) and then cached by the browser.

## Origin

This began as a waste-sorting idea in spring 2025, built here as a self-contained in-browser classifier.

## License

MIT
