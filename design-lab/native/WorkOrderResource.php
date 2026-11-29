<?php

namespace FilamizerDesignLab;

use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\CreateRecord;
use Filament\Resources\Pages\EditRecord;
use Filament\Resources\Pages\ListRecords;
use Filament\Resources\Pages\ViewRecord;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class WorkOrder extends Model
{
    protected $fillable = ['name', 'owner', 'status', 'notes'];
}

class WorkOrderResource extends Resource
{
    protected static ?string $model = WorkOrder::class;

    protected static ?string $recordTitleAttribute = 'name';

    protected static string|\UnitEnum|null $navigationGroup = 'Operations and regional service coordination';

    public const STATUSES = ['Open' => 'Open', 'Scheduled' => 'Scheduled', 'Complete' => 'Complete', 'Needs review' => 'Needs review'];

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')->required()->maxLength(100),
            TextInput::make('owner')->required()->maxLength(100),
            Select::make('status')->options(self::STATUSES)->required()->default('Open'),
            Textarea::make('notes')->columnSpanFull(),
        ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('name'), TextEntry::make('owner'), TextEntry::make('status')->badge(), TextEntry::make('notes')->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([
            TextColumn::make('id')->label('Reference')->sortable(),
            TextColumn::make('name')->searchable()->sortable(),
            TextColumn::make('owner')->searchable(),
            TextColumn::make('status')->badge()->color(fn (string $state): string => match ($state) {
                'Complete' => 'success', 'Scheduled' => 'warning', 'Needs review' => 'danger', default => 'info',
            }),
            TextColumn::make('updated_at')->date()->sortable(),
        ])->filters([SelectFilter::make('status')->options(self::STATUSES)])
            ->recordActions([
                ViewAction::make(), EditAction::make(),
                Action::make('handover')->label('Handover')->slideOver()->schema([Textarea::make('note')->required()])
                    ->action(fn () => Notification::make()->title('Demo handover recorded')->success()->send()),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListWorkOrders::route('/'),
            'create' => CreateWorkOrder::route('/create'),
            'view' => ViewWorkOrder::route('/{record}'),
            'edit' => EditWorkOrder::route('/{record}/edit'),
        ];
    }
}

class ListWorkOrders extends ListRecords
{
    protected static string $resource = WorkOrderResource::class;

    protected function getHeaderActions(): array
    {
        return [\Filament\Actions\CreateAction::make()];
    }
}

class CreateWorkOrder extends CreateRecord
{
    protected static string $resource = WorkOrderResource::class;
}

class EditWorkOrder extends EditRecord
{
    protected static string $resource = WorkOrderResource::class;
}

class ViewWorkOrder extends ViewRecord
{
    protected static string $resource = WorkOrderResource::class;
}
