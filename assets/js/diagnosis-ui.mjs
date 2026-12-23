import { evaluate } from "./engine.mjs";
import {
  DIAGNOSIS_EXAMPLES,
  createDiagnosisSession,
  createFaultCases,
} from "./diagnosis.mjs";

const $ = (selector) => document.querySelector(selector);
const dialog = $("#fault-dialog");
const source = $("#fault-source");
const example = $("#fault-example");
const takeProbe = $("#take-probe");
let healthy = null;
let faulty = null;
let cases = [];
let observations = [];
let session = null;

const clone = (value) => structuredClone(value);
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

for (const item of DIAGNOSIS_EXAMPLES) {
  const option = document.createElement("option");
  option.value = item.id;
  option.textContent = item.title;
  example.append(option);
}

$("#open-diagnosis").addEventListener("click", () => dialog.showModal());
$("#close-diagnosis").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
source.addEventListener("change", () => {
  example.disabled = source.value === "current";
});

function getBlueprint() {
  if (source.value === "current") {
    if (!window.getActiveBlueprintForDiagnosis)
      throw new Error("Açık BP dosyası alınamadı.");
    return window.getActiveBlueprintForDiagnosis();
  }
  return clone(
    DIAGNOSIS_EXAMPLES.find((item) => item.id === example.value).blueprint,
  );
}

function renderInputs(inputs) {
  const container = $("#fault-inputs");
  container.replaceChildren();
  for (const [name, value] of Object.entries(inputs ?? {})) {
    const label = document.createElement("label");
    label.className = "fault-bit";
    label.append(document.createTextNode(name));
    const select = document.createElement("select");
    select.className = "select select-bordered";
    select.dataset.signal = name;
    const width = String(value).length;
    const choices =
      width > 1
        ? Array.from({ length: 2 ** width }, (_, index) =>
            index.toString(2).padStart(width, "0"),
          )
        : ["0", "1"];
    for (const choice of choices) {
      const option = document.createElement("option");
      option.value = choice;
      option.textContent = choice;
      option.selected = choice === String(value);
      select.append(option);
    }
    label.append(select);
    container.append(label);
  }
}

function showError(message) {
  $("#fault-result").hidden = true;
  $("#fault-instructions").textContent = message;
  $("#fault-instructions").classList.add("fault-error");
}

