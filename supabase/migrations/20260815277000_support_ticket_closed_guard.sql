CREATE OR REPLACE FUNCTION public.prevent_closed_ticket_messages()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ticket_status text;
BEGIN
  SELECT status INTO ticket_status FROM public.support_tickets WHERE id = NEW.ticket_id;
  IF ticket_status IS NULL THEN RAISE EXCEPTION 'Support ticket not found'; END IF;
  IF ticket_status = 'closed' THEN RAISE EXCEPTION 'This support ticket is closed'; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS support_ticket_closed_guard ON public.support_ticket_messages;
CREATE TRIGGER support_ticket_closed_guard BEFORE INSERT ON public.support_ticket_messages
  FOR EACH ROW EXECUTE FUNCTION public.prevent_closed_ticket_messages();

NOTIFY pgrst, 'reload schema';
