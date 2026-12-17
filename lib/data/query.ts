/**
 * The slice of the Supabase query builder this repository uses.
 * Tests pass a fake. The real client is cast to this shape at the boundary.
 */
export interface DramaResult {
  data: unknown;
  error: { message: string } | null;
}

export interface DramaFilter extends PromiseLike<DramaResult> {
  eq(column: string, value: string): DramaFilter;
  in(column: string, value: readonly string[]): DramaFilter;
  order(
    column: string,
    options?: { ascending?: boolean; nullsFirst?: boolean },
  ): DramaFilter;
  maybeSingle(): PromiseLike<DramaResult>;
}

export interface DramaQuery {
  select(columns: string): DramaFilter;
}

export interface DramaQueryClient {
  from(table: string): DramaQuery;
}
