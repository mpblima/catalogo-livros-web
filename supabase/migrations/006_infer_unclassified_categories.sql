begin;
with legacy as (
 select id, kind, title, filename, summary, metadata,
        translate(lower(title || ' ' || filename || ' ' || summary || ' ' || metadata::text), 'áàâãäåéèêëíìîïóòôõöúùûüçñ', 'aaaaaaeeeeiiiiooooouuuucn') as words
 from catalog.books
 where deleted_at is null
   and (btrim(category) = '' or category ~ '(^|/)a_classificar(/|$)')
), inferred as (
 select id, kind,
   case
    when words ~ '(rust|kotlin|tauri|abap|terraform|python|java|javascript|typescript|programming|programacao|software)' then 'programacao'
    when words ~ '(history|historia|war|guerra|politic|politica|democracy|democracia|communism|comunismo|revolucao)' then 'conhecimentos_gerais/historia_e_politica'
    when words ~ '(religion|religiao|bible|biblia|theolog|teolog|christian|cristian|devocional|spiritual|espiritual)' then 'religiao_e_espiritualidade'
    when words ~ '(novel|romance|fiction|ficcao|poetry|poesia|literature|literatura|conto|poem)' then 'literatura/ficcao_e_poesia'
    when words ~ '(math|matemat|algebra|calculus|calculo|geometry|geometria)' then 'matematica_e_estatistica/fundamentos'
    when words ~ '(biology|biologia|genetic|genetica|medicine|medicina|health|saude|anatomy|anatomia)' then 'ciencias_da_saude_e_biologia'
    when words ~ '(physics|fisica|chemistry|quimica|astronomy|astronomia|science|ciencia)' then 'ciencias/fundamentos'
    when words ~ '(econom|finance|financ|invest|business|negocio|management|gestao|marketing|sales|vendas)' then 'gestao_e_negocios'
    when words ~ '(education|educacao|teaching|ensino|learning|study|estudo|language|idioma|english|ingles)' then 'educacao_e_idiomas'
    when words ~ '(cook|culinaria|recipe|receita|food|comida)' then 'conhecimentos_gerais/culinaria'
    when words ~ '(music|musica|guitar|guitarra|piano|song|cancao)' then 'artes_e_musica'
    when words ~ '(psycholog|psicolog|relationship|relacionamento|parent|familia|mindfulness|habits|habitos)' then 'desenvolvimento_pessoal'
    when words ~ '(law|legal|direito|juridic|contrato|constitution|constituicao)' then 'direito'
    else 'conhecimentos_gerais/' || coalesce(nullif(trim(both '_' from left(regexp_replace(translate(lower(title), 'áàâãäåéèêëíìîïóòôõöúùûüçñ', 'aaaaaaeeeeiiiiooooouuuucn'), '[^a-z0-9]+', '_', 'g'), 80)), ''), 'leitura')
   end as topic
 from legacy
)
update catalog.books b
set category = case when i.kind = 'physical' then 'livros_fisicos/' else 'livros_digitais/' end || i.topic,
    version = b.version + 1,
    updated_at = now()
from inferred i
where b.id = i.id;
delete from catalog.categories where path ~ '(^|/)a_classificar(/|$)';
commit;
