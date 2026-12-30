<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Invoice {{ $invoice->invoice_number }}</title>
<style>
  body { font-family: DejaVu Sans, sans-serif; color: #111; font-size: {{ $format === '58mm' ? '9px' : ($format === '80mm' ? '10px' : '12px') }}; margin: {{ $format === 'a4' ? '24px' : '8px' }}; }
  .center { text-align: center; }
  .right { text-align: right; }
  .brand { font-size: {{ $format === 'a4' ? '22px' : '14px' }}; font-weight: bold; letter-spacing: 0.5px; }
  .gold { color: #9A7B16; }
  .line { border-top: 1px dashed #666; margin: 8px 0; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 4px 2px; border-bottom: 1px solid #eee; vertical-align: top; }
  .totals td { border: none; padding: 2px; }
  .grand { font-weight: bold; font-size: {{ $format === 'a4' ? '15px' : '12px' }}; border-top: 1px solid #111 !important; padding-top: 6px !important; }
  .muted { color: #555; font-size: 0.9em; }
</style>
</head>
<body>
  @php $biz = $invoice->business_snapshot ?? []; @endphp
  <div class="center">
    <div class="brand">{{ $biz['business_name'] ?? 'Nature Glow Family Salon' }}</div>
    <div class="muted">A Family Salon With a Natural Touch</div>
    @if(!empty($biz['address']))<div>{{ $biz['address'] }}</div>@endif
    <div>{{ $biz['phone_primary'] ?? '+91 79044 17284' }} @if(!empty($biz['phone_secondary'])) / {{ $biz['phone_secondary'] }} @endif</div>
    @if($invoice->tax_enabled && !empty($biz['gstin']))<div>GSTIN: {{ $biz['gstin'] }}</div>@endif
  </div>
  <div class="line"></div>
  <div><strong>Invoice:</strong> {{ $invoice->invoice_number }}</div>
  <div><strong>Date:</strong> {{ $invoice->billed_at?->timezone('Asia/Kolkata')->format('d M Y, h:i A') }}</div>
  @if($invoice->customer_name_snapshot)<div><strong>Customer:</strong> {{ $invoice->customer_name_snapshot }}</div>@endif
  @if($invoice->customer_phone_snapshot)<div><strong>Phone:</strong> {{ $invoice->customer_phone_snapshot }}</div>@endif
  <div class="line"></div>
  <table>
    <thead>
      <tr>
        <th style="text-align:left;">Service</th>
        <th class="right">Qty</th>
        <th class="right">Rate</th>
        <th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      @foreach($invoice->items as $item)
      <tr>
        <td>
          {{ $item->name_snapshot }}
          @if($item->variant_snapshot)<div class="muted">{{ $item->variant_snapshot }}</div>@endif
        </td>
        <td class="right">{{ $item->quantity }}</td>
        <td class="right">&#8377;{{ number_format((float)$item->unit_price, 2) }}</td>
        <td class="right">&#8377;{{ number_format((float)$item->line_total, 2) }}</td>
      </tr>
      @endforeach
    </tbody>
  </table>
  <div class="line"></div>
  <table class="totals">
    <tr><td>Subtotal</td><td class="right">&#8377;{{ number_format((float)$invoice->subtotal, 2) }}</td></tr>
    @if((float)$invoice->discount_total > 0)
    <tr><td>Discount @if($invoice->coupon_code_snapshot)({{ $invoice->coupon_code_snapshot }})@endif</td><td class="right">-&#8377;{{ number_format((float)$invoice->discount_total, 2) }}</td></tr>
    @endif
    @if($invoice->tax_enabled && (float)$invoice->tax_amount > 0)
    <tr><td>Tax ({{ $invoice->tax_rate }}% {{ $invoice->tax_mode }})</td><td class="right">&#8377;{{ number_format((float)$invoice->tax_amount, 2) }}</td></tr>
    @endif
    <tr class="grand"><td>Grand Total</td><td class="right">&#8377;{{ number_format((float)$invoice->grand_total, 2) }}</td></tr>
    <tr><td>Payment ({{ strtoupper($invoice->payment_method) }})</td><td class="right">&#8377;{{ number_format((float)$invoice->amount_received, 2) }}</td></tr>
    @if((float)$invoice->change_returned > 0)
    <tr><td>Balance / Change</td><td class="right">&#8377;{{ number_format((float)$invoice->change_returned, 2) }}</td></tr>
    @endif
  </table>
  <div class="line"></div>
  <div class="center muted">{{ $biz['footer_message'] ?? 'Thank you for visiting Nature Glow Family Salon!' }}</div>
</body>
</html>
