<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\ProjectApplicationService;

class RejectCompetingProposals extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:reject-competing-proposals';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Automatically reject competing proposals for projects that are in progress with another freelancer';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Scanning in-progress projects for competing applications...');
        $rejectedCount = ProjectApplicationService::syncAllInProgressProjects();
        $this->info("Successfully rejected {$rejectedCount} competing application(s).");

        return Command::SUCCESS;
    }
}
