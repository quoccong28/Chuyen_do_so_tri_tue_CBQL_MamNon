"use strict";

window.createKpiWorkbook = (() => {
  const encoder = new TextEncoder();
  const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const spreadsheetNs = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const relationshipNs = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const packageNs = "http://schemas.openxmlformats.org/package/2006";
  const crcTable = Uint32Array.from({length:256}, (_, byte) => {
    for (let bit = 0; bit < 8; bit++) byte = (byte >>> 1) ^ ((byte & 1) ? 0xedb88320 : 0);
    return byte >>> 0;
  });

  function escapeXml(value) {
    return String(value ?? "").replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }

  function column(index) {
    let name = "";
    for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) {
      name = String.fromCharCode(65 + (n - 1) % 26) + name;
    }
    return name;
  }

  function worksheet({rows, widths, template = false}) {
    const end = column(Math.max(...rows.map(row => row.length)) - 1) + rows.length;
    const cols = widths.map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`).join("");
    const data = rows.map((row, i) => `<row r="${i + 1}"${template ? ` ht="${i === 4 ? 48 : i > 4 ? 48 : 24}" customHeight="1"` : ""}>` + row.map((value, j) => {
      const ref = `${column(j)}${i + 1}`;
      const style = template ? (i === 1 ? 1 : i === 2 ? 2 : i === 4 ? 3 : i > 4 ? ([6,9,13].includes(j) ? 5 : [14,15].includes(j) ? 6 : 4) : 0) : (i === 0 ? 3 : 4);
      if (value && typeof value === "object" && value.formula) return `<c r="${ref}" s="${style}"><f>${escapeXml(value.formula)}</f></c>`;
      return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
    }).join("") + "</row>").join("");
    return xmlHeader + `<worksheet xmlns="${spreadsheetNs}"><dimension ref="A1:${end}"/>` +
      `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${template ? 5 : 1}" topLeftCell="A${template ? 6 : 2}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
      `<cols>${cols}</cols><sheetData>${data}</sheetData><autoFilter ref="A${template ? 5 : 1}:${end}"/>` +
      (template ? '<mergeCells count="2"><mergeCell ref="A2:R2"/><mergeCell ref="A3:R3"/></mergeCells>' : '') + '</worksheet>';
  }

  // Write uncompressed ZIP entries, which are valid Open XML package parts.
  function zip(parts) {
    const files = [], directory = [];
    let offset = 0, directoryLength = 0;
    for (const [path, xml] of Object.entries(parts)) {
      const name = encoder.encode(path), bytes = encoder.encode(xml);
      let crc = 0xffffffff;
      for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
      crc = (crc ^ 0xffffffff) >>> 0;
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(12, 33, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, bytes.length, true);
      local.setUint32(22, bytes.length, true);
      local.setUint16(26, name.length, true);
      files.push(local.buffer, name, bytes);

      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      entry.setUint16(6, 20, true);
      entry.setUint16(14, 33, true);
      entry.setUint32(16, crc, true);
      entry.setUint32(20, bytes.length, true);
      entry.setUint32(24, bytes.length, true);
      entry.setUint16(28, name.length, true);
      entry.setUint32(42, offset, true);
      directory.push(entry.buffer, name);
      offset += 30 + name.length + bytes.length;
      directoryLength += 46 + name.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    const count = Object.keys(parts).length;
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, count, true);
    end.setUint16(10, count, true);
    end.setUint32(12, directoryLength, true);
    end.setUint32(16, offset, true);
    return new Blob([...files, ...directory, end.buffer], {
      type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
  }

  return sheets => {
    const sheetParts = sheets.map((_, i) => `xl/worksheets/sheet${i + 1}.xml`);
    const relations = sheets.map((_, i) =>
      `<Relationship Id="rId${i + 1}" Type="${relationshipNs}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("");
    const names = sheets.map(({name}, i) =>
      `<sheet name="${escapeXml(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("");
    const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
    const overrides = sheetParts.map(path => `<Override PartName="/${path}" ContentType="${type}.worksheet+xml"/>`).join("");
    return zip({
      "[Content_Types].xml":xmlHeader+`<Types xmlns="${packageNs}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/>${overrides}</Types>`,
      "_rels/.rels":xmlHeader+`<Relationships xmlns="${packageNs}/relationships"><Relationship Id="rId1" Type="${relationshipNs}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      "xl/workbook.xml":xmlHeader+`<workbook xmlns="${spreadsheetNs}" xmlns:r="${relationshipNs}"><bookViews><workbookView/></bookViews><sheets>${names}</sheets></workbook>`,
      "xl/_rels/workbook.xml.rels":xmlHeader+`<Relationships xmlns="${packageNs}/relationships">${relations}<Relationship Id="rId${sheets.length + 1}" Type="${relationshipNs}/styles" Target="styles.xml"/></Relationships>`,
      "xl/styles.xml":xmlHeader+`<styleSheet xmlns="${spreadsheetNs}"><fonts count="3"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="14"/><name val="Arial"/><color rgb="FF17365D"/></font><font><b/><sz val="10"/><name val="Arial"/><color rgb="FFFFFFFF"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4E78"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE2F0D9"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FFB0B0B0"/></left><right style="thin"><color rgb="FFB0B0B0"/></right><top style="thin"><color rgb="FFB0B0B0"/></top><bottom style="thin"><color rgb="FFB0B0B0"/></bottom></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="10" fontId="0" fillId="4" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs></styleSheet>`,
      ...Object.fromEntries(sheetParts.map((path, i) => [path, worksheet(sheets[i])])),
    });
  };
})();

