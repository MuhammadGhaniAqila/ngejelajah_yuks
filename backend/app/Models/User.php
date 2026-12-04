<?php

namespace App\Models;

use App\Support\StatelessApiToken;
use Database\Factories\UserFactory;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'password',
    'nik',
    'no_wa',
    'role',
])]
#[Hidden(['password'])]
class User extends Authenticatable implements FilamentUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function getRememberToken(): ?string
    {
        return null;
    }

    public function setRememberToken($value): void
    {
        // Sengaja tidak menyimpan remember_token agar tabel users 100% sesuai ERD 9 kolom.
    }

    public function getRememberTokenName(): string
    {
        return '';
    }

    public function createApiToken(): string
    {
        return StatelessApiToken::issue($this);
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isOperator(): bool
    {
        return $this->role === 'operator';
    }

    public function isStaff(): bool
    {
        return in_array($this->role, ['admin', 'operator'], true);
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return $this->isStaff();
    }

    public function reservasiTikets(): HasMany
    {
        return $this->hasMany(ReservasiTiket::class, 'user_id');
    }

    /**
     * Relasi 3NF: users -> reservasi_tikets -> antrean_virtuals
     */
    public function antreanVirtuals(): HasManyThrough
    {
        return $this->hasManyThrough(
            AntreanVirtual::class,
            ReservasiTiket::class,
            'user_id',
            'reservasi_id',
            'id',
            'id'
        );
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'nama_lengkap' => $this->name,
            'email' => $this->email,
            'nik' => $this->nik,
            'no_wa' => $this->no_wa,
            'role' => $this->role,
        ];
    }
}
