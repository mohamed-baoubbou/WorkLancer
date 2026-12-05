<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \App\Models\Project::observe(\App\Observers\ProjectObserver::class);

        if ($this->app->runningInConsole() && class_exists(\Illuminate\Foundation\Console\ServeCommand::class)) {
            if (!in_array('PHPRC', \Illuminate\Foundation\Console\ServeCommand::$passthroughVariables, true)) {
                \Illuminate\Foundation\Console\ServeCommand::$passthroughVariables[] = 'PHPRC';
            }
        }
    }
}
