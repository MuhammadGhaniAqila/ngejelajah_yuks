<?php

namespace App\Filament\Resources\Users\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class UserForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Identitas & Hak Akses Akun (Tabel users · 3NF)')
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Nama Lengkap')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('email')
                            ->label('Email')
                            ->email()
                            ->required()
                            ->unique(ignoreRecord: true)
                            ->maxLength(255),
                        Select::make('role')
                            ->label('Role Akses')
                            ->options([
                                'admin' => 'Admin (Pengelola Utama)',
                                'operator' => 'Operator (Gerbang & Wahana)',
                                'wisatawan' => 'Wisatawan (Pengunjung)',
                            ])
                            ->required()
                            ->default('wisatawan'),
                        TextInput::make('password')
                            ->label('Kata Sandi')
                            ->password()
                            ->revealable()
                            ->minLength(8)
                            ->required(fn (string $operation): bool => $operation === 'create')
                            ->dehydrated(fn (?string $state): bool => filled($state))
                            ->helperText('Minimal 8 karakter. Kosongkan saat edit jika tidak ingin mengubah kata sandi.'),
                        TextInput::make('nik')
                            ->label('NIK (16 Digit)')
                            ->maxLength(16),
                        TextInput::make('no_wa')
                            ->label('Nomor WhatsApp')
                            ->maxLength(25),
                    ]),
            ]);
    }
}
