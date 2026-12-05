<?php

namespace App\Observers;

use App\Models\Project;
use App\Services\ProjectApplicationService;

class ProjectObserver
{
    /**
     * Handle the Project "updated" event.
     */
    public function updated(Project $project): void
    {
        if ($project->wasChanged('status') && $project->status === 'in_progress') {
            ProjectApplicationService::rejectCompetingApplications($project);
        }
    }

    /**
     * Handle the Project "saved" event.
     */
    public function saved(Project $project): void
    {
        if ($project->status === 'in_progress') {
            ProjectApplicationService::rejectCompetingApplications($project);
        }
    }
}
