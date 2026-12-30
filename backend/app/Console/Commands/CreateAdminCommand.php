<?php

namespace App\Console\Commands;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

/**
 * Securely creates or resets the single administrator account without
 * hardcoding production passwords in seeders or source control.
 *
 * Usage:
 *   php artisan natureglow:create-admin
 */
class CreateAdminCommand extends Command
{
    protected $signature = 'natureglow:create-admin {--email=} {--name=}';
    protected $description = 'Create the administrator account for Nature Glow Family Salon';

    public function handle(): int
    {
        $email = $this->option('email') ?: $this->ask('Administrator Email');
        $name = $this->option('name') ?: $this->ask('Administrator Name', 'Salon Administrator');
        $password = $this->secret('Password (minimum 10 characters)');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Invalid email address.');
            return self::FAILURE;
        }
        if (strlen((string) $password) < 10) {
            $this->error('Password must be at least 10 characters.');
            return self::FAILURE;
        }

        $user = User::updateOrCreate(
            ['email' => strtolower(trim($email))],
            [
                'name' => trim($name),
                'password' => Hash::make($password),
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        AuditLog::create([
            'user_id' => $user->id,
            'action' => 'admin.bootstrap',
            'entity_type' => User::class,
            'entity_id' => $user->id,
        ]);

        $this->info("Administrator account ready for {$user->email}.");
        return self::SUCCESS;
    }
}
