/* Order that fills a sequence evenly: ends first, then halves, quarters... */
export function coarseFirst(count) {
  const order = new Set();
  for (let step = 16; step >= 1; step /= 2) {
    for (let i = 0; i < count; i += step) order.add(i);
    order.add(count - 1);
  }
  return [...order];
}

/*
  A film you can scrub. Frames stay compressed in memory; only the ones around
  the playhead are decoded, and neighbours are blended so slow moves stay smooth.
*/
export class FrameSequence {
  constructor(urls, onReady, limit = 20) {
    this.urls = urls;
    this.onReady = onReady;
    this.limit = limit;
    this.blobs = [];
    this.images = new Map();
    this.decoding = new Set();
    this.at = 0;
    this.speed = 0;
    this.resting = false;
    this.worker = new Worker(new URL("./decode.worker.js", import.meta.url), {
      type: "module",
    });
    this.worker.onmessage = ({ data }) => this.decoded(data);
  }

  async load(signal) {
    const queue = coarseFirst(this.urls.length);
    const worker = async () => {
      while (queue.length && !signal.aborted) {
        const i = queue.shift();
        try {
          const response = await fetch(this.urls[i], { signal });
          const type = response.headers.get("content-type") || "";
          if (!response.ok || !type.startsWith("image/")) continue;
          this.blobs[i] = await response.blob();
          this.decodeNear();
        } catch {
          // A missing frame is covered by its neighbours.
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }

  decode(i) {
    const blob = this.blobs[i];
    if (!blob || this.images.has(i) || this.decoding.has(i)) return;
    this.decoding.add(i);
    this.worker.postMessage({ i, blob });
  }

  decoded({ i, image }) {
    this.decoding.delete(i);
    if (!image) this.blobs[i] = undefined;
    else if (this.resting) image.close();
    else {
      this.images.set(i, image);
      if (this.images.size > this.limit) {
        const far = [...this.images.keys()].reduce((a, b) =>
          Math.abs(b - this.at) > Math.abs(a - this.at) ? b : a
        );
        this.images.get(far).close();
        this.images.delete(far);
      }
      const here = Math.floor(this.at);
      if (!this.images.has(here) || i === here || i === here + 1) this.onReady();
    }
    this.decodeNear();
  }

  nearest(list, i) {
    let best = -1;
    for (const k of list) {
      if (best < 0 || Math.abs(k - i) < Math.abs(best - i)) best = k;
    }
    return best;
  }

  /*
    A few at a time, nearest the playhead first and mostly ahead of it, so a
    fast scroll never queues. During a flick only every other frame is decoded.
  */
  decodeNear() {
    if (this.resting) return;
    const i = Math.round(this.at);
    const dir = this.speed < 0 ? -1 : 1;
    const stride = Math.abs(this.speed) > 1.5 ? 2 : 1;
    const reach = Math.floor(this.limit / 2) - 1;
    const loaded = Object.keys(this.blobs).filter((k) => this.blobs[k]);
    const wanted = [this.nearest(loaded.map(Number), i), i];
    for (let k = 1; k <= reach; k++) {
      wanted.push(i + dir * k * stride);
      if (k <= reach / 2) wanted.push(i - dir * k);
    }
    for (const k of wanted) {
      if (this.decoding.size >= 4) return;
      this.decode(stride === 2 && k !== i ? k - (k % 2) : k);
    }
  }

  /* Draws position `x` (fractional). Returns false until a frame is ready. */
  draw(context, x) {
    this.speed = this.speed * 0.6 + (x - this.at) * 0.4;
    this.at = x;
    this.resting = false;
    this.decodeNear();

    const { width, height } = context.canvas;
    const i = Math.floor(x);
    const k = this.images.has(i) ? i : this.nearest(this.images.keys(), x);
    if (k < 0) return false;

    context.globalAlpha = 1;
    context.drawImage(this.images.get(k), 0, 0, width, height);
    const next = k === i && this.images.get(i + 1);
    if (next && x - i > 0.02) {
      context.globalAlpha = x - i;
      context.drawImage(next, 0, 0, width, height);
    }
    return true;
  }

  /* Gives the decoded frames' memory back; they decode again when drawn. */
  rest() {
    this.resting = true;
    for (const image of this.images.values()) image.close();
    this.images.clear();
  }

  close() {
    this.rest();
    this.worker.terminate();
  }
}

export const frameUrls = (dir, count, digits) =>
  Array.from(
    { length: count },
    (_, i) => `${dir}/${String(i).padStart(digits, "0")}.avif`
  );
