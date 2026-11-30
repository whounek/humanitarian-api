-- liquibase formatted sql
-- changeset admin:test-data

-- 1. Тестовые пользователи
-- Пароль для всех: 123456 (Кроме админа)

INSERT INTO public.users (username, password, full_name, is_active) VALUES
('user', '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjQGw.rE/K', 'Тестовый Волонтер', true),
('driver', '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjQGw.rE/K', 'Михаил Водитель', true),
('coordinator', '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjQGw.rE/K', 'Анна Координатор', true);

-- Привязка ролей к новым пользователям
INSERT INTO public.user_roles (user_id, role_id) VALUES
((SELECT id FROM public.users WHERE username = 'user'), (SELECT id FROM public.roles WHERE name = 'USER')),
((SELECT id FROM public.users WHERE username = 'driver'), (SELECT id FROM public.roles WHERE name = 'DRIVER')),
((SELECT id FROM public.users WHERE username = 'coordinator'), (SELECT id FROM public.roles WHERE name = 'COORDINATOR'));

-- 2. Тестовые склады

INSERT INTO public.warehouses (name, region, address, capacity_m3) VALUES
('Главный логистический хаб', 'Москва', 'ул. Ленина, д. 42, стр. 1', 1000.00),
('Восточный пункт сбора', 'Свердловская область', 'ул. Мира, д. 15', 500.00);

-- 3. Тестовые заявки на помощь

INSERT INTO public.aid_requests (author_id, affected_people, duration_days, status_id, region, description) VALUES
((SELECT id FROM public.users WHERE username = 'coordinator'), 20, 14, (SELECT id FROM public.statuses WHERE name = 'В работе'), 'Ростовская область', 'Пострадавшие в ПВР, требуются медикаменты'),
((SELECT id FROM public.users WHERE username = 'user'), 5, 3, (SELECT id FROM public.statuses WHERE name = 'Ожидает'), 'Владимирская область', 'Плановая поддержка многодетных семей');

-- Наполнение заявок ресурсами
INSERT INTO public.aid_request_items (request_id, resource_id, quantity) VALUES
((SELECT id FROM public.aid_requests WHERE description LIKE '%ПВР%'), (SELECT id FROM public.resources WHERE system_code = 'MED_001'), 25),
((SELECT id FROM public.aid_requests WHERE description LIKE '%Плановая%'), (SELECT id FROM public.resources WHERE system_code = 'FOOD_001'), 50);