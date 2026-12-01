/* oxlint-disable typescript/no-explicit-any -- ported desktop-client spreadsheets work with untyped query rows */
import type { Query } from '@actual-app/core/shared/query';

import { send } from '#lib/backend';

export async function aqlQuery(query: Query): Promise<{ data: any }> {
  return (await send('query', query.serialize())) as { data: any };
}

export async function runAll(
  queries: Query[],
  cb: (data: any[]) => void,
): Promise<void> {
  const data = await Promise.all(
    queries.map(q => aqlQuery(q).then(({ data }) => data)),
  );
  cb(data);
}
