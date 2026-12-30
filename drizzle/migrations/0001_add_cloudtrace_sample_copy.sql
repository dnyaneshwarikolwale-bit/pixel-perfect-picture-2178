CREATE FUNCTION public.cloudtrace_copy_sample(p_id uuid,p_workspace text) RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$
DECLARE target_id uuid; parent public.investigations;
BEGIN
 IF p_workspace !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid workspace'; END IF;
 SELECT * INTO parent FROM public.investigations WHERE id=p_id AND is_sample;
 IF NOT FOUND THEN RAISE EXCEPTION 'Sample investigation unavailable'; END IF;
 INSERT INTO public.investigations(name,description,workspace_key_hash,sources,warnings,last_hash) VALUES(parent.name,parent.description,p_workspace,parent.sources,parent.warnings,parent.last_hash) RETURNING id INTO target_id;
 INSERT INTO public.cloud_accounts(investigation_id,email,service,device,sync_folder,last_sync) SELECT target_id,email,service,device,sync_folder,last_sync FROM public.cloud_accounts WHERE investigation_id=p_id;
 INSERT INTO public.findings(investigation_id,file_name,service,status,size,last_seen) SELECT target_id,file_name,service,status,size,last_seen FROM public.findings WHERE investigation_id=p_id;
 INSERT INTO public.activity_logs(investigation_id,event_time,action,file_name,service,source,source_line) SELECT target_id,event_time,action,file_name,service,source,source_line FROM public.activity_logs WHERE investigation_id=p_id;
 RETURN target_id;
END; $$;
REVOKE ALL ON FUNCTION public.cloudtrace_copy_sample(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cloudtrace_copy_sample(uuid,text) TO service_role;