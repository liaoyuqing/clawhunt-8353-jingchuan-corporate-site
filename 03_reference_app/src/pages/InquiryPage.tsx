import { useEffect, useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { productById, siteCopy } from "../lib/data";
import { formatTorque } from "../lib/format";
import {
  buildInquirySummary, EMPTY_FORM, generateInquiryNumber, messageLength, MESSAGE_MAX, MESSAGE_MIN, QUANTITY_MAX, QUANTITY_MIN,
  validateInquiryForm, type InquiryErrors, type InquiryFormField, type InquiryFormValues,
} from "../lib/inquiry";
import { useStore } from "../state/StoreContext";
import { PageHeader } from "../components/PageHeader";
import { IconArrowRight } from "../components/Icons";

const FOCUS_ORDER: Array<InquiryFormField | "items"> = ["items", "company", "name", "contact", "message"];

export function InquiryPage() {
  const copy = siteCopy.inquiryPage;
  const { inquiryItems, removeInquiry, setQuantity, clearInquiry, notify } = useStore();
  const [values, setValues] = useState<InquiryFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState<{ number: string; summary: string } | null>(null);

  useEffect(() => {
    if (attempted) setErrors(validateInquiryForm(values, inquiryItems));
  }, [attempted, values, inquiryItems]);

  const handleChange = (field: InquiryFormField) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((previous) => ({ ...previous, [field]: event.target.value }));
  };

  const handleSubmit = () => {
    const nextErrors = validateInquiryForm(values, inquiryItems);
    setErrors(nextErrors);
    setAttempted(true);
    const first = FOCUS_ORDER.find((key) => nextErrors[key]);
    if (first) {
      if (first === "items") document.getElementById("inquiry-items-anchor")?.focus();
      else document.getElementById(`inq-${first}`)?.focus();
      return;
    }
    const createdAt = new Date();
    const number = generateInquiryNumber(createdAt);
    const summary = buildInquirySummary({ number, createdAt, values, items: inquiryItems, products: productById });
    setSubmitted({ number, summary });
    notify("询价单已生成，可复制或通过邮件应用发送", "success");
  };

  const handleCopy = async () => {
    if (!submitted) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(submitted.summary);
      notify("已复制询价单摘要", "success");
    } catch {
      notify("复制不可用，请手动选择摘要文本复制", "error");
    }
  };

  const length = messageLength(values.message);
  const messageDescribedBy = ["inq-message-hint", "inq-message-counter", errors.message ? "inq-message-error" : ""].filter(Boolean).join(" ");
  const mailtoHref = submitted
    ? "mailto:sales@jingchuan.example?subject=" + encodeURIComponent("询价单 " + submitted.number) + "&body=" + encodeURIComponent(submitted.summary)
    : "";

  return (
    <>
      <PageHeader kicker="联系与询价" title={copy.title} lead={copy.lead} />
      <div className="container page-body">
        <div className="inquiry-layout">
          <section className="card inquiry-items" aria-labelledby="inquiry-list-title">
            <div className="section-row">
              <h2 className="card-title" id="inquiry-list-title">{copy.listTitle}</h2>
              {inquiryItems.length > 0 ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearInquiry} data-testid="inquiry-clear">{copy.clearLabel}</button>
              ) : null}
            </div>
            <div id="inquiry-items-anchor" tabIndex={-1} data-testid="inquiry-items">
              {inquiryItems.length === 0 ? (
                <div className="empty-inline" data-testid="inquiry-empty">
                  <h3 className="empty-title">{copy.emptyTitle}</h3>
                  <p className="muted">{copy.emptyBody}</p>
                  <Link className="btn btn-outline btn-sm" to="/products">去产品中心挑选机型<IconArrowRight size={16} /></Link>
                </div>
              ) : (
                <ul className="inquiry-list">
                  {inquiryItems.map(({ modelId, quantity }) => {
                    const product = productById.get(modelId);
                    if (!product) return null;
                    return (
                      <li key={modelId} className="inquiry-item" data-testid={`inquiry-item-${modelId}`}>
                        <div className="inquiry-item-main">
                          <h3 className="inquiry-item-title"><Link to={`/products/${modelId}`}>{product.name}</Link></h3>
                          <p className="muted inquiry-item-meta">{product.seriesName} · {formatTorque(product.ratedTorqueNm)} · {product.ipRating}</p>
                        </div>
                        <div className="inquiry-item-controls">
                          <label className="qty-label" htmlFor={`qty-${modelId}`}>数量</label>
                          <input id={`qty-${modelId}`} data-testid={`qty-${modelId}`} className="input qty-input" type="number" min={QUANTITY_MIN} max={QUANTITY_MAX} step={1} value={quantity} onChange={(event) => setQuantity(modelId, event.target.value)} />
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeInquiry(modelId)} data-testid={`inquiry-remove-${modelId}`} aria-label={`从询价清单移除 ${modelId}`}>移除</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {errors.items ? <p className="form-error" id="inq-items-error" role="alert" data-testid="err-items">{errors.items}</p> : null}
            <p className="spec-note">数量范围 {QUANTITY_MIN}–{QUANTITY_MAX} 台。询价清单保存在本机浏览器，刷新、跨页返回后仍保留。</p>
          </section>
          <div className="inquiry-column">
            {submitted ? (
              <section className="card success-panel" data-testid="inquiry-success" aria-labelledby="success-title">
                <h2 className="card-title" id="success-title">{copy.successTitle}</h2>
                <p className="muted">{copy.successNote}</p>
                <pre className="inquiry-summary" data-testid="inquiry-summary">{submitted.summary}</pre>
                <div className="form-actions success-actions">
                  <button type="button" className="btn btn-primary" onClick={handleCopy} data-testid="copy-summary">复制询价单</button>
                  <a className="btn btn-outline" href={mailtoHref} data-testid="mailto-link">用邮件应用发送</a>
                  <button type="button" className="btn btn-ghost" onClick={() => setSubmitted(null)} data-testid="inquiry-edit">修改后重新生成</button>
                </div>
              </section>
            ) : null}
            <section className="card inquiry-form-card" aria-labelledby="inquiry-form-title">
              <h2 className="card-title" id="inquiry-form-title">{copy.formTitle}</h2>
              <form className="inquiry-form" onSubmit={(event) => { event.preventDefault(); handleSubmit(); }} noValidate>
                <div className="form-field">
                  <label className="filter-label" htmlFor="inq-company">{copy.fields.company}<span className="form-required" aria-hidden="true">*</span></label>
                  <input id="inq-company" data-testid="inq-company" className={"input" + (errors.company ? " input-error" : "")} type="text" value={values.company} onChange={handleChange("company")} aria-required="true" aria-invalid={errors.company ? true : undefined} aria-describedby={errors.company ? "inq-company-error inq-company-hint" : "inq-company-hint"} autoComplete="organization" />
                  <p className="form-hint" id="inq-company-hint">{copy.hints.company}</p>
                  {errors.company ? <p className="form-error" id="inq-company-error" data-testid="err-company" role="alert">{errors.company}</p> : null}
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label className="filter-label" htmlFor="inq-name">{copy.fields.name}<span className="form-required" aria-hidden="true">*</span></label>
                    <input id="inq-name" data-testid="inq-name" className={"input" + (errors.name ? " input-error" : "")} type="text" value={values.name} onChange={handleChange("name")} aria-required="true" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "inq-name-error inq-name-hint" : "inq-name-hint"} autoComplete="name" />
                    <p className="form-hint" id="inq-name-hint">{copy.hints.name}</p>
                    {errors.name ? <p className="form-error" id="inq-name-error" data-testid="err-name" role="alert">{errors.name}</p> : null}
                  </div>
                  <div className="form-field">
                    <label className="filter-label" htmlFor="inq-contact">{copy.fields.contact}<span className="form-required" aria-hidden="true">*</span></label>
                    <input id="inq-contact" data-testid="inq-contact" className={"input" + (errors.contact ? " input-error" : "")} type="text" value={values.contact} onChange={handleChange("contact")} aria-required="true" aria-invalid={errors.contact ? true : undefined} aria-describedby={errors.contact ? "inq-contact-error inq-contact-hint" : "inq-contact-hint"} autoComplete="email" />
                    <p className="form-hint" id="inq-contact-hint">{copy.hints.contact}</p>
                    {errors.contact ? <p className="form-error" id="inq-contact-error" data-testid="err-contact" role="alert">{errors.contact}</p> : null}
                  </div>
                </div>
                <div className="form-field">
                  <label className="filter-label" htmlFor="inq-message">{copy.fields.message}<span className="form-required" aria-hidden="true">*</span></label>
                  <textarea id="inq-message" data-testid="inq-message" className={"input textarea" + (errors.message ? " input-error" : "")} rows={6} value={values.message} onChange={handleChange("message")} aria-required="true" aria-invalid={errors.message ? true : undefined} aria-describedby={messageDescribedBy} />
                  <div className="message-meta">
                    <p className="form-hint" id="inq-message-hint">{copy.hints.message}</p>
                    <p className="form-counter" id="inq-message-counter" data-testid="message-counter" aria-live="polite">{copy.messageCounterPrefix}{length}{copy.messageCounterSuffix}</p>
                  </div>
                  {errors.message ? <p className="form-error" id="inq-message-error" data-testid="err-message" role="alert">{errors.message}</p> : null}
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary btn-lg" data-testid="inquiry-submit">生成询价单<IconArrowRight size={18} /></button>
                </div>
                <p className="formula-note">带 * 的四项为必填；询价说明按去除首尾空白后的字数计，{MESSAGE_MIN} 字起、最多 {MESSAGE_MAX} 字。提交前至少要有 1 款机型在询价清单中。</p>
              </form>
            </section>
            <section className="card contact-card" aria-labelledby="contact-title">
              <h2 className="card-title" id="contact-title">直接联系应用工程师</h2>
              <p className="muted">商务邮箱：<a className="text-link" href="mailto:sales@jingchuan.example">sales@jingchuan.example</a></p>
              <p className="muted">回复时效：1 个工作日内；也可先查看 <Link className="text-link" to="/selector">工况选型</Link> 与 <Link className="text-link" to="/industries">行业方案</Link>。</p>
              <p className="spec-note">本页不会向任何服务器发送数据；提交后仅在浏览器本地生成询价单摘要。</p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
