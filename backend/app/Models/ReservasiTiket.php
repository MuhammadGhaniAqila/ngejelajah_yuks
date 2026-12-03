<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReservasiTiket extends Model
{
    protected $fillable = [
        'user_id',
        'paket_id',
        'kuota_harian_id',
        'jumlah_tiket',
        'total_harga',
        'metode_pembayaran',
        'kode_booking',
        'qr_token',
        'status_pembayaran',
        'status_kunjungan',
        'waktu_checkin',
    ];

    protected $appends = [
        'tanggal_kunjungan',
    ];

    protected function casts(): array
    {
        return [
            'jumlah_tiket' => 'integer',
            'total_harga' => 'integer',
            'waktu_checkin' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function paket(): BelongsTo
    {
        return $this->belongsTo(PaketTiket::class, 'paket_id');
    }

    public function kuotaHarian(): BelongsTo
    {
        return $this->belongsTo(KuotaHarian::class, 'kuota_harian_id');
    }

    public function antreanVirtuals(): HasMany
    {
        return $this->hasMany(AntreanVirtual::class, 'reservasi_id');
    }

    public function getTanggalKunjunganAttribute(): ?string
    {
        return $this->kuotaHarian?->tanggal?->format('Y-m-d');
    }
}
