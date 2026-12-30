/**
 * Requests still waiting. Nothing is marked as done: a day request is answered once that day is
 * saved after it was asked, a weigh-in request once a check-in from that week is saved.
 */
export const PENDING_NUDGES = `
  select n.kind, n.date::text as date from nudges n
  where case when n.kind = 'day'
    then not exists (select 1 from days d where d.date = n.date and d.updated_at > n.created_at)
    else not exists (select 1 from measurements m where m.updated_at > n.created_at and m.date >= n.date - 6)
  end
  order by n.kind, n.date`;
