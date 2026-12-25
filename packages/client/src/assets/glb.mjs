// A GLB file's container and one accessor's rows, read with the platform's own DataView, TextDecoder and JSON.parse:
// no library. Plain JavaScript that runs in the browser and under Node, its types beside it in glb.d.mts. It is the
// model checker's reader (model-check.mjs) and not the game's loader, which is change-set M's. Every offset and
// length is held against the bytes before a read, so a cut or a hostile file ends in a problem, never in a throw or
// a hang.
// The format, as docs/research/asset-export-rules.md reads the glTF 2.0 specification (AX-F6): a header of 12 bytes
// (the magic, the version, the file's whole length; little-endian), then chunks, each a length, a type and its
// bytes: the one JSON chunk first, then at most one binary chunk.

/** The header's magic, the four letters "glTF". */
export const GLB_MAGIC = 0x46546c67;
/** The JSON chunk's type. */
export const GLB_JSON = 0x4e4f534a;
/** The binary chunk's type. */
export const GLB_BIN = 0x004e4942;

/** Whether a value is a JSON object: neither a list nor null. */
export const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is a place in a list of `length` members. */
export const isIndex = (value, length) => Number.isInteger(value) && value >= 0 && value < length;

/** The JSON chunk as a document, or null with its problem said. */
function documentOf(chunk, problems) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(chunk);
  } catch {
    problems.push({ id: "glb-utf8", text: "the JSON chunk is not UTF-8" });
    return null;
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    problems.push({ id: "glb-json", text: "the JSON chunk does not parse as JSON" });
    return null;
  }
  if (isRecord(value)) return value;
  problems.push({ id: "glb-json", text: "the JSON chunk holds no object" });
  return null;
}

/**
 * A GLB file's JSON document and its binary chunk, with every problem of the container. `doc` is null when the
 * document could not be read; `bin` is null when the file has no binary chunk.
 */
export function readGlb(bytes) {
  const problems = [];
  const none = (id, text) => {
    problems.push({ id, text });
    return { doc: null, bin: null, problems };
  };
  if (!(bytes instanceof Uint8Array)) return none("glb-bytes", "not a list of bytes");
  if (bytes.byteLength < 12) return none("glb-short", `the file has ${bytes.byteLength} bytes, fewer than a GLB header's 12`);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== GLB_MAGIC) return none("glb-magic", `the file starts with 0x${magic.toString(16).padStart(8, "0")}, not with GLB's magic 0x46546c67`);
  const version = view.getUint32(4, true);
  if (version !== 2) return none("glb-version", `GLB version ${version} in the header, not 2`);
  const length = view.getUint32(8, true);
  if (length !== bytes.byteLength) problems.push({ id: "glb-length", text: `the header gives ${length} bytes, the file has ${bytes.byteLength}` });
  let doc = null;
  let bin = null;
  let chunks = 0;
  // Each turn moves on by 8 bytes at least, so the loop ends.
  for (let at = 12; at < bytes.byteLength; ) {
    if (bytes.byteLength - at < 8) {
      problems.push({ id: "glb-chunk", text: `${bytes.byteLength - at} bytes after the last chunk, fewer than a chunk's own 8` });
      break;
    }
    const size = view.getUint32(at, true);
    const type = view.getUint32(at + 4, true);
    const start = at + 8;
    if (size > bytes.byteLength - start) {
      problems.push({ id: "glb-chunk", text: `chunk ${chunks} gives ${size} bytes, past the file's end` });
      break;
    }
    if (size % 4 !== 0) problems.push({ id: "glb-chunk", text: `chunk ${chunks} is ${size} bytes long, no multiple of 4` });
    const data = bytes.subarray(start, start + size);
    if (chunks === 0) {
      if (type !== GLB_JSON) return none("glb-json-first", `the first chunk's type is 0x${type.toString(16).padStart(8, "0")}: the JSON chunk is not the first chunk`);
      doc = documentOf(data, problems);
    } else if (type === GLB_JSON) problems.push({ id: "glb-chunk", text: "a second JSON chunk" });
    else if (type === GLB_BIN && bin !== null) problems.push({ id: "glb-chunk", text: "a second binary chunk" });
    else if (type === GLB_BIN) bin = data;
    // A chunk of any other type is passed over, as the specification asks of a reader.
    chunks += 1;
    at = start + size;
  }
  if (chunks === 0) problems.push({ id: "glb-json-first", text: "the file has a header and no JSON chunk" });
  return { doc, bin: doc === null ? null : bin, problems };
}

