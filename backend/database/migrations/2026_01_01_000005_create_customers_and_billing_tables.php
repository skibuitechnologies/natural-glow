<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('name')->nullable();
            $table->string('phone', 20)->nullable()->index();
            $table->text('notes')->nullable();
            $table->unsignedInteger('visit_count')->default(0);
            $table->decimal('total_spent', 12, 2)->default(0);
            $table->timestamp('last_visit_at')->nullable();
            $table->boolean('marketing_consent')->default(false);
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_number', 50)->unique();
            $table->string('idempotency_key', 100)->nullable()->unique();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->string('customer_name_snapshot')->nullable();
            $table->string('customer_phone_snapshot', 20)->nullable();
            $table->json('business_snapshot')->nullable();

            $table->enum('status', ['completed', 'voided', 'refunded', 'partially_refunded'])->default('completed')->index();
            $table->string('currency', 3)->default('INR');

            // Monetary values stored with 2 decimal precision (backend computes in integer paise)
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('discount_total', 12, 2)->default(0);
            $table->decimal('manual_discount_amount', 12, 2)->default(0);
            $table->foreignId('coupon_id')->nullable()->constrained('coupons')->nullOnDelete();
            $table->string('coupon_code_snapshot', 60)->nullable();
            $table->decimal('coupon_discount_amount', 12, 2)->default(0);

            $table->boolean('tax_enabled')->default(false);
            $table->enum('tax_mode', ['exclusive', 'inclusive'])->default('exclusive');
            $table->decimal('tax_rate', 5, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);

            $table->decimal('grand_total', 12, 2)->default(0);
            $table->decimal('amount_received', 12, 2)->default(0);
            $table->decimal('change_returned', 12, 2)->default(0);
            $table->decimal('refunded_amount', 12, 2)->default(0);

            $table->string('payment_method', 32)->default('cash')->index();
            $table->text('notes')->nullable();
            $table->text('void_reason')->nullable();
            $table->timestamp('voided_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('billed_at')->index();
            $table->timestamps();
        });

        Schema::create('invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->enum('item_type', ['service', 'combo'])->default('service');
            $table->foreignId('service_id')->nullable()->constrained('services')->nullOnDelete();
            $table->foreignId('service_variant_id')->nullable()->constrained('service_variants')->nullOnDelete();
            $table->foreignId('combo_id')->nullable()->constrained('combos')->nullOnDelete();

            // Historical snapshots so later catalog edits never alter past invoices
            $table->string('name_snapshot');
            $table->string('variant_snapshot')->nullable();
            $table->string('category_snapshot')->nullable();
            $table->json('combo_contents_snapshot')->nullable();

            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 10, 2);
            $table->decimal('discount_amount', 10, 2)->default(0);
            $table->decimal('line_total', 12, 2);
            $table->timestamps();
        });

        Schema::create('invoice_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->string('method', 32); // cash, upi, card, other
            $table->decimal('amount', 12, 2);
            $table->string('reference', 120)->nullable();
            $table->timestamp('paid_at');
            $table->timestamps();
        });

        Schema::create('invoice_adjustments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->enum('type', ['void', 'refund', 'partial_refund']);
            $table->decimal('amount', 12, 2)->default(0);
            $table->string('refund_method', 32)->nullable();
            $table->text('reason');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('coupon_redemptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coupon_id')->constrained('coupons')->cascadeOnDelete();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->decimal('discount_applied', 10, 2);
            $table->timestamp('redeemed_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coupon_redemptions');
        Schema::dropIfExists('invoice_adjustments');
        Schema::dropIfExists('invoice_payments');
        Schema::dropIfExists('invoice_items');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('customers');
    }
};
