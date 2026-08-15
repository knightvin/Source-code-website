<?php

namespace App\Models;

use Database\Factories\CnsClassificationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CnsClassification extends Model
{
    /** @use HasFactory<CnsClassificationFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'filename',
        'prediction',
        'confidence',
    ];
}