// The component types an accessor's numbers come in: its bytes, and how one is read.
const COMPONENTS = new Map([
  [5120, [1, (view, at) => view.getInt8(at)]],
  [5121, [1, (view, at) => view.getUint8(at)]],
  [5122, [2, (view, at) => view.getInt16(at, true)]],
  [5123, [2, (view, at) => view.getUint16(at, true)]],
  [5125, [4, (view, at) => view.getUint32(at, true)]],
  [5126, [4, (view, at) => view.getFloat32(at, true)]],
]);
// The accessor types read here, with their numbers per row. Matrices are not read: their columns are padded, and
// the model checker needs none.
const WIDTHS = new Map([["SCALAR", 1], ["VEC2", 2], ["VEC3", 3], ["VEC4", 4]]);

/** A whole number of zero or more, or a missing one read as zero; else null. */
const countOf = (value) => (value === undefined ? 0 : Number.isInteger(value) && value >= 0 ? value : null);

/**
 * One accessor's rows as plain numbers, as stored (a normalised integer is not divided), read through its buffer
 * view from the binary chunk; or the problem that kept it from being read. It reads what the model checker's weight
 * check needs: scalars and vectors, no matrix, no sparse accessor, no buffer outside the file.
 */
export function accessorRows(doc, bin, index) {
  const accessors = Array.isArray(doc.accessors) ? doc.accessors : [];
  // A value from the file is never turned into text by its own means: an object there could carry a `toString`.
  if (!isIndex(index, accessors.length) || !isRecord(accessors[index])) return { problem: `accessor ${typeof index === "number" ? index : "(no number)"} is not in the file` };
  const accessor = accessors[index];
  if (accessor.sparse !== undefined) return { problem: `accessor ${index} is sparse: not read` };
  const component = COMPONENTS.get(accessor.componentType);
  const width = WIDTHS.get(accessor.type);
  if (component === undefined) return { problem: `accessor ${index} has a component type that is not read` };
  if (width === undefined) return { problem: `accessor ${index} has a type that is not read` };
  const count = accessor.count;
  if (!Number.isInteger(count) || count < 0) return { problem: `accessor ${index} has no whole count` };
  if (accessor.bufferView === undefined) return { problem: `accessor ${index} has no buffer view` };
  const views = Array.isArray(doc.bufferViews) ? doc.bufferViews : [];
  if (!isIndex(accessor.bufferView, views.length) || !isRecord(views[accessor.bufferView])) return { problem: `accessor ${index} names a buffer view that is not in the file` };
  const bufferView = views[accessor.bufferView];
  const buffers = Array.isArray(doc.buffers) ? doc.buffers : [];
  if (bufferView.buffer !== 0 || !isRecord(buffers[0]) || buffers[0].uri !== undefined) return { problem: `accessor ${index} reads a buffer outside the file's binary chunk: not read` };
  if (bin === null) return { problem: `accessor ${index} needs the binary chunk, and the file has none` };
  const [bytesEach, read] = component;
  const element = bytesEach * width;
  const viewOffset = countOf(bufferView.byteOffset);
  const viewLength = countOf(bufferView.byteLength);
  const offset = countOf(accessor.byteOffset);
  const stride = bufferView.byteStride === undefined ? element : countOf(bufferView.byteStride);
  if (viewOffset === null || viewLength === null || offset === null || stride === null) return { problem: `accessor ${index} has an offset, a length or a stride that is no whole number` };
  if (stride < element) return { problem: `accessor ${index} has a stride of ${stride} bytes, shorter than one row's ${element}` };
  if (viewOffset + viewLength > bin.byteLength) return { problem: `accessor ${index}'s buffer view ends past the binary chunk` };
  if (count > 0 && offset + (count - 1) * stride + element > viewLength) return { problem: `accessor ${index}'s rows end past its buffer view` };
  const view = new DataView(bin.buffer, bin.byteOffset + viewOffset, viewLength);
  const values = new Float64Array(count * width);
  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < width; column += 1) values[row * width + column] = read(view, offset + row * stride + column * bytesEach);
  }
  return { count, width, componentType: accessor.componentType, normalized: accessor.normalized === true, values };
}
