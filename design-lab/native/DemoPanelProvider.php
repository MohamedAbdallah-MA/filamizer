<?php

namespace FilamizerDesignLab;

use Filamizer\FilamizerPlugin;
use Filament\Facades\Filament;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Widgets\AccountWidget;

class DemoPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel->default()->id('studio')->path('studio')->brandName('Native Filament reference')
            ->login()->authGuard('web')
            ->middleware(['web', DisableBladeIconComponents::class, DispatchServingFilamentEvent::class])
            ->authMiddleware([Authenticate::class])
            ->pages([Dashboard::class])
            ->resources([WorkOrderResource::class])
            ->widgets([AccountWidget::class])
            ->plugin(FilamizerPlugin::make()->canCustomize(
                fn (): bool => (bool) Filament::auth()->user()?->can_manage_studio,
            ));
    }
}
