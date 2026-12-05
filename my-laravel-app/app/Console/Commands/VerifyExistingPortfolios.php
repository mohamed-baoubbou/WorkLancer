<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Portfolio;
use App\Models\User;
use Symfony\Component\Process\Process;

class VerifyExistingPortfolios extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:verify-existing-portfolios';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Verify all pending portfolio items and update user status';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $portfolios = Portfolio::where('is_verified', 'PENDING')->get();
        $this->info("Verifying " . $portfolios->count() . " items...");
 
        foreach ($portfolios as $portfolio) {
            $this->info("Processing: " . $portfolio->image_path);
            
            $absolutePath = storage_path('app/public/' . $portfolio->image_path);
            if (!file_exists($absolutePath)) {
                $this->error("File missing: " . $absolutePath);
                $portfolio->is_verified = 'ERROR';
                $portfolio->save();
                continue;
            }

            $jsScriptPath = base_path('checkProject.js');

            $process = new Process(['/usr/bin/node', $jsScriptPath, $absolutePath]);
            $process->setTimeout(120);
            $process->run();

            if ($process->isSuccessful()) {
                $output = trim($process->getOutput());
                $lines = explode("\n", $output);
                $lastLine = trim(end($lines));

                if (in_array($lastLine, ['YES', 'NO'])) {
                    $portfolio->is_verified = $lastLine;
                    $this->line("Result: " . $lastLine);
                } else {
                    $portfolio->is_verified = 'ERROR';
                    $this->error("Result: ERROR - " . $lastLine);
                }
            } else {
                $portfolio->is_verified = 'ERROR';
                $this->error("Process Failed: " . $process->getErrorOutput());
            }
            $portfolio->save();
        }

        $this->info("Updating all users...");
        // Update all users who have portfolios
        $users = User::has('portfolios')->get();
        foreach ($users as $user) {
            $userPortfolios = Portfolio::where('user_id', $user->id)->get();

            $hasFake = $userPortfolios->contains('is_verified', 'NO');
            $allReal = $userPortfolios->every('is_verified', 'YES');

            if ($hasFake) {
                $user->verified = "NO";
            } elseif ($allReal && $userPortfolios->count() > 0) {
                $user->verified = "YES";
            } else {
                $user->verified = "NO";
            }
            $user->save();
            $this->line("User {$user->id}: {$user->verified}");
        }

        $this->info("Done!");
    }
}
