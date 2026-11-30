-- liquibase formatted sql
-- changeset admin:init-data

-- Заполнение системных ролей

INSERT INTO public.roles (name) VALUES
('USER'),
('DRIVER'),
('COORDINATOR'),
('ADMIN');

-- Заполнение статусов (Для заявок и пожертвований)

INSERT INTO public.statuses (name) VALUES
('Ожидает'),
('Принято'),
('В работе'),
('Доставлено'),
('Отклонено');

-- Заполнение категорий ресурсов

INSERT INTO public.resource_categories (name) VALUES
('Продукты питания'),
('Медикаменты'),
('Вещевое имущество');

-- Заполнение базовых ресурсов

INSERT INTO public.resources (system_code, name, category_id, weight_kg, volume_m3) VALUES
('FOOD_001', 'Консервы мясные (338г)', (SELECT id FROM public.resource_categories WHERE name = 'Продукты питания'), 0.338, 0.001),
('MED_001', 'Аптечка первой помощи', (SELECT id FROM public.resource_categories WHERE name = 'Медикаменты'), 0.500, 0.002),
('CLOTH_001', 'Комплект теплых одеял', (SELECT id FROM public.resource_categories WHERE name = 'Вещевое имущество'), 2.000, 0.015);