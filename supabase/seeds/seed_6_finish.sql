SET session_replication_role = DEFAULT;

SELECT setval('public.provinces_id_seq', (SELECT MAX(id) FROM public.provinces));
SELECT setval('public.cities_id_seq', (SELECT MAX(id) FROM public.cities));
SELECT setval('public.districts_id_seq', (SELECT MAX(id) FROM public.districts));
SELECT setval('public.types_id_seq', (SELECT MAX(id) FROM public.types));
SELECT setval('public.businesses_id_seq', (SELECT MAX(id) FROM public.businesses));
SELECT setval('public.comments_id_seq', (SELECT MAX(id) FROM public.comments));
SELECT setval('public.users_id_seq', (SELECT MAX(id) FROM public.users));
