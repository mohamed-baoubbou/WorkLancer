<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    protected $fillable = [
        'contract_id',
        'project_id',
        'freelancer_id',
        'file_path',
        'file_name',
        'live_url',
        'message',
        'status',
        'revision_note',
        'version',
    ];

    public function contract()
    {
        return $this->belongsTo(Contract::class);
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function freelancer()
    {
        return $this->belongsTo(User::class, 'freelancer_id');
    }

    public function getDownloadUrlAttribute()
    {
        return route('deliveries.download', $this->id);
    }
}
