Called by a database webhook on insert into public.orders.
Secrets: FCM_SERVICE_ACCOUNT (Firebase service account JSON), ORDER_WEBHOOK_SECRET.
Sends an FCM v1 message to every row in public.push_tokens; the payload carries order_id and a #order=<id> deep link.
