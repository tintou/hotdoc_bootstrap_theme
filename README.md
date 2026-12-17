# Bootstrap-enabled hotdoc theme

This theme uses Bootstrap 5.3 and Bootstrap Icons, and does not require
jQuery for its theme or search functionality.

## Getting dependencies

First make sure to have nodejs installed

### On fedora:

```
sudo dnf install nodejs
```

### On debian and friends:

```
sudo apt-get install nodejs nodejs-legacy npm # debian
```

### On arch linux:

```
sudo pacman -S nodejs npm # arch
```

## Building:

### With meson

```
mkdir build; meson build && ninja -C build
```

Note that the build has been thought to be used as a meson
subproject. You can easily reuse it setting up your own
sass variables (in a file called `theme/sass` for example) as
follow:

``` meson
theme = subproject('hotdoc_bootstrap_theme',
    default_options: ['sass_include_path=' +
    join_paths(meson.current_source_dir(), 'theme/sass')]
)
```

The directory can contain `_variables.scss` (dark theme) and `_light-variables.scss`
(light theme). They are imported before Bootstrap, so they can override any
Bootstrap 5.3 or hotdoc variable (see `src/css/hotdoc-variables.scss`); existing
Bootstrap 3 overrides may need to be renamed to Bootstrap 5 variables.

For additional frontend styles, add `_hotdoc-frontend-overrides.scss` to the
same directory. It is imported after the standard frontend styles for both
dark and light themes and can use their Sass variables. Changes to files it
imports are tracked by both build systems.

And then you can setup your theme in the meson build file as follow:

``` meson
hotdoc.generate_doc('some-doc-name',
    ...
    html_theme: theme.get_variable('theme_dir'),
    dependencies: hotdoc_subprojects + [theme.get_variable('theme_dep')],
    ...
)
```

#### Without internet access

In some contexts, it is required to build the theme without internet access.
In this case, use the `-Doffline=true` build option to disable the automatic
`npm install` command. The build system will assume that all the files are
already in place.

### Without meson

Install the dependencies:

```
npm install
```

Build the theme:

```
make
```

For custom Sass variables and frontend styles, set
`SASS_INCLUDE_PATH=/path/to/theme/sass` when running `make`.

## Testing

```
make check
```
