<?php

use Filamizer\Tests\Fixtures\User;
use FilamizerDesignLab\WorkOrder;
use FilamizerDesignLab\WorkOrderResource;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

$app = require __DIR__.'/bootstrap.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();

if (! Schema::hasTable('users')) {
    Schema::create('users', static function (Blueprint $table): void {
        $table->id();
        $table->string('name');
        $table->string('email')->unique();
        $table->string('password');
        $table->boolean('can_manage_studio');
        $table->rememberToken();
    });
}
User::query()->firstOrCreate(['id' => 1], [
    'name' => 'Mariam Hassan', 'email' => 'admin@example.test',
    'password' => Hash::make('filamizer-demo-only'), 'can_manage_studio' => true,
]);

if (! Schema::hasTable('work_orders')) {
    Schema::create('work_orders', static function (Blueprint $table): void {
        $table->id();
        $table->string('name');
        $table->string('owner');
        $table->string('status');
        $table->text('notes')->nullable();
        $table->timestamps();
    });
    $requests = ['Cooling tower inspection', 'Loading bay lighting', 'Lift maintenance', 'Fire panel inspection', 'Water pressure check', 'Door access audit', 'Generator load test', 'Lobby ventilation', 'Roof drainage survey', 'Replace corridor lights', 'Boiler pressure test', 'Warehouse sensor calibration', 'Dock seal replacement'];
    foreach ($requests as $index => $request) {
        WorkOrder::query()->create([
            'name' => $request, 'owner' => ['Mariam Hassan', 'Omar Nasser', 'Leila Farouk'][$index % 3],
            'status' => array_keys(WorkOrderResource::STATUSES)[$index % 4],
            'notes' => 'Confirm handover with the assigned team.',
        ]);
    }
}

$status = $kernel->call('filamizer:install', ['--migrate' => true, '--no-interaction' => true]);
echo $kernel->output();
exit($status);
