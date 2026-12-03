<?php

namespace App\Console\Commands;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class InstallErdDatabase extends Command
{
    protected $signature = 'jelajahin:install-db {--seed : Jalankan DatabaseSeeder setelah membangun 6 tabel ERD}';

    protected $description = 'Membangun tepat 6 tabel 3NF sesuai ERD Jelajahin tanpa tabel tambahan Laravel (migrations/sessions/cache/tokens)';

    public function handle(): int
    {
        $driver = DB::connection()->getDriverName();
        $this->info("Driver database aktif: {$driver} (" . DB::connection()->getDatabaseName() . ')');

        if ($driver === 'pgsql') {
            $sql = file_get_contents(database_path('sql/db_jelajahin_pgsql.sql'));
            // Drop any stray non-ERD tables (including Laravel's migrations table)
            $existing = DB::select("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
            foreach ($existing as $row) {
                $tbl = str_replace('"', '""', $row->tablename);
                DB::statement("DROP TABLE IF EXISTS \"{$tbl}\" CASCADE");
            }
            DB::unprepared($sql);
        } elseif ($driver === 'mysql' || $driver === 'mariadb') {
            DB::statement('SET FOREIGN_KEY_CHECKS = 0');
            $tables = DB::select('SHOW TABLES');
            foreach ($tables as $row) {
                $name = array_values((array) $row)[0];
                $safe = str_replace('`', '``', $name);
                DB::statement("DROP TABLE IF EXISTS `{$safe}`");
            }
            DB::statement('SET FOREIGN_KEY_CHECKS = 1');

            // Create exactly the 6 tables without CREATE DATABASE / USE
            $sql = file_get_contents(database_path('sql/db_jelajahin_mysql.sql'));
            $sql = preg_replace('/^CREATE DATABASE[\s\S]*?;\s*/im', '', $sql);
            $sql = preg_replace('/^USE\s+`[^`]+`;\s*/im', '', $sql);
            DB::unprepared($sql);
        } else {
            // SQLite fallback
            Schema::dropAllTables();
            $this->call('migrate', ['--force' => true]);
            Schema::dropIfExists('migrations');
        }

        $this->info('6 tabel 3NF berhasil dibuat: users, paket_tikets, kuota_harians, wahanas, reservasi_tikets, antrean_virtuals.');

        if ($this->option('seed')) {
            $this->call('db:seed', ['--class' => DatabaseSeeder::class, '--force' => true]);
            $this->info('DatabaseSeeder berhasil dijalankan.');
        }

        return self::SUCCESS;
    }
}
