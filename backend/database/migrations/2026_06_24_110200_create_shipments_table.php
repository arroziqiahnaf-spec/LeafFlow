<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->string('resi')->nullable();
            $table->string('kurir');
            $table->double('latitude');
            $table->double('longitude');
            $table->string('status'); // dibuat, dikirim, tiba, selesai
            $table->string('estimasi_tiba'); // e.g. "16 Mei 2024, 10:30 WIB"
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('shipments');
    }
};
