<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('printer_devices', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('connection_type', ['usb_spooler', 'escpos_usb', 'lan_wifi'])->default('usb_spooler');
            $table->string('windows_printer_name')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->unsignedInteger('port')->default(9100);
            $table->enum('paper_width', ['58mm', '80mm', 'a4'])->default('80mm');
            $table->string('encoding', 32)->default('utf-8');
            $table->boolean('print_logo')->default(false);
            $table->boolean('auto_cut')->default(true);
            $table->string('pairing_token_hash', 64)->unique(); // SHA-256 hash of bridge token
            $table->boolean('is_default')->default(false);
            $table->boolean('is_active')->default(true);
            $table->string('status', 32)->default('offline'); // online, offline, error
            $table->timestamp('last_seen_at')->nullable();
            $table->text('last_error')->nullable();
            $table->timestamps();
        });

        Schema::create('print_jobs', function (Blueprint $table) {
            $table->id();
            $table->string('job_uid', 64)->unique();
            $table->foreignId('printer_device_id')->nullable()->constrained('printer_devices')->nullOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $table->enum('job_type', ['invoice', 'reprint', 'test', 'daily_report'])->default('invoice');
            $table->enum('paper_width', ['58mm', '80mm', 'a4'])->default('80mm');
            $table->enum('status', ['queued', 'sent', 'confirmed', 'failed', 'cancelled'])->default('queued')->index();
            $table->json('payload');
            $table->unsignedInteger('attempts')->default(0);
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('animation_sequences', function (Blueprint $table) {
            $table->id();
            $table->string('sequence_key', 60)->unique();
            $table->string('label');
            $table->string('asset_path');
            $table->string('poster_path')->nullable();
            $table->unsignedInteger('frame_count')->default(0);
            $table->unsignedInteger('source_fps')->default(24);
            $table->decimal('aspect_ratio', 6, 4)->default(1.7778);
            $table->boolean('is_mobile_variant')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('animation_scene_mappings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animation_sequence_id')->constrained('animation_sequences')->cascadeOnDelete();
            $table->string('scene_key', 80);
            $table->string('eyebrow', 120)->nullable();
            $table->string('title');
            $table->text('description')->nullable();
            $table->unsignedInteger('start_frame');
            $table->unsignedInteger('end_frame');
            $table->string('service_category_slug', 100)->nullable();
            $table->string('accent_color', 16)->default('#D4AF37');
            $table->string('cta_label', 80)->nullable();
            $table->string('cta_href', 255)->nullable();
            $table->enum('align', ['left', 'right', 'center'])->default('left');
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 100)->index();
            $table->string('entity_type', 100)->nullable()->index();
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('animation_scene_mappings');
        Schema::dropIfExists('animation_sequences');
        Schema::dropIfExists('print_jobs');
        Schema::dropIfExists('printer_devices');
    }
};
