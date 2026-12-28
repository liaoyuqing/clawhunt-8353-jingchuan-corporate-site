import type { Product } from "./types";

export interface InquiryItem { modelId: string; quantity: number }
export interface InquiryFormValues { company: string; name: string; contact: string; message: string }
export type InquiryFormField = keyof InquiryFormValues;
export type InquiryErrors = Partial<Record<InquiryFormField | "items", string>>;

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 500;
export const COMPANY_MIN = 2;
export const COMPANY_MAX = 40;
export const NAME_MIN = 2;
export const NAME_MAX = 20;
export const QUANTITY_MIN = 1;
export const QUANTITY_MAX = 99;
export const EMPTY_FORM: InquiryFormValues = { company: "", name: "", contact: "", message: "" };
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_PATTERN = /^[0-9+\-\s]{7,20}$/;
export const REQUIRED_FIELDS: InquiryFormField[] = ["company", "name", "contact", "message"];

export function validateQuantity(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return QUANTITY_MIN;
  return Math.min(QUANTITY_MAX, Math.max(QUANTITY_MIN, Math.round(numeric)));
}

export function sanitizeInquiryItems(raw: unknown, validIds: ReadonlySet<string>): InquiryItem[] {
  if (!Array.isArray(raw)) return [];
  const result: InquiryItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as { modelId?: unknown; quantity?: unknown };
    if (typeof record.modelId !== "string" || !validIds.has(record.modelId)) continue;
    if (result.some((item) => item.modelId === record.modelId)) continue;
    result.push({ modelId: record.modelId, quantity: validateQuantity(record.quantity) });
  }
  return result;
}

export function messageLength(value: string): number {
  return value.trim().length;
}

export function validateInquiryForm(values: InquiryFormValues, items: InquiryItem[]): InquiryErrors {
  const errors: InquiryErrors = {};
  const company = values.company.trim();
  const name = values.name.trim();
  const contact = values.contact.trim();
  if (company.length === 0) errors.company = "请填写公司名称";
  else if (company.length < COMPANY_MIN || company.length > COMPANY_MAX) errors.company = `公司名称需为 ${COMPANY_MIN}–${COMPANY_MAX} 个字（当前 ${company.length} 个字）`;
  if (name.length === 0) errors.name = "请填写联系人";
  else if (name.length < NAME_MIN || name.length > NAME_MAX) errors.name = `联系人需为 ${NAME_MIN}–${NAME_MAX} 个字（当前 ${name.length} 个字）`;
  if (contact.length === 0) errors.contact = "请填写联系方式（邮箱或手机）";
  else if (!EMAIL_PATTERN.test(contact) && !PHONE_PATTERN.test(contact)) errors.contact = "联系方式需为有效邮箱或 7–20 位电话";
  const length = messageLength(values.message);
  if (length === 0) errors.message = `请填写询价说明（${MESSAGE_MIN}–${MESSAGE_MAX} 字）`;
  else if (length < MESSAGE_MIN) errors.message = `询价说明至少 ${MESSAGE_MIN} 个字（当前 ${length} 个字）`;
  else if (length > MESSAGE_MAX) errors.message = `询价说明最多 ${MESSAGE_MAX} 个字（当前 ${length} 个字）`;
  if (items.length === 0) errors.items = "请先添加至少 1 款机型到询价清单";
  return errors;
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

export function formatDateCompact(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1, 2)}${pad(date.getDate(), 2)}`;
}

export function formatDateTime(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)} ${pad(date.getHours(), 2)}:${pad(date.getMinutes(), 2)}`;
}

export function generateInquiryNumber(date: Date, random: () => number = Math.random): string {
  const suffix = pad(Math.floor(random() * 10000) % 10000, 4);
  return `JC-${formatDateCompact(date)}-${suffix}`;
}

export interface InquirySummaryInput {
  number: string;
  createdAt: Date;
  values: InquiryFormValues;
  items: InquiryItem[];
  products: Map<string, Product>;
}

export function buildInquirySummary(input: InquirySummaryInput): string {
  const { number, createdAt, values, items, products } = input;
  const lines: string[] = [];
  lines.push(`【霁川精密传动 · 询价单 ${number}】`);
  lines.push(`生成时间：${formatDateTime(createdAt)}`);
  lines.push(`公司：${values.company.trim()}`);
  lines.push(`联系人：${values.name.trim()}`);
  lines.push(`联系方式：${values.contact.trim()}`);
  lines.push("询价机型：");
  items.forEach((item, index) => {
    const product = products.get(item.modelId);
    const label = product ? `${product.id} ${product.seriesName}` : item.modelId;
    lines.push(`${index + 1}. ${label} × ${item.quantity}`);
  });
  lines.push(`询价说明：${values.message.trim()}`);
  lines.push("说明：本询价单由官网在本地生成，尚未发送；请发送至 sales@jingchuan.example，应用工程师将在 1 个工作日内回复。");
  return lines.join("\n");
}

export function inquiryTotalQuantity(items: InquiryItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}
