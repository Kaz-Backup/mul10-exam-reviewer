function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.some(value => value.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    if (row.some(value => value.trim() !== "")) rows.push(row);
  }
  if (!rows.length) return [];

  const headers = rows.shift().map(header => header.trim().replace(/^\uFEFF/, ""));
  return rows.map(values => Object.fromEntries(
    headers.map((header, index) => [header, (values[index] || "").trim()])
  ));
}

export async function loadTracks() {
  const response = await fetch("./tracks.csv");
  if (!response.ok) throw new Error(`Could not load tracks.csv (${response.status}).`);

  const tracks = parseCSV(await response.text()).filter(track => track["Track No."]);
  if (!tracks.length) throw new Error("No tracks were found in tracks.csv.");
  return tracks;
}
