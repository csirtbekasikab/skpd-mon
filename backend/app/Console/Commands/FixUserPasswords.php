<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class FixUserPasswords extends Command
{
    protected $signature = 'users:fix-passwords';
    protected $description = 'Fix unhashed passwords in database';

    public function handle()
    {
        $this->info('Checking for unhashed passwords...');
        
        $users = User::all();
        $fixed = 0;
        
        foreach ($users as $user) {
            // Check if password is not hashed (bcrypt hashes start with $2y$)
            if (!str_starts_with($user->password, '$2y$')) {
                $this->warn("Fixing password for user: {$user->email}");
                
                // Re-save the password to trigger hashing
                $plainPassword = $user->password;
                $user->password = $plainPassword;
                $user->save();
                
                $fixed++;
            }
        }
        
        if ($fixed > 0) {
            $this->info("Fixed {$fixed} user password(s).");
        } else {
            $this->info('All passwords are already hashed correctly.');
        }
        
        return 0;
    }
}

// Made with Bob
