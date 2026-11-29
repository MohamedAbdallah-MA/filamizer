# Filamizer

Edit the look of a Filament 5 panel from the panel itself. Set shared light and dark themes, choose Arabic and English fonts, rearrange the sidebar, and let users save a personal look. Filamizer ships its CSS ready to use.

[Quick start](#quick-start) · [Using the editors](#using-the-editors) · [Configuration and integration](#configuration-and-integration) · [Upgrading](#upgrading) · [Troubleshooting](#troubleshooting)

## Requirements

- PHP 8.2+ and an existing Filament 5 panel. The package test suite uses Laravel 12.
- The default Spatie Laravel Settings database repository and its `settings` table. The installer creates the table if needed.
- One application-wide identity space with integer user IDs. Shared appearance and sidebar layouts apply across panels that use Filamizer. Panel and tenant isolation, UUID/ULID owners, and separate user models with overlapping IDs are currently unsupported.

## Quick start

### 1. Install in your Laravel application

Filamizer is available on Packagist as a development version. [Packagist releases](https://packagist.org/packages/filamizer/filamizer)

```sh
composer require "filamizer/filamizer:dev-main"
php artisan filamizer:install --migrate
```

The installer publishes `config/filamizer.php` and Filament assets. With `--migrate`, it runs Filamizer’s migrations and the Spatie storage migration if needed. Unrelated application migrations stay pending.

### 2. Register the plugin and grant access

In your panel provider, usually `app/Providers/Filament/AdminPanelProvider.php`, import these classes and add the plugin to your panel configuration.

```php
use Filamizer\FilamizerPlugin;
use Filament\Facades\Filament;

// Add inside panel(), where $panel is your Filament panel.
$panel->plugin(
    FilamizerPlugin::make()
        ->canCustomize(fn (): bool =>
            Filament::auth()->user()?->can('manage-panel-appearance') ?? false
        ),
);
```

Define `manage-panel-appearance` as a Laravel Gate in your application, or substitute a permission your application already uses. The callback controls access to shared editing. Filamizer denies shared editing by default.

### 3. Open the editor

If your panel path is `admin`, sign in with permission to manage appearance and open **Dashboard appearance** in the sidebar or visit `/admin/filamizer`.

| Where | What you can change |
| --- | --- |
| **Dashboard appearance** → **Dashboard Appearance & Design System** | Shared light and dark looks, including palette, skin, backdrop, and typography |
| **Dashboard appearance** → **Sidebar** | Shared navigation groups, order, labels, icons, and visibility |
| User menu → **My appearance** | Your own look, using the skins the admin has enabled |

To confirm the install, change **Main color**, click **Save changes**, and open another page in the panel. The new color should appear there.

## Using the editors

### Change the shared theme

1. Open **Dashboard appearance** → **Dashboard Appearance & Design System**.
2. Under **Mode to edit**, choose **Light theme** or **Dark theme**.
3. Pick a **Starting palette**, then set **Skin**, **Main color**, and **Backdrop**. **Quick setup** shows these everyday controls. The **Preview** updates as you edit.
4. Switch to the other theme to edit its colors, skin, and backdrop separately. Text size and the global font and layout controls apply to both themes.
5. Click **Save changes** to apply the new defaults across the panel.

Use **Full customization** for detailed controls such as text and input colors, typography, and effects for the selected skin. For example, choose **Liquid Glass** to see tint, opacity, blur, and refraction. **Automatic readability** adjusts the rendered text and glass where needed and keeps your chosen values saved. Refraction appears in Chrome and Edge and is omitted from the miniature preview.

**Mode to edit** controls which theme you’re designing. To control which theme users see, go to **Full customization** → **Dark mode and personal looks**. **Dark Mode** lets you allow switching or enforce one mode. **Default Mode** sets the starting mode for users who haven’t chosen one.

### Arrange the sidebar

1. Open **Dashboard appearance** → **Sidebar**.
2. Click **Add group**, or drag a group by its handle to reorder it.
3. Drag items into groups or into **Without group (top of the sidebar)**.
4. Use an item’s **Edit** control to change its label and icon. The default setup supports English and Arabic labels. Use **Hide from sidebar** to remove a link from view.
5. Click **Save changes**, then check the panel sidebar.

**Reset to default** restores the host panel’s navigation in the editor. Save to apply it. Hiding links changes the menu only. The host application’s permissions still control access to pages and resources.

### Personalize your own dashboard

Open **My appearance** from the user menu, choose a mode, and adjust the available controls. Click **Save changes** to keep the look for your account. **Reset to default** followed by **Save changes** restores the shared appearance.

Administrators can choose which skins users can select under **Full customization** → **Dark mode and personal looks** → **Skins users can pick for themselves**. Clearing all skins hides **My appearance** and suspends the use of saved overrides across the application.

### Reuse a saved look

The **Profiles** section stores both light and dark appearance settings. Shared profiles are managed from **Dashboard appearance**. Personal profiles belong to the user who created them.

- **Save as profile** creates a named snapshot of the current editor settings. Saving again with the same name replaces that profile in the same scope.
- Click a profile card to load it into the editor. Click **Save changes** to apply the loaded settings to the dashboard.
- Use **Delete profile** on a profile you manage and confirm to remove that saved profile.

If the profile dialog does not open, **Save changes** still applies the look to the current scope.

## Configuration and integration

### Configuration reference

The installer publishes the file to `config/filamizer.php` in the host.

| Key | Use |
| --- | --- |
| `themes` | Define the palettes shown in **Starting palette**. |
| `fonts.arabic` and `fonts.latin` | Set the available font families. The panel requests configured families from Google Fonts. Allow their stylesheet and font requests in your CSP if you use a restrictive policy. |
| `navigation.locales` | Choose the languages offered in the sidebar label editor. The default is `['en', 'ar']`. |
| `backdrop_disk` and `backdrop_directory` | Choose where shared backdrop images are stored. The defaults are the `public` disk and the `filamizer` directory. The panel needs a browser-accessible URL for these files. |
| `profiles.max_per_user` and `profiles.name_max_length` | Set the personal profile limit and name length. The defaults are 20 profiles and 40 characters. |
| `defaults` | Set initial appearance values and runtime fallbacks. Use the editor to change settings already stored in the database. |

### Control which editors appear

| Panel option | Effect |
| --- | --- |
| `canCustomize($callback)` | Grants access to shared appearance editing when the callback returns true. Use Filament’s auth guard in the callback. |
| `settingsPage(false)` | Omits the standalone **Dashboard appearance** page. Use it when embedding the tabs in a host page. |
| `personalAppearance(false)` | Removes **My appearance** and its user-menu entry for the panel. Saved overrides can still apply. Clear the shared list of allowed user skins to suspend the overrides across the application. |

The registration options are per panel. Settings, sidebar layout, profiles, and preferences are stored application-wide.

### Embed the tabs in a host settings page

Keep your existing `Filament\Pages\SettingsPage` and its settings class. Set `settingsPage(false)` on the plugin and keep its authorization callback. Add `Filamizer\Concerns\InteractsWithStudioSettings` to your page and include `Filamizer\Filament\StudioAppearanceTab::make()` and `Filamizer\Filament\StudioSidebarTab::make()` in your existing `Tabs` component.

Add these hooks to the settings page. If your page already implements them, merge the calls into the existing hooks.

```php
protected function mutateFormDataBeforeFill(array $data): array
{
    return $this->fillStudioData($data);
}

protected function mutateFormDataBeforeSave(array $data): array
{
    return $this->saveStudioData($data);
}

protected function afterSave(): void
{
    $this->reloadIfStudioSettingsChanged();
}
```

`fillStudioData()` loads the shared settings into the editor. `saveStudioData()` checks the plugin’s permission, saves the shared settings when allowed, and removes the Filamizer fields from the data passed to your host settings class.

### Install from a local checkout

Use this when you’re developing Filamizer or testing local changes in a host application. Add the following entry to the host’s `composer.json`. Adjust `../filamizer` to point from the host project to your Filamizer checkout. If `repositories` already exists, add the entry to that list.

```json
{
  "repositories": [
    {
      "type": "path",
      "url": "../filamizer",
      "options": {
        "symlink": true,
        "versions": {
          "filamizer/filamizer": "0.1.0"
        }
      }
    }
  ]
}
```

Install and initialize the package in the host application.

```sh
composer require "filamizer/filamizer:0.1.0"
php artisan filamizer:install --migrate
```

The `0.1.0` version is the local Composer alias from the example. Register the plugin using the [panel provider example](#2-register-the-plugin-and-grant-access).

## Upgrading

### Installer options and updates

Run installer commands from the host application. Run `composer update filamizer/filamizer`, then `php artisan filamizer:install --migrate` to run pending Filamizer migrations and republish assets. Repeat installation keeps stored themes and profiles.

| Option | Behavior |
| --- | --- |
| `--migrate` | Runs the package migrations without an interactive prompt. |
| `--no-interaction` | Skips questions. Pass `--migrate` too if the job should migrate the database. |
| `--no-assets` | Skips `filament:assets`. Use this when assets are published elsewhere in your workflow. |
| `--force` | Allows the installer’s migration in production and **overwrites published Filamizer config**. Save a copy of a customized `config/filamizer.php` before using this flag. |

Compare your published config with the package’s [default config](https://github.com/MohamedAbdallah-MA/filamizer/blob/HEAD/config/filamizer.php) after an upgrade. Keep your local choices and merge any new nested options that your published copy is missing.

### Upgrade from an earlier development checkout

1. Point the application's Composer path repository to the `filamizer` folder,
   update its package requirement and version mapping to `filamizer/filamizer`,
   and remove the former package requirement.
2. Update PHP imports and panel registration to
   `Filamizer\FilamizerPlugin::make()->canCustomize(...)`.
3. If configuration was published under the former package name, copy its intended
   custom values into `config/filamizer.php`. Update custom view overrides and
   direct plugin/config lookups to the new names as applicable.
4. Run `composer update filamizer/filamizer`, clear application caches,
   and run `php artisan filamizer:install --migrate` to publish the new asset path
   and install any missing package storage. Avoid `--force` unless deliberately
   replacing published configuration.

The rename retains existing `studio_*` tables, the `studio` settings group,
migration filenames, CSS and form identifiers, shared settings, personal
preferences, saved profiles, and stored backdrop paths. New uploads use the
configured directory. Update your imports to `Filamizer` because the earlier PHP
namespace has no class aliases.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| **Dashboard appearance** is missing, or the URL returns 403 | Make sure the plugin is registered on this panel and the signed-in user passes `canCustomize()`. |
| **My appearance** is missing | Check that `personalAppearance()` is enabled on the panel and at least one skin is selected under **Dark mode and personal looks**. |
| The editor reports a missing table | Run `php artisan filamizer:install --migrate` in the host app and check its database connection. |
| The panel loads without Filamizer styling | Run `php artisan filament:assets` in the host app. |
| An uploaded backdrop is missing | With Laravel’s default local `public` disk, run `php artisan storage:link` and check that your web server serves the file from `public/storage`. |

## Development and releases

From a source checkout, run `composer install` and `composer test`. The tests use Testbench and in-memory SQLite. Maintainers can follow the [release checklist](https://github.com/MohamedAbdallah-MA/filamizer/blob/HEAD/docs/RELEASING.md) and [publishing guide](https://github.com/MohamedAbdallah-MA/filamizer/blob/HEAD/docs/UPLOADING.md).

## Security and license

Report vulnerabilities privately using the [security policy](https://github.com/MohamedAbdallah-MA/filamizer/blob/HEAD/SECURITY.md). Filamizer is licensed under the [MIT license](https://github.com/MohamedAbdallah-MA/filamizer/blob/HEAD/LICENSE).
