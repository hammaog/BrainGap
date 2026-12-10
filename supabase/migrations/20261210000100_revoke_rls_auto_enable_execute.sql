-- rls_auto_enable ist eine Event-Trigger-Funktion (schaltet RLS für neue Tabellen
-- in public automatisch ein). Sie muss nicht über /rest/v1/rpc aufrufbar sein.
-- Event-Trigger laufen weiter, weil Postgres dafür kein EXECUTE-Recht prüft.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
