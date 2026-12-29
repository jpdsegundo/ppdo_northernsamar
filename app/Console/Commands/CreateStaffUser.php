<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateStaffUser extends Command
{
    protected $signature = 'ppdo:staff {email : Email used to sign in} {--name= : Full name}';

    protected $description = 'Create a staff account for the admin panel, or set a new password for an existing one';

    public function handle(): int
    {
        $data = [
            'email' => $this->argument('email'),
            'name' => $this->option('name') ?: $this->ask('Full name'),
            'password' => $this->secret('Password (at least 12 characters, with letters and numbers)'),
        ];
        $check = Validator::make($data, [
            'email' => ['required', 'email', 'max:254'],
            'name' => ['required', 'string', 'max:120'],
            'password' => ['required', Password::min(12)->letters()->numbers()],
        ]);
        if ($check->fails()) {
            foreach ($check->errors()->all() as $message) {
                $this->error($message);
            }

            return self::FAILURE;
        }

        $user = User::updateOrCreate(['email' => $data['email']], $data);
        $this->info($user->wasRecentlyCreated ? 'Staff account created.' : 'Staff account updated.');

        return self::SUCCESS;
    }
}
