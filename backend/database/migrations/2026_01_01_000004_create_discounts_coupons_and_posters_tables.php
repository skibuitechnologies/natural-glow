<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('discounts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->enum('discount_type', ['percentage', 'fixed']);
            $table->decimal('value', 10, 2);
            $table->enum('scope', ['bill', 'service', 'category', 'combo'])->default('bill');
            $table->unsignedBigInteger('target_id')->nullable();
            $table->decimal('min_bill_amount', 10, 2)->default(0);
            $table->decimal('max_discount_amount', 10, 2)->nullable();
            $table->boolean('allow_stacking')->default(false);
            $table->dateTime('starts_at')->nullable()->index();
            $table->dateTime('expires_at')->nullable()->index();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('show_on_website')->default(false);
            $table->timestamps();
        });

        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code', 60)->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->enum('discount_type', ['percentage', 'fixed']);
            $table->decimal('value', 10, 2);
            $table->decimal('min_bill_amount', 10, 2)->default(0);
            $table->decimal('max_discount_amount', 10, 2)->nullable();
            $table->dateTime('starts_at')->nullable()->index();
            $table->dateTime('expires_at')->nullable()->index();
            $table->unsignedInteger('usage_limit')->nullable();
            $table->unsignedInteger('used_count')->default(0);
            $table->json('applicable_service_ids')->nullable();
            $table->json('applicable_category_ids')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('show_on_website')->default(true);
            $table->timestamps();
        });

        Schema::create('promotional_posters', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->foreignId('image_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->string('image_url');
            $table->string('mobile_image_url')->nullable();
            $table->string('button_text', 80)->nullable();
            $table->string('button_url', 255)->nullable();
            $table->dateTime('starts_at')->nullable()->index();
            $table->dateTime('expires_at')->nullable()->index();
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedInteger('priority')->default(0);
            $table->enum('popup_frequency', ['every_visit', 'once_per_session', 'once_per_day'])->default('once_per_session');
            $table->unsignedInteger('delay_ms')->default(1200);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('promotional_posters');
        Schema::dropIfExists('coupons');
        Schema::dropIfExists('discounts');
    }
};
