-- Script para inserir 1000 usuários na tabela public.users
-- E 10.000 registros na tabela public.user_games (10 jogos por usuário)
-- Baseado no schema fornecido

DO $$
DECLARE
    i INTEGER := 1;
    j INTEGER := 1;
    random_tag TEXT;
    random_email TEXT;
    random_bio TEXT;
    random_level INTEGER;
    random_xp INTEGER;
    random_coins INTEGER;
    random_gems INTEGER;
    random_country_code TEXT;
    random_social_links TEXT[];
    current_user_id UUID;
    random_game_id UUID;
    random_game_level INTEGER;
    random_status TEXT;
    random_is_favorite BOOLEAN;
    country_codes TEXT[] := ARRAY['US', 'BR', 'GB', 'DE', 'FR', 'IT', 'ES', 'CA', 'AU', 'JP', 'KR', 'CN', 'IN', 'MX', 'AR', 'CL', 'PE', 'CO', 'VE', 'UY', 'PY', 'BO', 'EC', 'GY', 'SR', 'GF', 'FK', 'NL', 'BE', 'CH', 'AT', 'DK', 'SE', 'NO', 'FI', 'IS', 'IE', 'PT', 'GR', 'TR', 'RO', 'BG', 'HU', 'CZ', 'SK', 'PL', 'LT', 'LV', 'EE', 'RU', 'UA', 'BY', 'MD', 'RS', 'HR', 'BA', 'SI', 'MK', 'AL', 'ME', 'XK'];
    game_ids UUID[] := ARRAY[
        '0b081189-c571-4d43-946b-40bf42526dea'::UUID,
        '8e99d03c-861d-416a-ba6e-68698289c963'::UUID,
        '92b6ae1b-5deb-4def-976e-acb5bb9300ed'::UUID,
        'd00581d7-aa08-4d2f-aa8d-8e79ef89f463'::UUID,
        '826708f4-e8e7-48da-b43a-ffb219a30d69'::UUID,
        '479fa618-4231-4e56-94e8-185a62e48ec7'::UUID,
        '277671c6-4383-4562-93a3-c7a171d2323c'::UUID,
        'b697aa0a-fc7d-4084-a370-4401a551a2c4'::UUID,
        '5eb02ed5-5b45-4512-b6d5-43ab67afde04'::UUID,
        '01fa7207-dcfb-4046-8c21-46c0ffb0335e'::UUID,
        '4542785e-c882-41ee-a350-3d0ddc68ac5b'::UUID,
        '710270d2-13c1-4ee7-8ef8-8d14bd45ba7b'::UUID,
        'f45c5a86-4507-4f4c-9769-75ea624be66f'::UUID,
        '18b31b49-e9f0-46dc-9dc2-7add171b84fa'::UUID,
        'f8dd153a-bf6c-44d0-a3a8-272fa3dcac4f'::UUID,
        '8aee0f60-1943-4527-9b93-d8de8205dfd8'::UUID,
        'c9383438-524c-4a0a-a497-239cd6667d85'::UUID,
        '0fb8a6b6-9bb3-40ea-9fff-b07dfc9c9098'::UUID,
        'b169170d-0a21-4075-b0a5-3215407580b9'::UUID,
        '62d306c5-8242-4782-8ec6-f56048526c03'::UUID,
        '51680a17-d95d-447c-a66b-cbb3602480ff'::UUID,
        '5881fee9-1f8d-4fde-bbb7-5b74316dcce2'::UUID,
        'c6a57748-f19f-45aa-9cef-a6da374c416c'::UUID,
        'db1acb1c-7129-4984-bc27-913558b028fd'::UUID,
        '7aadbf89-d738-42f9-9eb1-21da641c7810'::UUID,
        '3a9b0334-1838-4c13-807c-e13eed5800b3'::UUID,
        'f7643315-d04e-4633-921c-09a7093126c4'::UUID,
        '49dfd0b3-9038-4418-b570-e86d98a1402f'::UUID,
        '27bf07d5-7781-4206-b4b1-589074b2a796'::UUID,
        '1ed3e1f5-8624-41b8-9437-0331dfa1ce32'::UUID,
        '77f7247f-9907-4def-b7c3-c9def33a3484'::UUID,
        '54a39bfc-67d1-4ebb-97dd-9d399d2142a7'::UUID,
        '623b4ae6-3caa-4b2b-bb48-ab0b0338db46'::UUID,
        '1b322792-5812-4d89-8af0-3a300905df51'::UUID
    ];
    status_options TEXT[] := ARRAY['Playing', 'AlreadyPlayed', 'WantToPlay'];
    social_platforms TEXT[] := ARRAY['twitter', 'twitch', 'youtube', 'instagram', 'discord', 'mastodon', 'bluesky'];
    bio_templates TEXT[] := ARRAY[
        'Gamer enthusiast and MMO lover',
        'Professional player with years of experience',
        'Casual gamer enjoying the virtual worlds',
        'Competitive player always seeking new challenges',
        'RPG fanatic and guild leader',
        'Strategy game master',
        'Adventure seeker in digital realms',
        'Community builder and helpful player',
        'Speedrunner and achievement hunter',
        'Content creator and streamer',
        'Beta tester and game reviewer',
        'Collector of rare items and mounts',
        'PvP warrior and arena champion',
        'Raid leader and team coordinator',
        'Solo player exploring vast worlds'
    ];
    selected_games UUID[];
    temp_game_id UUID;
    k INTEGER;
