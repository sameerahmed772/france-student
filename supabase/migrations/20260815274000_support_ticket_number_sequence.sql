-- Backfill any tickets created before the identity column was introduced.
WITH numbered AS (
  SELECT id, COALESCE((SELECT MAX(ticket_number) FROM public.support_tickets), 0)
    + row_number() OVER (ORDER BY created_at, id) AS number
  FROM public.support_tickets
  WHERE ticket_number IS NULL
)
UPDATE public.support_tickets t
SET ticket_number = numbered.number
FROM numbered
WHERE t.id = numbered.id;

-- Continue from the highest number already present. New rows receive the next
-- number automatically from the identity sequence.
SELECT setval(
  pg_get_serial_sequence('public.support_tickets', 'ticket_number'),
  COALESCE((SELECT MAX(ticket_number) FROM public.support_tickets), 0) + 1,
  false
);

ALTER TABLE public.support_tickets
  ALTER COLUMN ticket_number SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS support_tickets_ticket_number_unique_idx
  ON public.support_tickets (ticket_number);

NOTIFY pgrst, 'reload schema';
