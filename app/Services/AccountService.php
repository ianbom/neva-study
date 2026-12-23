<?php

namespace App\Services;

use App\Models\CourseSession;
use App\Models\ScheduleChange;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Features;

class AccountService
{
    public function updateProfile(User $user, string $name, string $email): void
    {
        $user->fill(compact('name', 'email'));
        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }
        $user->save();
    }

    public function delete(User $user): void
    {
        abort_if($user->role === 'admin' || CourseSession::where('mentor_id', $user->id)->exists() || ScheduleChange::where('old_mentor_id', $user->id)->orWhere('new_mentor_id', $user->id)->exists(), 403, 'Akun admin atau mentor yang memiliki riwayat jadwal tidak dapat dihapus.');
        Auth::logout();
        $user->delete();
    }

    public function updatePassword(User $user, string $password): void
    {
        $user->update(['password' => $password]);
    }

    /** @return array<string,mixed> */
    public function security(User $user): array
    {
        $props = [
            'canManageTwoFactor' => Features::canManageTwoFactorAuthentication(),
            'canManagePasskeys' => Features::canManagePasskeys(),
            'passkeys' => Features::canManagePasskeys()
                ? $user
                    ->passkeys()
                    ->select(['id', 'name', 'credential', 'created_at', 'last_used_at'])
                    ->latest()
                    ->get()
                    ->map(fn ($passkey) => [
                        'id' => $passkey->id,
                        'name' => $passkey->name,
                        'authenticator' => $passkey->authenticator,
                        'created_at_diff' => $passkey->created_at->diffForHumans(),
                        'last_used_at_diff' => $passkey->last_used_at?->diffForHumans(),
                    ])
                    ->values()
                    ->all()
                : [],
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ];

        if (Features::canManageTwoFactorAuthentication()) {

            $props['twoFactorEnabled'] = $user->hasEnabledTwoFactorAuthentication();
            $props['requiresConfirmation'] = Features::optionEnabled(Features::twoFactorAuthentication(), 'confirm');
        }

        return $props;
    }
}
