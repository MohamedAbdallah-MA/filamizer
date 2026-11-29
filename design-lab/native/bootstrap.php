<?php

use Filamizer\Tests\Fixtures\User;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Bootstrap\LoadConfiguration;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

require dirname(__DIR__, 2).'/vendor/autoload.php';
require __DIR__.'/WorkOrderResource.php';
require __DIR__.'/DemoPanelProvider.php';

$runtime = __DIR__.'/runtime';
foreach (['app', 'bootstrap/cache', 'database/migrations', 'public', 'storage/app/public', 'storage/framework/cache', 'storage/framework/sessions', 'storage/framework/views', 'storage/logs', 'config'] as $directory) {
    if (! is_dir($runtime.'/'.$directory)) {
        mkdir($runtime.'/'.$directory, 0777, true);
    }
}
if (! is_file($runtime.'/composer.json')) {
    file_put_contents($runtime.'/composer.json', json_encode(['autoload' => ['psr-4' => ['FilamizerDesignLab\\' => 'app/']]]));
}
$database = $runtime.'/database/demo.sqlite';
if (! is_file($database)) {
    touch($database);
}

$app = Application::configure($runtime)
    ->withProviders([
        BladeUI\Icons\BladeIconsServiceProvider::class,
        BladeUI\Heroicons\BladeHeroiconsServiceProvider::class,
        RyanChandler\BladeCaptureDirective\BladeCaptureDirectiveServiceProvider::class,
        Kirschbaum\PowerJoins\PowerJoinsServiceProvider::class,
        Filament\Support\SupportServiceProvider::class,
        Livewire\LivewireServiceProvider::class,
        Filament\Actions\ActionsServiceProvider::class,
        Filament\Forms\FormsServiceProvider::class,
        Filament\Infolists\InfolistsServiceProvider::class,
        Filament\Notifications\NotificationsServiceProvider::class,
        Filament\Schemas\SchemasServiceProvider::class,
        Filament\Tables\TablesServiceProvider::class,
        Filament\Widgets\WidgetsServiceProvider::class,
        Filament\FilamentServiceProvider::class,
        Spatie\LaravelSettings\LaravelSettingsServiceProvider::class,
        Filament\SpatieLaravelSettingsPluginServiceProvider::class,
        Filamizer\FilamizerServiceProvider::class,
        FilamizerDesignLab\DemoPanelProvider::class,
    ])
    ->withRouting(using: static function (): void {
        Route::redirect('/', '/preview');

        Route::middleware('web')->get('/preview/{screen?}', static function (?string $screen = null) {
            Auth::guard('web')->loginUsingId(1);

            return redirect(match ($screen) {
                'dashboard' => '/studio',
                'list', 'components', 'relations' => '/studio/work-orders',
                'create' => '/studio/work-orders/create',
                'edit' => '/studio/work-orders/1/edit',
                'view' => '/studio/work-orders/1',
                default => '/studio/filamizer',
            });
        });
    })
    ->withMiddleware()
    ->withExceptions()
    ->create();

$app->useLangPath(dirname(__DIR__, 2).'/resources/lang');
$app->afterBootstrapping(LoadConfiguration::class, static function ($app) use ($database): void {
    $app['config']->set([
        'app.env' => 'local',
        'app.debug' => false,
        'app.url' => 'http://127.0.0.1:4318',
        'app.asset_url' => null,
        'app.key' => 'base64:'.base64_encode(str_repeat('r', 32)),
        'app.locale' => 'en',
        'database.default' => 'filamizer_demo',
        'database.connections' => ['filamizer_demo' => ['driver' => 'sqlite', 'database' => $database, 'prefix' => '']],
        'cache.default' => 'array',
        'session.driver' => 'file',
        'session.cookie' => 'filamizer_design_lab_reference',
        'session.domain' => null,
        'session.secure' => false,
        'filesystems.default' => 'local',
        'filesystems.disks' => [
            'local' => ['driver' => 'local', 'root' => dirname($database, 2).'/storage/app'],
            'public' => ['driver' => 'local', 'root' => dirname($database, 2).'/storage/app/public', 'url' => 'http://127.0.0.1:4318/storage', 'visibility' => 'public'],
        ],
        'auth.providers.users.model' => User::class,
        'settings.cache.enabled' => false,
        'settings.auto_discover_settings' => [],
    ]);
    $app->detectEnvironment(static fn () => 'local');
});

return $app;
