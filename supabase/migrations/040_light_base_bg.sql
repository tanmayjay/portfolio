-- 040_light_base_bg.sql
-- Light preset base background #f6f8fa → #f0f3f6 (a touch less stark
-- against the white cards). Only touches rows still on the old default —
-- admin-customized themes are left alone.

update theme_settings
set bg_base = '#f0f3f6',
    bg = '#f0f3f6'
where bg_base = '#f6f8fa' and bg = '#f6f8fa';
