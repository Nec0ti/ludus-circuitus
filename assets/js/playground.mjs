import { createState, halfAdderBlueprint, isValidSignalName, nodeWidth, X } from "./engine.mjs";
import { createProjectState, evaluateProject, flattenProject, generateProjectVerilog, resetProject, tickProject, validateProject } from "./project.mjs";
import { errorCatalog, ludusError, normalizeLudusError } from "./errors.mjs";

const $ = (selector) => document.querySelector(selector);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const icons = { input: "IN", output: "OUT", constant: "#", and: "&", nand: "&○", or: "≥1", nor: "≥1○", xor: "=1", xnor: "=1○", not: "¬", mux: "MUX", signal: "SIG", register: "D" };
const labels = { input: "GİRİŞ", output: "ÇIKIŞ", constant: "SABİT", and: "AND", nand: "NAND", or: "OR", nor: "NOR", xor: "XOR", xnor: "XNOR", not: "NOT", mux: "SEÇİCİ", signal: "ARA SİNYAL", register: "YAZMAÇ" };
const storeKey = "ludus-circuitus-documents-v1";
const activeStoreKey = "ludus-circuitus-active-document-v1";
const maxImportBytes = 1024 * 1024;
const snapToGrid = (value) => Math.round(value / 20) * 20;

function snapBlueprintPositions(bp) {
  if (Array.isArray(bp?.nodes)) for (const node of bp.nodes) {
    if (Number.isFinite(node?.x)) node.x = snapToGrid(node.x);
    if (Number.isFinite(node?.y)) node.y = snapToGrid(node.y);
  }
  return bp;
}

function basicBlueprint(name = "yeni_devre") {
  return {
    version: 1, name,
    nodes: [
      { id: crypto.randomUUID(), type: "input", name: "giris", x: 80, y: 200 },
      { id: crypto.randomUUID(), type: "output", name: "cikis", x: 700, y: 200 }
    ],
    wires: []
  };
}

let documents = [{ id: crypto.randomUUID(), name: "top.bp", bp: snapBlueprintPositions(halfAdderBlueprint()) }];
let activeId = documents[0].id;
const historyLimit = 80;
let undoHistory = [];
let redoHistory = [];
let historySnapshot = JSON.stringify(documents);
let restoringHistory = false;
let selectedIds = new Set();
let pendingSource = null;
let wireDrag = null;
let selectedWire = null;
let consoleEntries = [];
let consoleOpen = false;
let camera = { x: 0, y: 0, zoom: 1 };
let cameraReady = false;
let cameraEngaged = false;
let signalAnimation = "stopped";
const renderedNodes = new Map();
let pointCache = new Map();
let state = { registers: projectState(documents[0]), inputs: {}, tick: 0 };

function activeDocument() { return documents.find((doc) => doc.id === activeId); }
// The diagnosis panel reads a snapshot and never mutates the active blueprint.
window.getActiveBlueprintForDiagnosis = () => structuredClone(activeDocument().bp);
function projectState(doc) { try { return createProjectState(documents, doc.bp.name); } catch { return createState(doc.bp); } }
function moduleBlueprint(node) { return documents.find((doc) => doc.bp.name === node.module)?.bp; }
function inputNodes(bp) { return bp.nodes.filter((node) => node.type === "input"); }
function hasRegisters(bp) { try { return flattenProject(documents, bp.name).bp.nodes.some((node) => node.type === "register"); } catch { return bp.nodes.some((node) => node.type === "register"); } }
function currentInputs(bp) { return Object.fromEntries(inputNodes(bp).map((node) => [node.name, state.inputs[node.name] ?? (nodeWidth(node) === 1 ? 0 : "0".repeat(nodeWidth(node)))])); }
function portInputs(node) { return node.type === "module" ? (moduleBlueprint(node)?.nodes.filter((item) => item.type === "input").map((item) => item.name) || []) : ({ and: ["a", "b"], nand: ["a", "b"], or: ["a", "b"], nor: ["a", "b"], xor: ["a", "b"], xnor: ["a", "b"], not: ["in"], signal: ["in"], register: ["d"], output: ["in"], mux: ["sel", "a", "b"] })[node.type] || []; }
function portOutputs(node) { return node.type === "module" ? (moduleBlueprint(node)?.nodes.filter((item) => item.type === "output").map((item) => item.name) || []) : ["input", "constant", "and", "nand", "or", "nor", "xor", "xnor", "not", "signal", "register", "mux"].includes(node.type) ? ["out"] : []; }

function displayValue(value, width) {
  const bits = String(value ?? X);
  if (width === 1 || /[^01]/.test(bits)) return bits;
  return `${Number.parseInt(bits, 2)} · ${bits}`;
}

function signalClass(value) {
  const bits = String(value ?? X);
  return bits.includes("X") ? "x" : bits.includes("1") ? "1" : "0";
}

function safeEvaluate(doc) {
  try {
    validateProject(documents);
    return evaluateProject(documents, doc.bp.name, currentInputs(doc.bp), state.registers);
  } catch (error) {
    return { values: Object.fromEntries(doc.bp.nodes.map((node) => [node.id, node.type === "input" ? state.inputs[node.name] ?? 0 : X])), outputs: {}, error };
  }
}

function recordError(error) {
  const normalized = normalizeLudusError(error), code = normalized.code;
  const existing = consoleEntries.find((entry) => entry.document === activeId && entry.code === code && entry.message === normalized.message);
  if (existing) return;
  consoleEntries.unshift({ document: activeId, file: activeDocument()?.name || "", code, message: normalized.message, time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) });
  consoleEntries = consoleEntries.slice(0, 40);
  consoleOpen = true;
  renderConsole();
}

function renderConsole() {
  const list = $("#console-entries"), panel = $("#console-panel"), toggle = $("#console-toggle");
  if (!list || !panel || !toggle) return;
  list.replaceChildren();
  toggle.textContent = `Konsol${consoleEntries.length ? ` · ${consoleEntries.length}` : ""}`;
  toggle.setAttribute("aria-expanded", String(consoleOpen));
  panel.classList.toggle("is-open", consoleOpen);
  if (!consoleEntries.length) {
    list.append(el("p", "cad-console-empty", "Hatalar ve bağlantı uyarıları burada görünür."));
    return;
  }
  for (const entry of consoleEntries) {
    const row = el("div", "cad-console-entry");
    const code = el("a", "cad-console-code", entry.code);
    code.href = `${$("#error-docs-base").dataset.base}${errorCatalog[entry.code].slug}/`;
    code.target = "_blank";
    code.rel = "noopener";
    code.setAttribute("aria-label", `${entry.code}: hata açıklamasını yeni sekmede aç`);
    row.append(code, el("span", "cad-console-message", entry.message), el("small", "cad-console-source", `${entry.file} · ${entry.time}`));
    list.append(row);
  }
}

function persist() {
  const snapshot = JSON.stringify({ documents, activeId });
  if (!restoringHistory && snapshot !== historySnapshot) {
    undoHistory.push(historySnapshot);
    if (undoHistory.length > historyLimit) undoHistory.shift();
    redoHistory = [];
    historySnapshot = snapshot;
    updateHistoryControls();
  }
  try {
    localStorage.setItem(storeKey, JSON.stringify(documents));
    localStorage.setItem(activeStoreKey, activeId);
    $("#save-state").innerHTML = "<i></i> Bu cihazda saklandı";
    return true;
  } catch {
    $("#save-state").textContent = "Yerel kayıt kullanılamıyor";
    return false;
  }
}

function updateHistoryControls() {
  const undo = $("#undo-bp"), redo = $("#redo-bp");
  if (!undo || !redo) return;
  undo.disabled = undoHistory.length === 0;
  redo.disabled = redoHistory.length === 0;
}

function restoreHistorySnapshot(snapshot) {
  ({ documents, activeId } = JSON.parse(snapshot));
  if (!documents.some((doc) => doc.id === activeId)) activeId = documents[0].id;
  selectedIds.clear();
  selectedWire = null;
  pendingSource = null;
  wireDrag = null;
  cameraReady = false;
  state = { registers: projectState(activeDocument()), inputs: {}, tick: 0 };
  historySnapshot = JSON.stringify({ documents, activeId });
  restoringHistory = true;
  render();
  persist();
  restoringHistory = false;
  updateHistoryControls();
}

