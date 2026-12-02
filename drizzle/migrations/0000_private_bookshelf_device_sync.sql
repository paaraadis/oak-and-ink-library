CREATE TABLE public.bookshelf_syncs (key_hash text PRIMARY KEY, document jsonb NOT NULL, revision bigint NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.bookshelf_syncs TO service_role;
ALTER TABLE public.bookshelf_syncs ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.exchange_bookshelf(p_key text, p_initial jsonb DEFAULT NULL, p_changes jsonb DEFAULT '[]'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE h text; doc jsonb; rev bigint; change jsonb; path text[]; prefix text[]; i int;
BEGIN
 IF p_key !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid device key'; END IF;
 IF jsonb_typeof(p_changes) <> 'array' OR jsonb_array_length(p_changes) > 2000 OR octet_length(p_changes::text) > 8388608 THEN RAISE EXCEPTION 'Invalid changes'; END IF;
 h := encode(sha256(convert_to(p_key, 'UTF8')), 'hex');
 IF p_initial IS NOT NULL THEN
  IF jsonb_typeof(p_initial) <> 'object' OR octet_length(p_initial::text) > 8388608 THEN RAISE EXCEPTION 'Invalid bookshelf'; END IF;
  INSERT INTO public.bookshelf_syncs(key_hash, document) VALUES(h, p_initial) ON CONFLICT DO NOTHING;
 END IF;
 SELECT document, revision INTO doc, rev FROM public.bookshelf_syncs WHERE key_hash = h FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Device link not found'; END IF;
 FOR change IN SELECT value FROM jsonb_array_elements(p_changes) LOOP
  IF jsonb_typeof(change->'path') <> 'array' THEN RAISE EXCEPTION 'Invalid path'; END IF;
  SELECT array_agg(value) INTO path FROM jsonb_array_elements_text(change->'path');
  IF array_length(path,1) NOT BETWEEN 1 AND 5 OR path[1] NOT IN ('shelves','shelf_order','records','trinkets','view_mode') THEN RAISE EXCEPTION 'Invalid path'; END IF;
  IF change->>'delete' = 'true' THEN doc := doc #- path;
  ELSE
   IF array_length(path,1) > 1 THEN
    FOR i IN 1..array_length(path,1)-1 LOOP
     prefix := path[1:i];
     IF doc #> prefix IS NULL THEN doc := jsonb_set(doc, prefix, '{}'::jsonb, true); END IF;
    END LOOP;
   END IF;
   doc := jsonb_set(doc, path, COALESCE(change->'value','null'::jsonb), true);
  END IF;
 END LOOP;
 IF octet_length(doc::text) > 8388608 THEN RAISE EXCEPTION 'Bookshelf exceeds online storage limit'; END IF;
 IF jsonb_array_length(p_changes) > 0 THEN
  rev := rev + 1;
  UPDATE public.bookshelf_syncs SET document=doc, revision=rev, updated_at=now() WHERE key_hash=h;
 END IF;
 RETURN jsonb_build_object('document',doc,'revision',rev);
END;
$$;
REVOKE ALL ON FUNCTION public.exchange_bookshelf(text,jsonb,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.exchange_bookshelf(text,jsonb,jsonb) TO anon, authenticated, service_role;