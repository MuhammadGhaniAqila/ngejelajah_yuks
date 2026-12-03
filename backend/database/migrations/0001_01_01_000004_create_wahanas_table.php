<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wahanas', function (Blueprint $table): void {
            $table->id();
            $table->string('nama_wahana', 255);
            $table->string('zona', 30);
            $table->text('deskripsi')->nullable();
            $table->string('gambar_url', 255)->nullable();
            $table->smallInteger('tinggi_minimal_cm')->default(0);
            $table->string('kategori_usia', 100)->nullable();
            $table->smallInteger('kapasitas_kloter')->default(20);
            $table->smallInteger('durasi_menit')->default(5);
            $table->string('status_lampu', 20)->default('Hijau');
            $table->string('crowd_meter', 20)->default('Sepi');
            $table->integer('kloter_berjalan')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wahanas');
    }
};