function undo() {
  if (!undoHistory.length) return;
  redoHistory.push(historySnapshot);
  restoreHistorySnapshot(undoHistory.pop());
  announce("Son blueprint değişikliği geri alındı.");
}

function redo() {
  if (!redoHistory.length) return;
  undoHistory.push(historySnapshot);
  restoreHistorySnapshot(redoHistory.pop());
  announce("Blueprint değişikliği yine uygulandı.");
}

function renderTabs() {
  const tabs = $("#document-tabs");
  const tabList = el("div", "cad-document-tab-list");
  tabList.setAttribute("role", "tablist");
  tabList.setAttribute("aria-label", "Açık blueprint dosyaları");
  const closeControls = [];
  const selectTab = (id) => {
    switchDocument(id);
    tabs.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
  };
  tabs.replaceChildren();
  for (const doc of documents) {
    const wrap = el("div", `cad-tab-wrap${doc.id === activeId ? " is-active" : ""}`);
    wrap.setAttribute("role", "presentation");
    const button = el("button", `cad-document-tab has-close${doc.id === activeId ? " is-active" : ""}`, doc.name);
    button.type = "button";
    button.role = "tab";
    button.dataset.documentId = doc.id;
    button.tabIndex = doc.id === activeId ? 0 : -1;
    button.setAttribute("aria-selected", String(doc.id === activeId));
    button.addEventListener("click", () => selectTab(doc.id));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const index = documents.findIndex((item) => item.id === doc.id);
      const offset = event.key === "ArrowRight" ? 1 : -1;
      const next = documents[(index + offset + documents.length) % documents.length];
      selectTab(next.id);
    });
    button.addEventListener("dblclick", () => renameDocument(doc));
    const close = el("button", "cad-tab-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", `${doc.name} dosyasını kapat`);
    close.disabled = documents.length === 1;
    close.dataset.documentId = doc.id;
    close.addEventListener("click", () => deleteDocument(doc, close));
    wrap.append(button);
    tabList.append(wrap);
    tabs.append(close);
    closeControls.push({ button, close });
  }
  tabs.prepend(tabList);
  const add = el("button", "cad-add-tab", "+");
  add.type = "button";
  add.setAttribute("aria-label", "Yeni blueprint aç");
  add.addEventListener("click", newDocument);
  tabs.append(add);
  const positionCloseControls = () => {
    const tabsRect = tabs.getBoundingClientRect();
    for (const { button, close } of closeControls) {
      const rect = button.getBoundingClientRect();
      close.style.left = `${rect.right - tabsRect.left + tabs.scrollLeft - close.offsetWidth}px`;
      close.style.top = `${rect.top - tabsRect.top}px`;
      close.style.height = `${rect.height}px`;
    }
  };
  tabs.onscroll = positionCloseControls;
  positionCloseControls();
  tabs._tabResizeObserver?.disconnect();
  tabs._tabResizeObserver = new ResizeObserver(positionCloseControls);
  tabs._tabResizeObserver.observe(tabs);
  tabs._tabResizeObserver.observe(tabList);
}

function renameDocument(doc) {
  const entered = window.prompt("Blueprint adı (uzantı olmadan)", doc.bp.name);
  if (!entered) return;
  const name = entered.trim().replace(/\.bp$/i, "");
  if (name.length > 80 || !isValidSignalName(name) || documents.some((item) => item.id !== doc.id && item.bp.name === name)) return announce("Ad 1–80 karakter olmalı, Verilog'da geçerli ve benzersiz olmalı.");
  const previous = doc.bp.name;
  doc.bp.name = name;
  doc.name = `${name}.bp`;
  for (const item of documents) for (const node of item.bp.nodes) if (node.type === "module" && node.module === previous) {
    node.module = name;
    node.name = node.name.replace(previous, name);
  }
  render(); persist(); announce(`${previous}.bp yeniden adlandırıldı.`);
}

function deleteDocument(doc, closeButton) {
  if (documents.length === 1) return announce("Son blueprint dosyası kapatılamaz.");
  const users = documents.flatMap((item) => item.bp.nodes.filter((node) => node.type === "module" && node.module === doc.bp.name).map((node) => `${item.bp.name} içindeki ${node.name}`));
  if (!window.confirm(users.length ? `${doc.name} silinsin mi? Bağlı modül blokları da kaldırılır:\n${users.join("\n")}` : `${doc.name} silinsin mi?`)) {
    closeButton?.focus({ preventScroll: true });
    return;
  }
  for (const item of documents) {
    const removed = new Set(item.bp.nodes.filter((node) => node.type === "module" && node.module === doc.bp.name).map((node) => node.id));
    item.bp.nodes = item.bp.nodes.filter((node) => !removed.has(node.id));
    item.bp.wires = item.bp.wires.filter((wire) => !removed.has(wire.from.node) && !removed.has(wire.to.node));
  }
  documents = documents.filter((item) => item.id !== doc.id);
  if (activeId === doc.id) switchDocument(documents[0].id);
  else render();
  $("#document-tabs").querySelector('[role="tab"][aria-selected="true"]')?.focus();
  persist();
}

function renderModuleTools() {
  const shelf = $("#module-tools");
  if (!shelf) return;
  shelf.replaceChildren();
  for (const doc of documents.filter((item) => item.id !== activeId)) {
    const row = el("div", "cad-tool-row");
    const button = el("button", "cad-block-tool");
    button.type = "button";
    button.draggable = true;
    button.append(el("i", "cad-tool-symbol module-symbol", "BP"), el("span", "", doc.bp.name));
    button.addEventListener("click", () => addModule(doc.bp.name));
    button.addEventListener("dragstart", (event) => event.dataTransfer.setData("application/x-ludus-module", doc.bp.name));
    row.append(button);
    const help = el("a", "cad-help-icon");
    help.href = shelf.dataset.helpHref;
    help.target = "_blank";
    help.rel = "noopener";
    help.setAttribute("aria-label", `${doc.bp.name} modül yardımı, yeni sekmede`);
    const tooltip = el("span", "cad-tooltip", "Bu blueprint'i giriş ve çıkış portlarıyla tek blok olarak kullanır.");
    tooltip.setAttribute("role", "tooltip");
    help.append(el("span", "", "?"), tooltip);
    help.addEventListener("pointerenter", () => positionTooltip(help));
    help.addEventListener("focus", () => positionTooltip(help));
    row.append(help);
    shelf.append(row);
  }
  if (!shelf.children.length) shelf.append(el("small", "cad-module-empty", "Bir BP daha açınca burada modül olarak görünür."));
}

function positionTooltip(link) {
  const tooltip = link.querySelector(".cad-tooltip");
  const rect = link.getBoundingClientRect();
  tooltip.style.left = `${Math.max(8, Math.min(window.innerWidth - tooltip.offsetWidth - 8, rect.right + 8))}px`;
  tooltip.style.top = `${Math.max(8, Math.min(window.innerHeight - tooltip.offsetHeight - 8, rect.top))}px`;
}

function switchDocument(id) {
  stopSignalAnimation();
  const history = JSON.parse(historySnapshot);
  if (JSON.stringify(history.documents) === JSON.stringify(documents)) historySnapshot = JSON.stringify({ documents, activeId: id });
  activeId = id;
  selectedIds.clear();
  pendingSource = null;
  state = { registers: projectState(activeDocument()), inputs: {}, tick: 0 };
  render();
  persist();
}

function render() {
  const doc = activeDocument();
  const bp = doc.bp;
  const result = safeEvaluate(doc);
  $("#file-name").textContent = doc.name;
  $("#hdl-file").textContent = doc.name.replace(/\.bp$/, ".v");
  $("#canvas-mode").textContent = hasRegisters(bp) ? "SIRALI DEVRE · YÜKSELEN KENAR" : "KOMBİNASYONEL DEVRE · PARALEL YOLLAR";
  $(".cad-clock").classList.toggle("is-hidden", !hasRegisters(bp));
  $("#graph-status").textContent = result.error ? `${result.error.code || "VL9999"} · ${result.error.message}` : "Tüm girişler bağlı · Blueprint geçerli";
  $("#selection-info").textContent = selectedIds.size ? `${selectedIds.size} blok seçili · Delete ile sil` : "Blok seçili değil";
  renderTabs();
  renderModuleTools();
  renderNodes(bp, result.values);
  renderWires(bp, result.values);
  renderVariables(bp, result);
  renderSignalView(bp, result.values);
  updateCamera();
  try { $("#verilog-code").textContent = generateProjectVerilog(documents, bp.name); }
  catch (error) { if (!["VL1003", "VL3004"].includes(error.code)) recordError(error); $("#verilog-code").textContent = `// ${error.code || "VL9999"}: ${error.message}\n// Tüm portları bağladıktan sonra Verilog oluşur.`; }
  $("#tick-count").textContent = String(state.tick).padStart(3, "0");
  $("#step-sim").disabled = !hasRegisters(bp);
  $("#signal-view").classList.toggle("is-playing", signalAnimation === "playing");
  $("#signal-view").classList.toggle("is-paused", signalAnimation === "paused");
  $("#play-sim").setAttribute("aria-pressed", String(signalAnimation === "playing"));
  $("#pause-sim").disabled = signalAnimation !== "playing";
  $("#stop-sim").disabled = signalAnimation === "stopped";
}

