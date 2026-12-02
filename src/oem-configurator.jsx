import 'survey-core/i18n/simplified-chinese';
import "survey-core/i18n/japanese";
import 'survey-core/i18n/traditional-chinese';
import { translateProjectTree } from "./project-tools-view.jsx";
import { localizeToolQuestions, projectTranslator } from "./project-tools-locale.mjs";
import { toolsContentLanguage, toolsPath } from "./sweetener-tools-locale.mjs";
import React, { useMemo, useRef, useState } from "react";
import { Model } from "survey-core";
import { Survey } from "survey-react-ui";
import { ArrowRight, Check, Clipboard, Package, Printer, RotateCcw } from "lucide-react";
import "survey-core/survey-core.fontless.min.css";
import "./oem-configurator.css";
import "./tool-suite-v2.css";
import CompanyToolDocument from "./company-tool-document.jsx";
import {
  OEM_PACK_PRESETS,
  calculateOemExtended,
  calculateOemPlan,
  formatOemQuantity as n,
  oemBriefText,
  oemOpenItems,
  oemQuestions,
  oemTitle,
  packFormats,
} from "./oem-configurator-model.mjs";
import { oemFaqs } from "./oem-configurator-content.mjs";
import { downloadCsv, downloadJson, readJsonFile, setToolHandoff } from "./tool-suite-utils.mjs";
import { ToolFileActions, ToolMobileStickyBar, ToolPresetBar, ToolSuiteBar } from "./tool-suite-bar.jsx";

