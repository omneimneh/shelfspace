-- Finds text inside "searchText" without reading every movie.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Some hosts keep extensions in a schema of their own, so look up its name.
DO $$
BEGIN
    EXECUTE format(
        'CREATE INDEX "CatalogItem_searchText_idx" ON "CatalogItem" USING GIN ("searchText" %I.gin_trgm_ops)',
        (
            SELECT nspname
            FROM pg_extension
            JOIN pg_namespace ON pg_namespace.oid = extnamespace
            WHERE extname = 'pg_trgm'
        )
    );
END
$$;