BEGIN
    RAISE NOTICE 'Iniciando inserção de 1000 usuários e 10000 user_games...';
    RAISE NOTICE 'Total de jogos disponíveis: %', array_length(game_ids, 1);
    
    -- Loop para inserir 1000 usuários
    WHILE i <= 1000 LOOP
        -- Gerar dados aleatórios para usuário
        random_tag := 'Player' || i || '_' || chr(65 + (random() * 25)::int) || chr(65 + (random() * 25)::int);
        random_email := 'user' || i || '@example' || (random() * 10)::int || '.com';
        random_bio := bio_templates[(random() * array_length(bio_templates, 1))::int + 1];
        random_level := (random() * 100)::int + 1;
        random_xp := random_level * 1000 + (random() * 1000)::int;
        random_coins := (random() * 10000)::int;
        random_gems := (random() * 1000)::int;
        random_country_code := country_codes[(random() * array_length(country_codes, 1))::int + 1];

        -- Inserir usuário e capturar o ID
        INSERT INTO public.users (
            tag,
            email,
            bio,
            level,
            total_xp,
            total_coins,
            total_gems,
            country_code,
            last_login_at,
            twitter_link,
            twitch_link,
            youtube_link,
            instagram_link,
            discord_link,
            mastodon_link,
            bluesky_link,
            is_admin,
            is_active,
            created_at
        ) VALUES (
            random_tag,
            random_email,
            CASE WHEN random() > 0.3 THEN random_bio ELSE NULL END, -- 70% chance de ter bio
            random_level,
            random_xp,
            random_coins,
            random_gems,
            CASE WHEN random() > 0.2 THEN random_country_code ELSE NULL END, -- 80% chance de ter country_code
            NOW() - INTERVAL '1 day' * (random() * 365)::int, -- Login aleatório no último ano
            -- Links sociais (chance aleatória de ter cada um)
            CASE WHEN random() > 0.8 THEN 'https://twitter.com/' || lower(random_tag) ELSE NULL END,
            CASE WHEN random() > 0.9 THEN 'https://twitch.tv/' || lower(random_tag) ELSE NULL END,
            CASE WHEN random() > 0.85 THEN 'https://youtube.com/@' || lower(random_tag) ELSE NULL END,
            CASE WHEN random() > 0.7 THEN 'https://instagram.com/' || lower(random_tag) ELSE NULL END,
            CASE WHEN random() > 0.6 THEN lower(random_tag) || '#' || (random() * 9999)::int ELSE NULL END,
            CASE WHEN random() > 0.95 THEN 'https://mastodon.social/@' || lower(random_tag) ELSE NULL END,
            CASE WHEN random() > 0.95 THEN 'https://bsky.app/profile/' || lower(random_tag) ELSE NULL END,
            CASE WHEN random() > 0.98 THEN true ELSE false END, -- 2% chance de ser admin
            CASE WHEN random() > 0.05 THEN true ELSE false END, -- 95% chance de estar ativo
            NOW() - INTERVAL '1 day' * (random() * 730)::int -- Criado nos últimos 2 anos
        ) RETURNING id INTO current_user_id;

        -- Selecionar 10 jogos únicos aleatoriamente para este usuário
        selected_games := ARRAY[]::UUID[];
        j := 1;
        
        WHILE j <= 10 LOOP
            -- Selecionar um jogo aleatório (garantir índice válido entre 1 e array_length)
            temp_game_id := game_ids[floor(random() * array_length(game_ids, 1))::int + 1];
            
            -- Verificar se o jogo é válido e não foi selecionado ainda
            IF temp_game_id IS NOT NULL AND NOT (temp_game_id = ANY(selected_games)) THEN
                selected_games := selected_games || temp_game_id;
                
                -- Gerar dados aleatórios para user_game
                random_game_level := (random() * 100)::int + 1;
                random_status := status_options[(random() * array_length(status_options, 1))::int + 1];
                random_is_favorite := (random() > 0.8); -- 20% chance de ser favorito
                
                -- Inserir user_game
                INSERT INTO public.user_games (
                    user_id,
                    game_id,
                    game_level,
                    status,
                    is_favorite,
                    is_deleted,
                    created_at
                ) VALUES (
                    current_user_id,
                    temp_game_id,
                    random_game_level,
                    random_status::user_game_status,
                    random_is_favorite,
                    CASE WHEN random() > 0.95 THEN true ELSE false END, -- 5% chance de estar deletado
                    NOW() - INTERVAL '1 day' * (random() * 365)::int -- Criado no último ano
                );
                
                j := j + 1;
            END IF;
        END LOOP;

        -- Incrementar contador de usuários
        i := i + 1;

        -- Log do progresso a cada 100 registros
        IF i % 100 = 0 THEN
            RAISE NOTICE 'Inseridos % usuários com seus respectivos jogos...', i;
        END IF;
    END LOOP;

    RAISE NOTICE 'Script concluído! 1000 usuários e 10000 user_games inseridos com sucesso.';
