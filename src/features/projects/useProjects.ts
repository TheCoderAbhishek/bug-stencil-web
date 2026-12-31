import { useCallback, useEffect, useMemo, useState } from 'react';
import { http } from '@/shared/api/client';
import type { LinkResponse, ProjectDto } from '@/shared/api/contract';
import { isCancel, toProblem, type ApiProblem } from '@/shared/api/problem';

export type ProjectsState =
  | { status: 'loading' }
  | { status: 'failed'; problem: ApiProblem }
  | { status: 'ready'; projects: ProjectDto[] };

export interface ProjectActions {
  create: (name: string) => Promise<ProjectDto>;
  rename: (id: string, name: string) => Promise<void>;
  /** Creates a link, or replaces the current one. */
  createLink: (id: string) => Promise<void>;
  disableLink: (id: string) => Promise<void>;
}

/**
 * The signed-in person's projects. "freshLinks" holds links created since the page opened, by project ID. The service
 * shows a link once and cannot repeat it, so they stay in memory only.
 */
export function useProjects() {
  const [state, setState] = useState<ProjectsState>({ status: 'loading' });
  const [freshLinks, setFreshLinks] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    http
      .get<ProjectDto[]>('/projects', { signal: request.signal })
      .then(({ data }) => setState({ status: 'ready', projects: data }))
      .catch((error: unknown) => {
        if (!isCancel(error)) setState({ status: 'failed', problem: toProblem(error) });
      });
    return () => request.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  const actions = useMemo<ProjectActions>(() => {
    const change = (update: (projects: ProjectDto[]) => ProjectDto[]) =>
      setState((current) =>
        current.status === 'ready' ? { status: 'ready', projects: update(current.projects) } : current,
      );
    const replace = (id: string, values: Partial<ProjectDto>) =>
      change((projects) =>
        projects.map((project) => (project.id === id ? { ...project, ...values } : project)),
      );

    return {
      async create(name) {
        const { data } = await http.post<ProjectDto>('/projects', { name });
        change((projects) => [data, ...projects]);
        return data;
      },
      async rename(id, name) {
        const { data } = await http.patch<ProjectDto>(`/projects/${id}`, { name });
        replace(id, data);
      },
      async createLink(id) {
        const { data } = await http.post<LinkResponse>(`/projects/${id}/link`);
        setFreshLinks((links) => ({ ...links, [id]: data.url }));
        replace(id, { linkEnabled: true });
      },
      async disableLink(id) {
        await http.delete(`/projects/${id}/link`);
        setFreshLinks((links) => Object.fromEntries(Object.entries(links).filter(([key]) => key !== id)));
        replace(id, { linkEnabled: false });
      },
    };
  }, []);

  return { state, freshLinks, actions, retry };
}
