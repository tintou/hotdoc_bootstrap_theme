all: theme.stamp

install:

upload: theme.stamp
	tar -zcvf dist.tgz dist/ && \
	ssh meh@dhansak.collabora.co.uk "mkdir -p /home/meh/public_html/hotdoc_bootstrap_theme-0.8.2/" && \
	scp dist.tgz meh@dhansak.collabora.co.uk:/home/meh/public_html/hotdoc_bootstrap_theme-0.8.2/dist.tgz

clean:
	rm -rf dist
	rm -f theme.stamp

SRC_THEME =

SASS = node_modules/.bin/sass
SASS_OPTIONS = $(if $(SASS_INCLUDE_PATH),--load-path=$(SASS_INCLUDE_PATH),)

.PHONY: FORCE
FORCE:

dist/css/.sass-include-path: FORCE
	@mkdir -p dist/css
	@printf '%s\n' "$(SASS_INCLUDE_PATH)" | cmp -s - $@ || printf '%s\n' "$(SASS_INCLUDE_PATH)" > $@

# Copy individual files

define COPY_template
$(1): $(2)
	@echo "Copying $(2) to $(1)";
	@set -e;
	@mkdir -p $(dir $(1));
	@cp $(2) $(1);
SRC_THEME += $(1)
endef

## Javascript files

SRC_JS = \
	node_modules/bootstrap/dist/js/bootstrap.bundle.min.js \
	node_modules/mustache/mustache.min.js \
	node_modules/anchor-js/anchor.min.js \
	src/js/language_switching.js \
	src/js/lines_around_headings.js \
	src/js/navbar_offset_scroller.js \
	src/js/navigation.js \
	src/js/full-width.js \
	src/js/search.js \
	src/js/table_of_contents.js \
	src/js/tag_filtering.js \
	src/js/utils.js \
	src/js/styleswitcher.js \
	$(NULL)

$(foreach js_file,$(SRC_JS),$(eval $(call COPY_template,dist/js/$(notdir $(js_file)),$(js_file))))

SRC_JS_SEARCH = \
	src/js/search/enable_search.css \
	$(NULL)

$(foreach js_file,$(SRC_JS_SEARCH),$(eval $(call COPY_template,dist/js/search/$(notdir $(js_file)),$(js_file))))

$(eval $(call COPY_template,dist/js/compare-versions.js,node_modules/compare-versions/index.js))

SRC_THEME_META = \
	src/theme.json \
	$(NULL)

$(foreach meta_file,$(SRC_THEME_META),$(eval $(call COPY_template,dist/$(notdir $(meta_file)),$(meta_file))))

# Compile sass files

define SASS_template
$(1): $(2) src/css/sass-compile.py src/css/sass-dependencies.js src/css/frontend.scss src/css/sitenav.scss src/css/bootstrapxl.scss src/css/hotdoc-variables.scss src/css/stubs/_hotdoc-frontend-overrides.scss dist/css/.sass-include-path $(if $(SASS_INCLUDE_PATH),$(wildcard $(SASS_INCLUDE_PATH)/*),)
	@echo "Compiling $(2) to $(1)";
	@set -e;
	@mkdir -p dist/css;
	@python3 src/css/sass-compile.py $(SASS) $(2) $(1) $(1).d --make-depfile $(SASS_OPTIONS);
SRC_THEME += $(1)
endef

SRC_SASS = \
	src/css/dark-frontend.scss \
	src/css/light-frontend.scss \
	src/css/dark-sitenav.scss \
	src/css/light-sitenav.scss \
	src/css/bootstrap-icons.scss \
	$(NULL)


$(foreach sass_file,$(SRC_SASS),$(eval $(call SASS_template,dist/css/$(notdir $(basename $(sass_file))).css,$(sass_file))))

-include $(foreach sass_file,$(SRC_SASS),dist/css/$(notdir $(basename $(sass_file))).css.d)

# Copy whole directories

define COPY_DIR_template
$(1): $(2)/*
	@echo "Copying directory $(2) to $(1)";
	@set -e;
	@rm -rf $(1);
	@mkdir -p $(dir $(1));
	@cp -r $(2) $(1);
SRC_THEME += $(1)
endef

SRC_DIRS = \
	src/images \
	src/templates \
	$(NULL)

$(foreach src_dir,$(SRC_DIRS),$(eval $(call COPY_DIR_template,dist/$(notdir $(src_dir)),$(src_dir))))

$(eval $(call COPY_DIR_template,dist/fonts,node_modules/bootstrap-icons/font/fonts))

theme.stamp: $(SRC_THEME)
	touch theme.stamp

check:
	python3 -m unittest discover -s tests -p 'test_*.py'
	npm test
