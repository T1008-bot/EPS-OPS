// ZIP classique, sans recompression des classeurs XLSX déjà compressés.
function zipPaie341(files) {
  if (!Array.isArray(files) || !files.length || files.length >= 0xffff)
    throw Error('Nombre de classeurs invalide.');
  const utf8 = new TextEncoder(), names = new Set(), entries = [];
  let localSize = 0, directorySize = 0;
  for (const file of files) {
    const name = typeof file?.name === 'string' ? file.name.normalize('NFC') : '';
    const label = utf8.encode(name);
    if (!name || label.length > 255 || name !== name.trim() || name.endsWith('.') ||
        /[\\/:*?"<>|\x00-\x1f\x7f]/.test(name) || /[\ud800-\udfff]/u.test(name) ||
        /^(con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(name))
      throw Error('Nom de classeur invalide.');
    const key = name.toUpperCase();
    if (names.has(key)) throw Error('Deux classeurs portent le même nom.');
    names.add(key);
    let data = file.bytes;
    if (Object.prototype.toString.call(data) === '[object ArrayBuffer]') data = new Uint8Array(data);
    if (!ArrayBuffer.isView(data) || Object.prototype.toString.call(data) !== '[object Uint8Array]')
      throw Error('Contenu de classeur invalide.');
    entries.push({label, data, offset: localSize});
    localSize += 30 + label.length + data.byteLength;
    directorySize += 46 + label.length;
    if (localSize + directorySize + 22 >= 0xffffffff)
      throw Error('Archive trop volumineuse. Sélectionnez moins d’équipes.');
  }
  const table = new Uint32Array(256);
  for (let i = 0; i < table.length; i++) {
    let v = i;
    for (let bit = 0; bit < 8; bit++) v = (v >>> 1) ^ (v & 1 ? 0xedb88320 : 0);
    table[i] = v;
  }
  const out = new Uint8Array(localSize + directorySize + 22), view = new DataView(out.buffer);
  const u16 = (at, v) => view.setUint16(at, v, true);
  const u32 = (at, v) => view.setUint32(at, v, true);
  let index = localSize;
  for (const {label, data, offset} of entries) {
    let crc = 0xffffffff;
    for (let i = 0; i < data.length; i++) crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 255];
    u32(offset, 0x04034b50);
    u16(offset + 4, 20);
    u16(offset + 6, 0x0800); // UTF-8. La méthode STORE vaut zéro.
    u16(offset + 12, 33); // Date DOS minimale, aucune date fournie par le classeur.
    u32(offset + 14, ~crc);
    u32(offset + 18, data.byteLength);
    u32(offset + 22, data.byteLength);
    u16(offset + 26, label.length);
    out.set(label, offset + 30);
    out.set(data, offset + 30 + label.length);
    u32(index, 0x02014b50);
    u16(index + 4, 20);
    // Les champs version requise à longueur des données supplémentaires sont identiques.
    out.set(out.subarray(offset + 4, offset + 30), index + 6);
    u32(index + 42, offset);
    out.set(label, index + 46);
    index += 46 + label.length;
  }
  u32(index, 0x06054b50);
  u16(index + 8, entries.length);
  u16(index + 10, entries.length);
  u32(index + 12, directorySize);
  u32(index + 16, localSize);
  return out;
}
