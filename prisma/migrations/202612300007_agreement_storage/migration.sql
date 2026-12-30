INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'property-documents',
  'property-documents',
  false,
  10485760,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png'
  ]::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "property_documents_org_insert" ON storage.objects;
CREATE POLICY "property_documents_org_insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'property-documents'
  AND EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.organisation_members m ON m.user_id = u.id
    WHERE u.auth_id = auth.uid()
      AND m.active = true
      AND m.organisation_id::text = (storage.foldername(name))[1]
  )
);

DROP POLICY IF EXISTS "property_documents_org_select" ON storage.objects;
CREATE POLICY "property_documents_org_select"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'property-documents'
  AND EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.organisation_members m ON m.user_id = u.id
    WHERE u.auth_id = auth.uid()
      AND m.active = true
      AND m.organisation_id::text = (storage.foldername(name))[1]
  )
);

DROP POLICY IF EXISTS "property_documents_org_delete" ON storage.objects;
CREATE POLICY "property_documents_org_delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'property-documents'
  AND EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.organisation_members m ON m.user_id = u.id
    WHERE u.auth_id = auth.uid()
      AND m.active = true
      AND m.organisation_id::text = (storage.foldername(name))[1]
  )
);