function redraw() {
  const result = session.diagnose(
    observations.map((item) => ({
      inputs: item.inputs,
      observed: item.observed,
    })),
  );
  const names = new Map(
    healthy.nodes.map((node) => [node.id, node.name || node.id]),
  );
  $("#fault-count").textContent =
    `${result.remainingCaseIds.length} olasılık kaldı`;
  $("#fault-instructions").classList.remove("fault-error");
  $("#fault-instructions").textContent = result.nextInput
    ? "Önerilen girişlerle ölç veya değerleri değiştirip sonucu gözle."
    : "Yeni ölçüm gerekmiyor. Kalan olasılıkları incele.";
  if (result.nextInput) renderInputs(result.nextInput);
  else $("#fault-inputs").replaceChildren();
  takeProbe.disabled = !result.nextInput;

  $("#fault-candidates").innerHTML =
    result.groups
      .map((group) =>
        [
          ...(group.includesHealthy ? [{ healthy: true }] : []),
          ...group.candidates,
        ]
          .map((candidate) => {
            const name = candidate.healthy
              ? "Sağlam devre"
              : escapeHtml(names.get(candidate.nodeId) || candidate.nodeId);
            const change = candidate.healthy
              ? "Değişiklik yok"
              : candidate.nodeId
                ? `${escapeHtml(candidate.originalType)} → ${escapeHtml(candidate.replacementType)}`
                : "Değişiklik yok";
            return `<div class="fault-candidate"><span>${name}<small>${change}</small></span>${group.indistinguishable ? '<span class="badge badge-warning">eşdeğer</span>' : ""}</div>`;
          })
          .join(""),
      )
      .join("") ||
    '<p class="fault-empty">Bu ölçümlerle uyuşan olasılık kalmadı. Girişi değiştirip yeniden ölç.</p>';

  $("#fault-observations").innerHTML = observations
    .map(
      (item, index) => `
    <article class="fault-observation">
      <strong>Ölçüm ${index + 1}</strong>
    <span>Giriş <code>${escapeHtml(
      Object.entries(item.inputs)
        .map(([key, value]) => `${key}=${value}`)
        .join(" · "),
    )}</code></span>
    <span>Beklenen <code>${escapeHtml(
      Object.entries(item.expected)
        .map(([key, value]) => `${key}=${value}`)
        .join(" · "),
    )}</code></span>
    <span>Gözlenen <code>${escapeHtml(
      Object.entries(item.observed)
        .map(([key, value]) => `${key}=${value}`)
        .join(" · "),
    )}</code></span>
    </article>`,
    )
    .join("");

  const resultPanel = $("#fault-result");
  const solved = result.solved || !result.nextInput;
  resultPanel.hidden = !solved;
  if (!solved) return;
  const candidate = result.groups[0]?.candidates[0];
  const ambiguous =
    result.groups[0]?.indistinguishable || result.groups[0]?.includesHealthy;
  const title = ambiguous
    ? "Bu ölçümler birkaç olasılıkla uyuşuyor"
    : candidate?.nodeId
      ? `${escapeHtml(names.get(candidate.nodeId) || candidate.nodeId)} bloğunda ${escapeHtml(candidate.originalType)} → ${escapeHtml(candidate.replacementType)}`
      : "Devre sağlam görünüyor";
  resultPanel.innerHTML = `<h4>${title}</h4><p>${
    ambiguous
      ? "Bu hata, eşdeğer kapı değişimleriyle ölçümler kapsamında ayırt edilemiyor."
      : "Ölçümler bu olasılıkla uyuşuyor."
  }</p><p>Sağlam çıkışla gözlenen çıkış karşılaştırılarak uymayan seçenekler elendi.</p>`;
}

$("#start-diagnosis").addEventListener("click", () => {
  try {
    healthy = getBlueprint();
    cases = createFaultCases(healthy);
    if (cases.length <= 1)
      throw new Error(
        "Bu BP içinde sınanabilecek kapı yok. AND, OR veya XOR bloğu içeren bir devre seç.",
      );
    session = createDiagnosisSession(healthy, cases);
    faulty = clone(healthy);
    const hidden = cases[Math.floor(Math.random() * cases.length)];
    if (hidden.nodeId) {
      const gate = faulty.nodes.find((node) => node.id === hidden.nodeId);
      gate.type = hidden.replacementType;
    }
    observations = [];
    $("#fault-result").hidden = true;
    $("#fault-observations").replaceChildren();
    redraw();
  } catch (error) {
    showError(error.message || "Teşhis başlatılamadı.");
  }
});

takeProbe.addEventListener("click", () => {
  try {
    const inputs = Object.fromEntries(
      [...$("#fault-inputs").querySelectorAll("select")].map((select) => [
        select.dataset.signal,
        Number(select.value),
      ]),
    );
    const expected = evaluate(healthy, inputs).outputs;
    const observed = evaluate(faulty, inputs).outputs;
    observations.push({ inputs, expected, observed });
    redraw();
  } catch (error) {
    showError(error.message || "Bu girişlerle devre ölçülemedi.");
  }
});

$("#reset-diagnosis").addEventListener("click", () => {
  healthy = null;
  faulty = null;
  cases = [];
  observations = [];
  session = null;
  $("#fault-count").textContent = "Başlatılmadı";
  $("#fault-inputs").replaceChildren();
  $("#fault-observations").replaceChildren();
  $("#fault-candidates").textContent =
    "Ölçüm yaptıkça olasılıklar burada daralır.";
  $("#fault-instructions").classList.remove("fault-error");
  $("#fault-instructions").textContent =
    "Bir örnek seçip gizli hatayı yerleştir. Önerilen girişleri değiştirerek de ölçebilirsin.";
  $("#fault-result").hidden = true;
  takeProbe.disabled = true;
});
