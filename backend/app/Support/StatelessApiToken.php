<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class StatelessApiToken
{
    private const PREFIX = 'jlj';
    private const TTL_SECONDS = 60 * 60 * 24 * 30; // 30 hari

    public static function issue(User $user): string
    {
        $payload = [
            'uid' => $user->id,
            'ph' => substr((string) $user->password, 0, 16),
            'jti' => Str::random(24),
            'exp' => time() + self::TTL_SECONDS,
        ];

        $encoded = self::base64UrlEncode((string) json_encode($payload, JSON_THROW_ON_ERROR));
        $signature = self::sign($encoded);

        return self::PREFIX . '.' . $encoded . '.' . $signature;
    }

    public static function resolveUser(?string $plainTextToken): ?User
    {
        $payload = self::parsePayload($plainTextToken);
        if (! $payload) {
            return null;
        }

        if (Cache::store('file')->has(self::revocationKey($payload['jti']))) {
            return null;
        }

        $user = User::find($payload['uid']);
        if (! $user) {
            return null;
        }

        if (! hash_equals(substr((string) $user->password, 0, 16), (string) $payload['ph'])) {
            return null;
        }

        return $user;
    }

    public static function revoke(?string $plainTextToken): void
    {
        $payload = self::parsePayload($plainTextToken);
        if (! $payload) {
            return;
        }

        $remaining = max(60, ((int) $payload['exp']) - time());
        Cache::store('file')->put(self::revocationKey($payload['jti']), true, $remaining);
    }

    /**
     * @return array{uid:int, ph:string, jti:string, exp:int}|null
     */
    private static function parsePayload(?string $plainTextToken): ?array
    {
        if (! is_string($plainTextToken) || trim($plainTextToken) === '') {
            return null;
        }

        $parts = explode('.', trim($plainTextToken));
        if (count($parts) !== 3 || $parts[0] !== self::PREFIX) {
            return null;
        }

        [, $encoded, $providedSig] = $parts;
        $expectedSig = self::sign($encoded);

        if (! hash_equals($expectedSig, $providedSig)) {
            return null;
        }

        $decoded = self::base64UrlDecode($encoded);
        if ($decoded === false) {
            return null;
        }

        $payload = json_decode($decoded, true);
        if (
            ! is_array($payload) ||
            ! isset($payload['uid'], $payload['ph'], $payload['jti'], $payload['exp'])
        ) {
            return null;
        }

        if ((int) $payload['exp'] < time()) {
            return null;
        }

        return [
            'uid' => (int) $payload['uid'],
            'ph' => (string) $payload['ph'],
            'jti' => (string) $payload['jti'],
            'exp' => (int) $payload['exp'],
        ];
    }

    private static function sign(string $encoded): string
    {
        $key = (string) config('app.key');
        if (str_starts_with($key, 'base64:')) {
            $decoded = base64_decode(substr($key, 7), true);
            if ($decoded !== false) {
                $key = $decoded;
            }
        }

        return self::base64UrlEncode(hash_hmac('sha256', $encoded, $key, true));
    }

    private static function revocationKey(string $jti): string
    {
        return 'revoked_api_token_' . $jti;
    }

    private static function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $value): string|false
    {
        $remainder = strlen($value) % 4;
        if ($remainder > 0) {
            $value .= str_repeat('=', 4 - $remainder);
        }

        return base64_decode(strtr($value, '-_', '+/'), true);
    }
}