END $$;

-- Verificar quantos usuários foram inseridos
SELECT COUNT(*) as total_users FROM public.users;

-- Verificar quantos user_games foram inseridos
SELECT COUNT(*) as total_user_games FROM public.user_games;

-- Mostrar alguns exemplos dos usuários criados
SELECT 
    tag,
    email,
    level,
    total_coins,
    country_code,
    created_at,
    is_admin,
    is_active
FROM public.users 
ORDER BY created_at DESC 
LIMIT 10;

-- Mostrar alguns exemplos dos user_games criados
SELECT 
    ug.user_id,
    u.tag as user_tag,
    ug.game_id,
    ug.game_level,
    ug.status,
    ug.is_favorite,
    ug.created_at
FROM public.user_games ug
JOIN public.users u ON ug.user_id = u.id
ORDER BY ug.created_at DESC 
LIMIT 10;

-- Estatísticas completas dos dados inseridos
SELECT 
    'Total de usuários' as estatistica,
    COUNT(*)::text as valor
FROM public.users
UNION ALL
SELECT 
    'Total de user_games',
    COUNT(*)::text
FROM public.user_games
UNION ALL
SELECT 
    'Usuários ativos',
    COUNT(*)::text
FROM public.users WHERE is_active = true
UNION ALL
SELECT 
    'Usuários admin',
    COUNT(*)::text
FROM public.users WHERE is_admin = true
UNION ALL
SELECT 
    'Usuários com país',
    COUNT(*)::text
FROM public.users WHERE country_code IS NOT NULL
UNION ALL
SELECT 
    'Usuários com bio',
    COUNT(*)::text
FROM public.users WHERE bio IS NOT NULL
UNION ALL
SELECT 
    'Nível médio dos usuários',
    ROUND(AVG(level), 2)::text
FROM public.users
UNION ALL
SELECT 
    'Nível médio dos jogos',
    ROUND(AVG(game_level), 2)::text
FROM public.user_games
UNION ALL
SELECT 
    'Total de moedas no sistema',
    SUM(total_coins)::text
FROM public.users
UNION ALL
SELECT 
    'Jogos marcados como favoritos',
    COUNT(*)::text
FROM public.user_games WHERE is_favorite = true
UNION ALL
SELECT 
    'Jogos com status "Playing"',
    COUNT(*)::text
FROM public.user_games WHERE status = 'Playing'::user_game_status
UNION ALL
SELECT 
    'Jogos com status "AlreadyPlayed"',
    COUNT(*)::text
FROM public.user_games WHERE status = 'AlreadyPlayed'::user_game_status;

-- Top 5 países com mais usuários
SELECT 
    'Top países' as categoria,
    country_code,
    COUNT(*) as usuarios
FROM public.users 
WHERE country_code IS NOT NULL 
GROUP BY country_code 
ORDER BY usuarios DESC 
LIMIT 5;

-- Top 5 jogos mais jogados
SELECT 
    'Top jogos' as categoria,
    game_id,
    COUNT(*) as jogadores
FROM public.user_games 
GROUP BY game_id 
ORDER BY jogadores DESC 
LIMIT 5;

-- Distribuição de status dos jogos
SELECT 
    'Status dos jogos' as categoria,
    status,
    COUNT(*) as quantidade,
    ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM public.user_games)), 2) as porcentagem
FROM public.user_games 
GROUP BY status 
ORDER BY quantidade DESC;
