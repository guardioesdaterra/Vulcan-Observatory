-- Credito da foto da festa de 1 ano da Casa Ninja: Eloa (Minas Ninja), enviada pelo editor.
update public.vulcan_posts
   set credit = 'Foto: Eloá (Minas Ninja, enviada pelo editor)',
       sources = replace(sources::text, 'Tupã Levi (envio próprio)', 'Eloá, Minas Ninja (envio do editor)')::jsonb
 where slug = 'casa-ninja-1-ano';
