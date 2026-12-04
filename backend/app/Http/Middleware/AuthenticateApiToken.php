<?php

namespace App\Http\Middleware;

use App\Support\StatelessApiToken;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateApiToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        $user = StatelessApiToken::resolveUser($token);

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $request->setUserResolver(static fn () => $user);
        Auth::setUser($user);

        return $next($request);
    }
}
