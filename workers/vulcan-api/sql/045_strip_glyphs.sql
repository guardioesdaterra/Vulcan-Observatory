-- 045: sem emoji nem setas no texto publico. Corrige a descricao semeada na 036 (a 036 ja foi aplicada, por isso uma migration nova).
update public.vulcan_places set description = replace(replace(description, ' 📍 ', '. '), '📍', ''), updated_at = now() where description like '%📍%';
