-- Rollback do esquema aditivo do Vulcão Docs.
-- Remove SOMENTE objetos criados por 001_docs_schema.sql.
-- Não toca em nenhuma tabela existente do projeto.
drop schema if exists vulcao_docs cascade;
