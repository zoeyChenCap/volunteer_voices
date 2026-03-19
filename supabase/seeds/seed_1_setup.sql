SET session_replication_role = replica;

INSERT INTO public.users (id, name, email, admin, created_at, updated_at)
VALUES
  (1, 'zoey', 'capchen113@163.com', true, NOW(), NOW()),
  (2, '历史评论者', 'historical@volunteer-reviews.com', false, NOW(), NOW());
