const BPMNDI_NS = "http://www.omg.org/spec/BPMN/20100524/DI";
const BPMN_NS = "http://www.omg.org/spec/BPMN/20100524/MODEL";

/**
 * Post-process BPMN XML to add isExpanded="false" on collapsed subprocess
 * shapes. bpmn-js uses a separate BPMNDiagram for collapsed subprocess
 * contents but doesn't always emit isExpanded, which causes Flowable Modeler
 * to treat them as plain tasks.
 */
export function patchCollapsedSubProcesses(xml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");

  if (doc.querySelector("parsererror")) return xml;

  // Collect all subProcess element IDs
  const subProcessIds = new Set<string>();
  for (const sp of doc.getElementsByTagNameNS(BPMN_NS, "subProcess")) {
    const id = sp.getAttribute("id");
    if (id) subProcessIds.add(id);
  }
  if (subProcessIds.size === 0) return xml;

  // Collect subprocess IDs that have their own BPMNDiagram (= collapsed)
  const collapsedIds = new Set<string>();
  for (const diagram of doc.getElementsByTagNameNS(BPMNDI_NS, "BPMNDiagram")) {
    const plane = diagram.getElementsByTagNameNS(BPMNDI_NS, "BPMNPlane")[0];
    if (!plane) continue;
    const bpmnElement = plane.getAttribute("bpmnElement");
    if (bpmnElement && subProcessIds.has(bpmnElement)) {
      collapsedIds.add(bpmnElement);
    }
  }
  if (collapsedIds.size === 0) return xml;

  // Add isExpanded="false" to matching BPMNShape elements
  let changed = false;
  for (const shape of doc.getElementsByTagNameNS(BPMNDI_NS, "BPMNShape")) {
    const bpmnElement = shape.getAttribute("bpmnElement");
    if (!bpmnElement || !collapsedIds.has(bpmnElement)) continue;
    if (shape.hasAttribute("isExpanded")) continue;
    shape.setAttribute("isExpanded", "false");
    changed = true;
  }

  if (!changed) return xml;
  return new XMLSerializer().serializeToString(doc);
}

/**
 * Download a string as a file in the browser.
 */
export function downloadFile(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Download raw bytes (e.g. a PNG) as a file.
 */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Convert an SVG string to a PNG blob via an off-screen canvas.
 */
export function svgToPng(svgString: string, scale = 2): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Could not get canvas 2D context"));
        return;
      }
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Canvas toBlob returned null"));
        }
      }, "image/png");
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load SVG as image"));
    };

    img.src = url;
  });
}
