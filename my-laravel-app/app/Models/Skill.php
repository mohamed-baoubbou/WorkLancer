<?php
 
 namespace App\Models;
 
 use Illuminate\Database\Eloquent\Model;
 
 class Skill extends Model
 {
     protected $fillable = ['name','category_id'];
 
     public function projects()
     {
         return $this->belongsToMany(Project::class, 'project_skill');
     }
     public function category()
    {
        return $this->belongsTo(Category::class);
    }
 }