export default function OemConfigurator({ onInquiry, languageCode = "EN" }) {
  const tr = projectTranslator(languageCode);
  const isZh = ["CN", "TC"].includes(languageCode);
  const [data, setData] = useState({}), [brief, setBrief] = useState(null), [status, setStatus] = useState("");
  const [lossPct, setLossPct] = useState("2");
  const [unitPackCost, setUnitPackCost] = useState("");
  const [fillingCost, setFillingCost] = useState("");
  const [presetDims, setPresetDims] = useState(null);
  const resultRef = useRef(null);

  const answer = q => { const choice = q.choices?.find(c => typeof c === "string" ? c === data[q.name] : c.value === data[q.name]); return choice ? tr(typeof choice === "string" ? choice : choice.text) : data[q.name]; };

  const model = useMemo(() => {
    const survey = new Model({ ...localizeToolQuestions(oemQuestions, languageCode), locale: languageCode === "CN" ? "zh-cn" : languageCode === "TC" ? "zh-tw" : languageCode === "JA" ? "ja" : "en", clearInvisibleValues: "onHidden" });
    survey.applyTheme({ cssVariables: { "--sjs-primary-backcolor": "#0c745f", "--sjs-primary-backcolor-dark": "#063b33", "--sjs-primary-forecolor": "#ffffff", "--sjs-general-backcolor": "#ffffff", "--sjs-general-backcolor-dim": "#ffffff", "--sjs-corner-radius": "8px", "--sjs-font-family": "inherit", "--sjs-base-unit": "8px" } });
    survey.onValueChanged.add(() => { setData(structuredClone(survey.data)); setBrief(null); setStatus(""); });
    survey.onCurrentPageChanged.add(() => document.getElementById("oem-configurator")?.scrollIntoView({ behavior: "auto", block: "start" }));
    survey.onValidateQuestion.add((_, options) => {
      const name = options.question.name, value = options.value;
      if (["market", "application"].includes(name) && (typeof value !== "string" || !value.trim())) options.error = tr("Enter your requirement, or write Not decided.");
      if (["quantity", "sticksPerPack", "unitsPerCarton"].includes(name) && value !== undefined && value !== null && String(value).trim() !== "" && (!Number.isSafeInteger(Number(value)) || Number(value) <= 0)) options.error = tr("Enter a positive whole number.");
      if (name === "fillG" && value !== undefined && value !== null && String(value).trim() !== "" && (!Number.isFinite(Number(value)) || Number(value) <= 0)) options.error = tr("Enter a positive net fill weight.");
    });
    survey.onCompleting.add((_, options) => {
      if (calculateOemPlan(survey.data).invalid) { options.allowComplete = false; setStatus("Check the entered fill weights, whole-pack counts and carton capacities. Leave undecided quantities blank."); }
    });
    survey.onComplete.add(() => { setBrief(oemBriefText(survey.data, languageCode)); requestAnimationFrame(() => { resultRef.current?.scrollIntoView({ behavior: "auto", block: "start" }); resultRef.current?.focus({ preventScroll: true }); }); });
    return survey;
  }, [languageCode]);

  const plan = calculateOemPlan(data);
  const extended = calculateOemExtended(plan, { lossPercent: lossPct, moqKg: 300, unitPackCost, fillingCostPerPack: fillingCost });

  function applyPreset(preset) {
    model.data = structuredClone(preset.data);
    model.currentPageNo = 1;
    setData(structuredClone(preset.data));
    setPresetDims(preset.dims || null);
    setBrief(null);
    setStatus(isZh ? `已载入示例：${preset.labelZh}` : `Loaded example preset: ${preset.label}`);
  }

  function handleExportJson() {
    downloadJson("hengliyuan-oem-project", { tool: "oem-product-configurator", data, lossPct, unitPackCost, fillingCost });
    setStatus(isZh ? "OEM 工程 (.json) 已保存到本地。" : "OEM project (.json) downloaded locally.");
  }

  async function handleImportJson(file) {
    const res = await readJsonFile(file);
    if (!res.ok || !res.data?.data) {
      setStatus(isZh ? "JSON 格式不匹配 OEM 工程。" : "Invalid OEM project JSON file.");
      return;
    }
    model.data = structuredClone(res.data.data);
    setData(structuredClone(res.data.data));
    if (res.data.lossPct !== undefined) setLossPct(String(res.data.lossPct));
    if (res.data.unitPackCost !== undefined) setUnitPackCost(String(res.data.unitPackCost));
    if (res.data.fillingCost !== undefined) setFillingCost(String(res.data.fillingCost));
    setBrief(null);
    setStatus(isZh ? "已导入本地 OEM 工程。" : "Local OEM project imported.");
  }

  function handleExportCsv() {
    if (!plan.ready) return;
    downloadCsv(
      "hengliyuan-oem-pack-plan.csv",
      ["Pack Name", "Format", "Primary Packs", "Retail Packs", "Net Product (kg)", "Shipping Cartons", "Final Carton Packs"],
      plan.rows.map((r, i) => [
        data.packs?.[i]?.name || r.name,
        packFormats[r.format] || r.format,
        r.primaryPacks ?? "",
        r.retailPacks ?? "",
        r.netKg ?? "",
        r.cartons ?? "",
        r.finalCartonPacks ?? "",
      ])
    );
  }

  function handoffToCarton() {
    if (!plan.ready || !data.packs?.length) return;
    const first = data.packs[0];
    const unitGrossKg = Number(first.fillG) ? Number(first.fillG) * (first.format === "stick" ? Number(first.sticksPerPack || 1) : 1) / 1000 : 0.25;
    setToolHandoff("carton-packing-planner", "oem-product-configurator", {
      project: data.projectName || "OEM Pack Carton Trial",
      order: first.quantity || "",
      items: [{
        name: first.name || "OEM Pack 1",
        length: presetDims?.length ? String(presetDims.length) : "",
        width: presetDims?.width ? String(presetDims.width) : "",
        height: presetDims?.height ? String(presetDims.height) : "",
        mass: String(Number((presetDims?.gross || unitGrossKg * 1.08).toFixed(4))),
        rotation: "upright",
        quantity: first.unitsPerCarton || "12",
      }],
    });
    window.location.assign(toolsPath(languageCode, "carton-packing-planner"));
  }

  async function copy() {
    try { await navigator.clipboard.writeText(brief); setStatus("Project brief copied. Review it before sending."); }
    catch { setStatus("Copy is unavailable here. Select the project brief below and copy it manually."); }
  }

  return (
    <>
      {translateProjectTree(
        <div className="sweetener-tools-page oem-page" lang={toolsContentLanguage(languageCode)} dir="ltr">
          <div className="blend-container">
            <nav className="blend-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span aria-current="page">OEM project configurator</span></nav>
            <ToolSuiteBar activeSlug="oem-product-configurator" languageCode={languageCode} />
            <header className="blend-hero oem-hero"><div><p className="blend-eyebrow">HENGLIYUAN / PROJECT TOOLS</p><h1>{oemTitle}.</h1><p>Plan the pack.<br />Bring a clearer brief to your next discussion.</p></div><p className="oem-privacy"><Check size={16} aria-hidden="true" /> Free to use · No login<br /><span>Your entries stay in this page.</span></p></header>
            {languageCode === "EN" && <a className="tool-workspace-jump" href="#oem-configurator">Start a packaging brief</a>}
            <div className="oem-intro"><Package size={23} aria-hidden="true" /><p>For powder sweetener projects. Define each pack size, see the net product and packaging quantities, then generate a brief you can keep or share. Production feasibility and commercial terms are confirmed separately.</p></div>
            <ToolPresetBar presets={OEM_PACK_PRESETS} onSelect={applyPreset} languageCode={languageCode} />
            <noscript><p>Enable JavaScript to configure your project. The planning method and review checklist are available below.</p></noscript>

            <div className="oem-workspace" id="oem-configurator">
              <section className="oem-form" aria-label="Configure your powder project">
                <div className="oem-form-toolbar"><span>YOUR PROJECT WORKSHEET</span><button type="button" className="blend-reset" onClick={() => { model.clear(); setData({}); setBrief(null); setPresetDims(null); setStatus(""); }}><RotateCcw size={15} aria-hidden="true" />Reset</button></div>
                {brief ? (
                  <div className="oem-complete-overview">
                    <p className="blend-eyebrow">CUSTOMER-ENTERED REQUIREMENTS</p><h2>Your project, in one place.</h2>
                    <dl>{oemQuestions.pages.flatMap(page => page.elements).filter(q => q.name !== "packs" && data[q.name] && !(q.name === "reference" && data.formulaRoute !== "reference")).map(q => <div key={q.name}><dt>{q.title}</dt><dd translate="no">{answer(q)}</dd></div>)}</dl>
                    <h3>Requested packaging</h3>
                    {plan.rows.map(row => { const input = data.packs[row.index]; return <div className="oem-pack-review" key={row.index}><h4><span translate="no">{data.packs[row.index].name || tr(row.name)}</span> · {packFormats[row.format] || "Format to confirm"}</h4><p>{input.fillG ? `${input.fillG} g` : "Net fill to confirm"} {row.format === "stick" ? `per stick · ${input.sticksPerPack || "To confirm"} sticks per retail pack` : packFormats[row.format] ? "per retail pack" : "· pack basis to confirm"}</p><p>{input.quantity ? n(Number(input.quantity)) : "To confirm"} retail packs requested</p><p>{input.packagingSource || "Packaging supply to confirm"}</p>{input.materialNotes && <p translate="no">{input.materialNotes}</p>}<p>{input.decoration || "Printing and labels to confirm"}</p></div>; })}
                    {!plan.rows.length && <p className="oem-summary-note">Packaging format, net fill and quantity are to be confirmed.</p>}
                    <p className="oem-summary-note">This is your working brief. Use Edit project to change it, or copy and share it when you are ready.</p>
                  </div>
                ) : <Survey model={model} />}
                <div style={{ padding: "10px 24px 16px", borderTop: "1px solid #dce5df" }}>
                  <ToolFileActions onExportJson={handleExportJson} onImportJson={handleImportJson} onExportCsv={plan.ready ? handleExportCsv : null} languageCode={languageCode} />
                </div>
              </section>

              <aside className="oem-summary" aria-labelledby="oem-summary-title" ref={resultRef} tabIndex={-1}>
                <p className="blend-eyebrow">{brief ? "YOUR PROJECT BRIEF" : "PLAN AT A GLANCE"}</p>
                <h2 id="oem-summary-title">{brief ? "Ready for your review." : "The quantities behind the pack."}</h2>
                <p className="oem-summary-note">{brief ? "Customer-entered requirements. Review the details before sharing." : "Fill in each requested size to see the complete plan. No quantities or prices are assumed."}</p>
                <dl className="oem-metrics"><div><dt>Net product required</dt><dd data-testid="oem-net-kg">{plan.ready ? `${n(plan.netKg)} kg` : "—"}</dd></div><div><dt>Finished retail packs</dt><dd data-testid="oem-retail-packs">{plan.ready ? n(plan.retailPacks) : "—"}</dd></div><div><dt>Shipping cartons</dt><dd data-testid="oem-cartons">{plan.cartons === null ? "To confirm" : n(plan.cartons)}</dd></div></dl>
                {plan.rows.map(row => <section className="oem-pack-result" key={row.index}><h3><span translate="no">{data.packs[row.index].name || tr(row.name)}</span></h3>{row.ready ? <><p>{packFormats[row.format]} · {n(row.primaryPacks)} primary packs</p><p>{n(row.netKg)} kg net product{row.cartons !== null ? ` · ${n(row.cartons)} cartons` : " · carton plan to confirm"}</p>{row.cartons !== null && <p>Final carton: {n(row.finalCartonPacks)} retail packs.</p>}</> : <p>Fill in the quantities to calculate, or leave undecided values blank in your brief.</p>}</section>)}
                <p className="oem-net-note">Net fill only. Production loss, overfill and packaging allowances are not included. Each size is packed separately.</p>

                {plan.ready && extended && (
                  <details className="hly-v2-box" translate="no" open>
                    <summary>{isZh ? "生产备料与起订量参考 (MOQ 300 kg)" : "Production Loss & 300 kg MOQ Reference"}</summary>
                    <div className="hly-v2-grid">
                      <label>
                        {isZh ? "灌装损耗率 (%)" : "Packing loss (%)"}
                        <input type="number" min="0" max="50" step="0.5" value={lossPct} onChange={e => setLossPct(e.target.value)} />
                      </label>
                      <label>
                        {isZh ? "单份包材预算 (CNY/盒)" : "Pack cost/unit (CNY)"}
                        <input type="number" min="0" step="0.1" placeholder="Optional" value={unitPackCost} onChange={e => setUnitPackCost(e.target.value)} />
                      </label>
                      <label>
                        {isZh ? "灌装加工预算 (CNY/盒)" : "Filling cost/unit (CNY)"}
                        <input type="number" min="0" step="0.1" placeholder="Optional" value={fillingCost} onChange={e => setFillingCost(e.target.value)} />
                      </label>
                    </div>
                    <p style={{ fontSize: 12, margin: "10px 0 4px", color: "#063b33" }}>
                      {isZh ? `计入 ${extended.lossPercent}% 损耗后需备粉体：` : `Gross powder incl. ${extended.lossPercent}% loss: `}
                      <strong>{n(Number(extended.grossPowderKg.toFixed(2)))} kg</strong>
                    </p>
                    <p style={{ fontSize: 12, margin: "2px 0", color: extended.meetsMoq ? "#0c745f" : "#97722a", fontWeight: 600 }}>
                      {extended.meetsMoq
                        ? (isZh ? "✓ 已达到定制复配 300 kg 起订量基准" : "✓ Meets 300 kg custom blend MOQ reference")
                        : (isZh ? `距 300 kg 起订基准尚差 ${n(Number(extended.moqGapKg.toFixed(2)))} kg` : `${n(Number(extended.moqGapKg.toFixed(2)))} kg below 300 kg MOQ reference`)}
                    </p>
                    {extended.totalConversionBudget !== null && (
                      <p style={{ fontSize: 12, margin: "4px 0 0", color: "#526557" }}>
                        {isZh ? `包材+灌装参考预算：CNY ${n(Number(extended.totalConversionBudget.toFixed(2)))}` : `Estimated pack + filling budget: CNY ${n(Number(extended.totalConversionBudget.toFixed(2)))}`}
                      </p>
                    )}
                    <div className="hly-v2-actions-row">
                      <button type="button" className="hly-v2-btn" onClick={handoffToCarton}>
                        {isZh ? "带入 3D 装箱规划 →" : "Send to 3D Carton Planner →"}
                      </button>
                    </div>
                  </details>
                )}

                {brief ? (
                  <>
                    <div className="oem-actions"><button type="button" onClick={copy}><Clipboard size={16} aria-hidden="true" />Copy brief</button><button type="button" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print / save company PDF</button><button type="button" onClick={() => { model.clear(false); setBrief(null); }}>Edit project</button></div>
                    <label className="oem-brief-label">Your complete project brief<textarea readOnly rows={12} value={brief} onFocus={event => event.target.select()} /></label>
                    <button type="button" className="oem-contact inquiry-trigger" aria-haspopup="dialog" onClick={() => onInquiry?.("Powder OEM project", brief)}>Request Sample / Quote with This Calculation <ArrowRight size={17} aria-hidden="true" /></button>
                    <p className="oem-net-note">Copy the brief or save its PDF first, then add it to your message. Nothing is sent automatically.</p>
                  </>
                ) : <div className="oem-pending"><h3>What you will get</h3><p>A pack-by-pack quantity plan, your requirements and a clear list of points to confirm. Complete the three steps to generate it.</p></div>}
                <p className="oem-status" role="status">{status}</p>
              </aside>
            </div>

            <section className="oem-review" aria-labelledby="oem-review-title"><div><p className="blend-eyebrow">FROM BRIEF TO PRODUCTION</p><h2 id="oem-review-title">Keep the next decision clear.</h2><p>Your brief helps separate the requested product, packaging responsibility and quantities before samples or commercial terms are agreed.</p><a href="/en/oem/">Explore OEM and private label <ArrowRight size={16} aria-hidden="true" /></a></div><ol>{oemOpenItems(data).slice(0, 6).map(item => <li key={item}>{item}</li>)}</ol></section>
            <section className="oem-method"><h2>How the quantity plan works</h2><p>For jars and pouches, net kilograms = net fill in grams × retail packs ÷ 1,000. For sticks, first multiply sticks per retail pack by retail packs, then multiply by grams per stick and divide by 1,000. A primary pack means an individual stick, jar or pouch; a retail pack may contain several sticks.</p><p>For each size, shipping cartons = round up (retail packs ÷ retail packs per carton). Missing carton capacity stays unconfirmed. A product weight does not establish packaging dimensions or container capacity. Packaging procurement quantities, production quantities and your finished-product order are reviewed separately.</p><a href="/tools/sweetener-blend-cost-calculator/">Estimate blend cost and sweetness <ArrowRight size={16} aria-hidden="true" /></a></section>
            <section className="blend-faq" aria-labelledby="oem-faq-title"><div><p className="blend-eyebrow">BEFORE YOU SHARE</p><h2 id="oem-faq-title">Useful answers.</h2></div><div>{oemFaqs.map(([q, a], index) => <details key={q}><summary><span className="blend-faq-number">{String(index + 1).padStart(2, "0")}</span><span>{q}</span></summary><p>{a}</p></details>)}</div></section>
            <p className="blend-attribution">Form engine: <a href="https://github.com/surveyjs/survey-library" target="_blank" rel="noreferrer">SurveyJS Form Library</a> · <a href="/licenses/surveyjs-form-library-MIT.txt">MIT license</a>.</p>
          </div>
          {brief && <CompanyToolDocument languageCode={languageCode} title="OEM PROJECT BRIEF" category="POWDER OEM" text={brief} />}
        </div>,
        languageCode
      )}
      <ToolMobileStickyBar
        ready={Boolean(brief)}
        summaryText={plan.ready ? `${n(plan.netKg)} kg · ${n(plan.retailPacks)} packs` : ""}
        targetHref="#oem-summary-title"
        onPrint={() => window.print()}
        onInquiry={() => onInquiry?.("Powder OEM project", brief)}
        languageCode={languageCode}
      />
    </>
  );
}
