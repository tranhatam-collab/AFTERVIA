-- 0034: D17 (QUYẾT 13/12/2026, phương án 1) — tải tệp gói xuất bằng phiên đăng nhập, chỉ chủ gói.
--
-- fetch_export_file (0013, sửa ở 0021) đòi thêm mã truy cập một lần (token_hash) vì đường tải
-- ban đầu được thiết kế cho liên kết mang đi được. Đường D17 không có mã đó: quyền đến từ phiên
-- (auth.uid()) và chủ sở hữu gói. Hàm mới giữ nguyên các giới hạn còn lại: gói còn hạn, nội dung
-- còn hạn, đường dẫn nằm trong danh sách năm tệp, và mọi lần tải ghi audit export.download.
--
-- Không sửa migration đã áp dụng: hàm mới, không thay hàm cũ.

create function public.fetch_export_file_as_owner(p_job uuid, p_path text)
returns table (out_content_type text, out_sha256 text, out_size_bytes integer, out_body text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_job public.export_jobs%rowtype;
  v_body text;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if p_path is null or p_path not in ('items.json', 'items.csv', 'granted_documents.json', 'granted_documents.csv', 'manifest.json') then
    raise exception 'unknown export file' using errcode = '22023';
  end if;
  select * into v_job from public.export_jobs where id = p_job;
  if not found or v_job.owner_user_id <> v_uid or v_job.expires_at <= now() then
    raise exception 'export not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.export_files f where f.job_id = p_job and f.path = p_path) then
    raise exception 'export not found' using errcode = 'P0002';
  end if;
  select b.body into v_body from public.export_bodies b
   where b.job_id = p_job and b.path = p_path and b.expires_at > now();
  if not found then
    raise exception 'export not found' using errcode = 'P0002';
  end if;
  perform public.write_audit(null, 'export.download', 'export_job', p_job::text, jsonb_build_object('path', p_path, 'via', 'session'));
  return query
    select f.content_type, f.sha256, f.size_bytes, v_body
      from public.export_files f
     where f.job_id = p_job and f.path = p_path;
end;
$$;

revoke all on function public.fetch_export_file_as_owner(uuid, text) from public, anon;
grant execute on function public.fetch_export_file_as_owner(uuid, text) to authenticated;
