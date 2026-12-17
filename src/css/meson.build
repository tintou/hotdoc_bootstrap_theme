sass_files = files(
    'dark-frontend.scss',
    'dark-sitenav.scss',
    'light-frontend.scss',
    'light-sitenav.scss',
    'bootstrap-icons.scss',
)

foreach css: sass_files
    # Track all loaded Sass files and the optional override directory.
    targets += [
      custom_target(
        input: css,
        output: '@BASENAME@.css',
        depfile: '@BASENAME@.css.d',
        depend_files: files('sass-dependencies.js'),
        command: [
          python, files('sass-compile.py'),
          sass.full_path(), '@INPUT@', '@OUTPUT@', '@DEPFILE@',
        ] + sass_options,
        build_by_default: true,
        install: get_option('install'),
        install_dir: install_dir / 'css',
      )
    ]
endforeach