function fitCamera() {
  const canvas = $("#blueprint-canvas"), nodes = activeDocument().bp.nodes;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const minX = Math.min(...nodes.map((node) => node.x)), minY = Math.min(...nodes.map((node) => node.y));
  const maxX = Math.max(...nodes.map((node) => node.x + 150)), maxY = Math.max(...nodes.map((node) => node.y + (node.type === "module" ? Math.max(88, 36 + Math.max(portInputs(node).length, portOutputs(node).length) * 16) : 88)));
  camera.zoom = Math.max(0.58, Math.min(1.5, (width - 64) / (maxX - minX), (height - 64) / (maxY - minY)));
  camera.x = (width - (maxX - minX) * camera.zoom) / 2 - minX * camera.zoom;
  camera.y = (height - (maxY - minY) * camera.zoom) / 2 - minY * camera.zoom;
  cameraReady = true;
  cameraEngaged = false;
}

function updateCamera() {
  const canvas = $("#blueprint-canvas"), world = $("#camera-world");
  if (!cameraReady) fitCamera();
  world.style.setProperty("--camera-zoom", camera.zoom);
  world.style.transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`;
  canvas.style.backgroundSize = `${20 * camera.zoom}px ${20 * camera.zoom}px, ${100 * camera.zoom}px ${100 * camera.zoom}px, ${100 * camera.zoom}px ${100 * camera.zoom}px`;
  canvas.style.backgroundPosition = `${camera.x}px ${camera.y}px, ${camera.x}px ${camera.y}px, ${camera.x}px ${camera.y}px`;
  $("#zoom-level").textContent = `${Math.round(camera.zoom * 100)}%`;
}

function screenToWorld(clientX, clientY) {
  const rect = $("#blueprint-canvas").getBoundingClientRect();
  return { x: Math.round(((clientX - rect.left - camera.x) / camera.zoom) / 20) * 20, y: Math.round(((clientY - rect.top - camera.y) / camera.zoom) / 20) * 20 };
}

function screenToWorldPoint(clientX, clientY) {
  const rect = $("#blueprint-canvas").getBoundingClientRect();
  return { x: (clientX - rect.left - camera.x) / camera.zoom, y: (clientY - rect.top - camera.y) / camera.zoom };
}

function renderNodes(bp, values) {
  const layer = $("#node-layer");
  layer.replaceChildren();
  renderedNodes.clear();
  for (const node of bp.nodes) {
    const card = el("article", `cad-node node-${node.type}${selectedIds.has(node.id) ? " is-selected" : ""}`);
    card.tabIndex = 0;
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", `${node.name || labels[node.type]} bloğu. Enter veya boşlukla seç, yön tuşlarıyla taşı, Delete ile sil.`);
    card.style.left = `${node.x}px`;
    card.style.top = `${node.y}px`;
    if (node.type === "module") card.style.height = `${Math.max(88, 36 + Math.max(portInputs(node).length, portOutputs(node).length) * 16)}px`;
    card.dataset.id = node.id;
    const header = el("div", "cad-node-head");
    header.append(el("span", "cad-node-icon", node.type === "module" ? "BP" : icons[node.type]));
    const title = el("button", "cad-node-name", node.type === "module" ? node.module : node.name || labels[node.type]);
    title.type = "button";
    title.title = "Yeniden adlandırmak için çift tıkla";
    title.addEventListener("click", (event) => event.stopPropagation());
    title.addEventListener("dblclick", (event) => {
      event.stopPropagation();
      if (!["input", "output", "signal"].includes(node.type)) return;
      const next = window.prompt("Sinyal adı (İngilizce harf, rakam ve _)", node.name);
      if (next === null) return;
      const name = next.trim();
      if (!isValidSignalName(name) || name.length > 40 || bp.nodes.some((item) => item.id !== node.id && ["input", "output", "signal"].includes(item.type) && item.name === name) || bp.nodes.some((item) => item.type === "register") && ["clk", "reset"].includes(name)) return announce("Sinyal adı geçerli, benzersiz olmalı ve clk/reset ile çakışmamalı.");
      node.name = name;
      render(); persist();
    });
    header.append(title);
    if (node.type !== "module" && selectedIds.has(node.id)) {
      const width = el("select", "cad-node-width");
      width.setAttribute("aria-label", `${labels[node.type]} bit genişliği`);
      Array.from({ length: 32 }, (_, index) => index + 1).forEach((bits) => {
        const option = el("option", "", `${bits} bit`); option.value = String(bits); option.selected = bits === nodeWidth(node); width.append(option);
      });
      width.addEventListener("pointerdown", (event) => event.stopPropagation());
      width.addEventListener("click", (event) => event.stopPropagation());
      width.addEventListener("change", () => setNodeWidth(node, Number(width.value)));
      header.append(width);
    }
    const remove = el("button", "cad-node-remove", "×");
    remove.type = "button";
    remove.setAttribute("aria-label", `${node.name || labels[node.type]} bloğunu sil`);
    remove.addEventListener("click", (event) => { event.stopPropagation(); removeNode(node.id); });
    header.append(remove);
    card.append(header);
    const ports = el("div", "cad-node-ports");
    for (const port of portInputs(node)) ports.append(makePort(node, port, "input"));
    const value = values[node.id] ?? X;
    const valueBadge = el(node.type === "constant" ? "button" : "span", `cad-node-value value-${signalClass(value)}`, displayValue(value, nodeWidth(node)));
    if (node.type === "constant") {
      valueBadge.type = "button";
      valueBadge.setAttribute("aria-label", `Sabit değerini düzenle: ${displayValue(value, nodeWidth(node))}`);
      valueBadge.addEventListener("pointerdown", (event) => event.stopPropagation());
      valueBadge.addEventListener("click", (event) => { event.stopPropagation(); editConstant(node); });
    }
    ports.append(valueBadge);
    for (const port of portOutputs(node)) ports.append(makePort(node, port, "output"));
    card.append(ports);
    card.addEventListener("pointerdown", (event) => beginDrag(event, node));
    card.addEventListener("click", () => { selectedIds = new Set([node.id]); render(); });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectedIds = new Set([node.id]);
        render();
        renderedNodes.get(node.id)?.focus({ preventScroll: true });
        return;
      }
      const delta = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
      if (!selectedIds.has(node.id) || !delta) return;
      event.preventDefault();
      for (const selected of bp.nodes.filter((item) => selectedIds.has(item.id))) {
        selected.x += delta[0];
        selected.y += delta[1];
      }
      render();
      persist();
      renderedNodes.get(node.id)?.focus({ preventScroll: true });
    });
    layer.append(card);
    renderedNodes.set(node.id, card);
  }
}

function setNodeWidth(node, width) {
  if (!Number.isInteger(width) || width < 1 || width > 32) { const error = ludusError("VL2001", "Bit genişliği 1–32 arasında olmalı."); recordError(error); return announce(error.message); }
  const oldWidth = nodeWidth(node), oldValue = node.type === "constant" ? String(node.value ?? 0) : null;
  node.width = width;
  if (node.type === "constant") node.value = width === 1 ? Number(oldValue.at(-1) === "1") : oldValue.padStart(width, "0").slice(-width);
  if (node.type === "input" && state.inputs[node.name] !== undefined && width !== oldWidth) {
    const oldBits = oldWidth === 1 ? String(state.inputs[node.name]) : String(state.inputs[node.name]);
    state.inputs[node.name] = width === 1 ? Number(oldBits.at(-1) === "1") : oldBits.replace(/[^01]/g, "0").padStart(width, "0").slice(-width);
  }
  if (node.type === "register") state.registers = projectState(activeDocument());
  render(); persist();
}

function decimalBits(value, width) {
  if (!/^\d+$/.test(value)) return null;
  const number = BigInt(value);
  if (number < 0n || number >= (1n << BigInt(width))) return null;
  const bits = number.toString(2).padStart(width, "0");
  return width === 1 ? Number(bits) : bits;
}

function editConstant(node) {
  const raw = window.prompt(`Sabit değeri (0–${(1n << BigInt(nodeWidth(node))) - 1n})`, String(BigInt(`0b${String(node.value).replaceAll("X", "0")}`)));
  if (raw === null) return;
  const value = decimalBits(raw.trim(), nodeWidth(node));
  if (value === null) { const error = ludusError("VL2002", `0 ile ${(1n << BigInt(nodeWidth(node))) - 1n} arasında bir tam sayı gir.`); recordError(error); return announce(error.message); }
  node.value = nodeWidth(node) === 1 ? value : value.toString(2).padStart(nodeWidth(node), "0");
  render(); persist();
}

function makePort(node, port, direction) {
  const button = el("button", `cad-port port-${direction}`, direction === "output" && node.type !== "module" ? "" : port.toUpperCase());
  button.type = "button";
  button.dataset.node = node.id;
  button.dataset.port = port;
  button.dataset.direction = direction;
  button.setAttribute("aria-label", `${node.name || labels[node.type]} ${port} ${direction === "output" ? "çıkışı" : "girişi"}`);
  button.title = direction === "output" ? "Bağlantı için giriş portuna sürükle. Klavyeyle Enter kullan." : "Uyumlu çıkıştan buraya sürükle. Klavyeyle Enter ile tamamla.";
  if (direction === "output" && pendingSource?.node === node.id) button.classList.add("is-pending");
  if (node.type === "module") {
    const all = direction === "input" ? portInputs(node) : portOutputs(node);
    const index = all.indexOf(port), top = 42 + index * 16;
    button.style.top = `${top}px`;
    button.style[direction === "input" ? "left" : "right"] = direction === "input" ? "-6px" : "4px";
  }
  button.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
    if (event.button === 0) beginWireDrag(event, { node: node.id, port });
  });
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    if (event.detail === 0) connectPort(node.id, port, direction);
  });
  return button;
}

function point(node, port, direction) {
  const key = `${node.id}:${direction}:${port}`;
  if (pointCache.has(key)) return pointCache.get(key);
  const button = [...(renderedNodes.get(node.id)?.querySelectorAll(".cad-port") || [])].find((item) => item.dataset.port === port && item.dataset.direction === direction);
  if (!button) return { x: node.x + (direction === "output" ? 150 : 0), y: node.y + 44 };
  const rect = button.getBoundingClientRect(), canvas = $("#blueprint-canvas").getBoundingClientRect();
  const result = { x: (rect.left + rect.width / 2 - canvas.left - camera.x) / camera.zoom, y: (rect.top + rect.height / 2 - canvas.top - camera.y) / camera.zoom };
  pointCache.set(key, result);
  return result;
}

function miniPoint(node, port, direction) {
  if (node.type === "module") return point(node, port, direction);
  if (direction === "output") return { x: node.x + 150, y: node.y + 44 };
  if (node.type === "mux") return { x: node.x, y: node.y + ({ sel: 27, a: 44, b: 61 }[port] || 44) };
  if (port === "a") return { x: node.x, y: node.y + 27 };
  if (port === "b") return { x: node.x, y: node.y + 59 };
  return { x: node.x, y: node.y + 44 };
}

function makePath(from, to, className, value) {
  const mid = Math.round(from.x + Math.max(38, (to.x - from.x) * 0.5));
  const radius = Math.min(12, Math.abs(mid - from.x) / 2, Math.abs(to.y - from.y) / 2);
  const dir = to.y >= from.y ? 1 : -1;
  const d = `M${from.x} ${from.y} H${mid - radius} Q${mid} ${from.y} ${mid} ${from.y + dir * radius} V${to.y - dir * radius} Q${mid} ${to.y} ${mid + radius} ${to.y} H${to.x}`;
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  path.setAttribute("class", `${className} signal-${signalClass(value)}`);
  return path;
}

function renderWires(bp, values) {
  const svg = $("#wire-layer");
  pointCache = new Map();
  svg.replaceChildren();
  const nodes = new Map(bp.nodes.map((node) => [node.id, node]));
  const paths = [];
  for (const wire of bp.wires) {
    const source = nodes.get(wire.from.node);
    const target = nodes.get(wire.to.node);
    if (!source || !target) continue;
    paths.push({ wire, source, target, from: point(source, wire.from.port, "output"), to: point(target, wire.to.port, "input") });
  }
  for (const { wire, source, target, from, to } of paths) {
    const path = makePath(from, to, "cad-wire", values[`${source.id}:${wire.from.port}`] ?? values[source.id] ?? X);
    path.dataset.fromNode = source.id;
    path.dataset.fromPort = wire.from.port;
    path.dataset.toNode = target.id;
    path.dataset.toPort = wire.to.port;
    const wireKey = `${wire.from.node}:${wire.from.port}>${wire.to.node}:${wire.to.port}`;
    path.dataset.wireKey = wireKey;
    path.setAttribute("role", "button");
    path.setAttribute("tabindex", "0");
    path.setAttribute("aria-label", `${source.name || labels[source.type]} çıkışından ${target.name || labels[target.type]} girişine bağlantı. Seç ve Delete ile kaldır.`);
    if (selectedWire === wireKey) path.classList.add("is-selected");
    path.addEventListener("pointerdown", (event) => event.stopPropagation());
    path.addEventListener("click", (event) => { event.stopPropagation(); selectedIds.clear(); selectedWire = wireKey; path.classList.add("is-selected"); announce("Kablo seçildi · Delete ile kaldır."); });
    path.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectedIds.clear(); selectedWire = wireKey; path.classList.add("is-selected"); announce("Kablo seçildi · Delete ile kaldır."); } });
    svg.append(path);
  }
  if (pendingSource) {
    const source = nodes.get(pendingSource.node);
    if (source) svg.append(makePath(point(source, pendingSource.port, "output"), { x: source.x + 260, y: source.y + 44 }, "cad-wire wire-pending", X));
  }
  if (wireDrag) {
    const source = nodes.get(wireDrag.from.node);
    if (source) svg.append(makePath(point(source, wireDrag.from.port, "output"), wireDrag.point, "cad-wire wire-pending", X));
  }
}

function renderVariables(bp, result) {
  const list = $("#variable-list");
  list.replaceChildren();
  const vars = bp.nodes.filter((node) => ["input", "output", "signal", "register"].includes(node.type));
  $("#variable-count").textContent = `${vars.length} SİNYAL`;
  for (const node of vars) {
    const value = node.type === "input" ? state.inputs[node.name] ?? 0 : node.type === "output" ? result.outputs[node.name] ?? X : node.type === "signal" ? result.values[node.id] ?? X : state.registers[node.id] ?? X;
    const item = node.type === "input" ? el("button", "cad-variable is-input") : el("div", "cad-variable");
    item.dataset.node = node.id;
    if (node.type === "input") {
      item.type = "button";
      item.addEventListener("click", () => {
        const width = nodeWidth(node), current = state.inputs[node.name] ?? (width === 1 ? 0 : "0".repeat(width));
        if (width === 1) state.inputs[node.name] = current ? 0 : 1;
        else {
          const entered = window.prompt(`${node.name} için onluk değer (0–${(1n << BigInt(width)) - 1n})`, String(BigInt(`0b${current}`)));
          if (entered === null) return;
          const next = decimalBits(entered.trim(), width);
          if (next === null) return announce(`0 ile ${(1n << BigInt(width)) - 1n} arasında bir tam sayı gir.`);
          state.inputs[node.name] = next;
        }
        const result = safeEvaluate(activeDocument());
        const outputs = activeDocument().bp.nodes.filter((item) => item.type === "output").map((item) => `${item.name}: ${displayValue(result.outputs[item.name] ?? X, nodeWidth(item))}`).join(", ");
        render();
        [...list.querySelectorAll(".cad-variable.is-input")].find((item) => item.dataset.node === node.id)?.focus({ preventScroll: true });
        announce(`Giriş ${node.name}: ${displayValue(state.inputs[node.name], width)}.${outputs ? ` Çıkışlar: ${outputs}.` : ""}`);
      });
    }
    item.append(el("span", "cad-variable-name", node.name || (node.type === "register" ? "Q" : "Sinyal")));
    item.append(el("span", `cad-variable-value value-${signalClass(value)}`, displayValue(value, nodeWidth(node))));
    item.append(el("small", "", node.type === "input" ? `Giriş · ${nodeWidth(node)} bit · değiştir` : node.type === "register" ? `Yazmaç · ${nodeWidth(node)} bit` : node.type === "signal" ? `Ara sinyal · ${nodeWidth(node)} bit` : `Çıkış · ${nodeWidth(node)} bit`));
    list.append(item);
  }
}

function renderSignalView(bp, values) {
  const host = $("#signal-view");
  host.replaceChildren();
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 900 600");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Blueprint bağlantılarının mantıksal sinyal değerleri");
  const nodes = new Map(bp.nodes.map((node) => [node.id, node]));
  for (const wire of bp.wires) {
    const source = nodes.get(wire.from.node), target = nodes.get(wire.to.node);
    if (source && target) svg.append(makePath(miniPoint(source, wire.from.port, "output"), miniPoint(target, wire.to.port, "input"), "cad-mini-wire", values[`${source.id}:${wire.from.port}`] ?? values[source.id] ?? X));
  }
  for (const node of bp.nodes) {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("transform", `translate(${node.x} ${node.y})`);
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("width", "150"); rect.setAttribute("height", "88"); rect.setAttribute("rx", "9");
    rect.setAttribute("class", `cad-mini-node mini-${node.type}`);
    group.append(rect);
    const title = document.createElementNS("http://www.w3.org/2000/svg", "text");
    title.setAttribute("x", "75"); title.setAttribute("y", "35"); title.setAttribute("text-anchor", "middle");
    title.setAttribute("class", "cad-mini-title"); title.textContent = node.name || labels[node.type]; group.append(title);
    const value = document.createElementNS("http://www.w3.org/2000/svg", "text");
    value.setAttribute("x", "75"); value.setAttribute("y", "67"); value.setAttribute("text-anchor", "middle");
    value.setAttribute("class", `cad-mini-value value-${signalClass(values[node.id] ?? X)}`); value.textContent = displayValue(values[node.id] ?? X, nodeWidth(node)); group.append(value);
    svg.append(group);
  }
  host.append(svg);
}

function portWidth(node, port, direction) {
  if (node.type === "module") {
    const type = direction === "output" ? "output" : "input";
    const childPort = moduleBlueprint(node)?.nodes.find((item) => item.type === type && item.name === port);
    return childPort ? nodeWidth(childPort) : undefined;
  }
  return node.type === "mux" && port === "sel" ? 1 : nodeWidth(node);
}

function connectWire(from, to) {
  const bp = activeDocument().bp;
  const source = bp.nodes.find((node) => node.id === from.node), target = bp.nodes.find((node) => node.id === to.node);
  if (!source || !target || !portOutputs(source).includes(from.port) || !portInputs(target).includes(to.port)) {
    const error = ludusError("VL1001", "Kabloyu bir çıkış portundan uyumlu bir giriş portuna bırak.");
    recordError(error); announce(error.message); return false;
  }
  const sourceWidth = portWidth(source, from.port, "output"), targetWidth = portWidth(target, to.port, "input");
  if (sourceWidth !== targetWidth) {
    const error = ludusError("VL0001", `Bit genişliği uyuşmuyor: ${source.name || labels[source.type]} ${sourceWidth} bit, ${target.name || labels[target.type]} ${targetWidth} bit. Aynı genişlikte port seç.`);
    recordError(error); announce(error.message); return false;
  }
  const existing = bp.wires.find((wire) => wire.to.node === to.node && wire.to.port === to.port);
  if (existing) {
    if (existing.from.node === from.node && existing.from.port === from.port) { announce("Bu bağlantı zaten var."); return true; }
    const error = ludusError("VL1002", "Bu giriş portu zaten bağlı. Önce mevcut kabloyu seçip Delete ile kaldır.");
    recordError(error); announce(error.message); return false;
  }
  if (createsCombinationalLoop(bp, from, to)) {
    const error = ludusError("VL1004", "Bu kablo kombinasyonel döngü oluşturur. Geri besleme için bir Yazmaç kullan.");
    recordError(error); announce(error.message); return false;
  }
  const wire = { from: { ...from }, to: { ...to } };
  bp.wires.push(wire);
  try {
    validateProject(documents);
  } catch (error) {
    if (!["VL1003", "VL3004"].includes(error.code)) {
      bp.wires.pop(); recordError(error); announce(error.message); return false;
    }
  }
  pendingSource = null;
  selectedWire = null;
  render(); persist(); announce("Bağlantı eklendi.");
  return true;
}

function createsCombinationalLoop(bp, from, to) {
  const nodes = new Map(bp.nodes.map((node) => [node.id, node]));
  const source = nodes.get(from.node), target = nodes.get(to.node);
  if (!source || !target || ["input", "register"].includes(source.type) || ["input", "register"].includes(target.type)) return false;
  const pending = [to.node], seen = new Set();
  while (pending.length) {
    const id = pending.pop();
    if (id === from.node) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const wire of bp.wires) {
      const next = nodes.get(wire.to.node), previous = nodes.get(wire.from.node);
      if (wire.from.node === id && next && previous && !["input", "register"].includes(next.type) && !["input", "register"].includes(previous.type)) pending.push(next.id);
    }
  }
  return false;
}

function removeSelectedWire() {
  if (!selectedWire) return false;
  const [from, to] = selectedWire.split(">");
  const [fromNode, fromPort] = from.split(":");
  const [toNode, toPort] = to.split(":");
  activeDocument().bp.wires = activeDocument().bp.wires.filter((wire) => !(wire.from.node === fromNode && wire.from.port === fromPort && wire.to.node === toNode && wire.to.port === toPort));
  selectedWire = null;
  render(); persist(); announce("Bağlantı kaldırıldı.");
  return true;
}

function connectPort(nodeId, port, direction) {
  if (direction === "output") {
    pendingSource = { node: nodeId, port };
    announce("Giriş portunu odakta Enter ile seç. Vazgeçmek için Escape.");
    renderWires(activeDocument().bp, safeEvaluate(activeDocument()).values);
    return;
  }
  if (!pendingSource) return;
  if (!connectWire(pendingSource, { node: nodeId, port })) return;
  [...(renderedNodes.get(nodeId)?.querySelectorAll(".cad-port") || [])].find((button) => button.dataset.port === port && button.dataset.direction === "input")?.focus({ preventScroll: true });
}

function beginWireDrag(event, from) {
  if (event.button !== 0 || event.pointerType === "mouse" && event.buttons !== 1) return;
  event.preventDefault();
  pendingSource = null;
  wireDrag = { pointerId: event.pointerId, from, point: screenToWorldPoint(event.clientX, event.clientY) };
  renderWires(activeDocument().bp, safeEvaluate(activeDocument()).values);
}

function cancelWireDrag() {
  if (!wireDrag && !pendingSource) return;
  wireDrag = null; pendingSource = null;
  render();
}

window.addEventListener("pointermove", (event) => {
  if (!wireDrag || event.pointerId !== wireDrag.pointerId) return;
  wireDrag.point = screenToWorldPoint(event.clientX, event.clientY);
  renderWires(activeDocument().bp, safeEvaluate(activeDocument()).values);
});
window.addEventListener("pointerup", (event) => {
  if (!wireDrag || event.pointerId !== wireDrag.pointerId) return;
  const from = wireDrag.from, target = [...document.querySelectorAll(".cad-port")].find((port) => {
    const rect = port.getBoundingClientRect();
    return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
  });
  wireDrag = null;
  if (target) connectWire(from, { node: target.dataset.node, port: target.dataset.port });
  else { renderWires(activeDocument().bp, safeEvaluate(activeDocument()).values); announce("Bağlantı iptal edildi; kablo boş alana bırakıldı."); }
});
window.addEventListener("pointercancel", (event) => { if (wireDrag?.pointerId === event.pointerId) cancelWireDrag(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && (wireDrag || pendingSource)) cancelWireDrag(); });

function beginDrag(event, node) {
  if (event.button !== 0 || event.target.closest("button")) return;
  if (!selectedIds.has(node.id)) {
    selectedIds = new Set([node.id]);
    for (const [id, card] of renderedNodes) card.classList.toggle("is-selected", id === node.id);
  }
  const bp = activeDocument().bp;
  const moving = bp.nodes.filter((item) => selectedIds.has(item.id));
  const origins = new Map(moving.map((item) => [item.id, { x: item.x, y: item.y }]));
  const startX = event.clientX, startY = event.clientY;
  event.currentTarget.setPointerCapture(event.pointerId);
  const card = event.currentTarget;
  const move = (e) => {
    const dx = snapToGrid((e.clientX - startX) / camera.zoom), dy = snapToGrid((e.clientY - startY) / camera.zoom);
    for (const item of moving) {
      item.x = origins.get(item.id).x + dx;
      item.y = origins.get(item.id).y + dy;
      const element = renderedNodes.get(item.id);
      element.style.left = `${item.x}px`;
      element.style.top = `${item.y}px`;
    }
    updateCamera();
    const result = safeEvaluate(activeDocument());
    renderWires(bp, result.values);
    renderSignalView(bp, result.values);
  };
  const up = () => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerup", up); render(); persist(); };
  card.addEventListener("pointermove", move);
  card.addEventListener("pointerup", up, { once: true });
}

function addNode(type, at = null) {
  const bp = activeDocument().bp;
  const count = bp.nodes.filter((node) => node.type === type).length;
  if (type === "input" && count >= 12) return announce("Bir devrede en fazla 12 giriş ekleyebilirsin.");
  const index = bp.nodes.length;
  const x = at ? snapToGrid(at.x) : type === "input" ? 60 : type === "output" ? 700 : snapToGrid(310 + (index % 2) * 190);
  const y = at ? snapToGrid(at.y) : snapToGrid(60 + Math.floor(index / 2) % 5 * 100);
  const defaultName = type === "input" ? `giris${count ? count + 1 : ""}` : type === "output" ? `cikis${count ? count + 1 : ""}` : `ara_sinyal_${count + 1}`;
  let name = ["input", "output", "signal"].includes(type) ? defaultName : "";
  if (type === "signal") while (bp.nodes.some((item) => item.name === name)) name += "_";
  const node = { id: crypto.randomUUID(), type, name, x, y, ...(type === "constant" ? { value: 0 } : {}) };
  bp.nodes.push(node);
  selectedIds = new Set([node.id]);
  render();
  persist();
}

function addModule(moduleName, at = null) {
  const bp = activeDocument().bp;
  const index = bp.nodes.length;
  const count = bp.nodes.filter((node) => node.type === "module" && node.module === moduleName).length;
  const node = { id: crypto.randomUUID(), type: "module", module: moduleName, name: `${moduleName}_${count + 1}`, x: at ? snapToGrid(at.x) : snapToGrid(310 + (index % 2) * 190), y: at ? snapToGrid(at.y) : snapToGrid(60 + Math.floor(index / 2) % 5 * 100) };
  bp.nodes.push(node);
  selectedIds = new Set([node.id]);
  render();
  persist();
}

function removeNode(id) {
  removeNodes(new Set([id]));
}

function removeSelectedNodes() {
  if (selectedIds.size) removeNodes(new Set(selectedIds));
}

function removeNodes(ids) {
  const bp = activeDocument().bp;
  const focusedNode = document.activeElement?.closest?.(".cad-node")?.dataset.id;
  bp.nodes = bp.nodes.filter((node) => !ids.has(node.id));
  bp.wires = bp.wires.filter((wire) => !ids.has(wire.from.node) && !ids.has(wire.to.node));
  for (const id of ids) if (state.registers[id] !== undefined) delete state.registers[id];
  selectedIds = new Set();
  selectedWire = null;
  render();
  if (focusedNode) (renderedNodes.get(focusedNode) || renderedNodes.values().next().value || $("#blueprint-canvas")).focus({ preventScroll: true });
  persist();
}

function newDocument() {
  if (documents.length >= 8) return announce("Aynı anda en fazla 8 blueprint açık tutabilirsin.");
  stopSignalAnimation();
  const doc = { id: crypto.randomUUID(), name: `devre${documents.length + 1}.bp`, bp: basicBlueprint(`devre${documents.length + 1}`) };
  documents.push(doc);
  activeId = doc.id;
  cameraReady = false;
  state = { registers: projectState(doc), inputs: {}, tick: 0 };
  render();
  persist();
}

function saveLocal() { announce(persist() ? "Blueprint bu cihazda kaydedildi." : "Blueprint bu cihazda kaydedilemedi."); }
function exportBlueprint() {
  const doc = activeDocument();
  snapBlueprintPositions(doc.bp);
  persist();
  const blob = new Blob([JSON.stringify(doc.bp, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob); link.download = doc.name;
  link.click(); URL.revokeObjectURL(link.href);
}

async function importBlueprint(file) {
  if (file.size > maxImportBytes) { const error = ludusError("VL6002", "Blueprint dosyası 1 MB sınırını aşıyor."); recordError(error); return announce(error.message); }
  const doc = activeDocument(), previous = { bp: doc.bp, name: doc.name };
  try {
    const bp = JSON.parse(await file.text());
      doc.bp = snapBlueprintPositions(bp);
    doc.name = file.name.endsWith(".bp") ? file.name : `${bp.name}.bp`;
    validateProject(documents);
    state = { registers: projectState(doc), inputs: {}, tick: 0 };
    stopSignalAnimation();
    render(); persist(); announce("Blueprint açıldı.");
  } catch (error) { doc.bp = previous.bp; doc.name = previous.name; const diagnostic = error.code ? error : ludusError("VL6001", "Dosya açılamadı: geçerli bir BP JSON dosyası seç."); recordError(diagnostic); announce(diagnostic.message); }
}

function announce(message) { $("#sim-status").textContent = message; }
function stopSignalAnimation() { signalAnimation = "stopped"; }

function play() {
  try { validateProject(documents); }
  catch (error) { recordError(error); announce(error.message); return; }
  signalAnimation = "playing";
  announce("Sağdaki devrede mantıksal sinyal yolları canlandırılıyor. Giriş ve yazmaç değerleri değişmez.");
  render();
}

function pauseSignalAnimation() {
  if (signalAnimation !== "playing") return;
  signalAnimation = "paused";
  announce("Sinyal görselleştirmesi duraklatıldı; devre değerleri değişmedi.");
  render();
}

function stopSignalAnimationAndAnnounce() {
  stopSignalAnimation();
  announce("Sinyal görselleştirmesi durduruldu ve başa alındı; devre değerleri değişmedi.");
  render();
}

function tickOnce() {
  const bp = activeDocument().bp;
  if (!hasRegisters(bp)) return announce("Bu devrede yazmaç olmadığı için clock tiki yok; girişleri değiştirerek sinyali izle.");
  try {
    validateProject(documents);
    state.registers = tickProject(documents, bp.name, currentInputs(bp), state.registers);
    state.tick++;
    $("#clock-led").classList.add("is-on");
    window.setTimeout(() => $("#clock-led").classList.remove("is-on"), 140);
    render();
    announce(`Yükselen kenar ${state.tick}: yazmaç değerleri birlikte güncellendi.`);
    return true;
  } catch (error) { recordError(error); announce(error.message); return false; }
}

$("#play-sim").addEventListener("click", play);
$("#step-sim").addEventListener("click", tickOnce);
$("#pause-sim").addEventListener("click", pauseSignalAnimation);
$("#stop-sim").addEventListener("click", stopSignalAnimationAndAnnounce);
$("#reset-sim").addEventListener("click", () => { try { state.registers = resetProject(documents, activeDocument().bp.name); } catch { state.registers = createState(activeDocument().bp); } state.tick = 0; render(); announce("Yazmaç değerleri sıfırlandı; girişler değişmedi."); });
$("#step-speed").addEventListener("change", () => { document.documentElement.style.setProperty("--cad-signal-duration", `${Number($("#step-speed").value) / 1000}s`); });
document.documentElement.style.setProperty("--cad-signal-duration", `${Number($("#step-speed").value) / 1000}s`);
document.querySelectorAll("[data-add]").forEach((button) => {
  button.draggable = true;
  button.setAttribute("aria-description", "Tıklayarak veya dokunarak ekle; mobilde simgesinden sürükleyerek tuvale yerleştir.");
  button.querySelector(".cad-tool-symbol")?.setAttribute("title", "Mobilde simgesinden tutup sürükle");
  button.addEventListener("click", () => addNode(button.dataset.add));
  button.addEventListener("dragstart", (event) => event.dataTransfer.setData("application/x-ludus-block", button.dataset.add));
  button.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !event.target.closest(".cad-tool-symbol")) return;
    const pointerId = event.pointerId, startX = event.clientX, startY = event.clientY;
    let dragging = false, preview = null;
    const move = (next) => {
      if (next.pointerId !== pointerId) return;
      if (!dragging && Math.hypot(next.clientX - startX, next.clientY - startY) > 8) {
        dragging = true;
        preview = button.cloneNode(true);
        preview.classList.add("cad-touch-drag-preview");
        preview.setAttribute("aria-hidden", "true");
        document.body.append(preview);
      }
      if (dragging) {
        preview.style.left = `${next.clientX}px`;
        preview.style.top = `${next.clientY}px`;
      }
    };
    const cleanup = () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", cancel);
      preview?.remove();
    };
    const suppressHandledTouchClick = (click) => {
      click.preventDefault();
      click.stopImmediatePropagation();
    };
    const up = (next) => {
      if (next.pointerId !== pointerId) return;
      cleanup();
      // Some touch UAs omit the compatibility click after a drag; handle taps here too.
      button.addEventListener("click", suppressHandledTouchClick, { capture: true, once: true });
      window.setTimeout(() => button.removeEventListener("click", suppressHandledTouchClick, true), 0);
      if (!dragging) {
        addNode(button.dataset.add);
        return;
      }
      const bounds = canvas.getBoundingClientRect();
      if (next.clientX >= bounds.left && next.clientX <= bounds.right && next.clientY >= bounds.top && next.clientY <= bounds.bottom) {
        addNode(button.dataset.add, screenToWorld(next.clientX, next.clientY));
      } else announce("Blok tuvalin dışına bırakıldı; eklenmedi.");
    };
    const cancel = (next) => { if (next.pointerId === pointerId) cleanup(); };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", cancel);
  });
});
document.querySelectorAll(".cad-help-icon").forEach((link) => {
  const position = () => {
    const tooltip = link.querySelector(".cad-tooltip");
    const rect = link.getBoundingClientRect();
    tooltip.style.left = `${Math.max(8, Math.min(window.innerWidth - tooltip.offsetWidth - 8, rect.right + 8))}px`;
    tooltip.style.top = `${Math.max(8, Math.min(window.innerHeight - tooltip.offsetHeight - 8, rect.top))}px`;
  };
  link.addEventListener("pointerenter", position);
  link.addEventListener("focus", position);
});
$("#new-bp").addEventListener("click", newDocument);
$("#save-bp").addEventListener("click", saveLocal);
$("#undo-bp").addEventListener("click", undo);
$("#redo-bp").addEventListener("click", redo);
$("#export-bp").addEventListener("click", exportBlueprint);
$("#import-bp").addEventListener("click", () => $("#import-file").click());
$("#import-file").addEventListener("change", (event) => { if (event.target.files[0]) importBlueprint(event.target.files[0]); event.target.value = ""; });
$("#copy-verilog").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("#verilog-code").textContent); announce("Verilog kodu panoya kopyalandı."); } catch { announce("Tarayıcı panoya erişim izni vermedi."); } });
document.addEventListener("keydown", (event) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName) || event.ctrlKey || event.metaKey) return;
  if (event.key === "Delete" && selectedWire) { event.preventDefault(); removeSelectedWire(); return; }
  if (event.key === "Delete" && selectedIds.size) removeSelectedNodes();
  const shortcuts = { i: "input", o: "output", a: "and", r: "or", x: "xor", n: "not", q: "register" };
  if (shortcuts[event.key.toLowerCase()]) addNode(shortcuts[event.key.toLowerCase()]);
});
document.addEventListener("keydown", (event) => {
  if (!(event.ctrlKey || event.metaKey) || ["INPUT", "TEXTAREA", "SELECT"].includes(event.target?.tagName) || event.target?.isContentEditable) return;
  const key = event.key.toLowerCase();
  if (key === "z" && event.shiftKey) { event.preventDefault(); redo(); }
  else if (key === "z") { event.preventDefault(); undo(); }
  else if (key === "y") { event.preventDefault(); redo(); }
});
$("#console-toggle").addEventListener("click", () => { consoleOpen = !consoleOpen; renderConsole(); });
$("#console-clear").addEventListener("click", () => { consoleEntries = []; consoleOpen = true; renderConsole(); });

const canvas = $("#blueprint-canvas"), caller = $("#node-caller"), search = $("#node-search"), options = $("#node-options"), selectionBox = $("#selection-box");
$("#shelf-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget, expanded = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(expanded));
  button.closest(".cad-tools").classList.toggle("is-open", expanded);
  button.textContent = expanded ? "Blokları gizle −" : "Blokları göster ＋";
});
let spaceDown = false;
let callerEntries = [];
let callerIndex = 0;
function describeBlock(type) {
  return ({ input: "Seçilen bit genişliğinde onluk giriş değeri verir.", output: "Bir mantık yolunun sonucunu gösterir.", constant: "Sabit bir onluk değeri bit dizisine çevirir.", and: "Her bit konumunda iki giriş de 1 ise 1 üretir.", nand: "AND sonucundaki her biti tersine çevirir.", or: "Her bit konumunda en az bir giriş 1 ise 1 üretir.", nor: "OR sonucundaki her biti tersine çevirir.", xor: "Her bit konumunda girişler farklıysa 1 üretir.", xnor: "XOR sonucundaki her biti tersine çevirir.", not: "Girişin her bitini tersine çevirir.", mux: "Seçim girişi a veya b yolundan birini çıkışa bağlar.", signal: "Bir sinyale ad verir; değer saklamaz.", register: "Değeri clock tikinde saklar." })[type] || "";
}
function matchingBlocks(query = "") {
  const q = query.trim().toLocaleLowerCase("tr");
  const blocks = Object.entries(labels).map(([type, label]) => ({ type, label, description: describeBlock(type), search: `${type} ${label} ${describeBlock(type)}`.toLocaleLowerCase("tr") }));
  for (const doc of documents.filter((item) => item.id !== activeId)) blocks.push({ type: "module", moduleName: doc.bp.name, label: doc.bp.name, description: "Giriş ve çıkış portları olan başka bir blueprint.", search: `${doc.bp.name} ${doc.name} modül blueprint`.toLocaleLowerCase("tr") });
  const synonyms = { and: "ve", or: "veya", xor: "ayrık veya", not: "değil", register: "yazmaç", input: "giriş in", output: "çıkış out", module: "bp" };
  return blocks.filter((item) => !q || item.search.includes(q) || synonyms[item.type]?.includes(q));
}
function renderCallerOptions() {
  callerEntries = matchingBlocks(search.value);
  callerIndex = Math.min(callerIndex, Math.max(0, callerEntries.length - 1));
  options.replaceChildren();
  callerEntries.forEach((item, index) => {
    const row = el("li");
    row.setAttribute("role", "presentation");
    const option = el("button", "btn btn-ghost cad-node-option");
    option.type = "button";
    option.id = `node-option-${index}`;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", String(index === callerIndex));
    option.append(el("strong", "", item.label), el("small", "", item.description));
    option.addEventListener("pointerenter", () => { callerIndex = index; syncCallerHighlight(); });
    option.addEventListener("click", () => addCallerEntry(item));
    row.append(option);
    options.append(row);
  });
  if (!callerEntries.length) options.append(el("li", "cad-node-empty", "Bu aramayla eşleşen blok yok."));
  syncCallerHighlight();
}
function syncCallerHighlight() {
  [...options.querySelectorAll('[role="option"]')].forEach((option, index) => {
    option.setAttribute("aria-selected", String(index === callerIndex));
  });
  search.setAttribute("aria-activedescendant", callerEntries.length ? `node-option-${callerIndex}` : "");
}
function closeNodeCaller(returnFocus = false) {
  caller.hidden = true;
  search.setAttribute("aria-expanded", "false");
  if (returnFocus) canvas.focus();
}
function addCallerEntry(item) {
  const position = JSON.parse(search.dataset.world || "null");
  closeNodeCaller();
  if (item.type === "module") addModule(item.moduleName, position);
  else addNode(item.type, position);
}
function openNodeCaller(clientX, clientY) {
  const bounds = canvas.getBoundingClientRect();
  search.dataset.world = JSON.stringify(screenToWorld(clientX, clientY));
  caller.hidden = false;
  search.setAttribute("aria-expanded", "true");
  search.value = "";
  callerIndex = 0;
  renderCallerOptions();
  caller.style.left = `${Math.max(8, Math.min(bounds.width - 300, clientX - bounds.left))}px`;
  caller.style.top = `${Math.max(8, Math.min(bounds.height - 360, clientY - bounds.top))}px`;
  search.focus();
  search.select();
}
function panByPointer(event) {
  event.preventDefault();
  const start = { x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y };
  canvas.setPointerCapture(event.pointerId);
  const move = (next) => {
    camera.x = start.cameraX + next.clientX - start.x;
    camera.y = start.cameraY + next.clientY - start.y;
    cameraEngaged = true;
    updateCamera();
  };
  const up = () => { canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up, { once: true });
}
function beginSelection(event) {
  event.preventDefault();
  const startX = event.clientX, startY = event.clientY, rect = canvas.getBoundingClientRect();
  const original = event.shiftKey ? new Set(selectedIds) : new Set();
  let moved = false;
  canvas.setPointerCapture(event.pointerId);
  const move = (next) => {
    const dx = next.clientX - startX, dy = next.clientY - startY;
    if (Math.hypot(dx, dy) > 4) moved = true;
    if (!moved) return;
    const left = Math.min(startX, next.clientX) - rect.left, top = Math.min(startY, next.clientY) - rect.top;
    selectionBox.hidden = false;
    selectionBox.style.left = `${left}px`; selectionBox.style.top = `${top}px`;
    selectionBox.style.width = `${Math.abs(dx)}px`; selectionBox.style.height = `${Math.abs(dy)}px`;
  };
  const up = (next) => {
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    selectionBox.hidden = true;
    if (moved) {
      const box = { left: Math.min(startX, next.clientX), right: Math.max(startX, next.clientX), top: Math.min(startY, next.clientY), bottom: Math.max(startY, next.clientY) };
      selectedIds = new Set([...original, ...activeDocument().bp.nodes.filter((node) => {
        const nodeRect = renderedNodes.get(node.id).getBoundingClientRect();
        return nodeRect.right >= box.left && nodeRect.left <= box.right && nodeRect.bottom >= box.top && nodeRect.top <= box.bottom;
      }).map((node) => node.id)]);
    } else selectedIds = original;
    render();
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up, { once: true });
}
document.addEventListener("keydown", (event) => { if (!event.defaultPrevented && event.code === "Space" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) { spaceDown = true; event.preventDefault(); } });
document.addEventListener("keyup", (event) => { if (event.code === "Space") spaceDown = false; });
canvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  const rect = canvas.getBoundingClientRect(), px = event.clientX - rect.left, py = event.clientY - rect.top;
  const next = Math.max(0.25, Math.min(2.5, camera.zoom * (event.deltaY < 0 ? 1.12 : 1 / 1.12)));
  const worldX = (px - camera.x) / camera.zoom, worldY = (py - camera.y) / camera.zoom;
  camera = { x: px - worldX * next, y: py - worldY * next, zoom: next };
  cameraReady = true;
  cameraEngaged = true;
  updateCamera();
}, { passive: false });
canvas.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".cad-node") || caller.contains(event.target)) return;
  if (event.pointerType === "touch" && event.button === 0) {
    event.preventDefault();
    const start = { x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y };
    let moved = false;
    canvas.setPointerCapture(event.pointerId);
    const move = (next) => {
      if (Math.hypot(next.clientX - start.x, next.clientY - start.y) > 5) moved = true;
      if (moved) { camera.x = start.cameraX + next.clientX - start.x; camera.y = start.cameraY + next.clientY - start.y; cameraEngaged = true; updateCamera(); }
    };
    const up = (next) => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      if (!moved) openNodeCaller(next.clientX, next.clientY);
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up, { once: true });
    return;
  }
  if (event.button === 1 || (event.button === 0 && spaceDown)) return panByPointer(event);
  if (event.button === 2) {
    event.preventDefault();
    const start = { x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y };
    let moved = false;
    canvas.setPointerCapture(event.pointerId);
    const move = (next) => {
      if (Math.hypot(next.clientX - start.x, next.clientY - start.y) > 5) moved = true;
      if (moved) { camera.x = start.cameraX + next.clientX - start.x; camera.y = start.cameraY + next.clientY - start.y; cameraEngaged = true; updateCamera(); }
    };
    const up = () => {
      canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up);
      if (!moved) openNodeCaller(start.x, start.y);
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up, { once: true });
    return;
  }
  if (event.button === 0) return beginSelection(event);
});
canvas.addEventListener("contextmenu", (event) => event.preventDefault());
document.addEventListener("pointerdown", (event) => { if (!caller.hidden && !caller.contains(event.target)) closeNodeCaller(); }, true);
caller.addEventListener("focusout", () => requestAnimationFrame(() => { if (!caller.contains(document.activeElement)) closeNodeCaller(); }));
canvas.addEventListener("dragover", (event) => { if ([...event.dataTransfer.types].some((type) => type.startsWith("application/x-ludus-"))) event.preventDefault(); });
canvas.addEventListener("drop", (event) => {
  const type = event.dataTransfer.getData("application/x-ludus-block"), moduleName = event.dataTransfer.getData("application/x-ludus-module");
  if (!type && !moduleName) return;
  event.preventDefault();
  const position = screenToWorld(event.clientX, event.clientY);
  if (moduleName) addModule(moduleName, position); else addNode(type, position);
});
search.addEventListener("input", () => { callerIndex = 0; renderCallerOptions(); });
search.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { closeNodeCaller(true); return; }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (callerEntries.length) callerIndex = (callerIndex + (event.key === "ArrowDown" ? 1 : -1) + callerEntries.length) % callerEntries.length;
    syncCallerHighlight();
  }
  if (event.key === "Enter") {
    event.preventDefault();
    if (callerEntries[callerIndex]) addCallerEntry(callerEntries[callerIndex]);
  }
});
function zoomAtCenter(factor) {
  const rect = canvas.getBoundingClientRect(), next = Math.max(0.25, Math.min(2.5, camera.zoom * factor));
  camera.x = rect.width / 2 - (rect.width / 2 - camera.x) * next / camera.zoom;
  camera.y = rect.height / 2 - (rect.height / 2 - camera.y) * next / camera.zoom;
  camera.zoom = next;
  cameraEngaged = true;
  updateCamera();
}
$("#zoom-in").addEventListener("click", () => zoomAtCenter(1.2));
$("#zoom-out").addEventListener("click", () => zoomAtCenter(1 / 1.2));
$("#zoom-fit").addEventListener("click", () => { fitCamera(); updateCamera(); });
window.addEventListener("resize", () => { if (!cameraReady || !cameraEngaged) fitCamera(); updateCamera(); });

try {
  const saved = JSON.parse(localStorage.getItem(storeKey) || "null");
  if (Array.isArray(saved) && saved.length && saved.length <= 8 && new Set(saved.map((doc) => doc.id)).size === saved.length && saved.every((doc) => typeof doc?.id === "string" && doc.bp && typeof doc.name === "string")) {
    validateProject(saved);
    documents = saved;
    documents.forEach((doc) => snapBlueprintPositions(doc.bp));
    let savedActiveId;
    try { savedActiveId = localStorage.getItem(activeStoreKey); } catch {}
    activeId = documents.some((doc) => doc.id === savedActiveId) ? savedActiveId : documents[0].id;
    state.registers = projectState(activeDocument());
  }
} catch { recordError(ludusError("VL6001", "Yerel blueprint verisi okunamadı; kayıtlı içerik değiştirilmedi.")); announce("Yerel blueprint verisi okunamadı; kayıtlı içerik değiştirilmedi."); }
historySnapshot = JSON.stringify({ documents, activeId });
undoHistory = [];
redoHistory = [];
updateHistoryControls();
render();
