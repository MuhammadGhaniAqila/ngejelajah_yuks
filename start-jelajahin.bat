@echo off
title Jelajahin ERD 6-Tabel 3NF Launcher
echo [1/3] Menyalakan PostgreSQL 17 di D:\PostgreSQL...
"D:\PostgreSQL\pgsql\bin\pg_ctl.exe" -D "D:\PostgreSQL\data" -l "D:\PostgreSQL\pg.log" status >nul 2>&1
if errorlevel 1 (
    "D:\PostgreSQL\pgsql\bin\pg_ctl.exe" -D "D:\PostgreSQL\data" -l "D:\PostgreSQL\pg.log" start
) else (
    echo PostgreSQL sudah berjalan.
)

echo [2/3] Menyalakan Laravel API ^& Filament Admin (db_jelajahin · 6 Tabel 3NF) di http://127.0.0.1:8001 ...
start "Jelajahin ERD6 Laravel Backend" cmd /k "cd /d D:\PROJEK PSAS KIK,MK\website-erd6\backend && php -d zend_extension=opcache -d opcache.enable=1 -d opcache.enable_cli=1 artisan serve --host=127.0.0.1 --port=8001"

echo [3/3] Menyalakan Next.js Frontend (ERD 6 Tabel) di http://localhost:3001 ...
start "Jelajahin ERD6 Next.js Frontend" cmd /k "cd /d D:\PROJEK PSAS KIK,MK\website-erd6\frontend && npx next dev -p 3001"

echo.
echo Semua server Jelajahin (Versi ERD 6 Tabel 3NF) dinyalakan!
echo - Database PostgreSQL : db_jelajahin (tepat 6 tabel sesuai ERD)
echo - Website Utama       : http://localhost:3001/
echo - Panel Admin/Operator: http://127.0.0.1:8001/admin
echo - REST API            : http://127.0.0.1:8001/api/wahana
pause
