import { queryOptions } from '@tanstack/react-query';
import { getWorkspace } from './investigations.functions';
export const workspaceQuery = () => queryOptions({ queryKey:['cloudtrace','workspace'],queryFn:() => getWorkspace(),staleTime:0,retry:1 });
