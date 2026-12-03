<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paket_tikets', function (Blueprint $table): void {
            $table->id();
            $table->string('nama_paket', 255);
            $table->text('deskripsi')->nullable();
            $table->integer('harga');
            $table->smallInteger('jatah_antrean_aktif')->default(2);
            $table->boolean('is_bundle')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paket_tikets');
    }
};
