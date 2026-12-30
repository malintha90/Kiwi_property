DROP POLICY IF EXISTS "property_documents_org_insert" ON storage.objects;
DROP POLICY IF EXISTS "property_documents_org_select" ON storage.objects;
DROP POLICY IF EXISTS "property_documents_org_delete" ON storage.objects;

CREATE POLICY "property_documents_authenticated_insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'property-documents');

CREATE POLICY "property_documents_authenticated_select"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'property-documents');

CREATE POLICY "property_documents_authenticated_delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'property-documents');
