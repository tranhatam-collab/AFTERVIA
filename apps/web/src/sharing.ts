// Chia tài liệu (grant) và xuất gói qua HTTP cho Web Desk (WO10-03c). Cùng quy tắc với actions.ts:
// đường dẫn cố định, id kiểm UUID trước khi dựng URL, một lần gửi không thử lại, phản hồi kiểm hình dạng trước khi dùng.
// Máy chủ chưa khử trùng việc cấp grant theo khóa, nên Desk không tự gửi lại. Gói xuất tải từng tệp bằng phiên (D17).
import { failureOf, isIdempotencyKey, isUuid, send, type ActionOptions, type ActionResult } from './actions';
import { classifyStatus, networkFailure } from './state';

export const EXPORTS_PATH = '/v1/exports';

// Năm tệp của mọi gói xuất, đúng danh sách máy chủ cho phép (phụ lục hợp đồng D17). Tên tệp không bao giờ lấy từ dữ liệu.
export const EXPORT_FILES = ['items.json', 'items.csv', 'granted_documents.json', 'granted_documents.csv', 'manifest.json'] as const;
export type ExportFile = (typeof EXPORT_FILES)[number];

export function exportFilePath(jobId: string, file: string): string | null {
  return isUuid(jobId) && (EXPORT_FILES as readonly string[]).includes(file) ? `${EXPORTS_PATH}/${jobId}/files/${file}` : null;
}

export function grantsPath(caseId: string): string | null {
  return isUuid(caseId) ? `/v1/cases/${caseId}/grants` : null;
}

export function grantPath(caseId: string, grantId: string): string | null {
  return isUuid(caseId) && isUuid(grantId) ? `/v1/cases/${caseId}/grants/${grantId}` : null;
}

export interface NewGrant {
  documentId: string;
  recipientId: string;
  expiresAt: string;
  canDownload: boolean;
}

export interface GrantResult {
  id: string;
  status: 'active' | 'revoked';
}

export interface ExportResult {
  id: string;
  status: 'succeeded';
}

// Mã và trạng thái trong phản hồi phải khớp với yêu cầu. Sai thì không hiển thị gì.
function idWithStatus(body: unknown, status: string): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const r = body as Record<string, unknown>;
  return isUuid(r.id) && r.status === status ? r.id : null;
}

// Cấp grant cho một tài liệu đã là bằng chứng của case, cho một người tham gia còn hiệu lực. Chỉ chủ case làm được.
export async function grantDocument(
  options: ActionOptions,
  caseId: string,
  input: NewGrant,
  idempotencyKey: string,
): Promise<ActionResult<GrantResult>> {
  const path = grantsPath(caseId);
  if (path === null || !isIdempotencyKey(idempotencyKey)) return { kind: 'invalid' };
  if (!isUuid(input.documentId) || !isUuid(input.recipientId) || typeof input.canDownload !== 'boolean') return { kind: 'invalid' };
  const expires = new Date(input.expiresAt);
  if (Number.isNaN(expires.getTime())) return { kind: 'invalid' };
  const body = {
    document_id: input.documentId,
    recipient_id: input.recipientId,
    expires_at: expires.toISOString(),
    can_download: input.canDownload,
  };
  const sent = await send(options, 'POST', path, body, idempotencyKey);
  if (sent.kind === 'stopped') return sent.result;
  if (classifyStatus(sent.status) !== 'success') return failureOf(sent.status, sent.body);
  const id = idWithStatus(sent.body, 'active');
  return id === null ? { kind: 'error' } : { kind: 'success', value: { id, status: 'active' } };
}

// Thu hồi grant: DELETE, không có thân và không cần khóa. Thu hồi lặp lại là vô hại (máy chủ trả cùng kết quả).
export async function revokeGrant(options: ActionOptions, caseId: string, grantId: string): Promise<ActionResult<GrantResult>> {
  const path = grantPath(caseId, grantId);
  if (path === null) return { kind: 'invalid' };
  const sent = await send(options, 'DELETE', path, undefined, null);
  if (sent.kind === 'stopped') return sent.result;
  if (classifyStatus(sent.status) !== 'success') return failureOf(sent.status, sent.body);
  const id = idWithStatus(sent.body, 'revoked');
  return id === null ? { kind: 'error' } : { kind: 'success', value: { id, status: 'revoked' } };
}

// Tạo gói xuất: POST /v1/exports với khóa idempotency do người gọi cấp. Gói chỉ chứa món của người gọi (máy chủ kiểm).
// Tải gói đi qua downloadExportFile; mã truy cập một lần của fetch_export_file không được trả ra.
export async function requestExport(options: ActionOptions, idempotencyKey: string): Promise<ActionResult<ExportResult>> {
  if (!isIdempotencyKey(idempotencyKey)) return { kind: 'invalid' };
  const sent = await send(options, 'POST', EXPORTS_PATH, {}, idempotencyKey);
  if (sent.kind === 'stopped') return sent.result;
  if (classifyStatus(sent.status) !== 'success') return failureOf(sent.status, sent.body);
  const id = idWithStatus(sent.body, 'succeeded');
  return id === null ? { kind: 'error' } : { kind: 'success', value: { id, status: 'succeeded' } };
}

// Tải một tệp của gói bằng phiên hiện tại (D17, phương án 1). Token chỉ nằm trong header, không vào URL.
// Máy chủ kiểm chủ gói và hạn 24 giờ ở mỗi lần tải; 401, 403 và 404 cùng là denied. Một lần gửi, không thử lại.
export async function downloadExportFile(options: ActionOptions, jobId: string, file: ExportFile): Promise<ActionResult<Blob>> {
  const path = exportFilePath(jobId, file);
  if (path === null) return { kind: 'invalid' };
  if (options.token === null) return { kind: 'denied' };
  try {
    // Gọi qua biến, như send(): fetch của trình duyệt không chấp nhận this khác window.
    const call = options.fetchImpl;
    const response = await call(`${options.base}${path}`, { method: 'GET', headers: { authorization: `Bearer ${options.token}` } });
    if (classifyStatus(response.status) !== 'success') return failureOf(response.status, null);
    return { kind: 'success', value: await response.blob() };
  } catch {
    return networkFailure(options.online) === 'offline' ? { kind: 'offline' } : { kind: 'error' };
  }
}
