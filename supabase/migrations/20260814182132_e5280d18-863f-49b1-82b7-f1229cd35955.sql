alter table public.auth_activity
  add constraint auth_activity_event_allowed
  check (event in ('signup','email_verified','verification_code_sent','password_reset_requested','password_reset_completed','sign_in_failed','role_granted','role_revoked')),
  add constraint auth_activity_email_len check (email is null or char_length(email) <= 320),
  add constraint auth_activity_detail_len check (detail is null or char_length(detail) <= 500);