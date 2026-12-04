REVOKE ALL ON FUNCTION public.workspace_membership_changed() FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.workspace_membership_changed() TO service_role;
CREATE FUNCTION public.workspace_role_changed() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE w uuid; BEGIN SELECT id INTO w FROM public.group_workspaces WHERE group_id=NEW.group_id; IF w IS NOT NULL AND NEW.role IS DISTINCT FROM OLD.role THEN PERFORM public.workspace_notify(w); END IF; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.workspace_role_changed() FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.workspace_role_changed() TO service_role;
CREATE TRIGGER workspace_group_role_changed AFTER UPDATE OF role ON public.group_members FOR EACH ROW EXECUTE FUNCTION public.workspace_role_changed();
CREATE FUNCTION public.workspace_git_apply(_workspace uuid,_actor uuid,_data jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE item jsonb; baseline jsonb; fid uuid; parent uuid; part text; fullpath text; parts text[]; i integer; result jsonb; permission text:=_data->>'permission'; BEGIN
PERFORM 1 FROM public.group_workspaces WHERE id=_workspace FOR UPDATE;
IF permission NOT IN ('git_branch','git_merge','git_commit') OR NOT public.workspace_allowed(_workspace,_actor,permission) OR NOT public.workspace_allowed(_workspace,_actor,'git_access') OR NOT public.workspace_allowed(_workspace,_actor,'read_files') THEN RAISE EXCEPTION 'Git permission denied' USING ERRCODE='42501'; END IF;
FOR baseline IN SELECT value FROM jsonb_array_elements(_data->'baseline') LOOP
IF NOT EXISTS(SELECT 1 FROM public.workspace_documents WHERE workspace_id=_workspace AND file_id=(baseline->>'file_id')::uuid AND revision=(baseline->>'revision')::bigint) THEN RAISE EXCEPTION 'Source changed during Git operation; refresh and retry' USING ERRCODE='40001'; END IF;
END LOOP;
IF (SELECT count(*) FROM public.workspace_documents WHERE workspace_id=_workspace) <> jsonb_array_length(_data->'baseline') THEN RAISE EXCEPTION 'Project files changed; refresh and retry' USING ERRCODE='40001'; END IF;
FOR item IN SELECT value FROM jsonb_array_elements(_data->'changes') LOOP
fid:=NULLIF(item->>'file_id','')::uuid;
IF item->>'kind'='delete' THEN PERFORM public.workspace_mutate(_workspace,_actor,'delete',jsonb_build_object('file_id',fid));
ELSIF fid IS NOT NULL THEN PERFORM public.workspace_mutate(_workspace,_actor,'document',jsonb_build_object('file_id',fid,'content',item->>'content','snapshot',item->>'snapshot','revision',item->>'revision'));
ELSE
parts:=string_to_array(item->>'path','/'); parent:=NULL;
IF array_length(parts,1)>20 THEN RAISE EXCEPTION 'Directory nesting exceeds limit'; END IF;
FOR i IN 1..array_length(parts,1)-1 LOOP
part:=parts[i]; SELECT id INTO fid FROM public.workspace_files WHERE workspace_id=_workspace AND parent_id IS NOT DISTINCT FROM parent AND name=part AND is_folder;
IF fid IS NULL THEN result:=public.workspace_mutate(_workspace,_actor,'create',jsonb_build_object('name',part,'parent_id',parent,'is_folder',true)); fid:=(result->>'id')::uuid; END IF; parent:=fid;
END LOOP;
PERFORM public.workspace_mutate(_workspace,_actor,'create',jsonb_build_object('name',parts[array_length(parts,1)],'parent_id',parent,'is_folder',false,'content',item->>'content','snapshot',item->>'snapshot','language',item->>'language'));
END IF;
END LOOP;
RETURN public.workspace_mutate(_workspace,_actor,'git_save',_data);
END; $$;
REVOKE ALL ON FUNCTION public.workspace_git_apply(uuid,uuid,jsonb) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.workspace_git_apply(uuid,uuid,jsonb) TO service_role;